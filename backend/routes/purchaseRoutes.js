const express = require("express");
const router = express.Router();

const db = require("../db");

// ==========================================
// GET ALL PURCHASES
// GET /api/purchases
// ==========================================
router.get("/", async (req, res) => {
    try {
        const [purchases] = await db.query(`
            SELECT
            pu.purchase_id,
            pu.product_id,
            p.product_name,
            pu.supplier_id,
            s.supplier_name,
            pu.quantity,
           pu.purchase_price,
           DATE_FORMAT(pu.purchase_date, '%Y-%m-%d') AS purchase_date
            
            FROM purchases pu
            LEFT JOIN products p
                ON pu.product_id = p.product_id
            LEFT JOIN suppliers s
                ON pu.supplier_id = s.supplier_id
            ORDER BY pu.purchase_id DESC
        `);

        res.json({
            success: true,
            data: purchases
        });

    } catch (error) {
        console.error("Error fetching purchases:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch purchases."
        });
    }
});

// ==========================================
// ADD NEW PURCHASE
// POST /api/purchases
// ==========================================
router.post("/", async (req, res) => {
    const connection = await db.getConnection();

    try {
        const {
            product_id,
            supplier_id,
            quantity,
            purchase_price,
            purchase_date
        } = req.body;

        // Validate required fields
        if (
            !product_id ||
            !supplier_id ||
            !quantity ||
            purchase_price === undefined
        ) {
            connection.release();

            return res.status(400).json({
                success: false,
                message: "Product, supplier, quantity and purchase price are required."
            });
        }

        if (Number(quantity) <= 0 || !Number.isInteger(Number(quantity))) {
            connection.release();
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive whole number."
            });
        }

        if (Number(purchase_price) < 0 || isNaN(Number(purchase_price))) {
            connection.release();
            return res.status(400).json({
                success: false,
                message: "Purchase price must be a non-negative number."
            });
        }

        // Start transaction
        await connection.beginTransaction();

        // Check that product exists
        const [products] = await connection.query(
            "SELECT product_id FROM products WHERE product_id = ?",
            [product_id]
        );

        if (products.length === 0) {
            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        // Check that supplier exists
        const [suppliers] = await connection.query(
            "SELECT supplier_id FROM suppliers WHERE supplier_id = ?",
            [supplier_id]
        );

        if (suppliers.length === 0) {
            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Supplier not found."
            });
        }

        // Insert purchase
        const [purchaseResult] = await connection.query(`
            INSERT INTO purchases
            (
                product_id,
                supplier_id,
                quantity,
                purchase_price,
                purchase_date
            )
            VALUES (?, ?, ?, ?, ?)
        `, [
    product_id,
    supplier_id,
    quantity,
    purchase_price,
    purchase_date
]);

        // Increase product stock
        await connection.query(`
            UPDATE products
            SET current_stock = current_stock + ?
            WHERE product_id = ?
        `, [
            quantity,
            product_id
        ]);

        // Record inventory transaction
        await connection.query(`
            INSERT INTO inventory_transactions
            (
                product_id,
                transaction_type,
                quantity,
                transaction_date
            )
            VALUES (?, 'PURCHASE', ?, NOW())
        `, [
            product_id,
            quantity
        ]);

        // Commit everything
        await connection.commit();

        connection.release();

        res.status(201).json({
            success: true,
            message: "Purchase added successfully.",
            purchase_id: purchaseResult.insertId
        });

    } catch (error) {
        await connection.rollback();
        connection.release();

        console.error("Error adding purchase:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add purchase."
        });
    }
});
// ==========================================
// GET SINGLE PURCHASE
// GET /api/purchases/:id
// ==========================================
router.get("/:id", async (req, res) => {
    try {
        const purchaseId = req.params.id;

        const [purchases] = await db.query(`
            SELECT
                pu.purchase_id,
                pu.product_id,
                p.product_name,
                pu.supplier_id,
                s.supplier_name,
                pu.quantity,
                pu.purchase_price,
                DATE_FORMAT(pu.purchase_date, '%Y-%m-%d') AS purchase_date
            FROM purchases pu
            LEFT JOIN products p
                ON pu.product_id = p.product_id
            LEFT JOIN suppliers s
                ON pu.supplier_id = s.supplier_id
            WHERE pu.purchase_id = ?
        `, [purchaseId]);

        if (purchases.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Purchase not found."
            });
        }

        res.json({
            success: true,
            data: purchases[0]
        });

    } catch (error) {
        console.error("Error fetching purchase:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch purchase."
        });
    }
});

// ==========================================
// UPDATE PURCHASE
// PUT /api/purchases/:id
// ==========================================
router.put("/:id", async (req, res) => {
    const connection = await db.getConnection();

    try {
        const purchaseId = req.params.id;

        const {
            product_id,
            supplier_id,
            quantity,
            purchase_price,
            purchase_date
        } = req.body;

        // Validate required fields
        if (
            !product_id ||
            !supplier_id ||
            !quantity ||
            purchase_price === undefined ||
            !purchase_date
        ) {
            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    "Product, supplier, quantity, purchase price and purchase date are required."
            });
        }

        await connection.beginTransaction();

        // Find existing purchase
        const [oldPurchases] = await connection.query(`
            SELECT
                purchase_id,
                product_id,
                quantity
            FROM purchases
            WHERE purchase_id = ?
        `, [purchaseId]);

        if (oldPurchases.length === 0) {
            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Purchase not found."
            });
        }

        const oldPurchase = oldPurchases[0];

        // Check product exists
        const [products] = await connection.query(
            "SELECT product_id FROM products WHERE product_id = ?",
            [product_id]
        );

        if (products.length === 0) {
            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        // Check supplier exists
        const [suppliers] = await connection.query(
            "SELECT supplier_id FROM suppliers WHERE supplier_id = ?",
            [supplier_id]
        );

        if (suppliers.length === 0) {
            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Supplier not found."
            });
        }

        // If product changes, reverse old stock
        // and add the new purchase quantity to the new product.
        if (oldPurchase.product_id !== Number(product_id)) {

            await connection.query(`
                UPDATE products
                SET current_stock = current_stock - ?
                WHERE product_id = ?
            `, [
                oldPurchase.quantity,
                oldPurchase.product_id
            ]);

            await connection.query(`
                UPDATE products
                SET current_stock = current_stock + ?
                WHERE product_id = ?
            `, [
                quantity,
                product_id
            ]);

        } else {

            // Same product:
            // Only adjust the difference in quantity.
            const quantityDifference =
                Number(quantity) - Number(oldPurchase.quantity);

            await connection.query(`
                UPDATE products
                SET current_stock = current_stock + ?
                WHERE product_id = ?
            `, [
                quantityDifference,
                product_id
            ]);
        }

        // Update purchase record
        await connection.query(`
            UPDATE purchases
            SET
                product_id = ?,
                supplier_id = ?,
                quantity = ?,
                purchase_price = ?,
                purchase_date = ?
            WHERE purchase_id = ?
        `, [
            product_id,
            supplier_id,
            quantity,
            purchase_price,
            purchase_date,
            purchaseId
        ]);

        await connection.commit();

        connection.release();

        res.json({
            success: true,
            message: "Purchase updated successfully."
        });

    } catch (error) {

        await connection.rollback();
        connection.release();

        console.error(
            "Error updating purchase:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Failed to update purchase."
        });
    }
});

// ==========================================
// DELETE PURCHASE
// DELETE /api/purchases/:id
// ==========================================
router.delete("/:id", async (req, res) => {
    const connection = await db.getConnection();

    try {
        const purchaseId = req.params.id;

        await connection.beginTransaction();

        // Find the purchase
        const [purchases] = await connection.query(`
            SELECT
                purchase_id,
                product_id,
                quantity
            FROM purchases
            WHERE purchase_id = ?
        `, [purchaseId]);

        if (purchases.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Purchase not found."
            });
        }

        const purchase = purchases[0];

        // Reverse the stock added by this purchase
        await connection.query(`
            UPDATE products
            SET current_stock = current_stock - ?
            WHERE product_id = ?
        `, [
            purchase.quantity,
            purchase.product_id
        ]);

        // Record the stock reversal
        await connection.query(`
    INSERT INTO inventory_transactions
    (
        product_id,
        transaction_type,
        quantity,
        transaction_date
    )
    VALUES (?, 'ADJUSTMENT', ?, NOW())
`, [
    purchase.product_id,
    -purchase.quantity
]);

        // Delete the purchase
        await connection.query(`
            DELETE FROM purchases
            WHERE purchase_id = ?
        `, [purchaseId]);

        await connection.commit();

        connection.release();

        res.json({
            success: true,
            message: "Purchase deleted successfully."
        });

    } catch (error) {

        await connection.rollback();
        connection.release();

        console.error("Error deleting purchase:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete purchase."
        });
    }
});
// ==========================================
// EXPORT ROUTER
// ==========================================
module.exports = router;
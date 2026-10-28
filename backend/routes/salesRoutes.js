const express = require("express");
const router = express.Router();

const db = require("../db");
const { spawn } = require("child_process");
const path = require("path");

// ==========================================
// RUN AI FORECASTING
// ==========================================

function runAIForecast() {

    const forecastScript = path.join(
        __dirname,
        "../../ai/forecast.py"
    );

    const pythonProcess = spawn(
        "python",
        [forecastScript],
        {
            windowsHide: true
        }
    );

    pythonProcess.stdout.on("data", (data) => {

        console.log(
            "AI Forecast:",
            data.toString().trim()
        );

    });

    pythonProcess.stderr.on("data", (data) => {

        console.error(
            "AI Forecast Error:",
            data.toString().trim()
        );

    });

    pythonProcess.on("close", (code) => {

        if (code === 0) {

            console.log(
                "AI forecast updated successfully."
            );

        } else {

            console.error(
                `AI forecast process exited with code ${code}.`
            );

        }

    });

    pythonProcess.on("error", (error) => {

        console.error(
            "Failed to start AI forecast:",
            error.message
        );

    });

}

// ==========================================
// GET ALL SALES
// GET /api/sales
// ==========================================
router.get("/", async (req, res) => {
    try {
        const [sales] = await db.query(`
            SELECT 
            sa.sale_id,
            sa.product_id,
            p.product_name,
            sa.quantity,
            sa.sale_price,
            DATE_FORMAT(sa.sale_date, '%Y-%m-%d') AS sale_date
        FROM sales sa
            LEFT JOIN products p
                ON sa.product_id = p.product_id
            ORDER BY sa.sale_id DESC
        `);

        res.json({
            success: true,
            data: sales
        });

    } catch (error) {
        console.error("Error fetching sales:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch sales."
        });
    }
});

// ==========================================
// ADD A NEW SALE
// POST /api/sales
// ==========================================
router.post("/", async (req, res) => {
    const connection = await db.getConnection();

    try {
       const {
    product_id,
    quantity,
    sale_price,
    sale_date
} = req.body;

const saleDateTime = `${sale_date} 00:00:00`;

        // Validate required fields
        if (
    !product_id ||
    !quantity ||
    sale_price === undefined ||
    !sale_date
) {
            return res.status(400).json({
                success: false,
                message: "Product, quantity, sale price and sale date are required."
            });
        }

        // Quantity must be positive
        if (Number(quantity) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be greater than 0."
            });
        }

        // Price must be non-negative
        if (Number(sale_price) < 0 || isNaN(Number(sale_price))) {
            return res.status(400).json({
                success: false,
                message: "Sale price must be a non-negative number."
            });
        }

        await connection.beginTransaction();

        // Check product and current stock
        const [products] = await connection.query(`
            SELECT
                product_id,
                product_name,
                current_stock
            FROM products
            WHERE product_id = ?
            FOR UPDATE
        `, [product_id]);

        if (products.length === 0) {
            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const product = products[0];

        // Check sufficient stock
        if (Number(product.current_stock) < Number(quantity)) {
            await connection.rollback();
            connection.release();

            return res.status(400).json({
                success: false,
                message: `Insufficient stock. Available stock: ${product.current_stock}.`
            });
        }

        // Insert sale
        const [result] = await connection.query(`
            INSERT INTO sales
            (
                product_id,
                quantity,
                sale_price,
                sale_date
            )
            VALUES (?, ?, ?, ?)
       `, [
    product_id,
    quantity,
    sale_price,
    saleDateTime
]);

        // Decrease product stock
        await connection.query(`
            UPDATE products
            SET current_stock = current_stock - ?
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
            VALUES (?, 'SALE', ?, NOW())
        `, [
            product_id,
            quantity
        ]);

        await connection.commit();

connection.release();

// ==========================================
// REFRESH AI FORECAST
// ==========================================
// The sale is already safely committed.
// AI processing runs independently.
runAIForecast();

res.status(201).json({
    success: true,
    message: "Sale recorded successfully.",
    sale_id: result.insertId
});

    } catch (error) {

        await connection.rollback();
        connection.release();

        console.error("Error adding sale:", error.message);

        res.status(500).json({
            success: false,
             message: "Failed to record sale."
        });
    }
});
// ==========================================
// GET SINGLE SALE
// GET /api/sales/:id
// ==========================================
router.get("/:id", async (req, res) => {
    try {
        const saleId = req.params.id;

        const [sales] = await db.query(`
            SELECT
                sa.sale_id,
                sa.product_id,
                p.product_name,
                sa.quantity,
                sa.sale_price,
                sa.sale_date
            FROM sales sa
            LEFT JOIN products p
                ON sa.product_id = p.product_id
            WHERE sa.sale_id = ?
        `, [saleId]);

        if (sales.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Sale not found."
            });
        }

        res.json({
            success: true,
            data: sales[0]
        });

    } catch (error) {
        console.error("Error fetching sale:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch sale."
        });
    }
});

// ==========================================
// UPDATE SALE
// PUT /api/sales/:id
// ==========================================
router.put("/:id", async (req, res) => {
    const connection = await db.getConnection();

    try {
        const saleId = req.params.id;

        const {
    product_id,
    quantity,
    sale_price,
    sale_date
} = req.body;

const saleDateTime = `${sale_date} 00:00:00`;

        if (
    !product_id ||
    !quantity ||
    sale_price === undefined ||
    !sale_date
) {
            return res.status(400).json({
                success: false,
                message: "Product, quantity, sale price and sale date are required."
            });
        }

        if (Number(quantity) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be greater than 0."
            });
        }

        await connection.beginTransaction();

        // Get existing sale
        const [oldSales] = await connection.query(`
            SELECT
                sale_id,
                product_id,
                quantity
            FROM sales
            WHERE sale_id = ?
        `, [saleId]);

        if (oldSales.length === 0) {
            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Sale not found."
            });
        }

        const oldSale = oldSales[0];

        // Check new product exists
        const [products] = await connection.query(`
            SELECT
                product_id,
                product_name,
                current_stock
            FROM products
            WHERE product_id = ?
        `, [product_id]);

        if (products.length === 0) {
            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const newProduct = products[0];

        // If product is changed
        if (oldSale.product_id !== Number(product_id)) {

            // Return old sale quantity to old product
            await connection.query(`
                UPDATE products
                SET current_stock = current_stock + ?
                WHERE product_id = ?
            `, [
                oldSale.quantity,
                oldSale.product_id
            ]);

            // Check stock of new product
            if (Number(newProduct.current_stock) < Number(quantity)) {
                await connection.rollback();
                connection.release();

                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock. Available stock: ${newProduct.current_stock}.`
                });
            }

            // Deduct new sale quantity from new product
            await connection.query(`
                UPDATE products
                SET current_stock = current_stock - ?
                WHERE product_id = ?
            `, [
                quantity,
                product_id
            ]);

        } else {

            // Same product:
            // Calculate the difference between new and old quantity.
            const quantityDifference =
                Number(quantity) - Number(oldSale.quantity);

            // If increasing the sale, make sure enough stock exists.
            if (quantityDifference > 0 &&
                Number(newProduct.current_stock) < quantityDifference) {

                await connection.rollback();
                connection.release();

                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock. Available stock: ${newProduct.current_stock}.`
                });
            }

            // Adjust stock by the difference
            await connection.query(`
                UPDATE products
                SET current_stock = current_stock - ?
                WHERE product_id = ?
            `, [
                quantityDifference,
                product_id
            ]);
        }

        // Update sale record
await connection.query(`
    UPDATE sales
    SET
        product_id = ?,
        quantity = ?,
        sale_price = ?,
        sale_date = ?
    WHERE sale_id = ?
`, [
    product_id,
    quantity,
    sale_price,
    saleDateTime,
    saleId
]);

        await connection.commit();

        connection.release();

        res.json({
            success: true,
            message: "Sale updated successfully."
        });

    } catch (error) {

        await connection.rollback();
        connection.release();

        console.error("Error updating sale:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update sale."
        });
    }
});

// ==========================================
// DELETE SALE
// DELETE /api/sales/:id
// ==========================================
router.delete("/:id", async (req, res) => {
    const connection = await db.getConnection();

    try {
        const saleId = req.params.id;

        await connection.beginTransaction();

        // Find the sale
        const [sales] = await connection.query(`
            SELECT
                sale_id,
                product_id,
                quantity
            FROM sales
            WHERE sale_id = ?
        `, [saleId]);

        if (sales.length === 0) {
            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Sale not found."
            });
        }

        const sale = sales[0];

        // Return the sold quantity to stock
        await connection.query(`
            UPDATE products
            SET current_stock = current_stock + ?
            WHERE product_id = ?
        `, [
            sale.quantity,
            sale.product_id
        ]);

        // Record stock reversal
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
            sale.product_id,
            sale.quantity
        ]);

        // Delete the sale
        await connection.query(`
            DELETE FROM sales
            WHERE sale_id = ?
        `, [saleId]);

        await connection.commit();

        connection.release();

        res.json({
            success: true,
            message: "Sale deleted successfully."
        });

    } catch (error) {

        await connection.rollback();
        connection.release();

        console.error("Error deleting sale:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete sale."
        });
    }
});
module.exports = router;
const express = require("express");
const router = express.Router();

const db = require("../db");

// ==========================================
// GET CURRENT INVENTORY
// GET /api/inventory
// ==========================================
router.get("/", async (req, res) => {

    try {

        const [inventory] = await db.query(`
            SELECT
                p.product_id,
                p.product_name,
                c.category_name,
                p.current_stock,
                p.minimum_stock,
                p.reorder_level,

                CASE
                    WHEN p.current_stock = 0
                        THEN 'Out of Stock'

                    WHEN p.current_stock <= p.reorder_level
                        THEN 'Low Stock'

                    ELSE 'Healthy'
                END AS status

            FROM products p

            LEFT JOIN categories c
                ON p.category_id = c.category_id

            ORDER BY p.product_name ASC
        `);

        res.json({
            success: true,
            data: inventory
        });

    } catch (error) {

        console.error(
            "Error fetching inventory:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Failed to fetch inventory."
        });

    }

});

// ==========================================
// GET INVENTORY TRANSACTIONS
// GET /api/inventory/transactions
// ==========================================
router.get("/transactions", async (req, res) => {

    try {

        const [transactions] = await db.query(`
            SELECT
                it.transaction_id,
                it.product_id,
                p.product_name,
                it.transaction_type,
                it.quantity,
                DATE_FORMAT(it.transaction_date, '%Y-%m-%d') AS transaction_date

            FROM inventory_transactions it

            INNER JOIN products p
                ON it.product_id = p.product_id

            ORDER BY it.transaction_date DESC
        `);

        res.json({
            success: true,
            data: transactions
        });

    } catch (error) {

        console.error(
            "Error fetching inventory transactions:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Failed to fetch inventory transactions."
        });

    }

});

// ==========================================
// GET SINGLE INVENTORY TRANSACTION
// GET /api/inventory/transactions/:id
// ==========================================
router.get("/transactions/:id", async (req, res) => {

    try {

        const transactionId = req.params.id;

        const [transactions] = await db.query(
            `
            SELECT
                it.transaction_id,
                it.product_id,
                p.product_name,
                it.transaction_type,
                it.quantity,
                DATE_FORMAT(it.transaction_date, '%Y-%m-%d') AS transaction_date

            FROM inventory_transactions it

            INNER JOIN products p
                ON it.product_id = p.product_id

            WHERE it.transaction_id = ?
            `,
            [transactionId]
        );


        if (transactions.length === 0) {

            return res.status(404).json({
                success: false,
                message: "Transaction not found."
            });

        }


        res.json({

            success: true,

            data: transactions[0]

        });


    } catch (error) {

        console.error(
            "Error fetching inventory transaction:",
            error.message
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to fetch inventory transaction."

        });

    }

});

// ==========================================
// ADD INVENTORY TRANSACTION
// POST /api/inventory/transactions
// ==========================================
router.post("/transactions", async (req, res) => {

    const connection = await db.getConnection();

    try {

        const {
    product_id,
    transaction_type,
    quantity,
    transaction_date
} = req.body;

        // ==========================================
        // VALIDATION
        // ==========================================

        if (
    !product_id ||
    !transaction_type ||
    quantity === undefined ||
    quantity === null ||
    !transaction_date
) {

            return res.status(400).json({
                success: false,
                message: "Product, transaction type and quantity are required."
            });

        }


        const transactionQuantity = Number(quantity);

const allowedTypes = [
    "ADJUSTMENT",
    "DAMAGE"
];
if (!allowedTypes.includes(transaction_type)) {

    return res.status(400).json({
        success: false,
        message: "Invalid transaction type."
    });

}

if (!Number.isInteger(transactionQuantity)) {

    return res.status(400).json({
        success: false,
        message: "Quantity must be a whole number."
    });

}

if (
    transaction_type !== "ADJUSTMENT" &&
    transactionQuantity <= 0
) {

    return res.status(400).json({
        success: false,
        message: "Quantity must be greater than zero."
    });

}

if (
    transaction_type === "ADJUSTMENT" &&
    transactionQuantity === 0
) {

    return res.status(400).json({
        success: false,
        message: "Adjustment quantity cannot be zero."
    });

}

        // ==========================================
        // START DATABASE TRANSACTION
        // ==========================================

        await connection.beginTransaction();


        // ==========================================
        // CHECK PRODUCT
        // ==========================================

        const [products] = await connection.query(
            `
            SELECT
                product_id,
                product_name,
                current_stock
            FROM products
            WHERE product_id = ?
            FOR UPDATE
            `,
            [product_id]
        );


        if (products.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Product not found."
            });

        }


        const product = products[0];

        let stockChange = 0;


        // ==========================================
        // DETERMINE STOCK CHANGE
        // ==========================================

        if (transaction_type === "PURCHASE") {

            stockChange = transactionQuantity;

        }

        else if (transaction_type === "SALE") {

            stockChange = -transactionQuantity;

        }

        else if (transaction_type === "DAMAGE") {

            stockChange = -transactionQuantity;

        }

        else if (transaction_type === "ADJUSTMENT") {

            stockChange = transactionQuantity;

        }


        // ==========================================
        // CHECK SUFFICIENT STOCK
        // ==========================================

        const newStock =
            Number(product.current_stock) + stockChange;


        if (newStock < 0) {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Insufficient stock for this transaction."
            });

        }


        // ==========================================
        // UPDATE PRODUCT STOCK
        // ==========================================

        await connection.query(
            `
            UPDATE products
            SET current_stock = ?
            WHERE product_id = ?
            `,
            [
                newStock,
                product_id
            ]
        );


        // ==========================================
        // INSERT TRANSACTION
        // ==========================================

        const [result] = await connection.query(
            `
            INSERT INTO inventory_transactions
(
    product_id,
    transaction_type,
    quantity,
    transaction_date
)
VALUES (?, ?, ?, ?)
            `,
            [
    product_id,
    transaction_type,
    transaction_type === "ADJUSTMENT"
        ? stockChange
        : transactionQuantity,
    transaction_date
]
        );


        // ==========================================
        // COMMIT
        // ==========================================

        await connection.commit();


        // ==========================================
        // SUCCESS RESPONSE
        // ==========================================

        res.status(201).json({

            success: true,

            message: "Inventory transaction added successfully.",

            data: {
                transaction_id: result.insertId,
                product_id: product_id,
                product_name: product.product_name,
                transaction_type: transaction_type,
                quantity:
                    transaction_type === "ADJUSTMENT"
                        ? stockChange
                        : transactionQuantity,
                current_stock: newStock
            }

        });


    } catch (error) {

        await connection.rollback();

        console.error(
            "Error adding inventory transaction:",
            error.message
        );


        res.status(500).json({

            success: false,

            message:
                "Failed to add inventory transaction."

        });

    } finally {

        connection.release();

    }

});

// ==========================================
// EDIT INVENTORY TRANSACTION
// PUT /api/inventory/transactions/:id
// ==========================================
router.put("/transactions/:id", async (req, res) => {

    const connection = await db.getConnection();

    try {

        const transactionId = req.params.id;

        const {
    product_id,
    transaction_type,
    quantity,
    transaction_date
} = req.body;

if (
    !product_id ||
    !transaction_type ||
    quantity === undefined ||
    quantity === null ||
    !transaction_date
) {
    return res.status(400).json({
        success: false,
        message: "Product, transaction type, quantity and transaction date are required."
    });
}

        const transactionQuantity = Number(quantity);

const allowedTypes = [
    "PURCHASE",
    "SALE",
    "ADJUSTMENT",
    "DAMAGE"
];

if (!allowedTypes.includes(transaction_type)) {

    return res.status(400).json({
        success: false,
        message: "Invalid transaction type."
    });

}

if (!Number.isInteger(transactionQuantity)) {

    return res.status(400).json({
        success: false,
        message: "Quantity must be a whole number."
    });

}

// Adjustment can be positive or negative
if (
    transaction_type === "ADJUSTMENT" &&
    transactionQuantity === 0
) {

    return res.status(400).json({
        success: false,
        message: "Adjustment quantity cannot be zero."
    });

}

// Purchase, Sale and Damage must be positive
if (
    transaction_type !== "ADJUSTMENT" &&
    transactionQuantity <= 0
) {

    return res.status(400).json({
        success: false,
        message: "Quantity must be greater than zero."
    });

}

        // ==========================================
        // START DATABASE TRANSACTION
        // ==========================================

        await connection.beginTransaction();


        // ==========================================
        // GET OLD TRANSACTION
        // ==========================================

        const [oldTransactions] = await connection.query(
            `
            SELECT
                transaction_id,
                product_id,
                transaction_type,
                quantity
            FROM inventory_transactions
            WHERE transaction_id = ?
            FOR UPDATE
            `,
            [transactionId]
        );


        if (oldTransactions.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Transaction not found."
            });

        }


        const oldTransaction = oldTransactions[0];


        // ==========================================
        // GET OLD PRODUCT
        // ==========================================

        const [oldProducts] = await connection.query(
            `
            SELECT
                product_id,
                product_name,
                current_stock
            FROM products
            WHERE product_id = ?
            FOR UPDATE
            `,
            [oldTransaction.product_id]
        );


        if (oldProducts.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Original product not found."
            });

        }


        const oldProduct = oldProducts[0];


        // ==========================================
        // CALCULATE OLD STOCK EFFECT
        // ==========================================

        let oldStockChange = 0;

        if (oldTransaction.transaction_type === "PURCHASE") {

            oldStockChange =
                Number(oldTransaction.quantity);

        }

        else if (
            oldTransaction.transaction_type === "SALE" ||
            oldTransaction.transaction_type === "DAMAGE"
        ) {

            oldStockChange =
                -Number(oldTransaction.quantity);

        }

        else if (
            oldTransaction.transaction_type === "ADJUSTMENT"
        ) {

            oldStockChange =
                Number(oldTransaction.quantity);

        }


        // ==========================================
        // REVERSE OLD TRANSACTION
        // ==========================================

        const stockAfterReversal =
            Number(oldProduct.current_stock) -
            oldStockChange;


        if (stockAfterReversal < 0) {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Cannot edit this transaction because stock would become negative."
            });

        }


        // ==========================================
        // GET NEW PRODUCT
        // ==========================================

        const [newProducts] = await connection.query(
            `
            SELECT
                product_id,
                product_name,
                current_stock
            FROM products
            WHERE product_id = ?
            FOR UPDATE
            `,
            [product_id]
        );


        if (newProducts.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "New product not found."
            });

        }


        const newProduct = newProducts[0];


        // ==========================================
        // IF SAME PRODUCT
        // ==========================================

        let baseStock;


        if (
            Number(oldTransaction.product_id) ===
            Number(product_id)
        ) {

            baseStock = stockAfterReversal;

        }

        else {

            baseStock = Number(newProduct.current_stock);

        }


        // ==========================================
        // CALCULATE NEW STOCK EFFECT
        // ==========================================

        let newStockChange = 0;


        if (transaction_type === "PURCHASE") {

            newStockChange =
                transactionQuantity;

        }

        else if (
            transaction_type === "SALE" ||
            transaction_type === "DAMAGE"
        ) {

            newStockChange =
                -transactionQuantity;

        }

        else if (
            transaction_type === "ADJUSTMENT"
        ) {

            newStockChange =
                transactionQuantity;

        }


        const finalStock =
            baseStock + newStockChange;


        // ==========================================
        // CHECK STOCK
        // ==========================================

        if (finalStock < 0) {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Insufficient stock for this edited transaction."
            });

        }


        // ==========================================
        // UPDATE OLD PRODUCT STOCK
        // ==========================================

        if (
            Number(oldTransaction.product_id) !==
            Number(product_id)
        ) {

            await connection.query(
                `
                UPDATE products
                SET current_stock = ?
                WHERE product_id = ?
                `,
                [
                    stockAfterReversal,
                    oldTransaction.product_id
                ]
            );

        }


        // ==========================================
        // UPDATE NEW PRODUCT STOCK
        // ==========================================

        await connection.query(
            `
            UPDATE products
            SET current_stock = ?
            WHERE product_id = ?
            `,
            [
                finalStock,
                product_id
            ]
        );


        // ==========================================
        // UPDATE TRANSACTION
        // ==========================================

        await connection.query(
            `
            UPDATE inventory_transactions
            SET
            product_id = ?,
            transaction_type = ?,
            quantity = ?,
            transaction_date = ?
            WHERE transaction_id = ?
            `,
            [
    product_id,
    transaction_type,
    transaction_type === "ADJUSTMENT"
        ? newStockChange
        : transactionQuantity,
    transaction_date,
    transactionId
]
        );


        // ==========================================
        // COMMIT
        // ==========================================

        await connection.commit();


        // ==========================================
        // SUCCESS
        // ==========================================

        res.json({

            success: true,

            message:
                "Inventory transaction updated successfully.",

            data: {

                transaction_id: Number(transactionId),

                product_id: Number(product_id),

                product_name:
                    newProduct.product_name,

                transaction_type:
                    transaction_type,

                quantity:
                    transaction_type === "ADJUSTMENT"
                        ? newStockChange
                        : transactionQuantity,

                current_stock:
                    finalStock

            }

        });


    } catch (error) {

        await connection.rollback();

        console.error(
            "Error updating inventory transaction:",
            error.message
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to update inventory transaction."

        });

    } finally {

        connection.release();

    }

});

// ==========================================
// DELETE INVENTORY TRANSACTION
// DELETE /api/inventory/transactions/:id
// ==========================================
router.delete("/transactions/:id", async (req, res) => {

    const connection = await db.getConnection();

    try {

        const transactionId = req.params.id;

        // ==========================================
        // START DATABASE TRANSACTION
        // ==========================================

        await connection.beginTransaction();


        // ==========================================
        // GET TRANSACTION
        // ==========================================

        const [transactions] = await connection.query(
            `
            SELECT
                transaction_id,
                product_id,
                transaction_type,
                quantity
            FROM inventory_transactions
            WHERE transaction_id = ?
            FOR UPDATE
            `,
            [transactionId]
        );


        if (transactions.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Transaction not found."
            });

        }


        const transaction = transactions[0];


        // ==========================================
        // GET PRODUCT
        // ==========================================

        const [products] = await connection.query(
            `
            SELECT
                product_id,
                product_name,
                current_stock
            FROM products
            WHERE product_id = ?
            FOR UPDATE
            `,
            [transaction.product_id]
        );


        if (products.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Product not found."
            });

        }


        const product = products[0];


        // ==========================================
        // DETERMINE STOCK EFFECT
        // ==========================================

        let stockChange = 0;


        if (transaction.transaction_type === "PURCHASE") {

            stockChange =
                Number(transaction.quantity);

        }

        else if (
            transaction.transaction_type === "SALE" ||
            transaction.transaction_type === "DAMAGE"
        ) {

            stockChange =
                -Number(transaction.quantity);

        }

        else if (
            transaction.transaction_type === "ADJUSTMENT"
        ) {

            stockChange =
                Number(transaction.quantity);

        }


        // ==========================================
        // REVERSE TRANSACTION
        // ==========================================

        const newStock =
            Number(product.current_stock) -
            stockChange;


        // ==========================================
        // PREVENT NEGATIVE STOCK
        // ==========================================

        if (newStock < 0) {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message:
                    "Cannot delete this transaction because stock would become negative."
            });

        }


        // ==========================================
        // UPDATE PRODUCT STOCK
        // ==========================================

        await connection.query(
            `
            UPDATE products
            SET current_stock = ?
            WHERE product_id = ?
            `,
            [
                newStock,
                transaction.product_id
            ]
        );


        // ==========================================
        // DELETE TRANSACTION
        // ==========================================

        await connection.query(
            `
            DELETE FROM inventory_transactions
            WHERE transaction_id = ?
            `,
            [transactionId]
        );


        // ==========================================
        // COMMIT
        // ==========================================

        await connection.commit();


        // ==========================================
        // SUCCESS RESPONSE
        // ==========================================

        res.json({

            success: true,

            message:
                "Inventory transaction deleted successfully.",

            data: {

                transaction_id:
                    Number(transactionId),

                product_id:
                    transaction.product_id,

                product_name:
                    product.product_name,

                stock_after_delete:
                    newStock

            }

        });


    } catch (error) {

        await connection.rollback();

        console.error(
            "Error deleting inventory transaction:",
            error.message
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to delete inventory transaction."

        });

    } finally {

        connection.release();

    }

});

module.exports = router;
const express = require("express");
const router = express.Router();

const db = require("../db");

// ==========================================
// GET ALL PRODUCTS
// GET /api/products
// ==========================================
router.get("/", async (req, res) => {
    try {
        const [products] = await db.query(`
            SELECT 
                p.product_id,
                p.product_name,
                c.category_name,
                p.supplier_id,
                s.supplier_name,
                p.price,
                p.current_stock,
                p.minimum_stock,
                p.reorder_level
            FROM products p
            LEFT JOIN categories c 
                ON p.category_id = c.category_id
            LEFT JOIN suppliers s 
                ON p.supplier_id = s.supplier_id
            ORDER BY p.product_id DESC
        `);

        res.json({
            success: true,
            data: products
        });

    } catch (error) {
        console.error("Error fetching products:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch products."
        });
    }
});


// ==========================================
// GET SINGLE PRODUCT
// GET /api/products/:id
// ==========================================
router.get("/:id", async (req, res) => {
    try {
        const productId = req.params.id;

        const [products] = await db.query(`
            SELECT 
                p.product_id,
                p.product_name,
                p.category_id,
                p.supplier_id,
                c.category_name,
                s.supplier_name,
                p.price,
                p.current_stock,
                p.minimum_stock,
                p.reorder_level
            FROM products p
            LEFT JOIN categories c 
                ON p.category_id = c.category_id
            LEFT JOIN suppliers s 
                ON p.supplier_id = s.supplier_id
            WHERE p.product_id = ?
        `, [productId]);

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.json({
            success: true,
            data: products[0]
        });

    } catch (error) {
        console.error("Error fetching product:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch product."
        });
    }
});

// ==========================================
// ADD NEW PRODUCT
// POST /api/products
// ==========================================
router.post("/", async (req, res) => {
    try {
        const {
            product_name,
            category_id,
            supplier_id,
            price,
            current_stock,
            minimum_stock,
            reorder_level
        } = req.body;

        if (
            !product_name ||
            !category_id ||
            !supplier_id ||
            price === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Product name, category, supplier and price are required."
            });
        }

        const [result] = await db.query(`
            INSERT INTO products
            (
                product_name,
                category_id,
                supplier_id,
                price,
                current_stock,
                minimum_stock,
                reorder_level
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
            product_name,
            category_id,
            supplier_id,
            price,
            current_stock || 0,
            minimum_stock || 0,
            reorder_level || 0
        ]);

        res.status(201).json({
            success: true,
            message: "Product added successfully.",
            product_id: result.insertId
        });

    } catch (error) {
        console.error("Error adding product:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add product."
        });
    }
});


// ==========================================
// UPDATE PRODUCT
// PUT /api/products/:id
// ==========================================
router.put("/:id", async (req, res) => {
    try {
        const productId = req.params.id;

        const {
            product_name,
            category_id,
            supplier_id,
            price,
            current_stock,
            minimum_stock,
            reorder_level
        } = req.body;

        if (
            !product_name ||
            !category_id ||
            !supplier_id ||
            price === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Product name, category, supplier and price are required."
            });
        }

        const [result] = await db.query(`
            UPDATE products
            SET
                product_name = ?,
                category_id = ?,
                supplier_id = ?,
                price = ?,
                current_stock = ?,
                minimum_stock = ?,
                reorder_level = ?
            WHERE product_id = ?
        `, [
            product_name,
            category_id,
            supplier_id,
            price,
            current_stock || 0,
            minimum_stock || 0,
            reorder_level || 0,
            productId
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.json({
            success: true,
            message: "Product updated successfully."
        });

    } catch (error) {
        console.error("Error updating product:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update product."
        });
    }
});

// ==========================================
// DELETE PRODUCT
// DELETE /api/products/:id
// ==========================================
router.delete("/:id", async (req, res) => {
    try {
        const productId = req.params.id;

        const [result] = await db.query(
            "DELETE FROM products WHERE product_id = ?",
            [productId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.json({
            success: true,
            message: "Product deleted successfully."
        });

    } catch (error) {
        console.error("Error deleting product:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete product."
        });
    }
});
// ==========================================
// EXPORT ROUTER
// ==========================================
module.exports = router;
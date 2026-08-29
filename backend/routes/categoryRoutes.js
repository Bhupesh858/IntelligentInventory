const express = require("express");
const router = express.Router();

const db = require("../db");


// ==========================================
// GET ALL CATEGORIES
// GET /api/categories
// ==========================================
router.get("/", async (req, res) => {
    try {
        const [categories] = await db.query(`
            SELECT
                c.category_id,
                c.category_name,
                COUNT(p.product_id) AS product_count
            FROM categories c
            LEFT JOIN products p
                ON c.category_id = p.category_id
            GROUP BY
                c.category_id,
                c.category_name
            ORDER BY c.category_id DESC
        `);

        res.json({
            success: true,
            data: categories
        });

    } catch (error) {
        console.error("Error fetching categories:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch categories."
        });
    }
});
// ==========================================
// GET SINGLE CATEGORY
// GET /api/categories/:id
// ==========================================
router.get("/:id", async (req, res) => {
    try {
        const categoryId = req.params.id;

        const [categories] = await db.query(`
            SELECT
                category_id,
                category_name
            FROM categories
            WHERE category_id = ?
        `, [categoryId]);

        if (categories.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        res.json({
            success: true,
            data: categories[0]
        });

    } catch (error) {
        console.error("Error fetching category:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch category."
        });
    }
});

// ==========================================
// ADD A NEW CATEGORY
// POST /api/categories
// ==========================================
router.post("/", async (req, res) => {
    try {
        const { category_name } = req.body;

        // Validate required field
        if (!category_name || category_name.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        // Check if category already exists
        const [existingCategories] = await db.query(`
            SELECT category_id
            FROM categories
            WHERE category_name = ?
        `, [category_name.trim()]);

        if (existingCategories.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Category already exists."
            });
        }

        // Insert category
        const [result] = await db.query(`
            INSERT INTO categories (category_name)
            VALUES (?)
        `, [category_name.trim()]);

        res.status(201).json({
            success: true,
            message: "Category added successfully.",
            category_id: result.insertId
        });

    } catch (error) {
        console.error("Error adding category:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add category."
        });
    }
});

// ==========================================
// UPDATE CATEGORY
// PUT /api/categories/:id
// ==========================================
router.put("/:id", async (req, res) => {
    try {
        const categoryId = req.params.id;
        const { category_name } = req.body;

        // Validate required field
        if (!category_name || category_name.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        // Check if category exists
        const [existingCategory] = await db.query(`
            SELECT category_id
            FROM categories
            WHERE category_id = ?
        `, [categoryId]);

        if (existingCategory.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        // Check for duplicate category name
        const [duplicateCategory] = await db.query(`
            SELECT category_id
            FROM categories
            WHERE category_name = ?
            AND category_id != ?
        `, [
            category_name.trim(),
            categoryId
        ]);

        if (duplicateCategory.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Category already exists."
            });
        }

        // Update category
        await db.query(`
            UPDATE categories
            SET category_name = ?
            WHERE category_id = ?
        `, [
            category_name.trim(),
            categoryId
        ]);

        res.json({
            success: true,
            message: "Category updated successfully."
        });

    } catch (error) {
        console.error("Error updating category:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update category."
        });
    }
});

// ==========================================
// DELETE CATEGORY
// DELETE /api/categories/:id
// ==========================================
router.delete("/:id", async (req, res) => {
    try {
        const categoryId = req.params.id;

        // Check if category exists
        const [categories] = await db.query(`
            SELECT category_id
            FROM categories
            WHERE category_id = ?
        `, [categoryId]);

        if (categories.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        // Check if category is being used by products
        const [products] = await db.query(`
            SELECT product_id
            FROM products
            WHERE category_id = ?
            LIMIT 1
        `, [categoryId]);

        if (products.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete category because it is being used by a product."
            });
        }

        // Delete category
        await db.query(`
            DELETE FROM categories
            WHERE category_id = ?
        `, [categoryId]);

        res.json({
            success: true,
            message: "Category deleted successfully."
        });

    } catch (error) {
        console.error("Error deleting category:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete category."
        });
    }
});
module.exports = router;
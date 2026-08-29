const express = require("express");
const router = express.Router();

const db = require("../db");

// ==========================================
// GET ALL SUPPLIERS
// GET /api/suppliers
// ==========================================
router.get("/", async (req, res) => {
    try {
        const [suppliers] = await db.query(`
            SELECT
                supplier_id,
                supplier_name,
                contact,
                email,
                address
            FROM suppliers
            ORDER BY supplier_id DESC
        `);

        res.json({
            success: true,
            data: suppliers
        });

    } catch (error) {
        console.error("Error fetching suppliers:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch suppliers."
        });
    }
});

// ==========================================
// GET SINGLE SUPPLIER
// GET /api/suppliers/:id
// ==========================================
router.get("/:id", async (req, res) => {
    try {
        const supplierId = req.params.id;

        const [suppliers] = await db.query(`
            SELECT
                supplier_id,
                supplier_name,
                contact,
                email,
                address
            FROM suppliers
            WHERE supplier_id = ?
        `, [supplierId]);

        if (suppliers.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Supplier not found."
            });
        }

        res.json({
            success: true,
            data: suppliers[0]
        });

    } catch (error) {
        console.error("Error fetching supplier:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch supplier."
        });
    }
});

// ==========================================
// ADD A NEW SUPPLIER
// POST /api/suppliers
// ==========================================
router.post("/", async (req, res) => {
    try {
        const {
            supplier_name,
            contact,
            email,
            address
        } = req.body;

        // Validate required fields
        if (!supplier_name || supplier_name.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Supplier name is required."
            });
        }

        // Check if supplier already exists
        const [existingSuppliers] = await db.query(`
            SELECT supplier_id
            FROM suppliers
            WHERE supplier_name = ?
        `, [supplier_name.trim()]);

        if (existingSuppliers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Supplier already exists."
            });
        }

        // Insert supplier
        const [result] = await db.query(`
            INSERT INTO suppliers
            (
                supplier_name,
                contact,
                email,
                address
            )
            VALUES (?, ?, ?, ?)
        `, [
            supplier_name.trim(),
            contact || null,
            email || null,
            address || null
        ]);

        res.status(201).json({
            success: true,
            message: "Supplier added successfully.",
            supplier_id: result.insertId
        });

    } catch (error) {
        console.error("Error adding supplier:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add supplier."
        });
    }
});

// ==========================================
// UPDATE SUPPLIER
// PUT /api/suppliers/:id
// ==========================================
router.put("/:id", async (req, res) => {
    try {
        const supplierId = req.params.id;

        const {
            supplier_name,
            contact,
            email,
            address
        } = req.body;

        // Validate supplier name
        if (!supplier_name || supplier_name.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Supplier name is required."
            });
        }

        // Check if supplier exists
        const [existingSupplier] = await db.query(`
            SELECT supplier_id
            FROM suppliers
            WHERE supplier_id = ?
        `, [supplierId]);

        if (existingSupplier.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Supplier not found."
            });
        }

        // Check duplicate supplier name
        const [duplicateSupplier] = await db.query(`
            SELECT supplier_id
            FROM suppliers
            WHERE supplier_name = ?
            AND supplier_id != ?
        `, [
            supplier_name.trim(),
            supplierId
        ]);

        if (duplicateSupplier.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Supplier already exists."
            });
        }

        // Update supplier
        await db.query(`
            UPDATE suppliers
            SET
                supplier_name = ?,
                contact = ?,
                email = ?,
                address = ?
            WHERE supplier_id = ?
        `, [
            supplier_name.trim(),
            contact || null,
            email || null,
            address || null,
            supplierId
        ]);

        res.json({
            success: true,
            message: "Supplier updated successfully."
        });

    } catch (error) {
        console.error("Error updating supplier:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update supplier."
        });
    }
});
// ==========================================
// DELETE SUPPLIER
// DELETE /api/suppliers/:id
// ==========================================
router.delete("/:id", async (req, res) => {
    try {
        const supplierId = req.params.id;

        // Check whether this supplier is being used by any products
        const [products] = await db.query(
            "SELECT COUNT(*) AS product_count FROM products WHERE supplier_id = ?",
            [supplierId]
        );

        // Prevent deletion if supplier has products
        if (products[0].product_count > 0) {
            return res.status(400).json({
                success: false,
                message:
                    "Cannot delete this supplier because products are currently linked to it."
            });
        }

        // Delete supplier if no products are linked
        const [result] = await db.query(
            "DELETE FROM suppliers WHERE supplier_id = ?",
            [supplierId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Supplier not found."
            });
        }

        res.json({
            success: true,
            message: "Supplier deleted successfully."
        });

    } catch (error) {
        console.error(
            "Error deleting supplier:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Failed to delete supplier."
        });
    }
});
module.exports = router;
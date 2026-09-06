const express = require("express");
const router = express.Router();

const db = require("../db");


// ==========================================
// INVENTORY REPORT
// GET /api/reports/inventory
// ==========================================

router.get("/inventory", async (req, res) => {
    try {

        const [products] = await db.query(`
            SELECT
                p.product_id,
                p.product_name,
                c.category_name,
                s.supplier_name,
                p.current_stock,
                p.reorder_level,
                p.minimum_stock
            FROM products p
            LEFT JOIN categories c
                ON p.category_id = c.category_id
            LEFT JOIN suppliers s
                ON p.supplier_id = s.supplier_id
            ORDER BY p.product_id DESC
        `);


        const inventoryReport = products.map((product) => {

            const currentStock =
                Number(product.current_stock || 0);

            const reorderLevel =
                Number(product.reorder_level || 0);


            let stockStatus;

            if (currentStock === 0) {

                stockStatus = "Out of Stock";

            } else if (currentStock <= reorderLevel) {

                stockStatus = "Low Stock";

            } else {

                stockStatus = "Healthy";

            }


            return {
                product_id: product.product_id,
                product_name: product.product_name,
                category_name: product.category_name,
                supplier_name: product.supplier_name,
                current_stock: currentStock,
                reorder_level: reorderLevel,
                minimum_stock: Number(
                    product.minimum_stock || 0
                ),
                stock_status: stockStatus
            };

        });


        const totalProducts =
            inventoryReport.length;

        const healthyProducts =
            inventoryReport.filter(
                (product) =>
                    product.stock_status === "Healthy"
            ).length;

        const lowStockProducts =
            inventoryReport.filter(
                (product) =>
                    product.stock_status === "Low Stock"
            ).length;

        const outOfStockProducts =
            inventoryReport.filter(
                (product) =>
                    product.stock_status === "Out of Stock"
            ).length;


        res.json({

            success: true,

            summary: {
                total_products: totalProducts,
                healthy_products: healthyProducts,
                low_stock_products: lowStockProducts,
                out_of_stock_products: outOfStockProducts
            },

            data: inventoryReport

        });


    } catch (error) {

        console.error(
            "Error generating inventory report:",
            error.message
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to generate inventory report."

        });

    }
});


// ==========================================
// SALES REPORT
// GET /api/reports/sales
// ==========================================

router.get("/sales", async (req, res) => {
    try {

        const [sales] = await db.query(`
            SELECT
                sa.sale_id,
                DATE_FORMAT(
                    sa.sale_date,
                    '%Y-%m-%d'
                ) AS sale_date,
                p.product_name,
                sa.quantity,
                sa.sale_price
            FROM sales sa
            INNER JOIN products p
                ON sa.product_id = p.product_id
            ORDER BY sa.sale_date DESC,
                     sa.sale_id DESC
        `);


        const salesReport = sales.map((sale) => {

            const quantity =
                Number(sale.quantity || 0);

            const salePrice =
                Number(sale.sale_price || 0);

            const total =
                quantity * salePrice;


            return {
                sale_id: sale.sale_id,
                sale_date: sale.sale_date,
                product_name: sale.product_name,
                quantity: quantity,
                sale_price: salePrice,
                total_amount: total
            };

        });


        const totalSales =
            salesReport.reduce(
                (total, sale) =>
                    total + sale.total_amount,
                0
            );


        const totalUnitsSold =
            salesReport.reduce(
                (total, sale) =>
                    total + sale.quantity,
                0
            );


        const totalTransactions =
            salesReport.length;


        const averageSale =
            totalTransactions > 0
                ? totalSales / totalTransactions
                : 0;


        res.json({

            success: true,

            summary: {
                total_sales: Number(
                    totalSales.toFixed(2)
                ),
                total_units_sold:
                    totalUnitsSold,
                total_transactions:
                    totalTransactions,
                average_sale: Number(
                    averageSale.toFixed(2)
                )
            },

            data: salesReport

        });


    } catch (error) {

        console.error(
            "Error generating sales report:",
            error.message
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to generate sales report."

        });

    }
});


// ==========================================
// PURCHASE REPORT
// GET /api/reports/purchases
// ==========================================

router.get("/purchases", async (req, res) => {
    try {

        const [purchases] = await db.query(`
            SELECT
                pu.purchase_id,
                DATE_FORMAT(
                    pu.purchase_date,
                    '%Y-%m-%d'
                ) AS purchase_date,
                p.product_name,
                s.supplier_name,
                pu.quantity,
                pu.purchase_price
            FROM purchases pu
            INNER JOIN products p
                ON pu.product_id = p.product_id
            LEFT JOIN suppliers s
                ON pu.supplier_id = s.supplier_id
            ORDER BY pu.purchase_date DESC,
                     pu.purchase_id DESC
        `);


        const purchaseReport =
            purchases.map((purchase) => {

                const quantity =
                    Number(purchase.quantity || 0);

                const purchasePrice =
                    Number(
                        purchase.purchase_price || 0
                    );

                const total =
                    quantity * purchasePrice;


                return {
                    purchase_id:
                        purchase.purchase_id,

                    purchase_date:
                        purchase.purchase_date,

                    product_name:
                        purchase.product_name,

                    supplier_name:
                        purchase.supplier_name,

                    quantity:
                        quantity,

                    purchase_price:
                        purchasePrice,

                    total_amount:
                        total
                };

            });


        const totalPurchases =
            purchaseReport.reduce(
                (total, purchase) =>
                    total +
                    purchase.total_amount,
                0
            );


        const totalUnitsPurchased =
            purchaseReport.reduce(
                (total, purchase) =>
                    total +
                    purchase.quantity,
                0
            );


        const totalTransactions =
            purchaseReport.length;


        const averagePurchase =
            totalTransactions > 0
                ? totalPurchases /
                  totalTransactions
                : 0;


        res.json({

            success: true,

            summary: {

                total_purchases:
                    Number(
                        totalPurchases.toFixed(2)
                    ),

                total_units_purchased:
                    totalUnitsPurchased,

                total_transactions:
                    totalTransactions,

                average_purchase:
                    Number(
                        averagePurchase.toFixed(2)
                    )

            },

            data: purchaseReport

        });


    } catch (error) {

        console.error(
            "Error generating purchase report:",
            error.message
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to generate purchase report."

        });

    }
});


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
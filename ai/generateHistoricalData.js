// ==========================================
// HISTORICAL DATA GENERATOR
// August 2026 - Purchases + Sales
// ==========================================

require("../backend/node_modules/dotenv").config({
    path: "../backend/.env"
});

const mysql = require("../backend/node_modules/mysql2/promise");

// ==========================================
// DATABASE CONNECTION
// ==========================================

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// ==========================================
// AUGUST PURCHASES
// ==========================================

const augustPurchases = [
    { product_id: 1, supplier_id: 1, quantity: 35, purchase_price: 505, purchase_date: "2026-08-01" },
    { product_id: 2, supplier_id: 1, quantity: 18, purchase_price: 1700, purchase_date: "2026-08-01" },
    { product_id: 3, supplier_id: 1, quantity: 40, purchase_price: 288, purchase_date: "2026-08-02" },
    { product_id: 4, supplier_id: 2, quantity: 45, purchase_price: 70, purchase_date: "2026-08-02" },
    { product_id: 5, supplier_id: 2, quantity: 60, purchase_price: 45, purchase_date: "2026-08-03" },
    { product_id: 6, supplier_id: 3, quantity: 30, purchase_price: 545, purchase_date: "2026-08-03" },
    { product_id: 7, supplier_id: 3, quantity: 40, purchase_price: 150, purchase_date: "2026-08-04" },
    { product_id: 8, supplier_id: 4, quantity: 15, purchase_price: 1230, purchase_date: "2026-08-04" },
    { product_id: 9, supplier_id: 5, quantity: 30, purchase_price: 310, purchase_date: "2026-08-05" },
    { product_id: 10, supplier_id: 5, quantity: 35, purchase_price: 178, purchase_date: "2026-08-05" },
    { product_id: 11, supplier_id: 1, quantity: 25, purchase_price: 1070, purchase_date: "2026-08-06" },
    { product_id: 13, supplier_id: 1, quantity: 20, purchase_price: 870, purchase_date: "2026-08-06" },
    { product_id: 52, supplier_id: 5, quantity: 30, purchase_price: 102, purchase_date: "2026-08-07" },
    { product_id: 53, supplier_id: 53, quantity: 70, purchase_price: 14, purchase_date: "2026-08-07" },
    { product_id: 54, supplier_id: 53, quantity: 50, purchase_price: 70, purchase_date: "2026-08-08" },
    { product_id: 55, supplier_id: 53, quantity: 35, purchase_price: 108, purchase_date: "2026-08-08" },
    { product_id: 56, supplier_id: 54, quantity: 40, purchase_price: 118, purchase_date: "2026-08-09" },
    { product_id: 57, supplier_id: 54, quantity: 35, purchase_price: 66, purchase_date: "2026-08-09" },
    { product_id: 58, supplier_id: 54, quantity: 30, purchase_price: 56, purchase_date: "2026-08-10" },

    { product_id: 1, supplier_id: 1, quantity: 30, purchase_price: 508, purchase_date: "2026-08-11" },
    { product_id: 2, supplier_id: 1, quantity: 15, purchase_price: 1710, purchase_date: "2026-08-11" },
    { product_id: 3, supplier_id: 1, quantity: 45, purchase_price: 290, purchase_date: "2026-08-12" },
    { product_id: 4, supplier_id: 2, quantity: 50, purchase_price: 71, purchase_date: "2026-08-12" },
    { product_id: 5, supplier_id: 2, quantity: 65, purchase_price: 46, purchase_date: "2026-08-13" },
    { product_id: 6, supplier_id: 3, quantity: 35, purchase_price: 548, purchase_date: "2026-08-13" },
    { product_id: 7, supplier_id: 3, quantity: 45, purchase_price: 151, purchase_date: "2026-08-14" },
    { product_id: 8, supplier_id: 4, quantity: 18, purchase_price: 1240, purchase_date: "2026-08-14" },
    { product_id: 9, supplier_id: 5, quantity: 35, purchase_price: 312, purchase_date: "2026-08-15" },
    { product_id: 10, supplier_id: 5, quantity: 40, purchase_price: 179, purchase_date: "2026-08-15" },
    { product_id: 11, supplier_id: 1, quantity: 30, purchase_price: 1075, purchase_date: "2026-08-16" },
    { product_id: 13, supplier_id: 1, quantity: 20, purchase_price: 875, purchase_date: "2026-08-16" },
    { product_id: 52, supplier_id: 5, quantity: 35, purchase_price: 104, purchase_date: "2026-08-17" },
    { product_id: 53, supplier_id: 53, quantity: 80, purchase_price: 14, purchase_date: "2026-08-17" },
    { product_id: 54, supplier_id: 53, quantity: 55, purchase_price: 71, purchase_date: "2026-08-18" },
    { product_id: 55, supplier_id: 53, quantity: 40, purchase_price: 109, purchase_date: "2026-08-18" },
    { product_id: 56, supplier_id: 54, quantity: 45, purchase_price: 119, purchase_date: "2026-08-19" },
    { product_id: 57, supplier_id: 54, quantity: 40, purchase_price: 67, purchase_date: "2026-08-19" },
    { product_id: 58, supplier_id: 54, quantity: 35, purchase_price: 57, purchase_date: "2026-08-20" },

    { product_id: 1, supplier_id: 1, quantity: 40, purchase_price: 507, purchase_date: "2026-08-21" },
    { product_id: 2, supplier_id: 1, quantity: 20, purchase_price: 1695, purchase_date: "2026-08-21" },
    { product_id: 3, supplier_id: 1, quantity: 50, purchase_price: 287, purchase_date: "2026-08-22" },
    { product_id: 4, supplier_id: 2, quantity: 55, purchase_price: 70, purchase_date: "2026-08-22" },
    { product_id: 5, supplier_id: 2, quantity: 70, purchase_price: 45, purchase_date: "2026-08-23" },
    { product_id: 6, supplier_id: 3, quantity: 35, purchase_price: 546, purchase_date: "2026-08-23" },
    { product_id: 7, supplier_id: 3, quantity: 50, purchase_price: 150, purchase_date: "2026-08-24" },
    { product_id: 8, supplier_id: 4, quantity: 20, purchase_price: 1225, purchase_date: "2026-08-24" },
    { product_id: 9, supplier_id: 5, quantity: 40, purchase_price: 311, purchase_date: "2026-08-25" },
    { product_id: 10, supplier_id: 5, quantity: 45, purchase_price: 177, purchase_date: "2026-08-25" },
    { product_id: 11, supplier_id: 1, quantity: 35, purchase_price: 1065, purchase_date: "2026-08-26" },
    { product_id: 13, supplier_id: 1, quantity: 25, purchase_price: 868, purchase_date: "2026-08-26" },
    { product_id: 52, supplier_id: 5, quantity: 40, purchase_price: 103, purchase_date: "2026-08-27" },
    { product_id: 53, supplier_id: 53, quantity: 90, purchase_price: 14, purchase_date: "2026-08-27" },
    { product_id: 54, supplier_id: 53, quantity: 60, purchase_price: 70, purchase_date: "2026-08-28" },
    { product_id: 55, supplier_id: 53, quantity: 45, purchase_price: 108, purchase_date: "2026-08-28" },
    { product_id: 56, supplier_id: 54, quantity: 50, purchase_price: 117, purchase_date: "2026-08-29" },
    { product_id: 57, supplier_id: 54, quantity: 45, purchase_price: 65, purchase_date: "2026-08-29" },
    { product_id: 58, supplier_id: 54, quantity: 40, purchase_price: 55, purchase_date: "2026-08-30" }
];

// ==========================================
// AUGUST SALES
// ==========================================

const augustSales = [
    { product_id: 1, quantity: 14, sale_price: 799, sale_date: "2026-08-02" },
    { product_id: 2, quantity: 6, sale_price: 2499, sale_date: "2026-08-02" },
    { product_id: 3, quantity: 18, sale_price: 499, sale_date: "2026-08-03" },
    { product_id: 4, quantity: 22, sale_price: 120, sale_date: "2026-08-03" },
    { product_id: 5, quantity: 30, sale_price: 80, sale_date: "2026-08-04" },
    { product_id: 6, quantity: 9, sale_price: 650, sale_date: "2026-08-04" },
    { product_id: 7, quantity: 14, sale_price: 180, sale_date: "2026-08-05" },
    { product_id: 8, quantity: 5, sale_price: 1499, sale_date: "2026-08-05" },
    { product_id: 9, quantity: 12, sale_price: 399, sale_date: "2026-08-06" },
    { product_id: 10, quantity: 14, sale_price: 249, sale_date: "2026-08-06" },
    { product_id: 11, quantity: 9, sale_price: 1499, sale_date: "2026-08-07" },
    { product_id: 13, quantity: 5, sale_price: 1200, sale_date: "2026-08-07" },
    { product_id: 52, quantity: 12, sale_price: 150, sale_date: "2026-08-08" },
    { product_id: 53, quantity: 30, sale_price: 25, sale_date: "2026-08-08" },
    { product_id: 54, quantity: 16, sale_price: 120, sale_date: "2026-08-09" },
    { product_id: 55, quantity: 9, sale_price: 180, sale_date: "2026-08-09" },
    { product_id: 56, quantity: 14, sale_price: 180, sale_date: "2026-08-10" },
    { product_id: 57, quantity: 11, sale_price: 110, sale_date: "2026-08-10" },
    { product_id: 58, quantity: 9, sale_price: 95, sale_date: "2026-08-11" },

    { product_id: 1, quantity: 12, sale_price: 799, sale_date: "2026-08-12" },
    { product_id: 2, quantity: 5, sale_price: 2499, sale_date: "2026-08-12" },
    { product_id: 3, quantity: 19, sale_price: 499, sale_date: "2026-08-13" },
    { product_id: 4, quantity: 24, sale_price: 120, sale_date: "2026-08-13" },
    { product_id: 5, quantity: 34, sale_price: 80, sale_date: "2026-08-14" },
    { product_id: 6, quantity: 10, sale_price: 650, sale_date: "2026-08-14" },
    { product_id: 7, quantity: 16, sale_price: 180, sale_date: "2026-08-15" },
    { product_id: 8, quantity: 6, sale_price: 1499, sale_date: "2026-08-15" },
    { product_id: 9, quantity: 13, sale_price: 399, sale_date: "2026-08-16" },
    { product_id: 10, quantity: 15, sale_price: 249, sale_date: "2026-08-16" },
    { product_id: 11, quantity: 10, sale_price: 1499, sale_date: "2026-08-17" },
    { product_id: 13, quantity: 6, sale_price: 1200, sale_date: "2026-08-17" },
    { product_id: 52, quantity: 13, sale_price: 150, sale_date: "2026-08-18" },
    { product_id: 53, quantity: 35, sale_price: 25, sale_date: "2026-08-18" },
    { product_id: 54, quantity: 18, sale_price: 120, sale_date: "2026-08-19" },
    { product_id: 55, quantity: 10, sale_price: 180, sale_date: "2026-08-19" },
    { product_id: 56, quantity: 15, sale_price: 180, sale_date: "2026-08-20" },
    { product_id: 57, quantity: 12, sale_price: 110, sale_date: "2026-08-20" },
    { product_id: 58, quantity: 10, sale_price: 95, sale_date: "2026-08-21" },

    { product_id: 1, quantity: 15, sale_price: 799, sale_date: "2026-08-22" },
    { product_id: 2, quantity: 6, sale_price: 2499, sale_date: "2026-08-22" },
    { product_id: 3, quantity: 20, sale_price: 499, sale_date: "2026-08-23" },
    { product_id: 4, quantity: 26, sale_price: 120, sale_date: "2026-08-23" },
    { product_id: 5, quantity: 36, sale_price: 80, sale_date: "2026-08-24" },
    { product_id: 6, quantity: 11, sale_price: 650, sale_date: "2026-08-24" },
    { product_id: 7, quantity: 18, sale_price: 180, sale_date: "2026-08-25" },
    { product_id: 8, quantity: 6, sale_price: 1499, sale_date: "2026-08-25" },
    { product_id: 9, quantity: 14, sale_price: 399, sale_date: "2026-08-26" },
    { product_id: 10, quantity: 16, sale_price: 249, sale_date: "2026-08-26" },
    { product_id: 11, quantity: 11, sale_price: 1499, sale_date: "2026-08-27" },
    { product_id: 13, quantity: 7, sale_price: 1200, sale_date: "2026-08-27" },
    { product_id: 52, quantity: 14, sale_price: 150, sale_date: "2026-08-28" },
    { product_id: 53, quantity: 40, sale_price: 25, sale_date: "2026-08-28" },
    { product_id: 54, quantity: 20, sale_price: 120, sale_date: "2026-08-29" },
    { product_id: 55, quantity: 11, sale_price: 180, sale_date: "2026-08-29" },
    { product_id: 56, quantity: 16, sale_price: 180, sale_date: "2026-08-30" },
    { product_id: 57, quantity: 13, sale_price: 110, sale_date: "2026-08-30" },
    { product_id: 58, quantity: 11, sale_price: 95, sale_date: "2026-08-31" }
];

// ==========================================
// PROCESS PURCHASE
// ==========================================

async function processPurchase(connection, purchase) {

    const [products] = await connection.query(
        "SELECT product_id FROM products WHERE product_id = ? FOR UPDATE",
        [purchase.product_id]
    );

    if (products.length === 0) {
        throw new Error(`Product ${purchase.product_id} not found.`);
    }

    const [suppliers] = await connection.query(
        "SELECT supplier_id FROM suppliers WHERE supplier_id = ?",
        [purchase.supplier_id]
    );

    if (suppliers.length === 0) {
        throw new Error(`Supplier ${purchase.supplier_id} not found.`);
    }

    await connection.query(`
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
        purchase.product_id,
        purchase.supplier_id,
        purchase.quantity,
        purchase.purchase_price,
        purchase.purchase_date
    ]);

    await connection.query(`
        UPDATE products
        SET current_stock = current_stock + ?
        WHERE product_id = ?
    `, [
        purchase.quantity,
        purchase.product_id
    ]);

    await connection.query(`
        INSERT INTO inventory_transactions
        (
            product_id,
            transaction_type,
            quantity,
            transaction_date
        )
        VALUES (?, 'PURCHASE', ?, ?)
    `, [
        purchase.product_id,
        purchase.quantity,
        purchase.purchase_date
    ]);
}

// ==========================================
// PROCESS SALE
// ==========================================

async function processSale(connection, sale) {

    const [products] = await connection.query(
        `
        SELECT product_id, current_stock
        FROM products
        WHERE product_id = ?
        FOR UPDATE
        `,
        [sale.product_id]
    );

    if (products.length === 0) {
        throw new Error(`Product ${sale.product_id} not found.`);
    }

    const currentStock = products[0].current_stock;

    if (currentStock < sale.quantity) {
        throw new Error(
            `Insufficient stock for product ${sale.product_id}. ` +
            `Available: ${currentStock}, Required: ${sale.quantity}`
        );
    }

    await connection.query(`
        INSERT INTO sales
        (
            product_id,
            quantity,
            sale_price,
            sale_date
        )
        VALUES (?, ?, ?, ?)
    `, [
        sale.product_id,
        sale.quantity,
        sale.sale_price,
        sale.sale_date
    ]);

    await connection.query(`
        UPDATE products
        SET current_stock = current_stock - ?
        WHERE product_id = ?
    `, [
        sale.quantity,
        sale.product_id
    ]);

    await connection.query(`
        INSERT INTO inventory_transactions
        (
            product_id,
            transaction_type,
            quantity,
            transaction_date
        )
        VALUES (?, 'SALE', ?, ?)
    `, [
        sale.product_id,
        sale.quantity,
        sale.sale_date
    ]);
}

// ==========================================
// MAIN FUNCTION
// ==========================================

async function generateAugustData() {

    const connection = await db.getConnection();

    try {

        await connection.beginTransaction();

        console.log("");
        console.log("==========================================");
        console.log("STARTING AUGUST 2026 DATA GENERATION");
        console.log("==========================================");

        // Purchases first
        for (const purchase of augustPurchases) {
            await processPurchase(connection, purchase);
        }

        console.log(`✅ August purchases inserted: ${augustPurchases.length}`);

        // Sales second
        for (const sale of augustSales) {
            await processSale(connection, sale);
        }

        console.log(`✅ August sales inserted: ${augustSales.length}`);

        // Commit everything
        await connection.commit();

        console.log("");
        console.log("==========================================");
        console.log("✅ AUGUST DATA GENERATION COMPLETED");
        console.log("==========================================");
        console.log(`Purchases: ${augustPurchases.length}`);
        console.log(`Sales: ${augustSales.length}`);
        console.log("Stock updated: YES");
        console.log("Inventory transactions: YES");
        console.log("==========================================");
        console.log("");

    } catch (error) {

        await connection.rollback();

        console.error("");
        console.error("❌ AUGUST DATA GENERATION FAILED");
        console.error("==========================================");
        console.error(error.message);
        console.error("==========================================");
        console.error("All August changes were rolled back.");
        console.error("");

    } finally {

        connection.release();
        await db.end();
    }
}

// ==========================================
// RUN
// ==========================================

generateAugustData();
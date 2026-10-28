const mysql = require("mysql2/promise");
require("dotenv").config();

const dbConfig = {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000
};

// Enable SSL when connecting to cloud MySQL databases (TiDB, Aiven, Railway, etc.)
if (process.env.DB_SSL === "true" || process.env.DB_SSL === "required") {
    dbConfig.ssl = {
        minVersion: "TLSv1.2",
        rejectUnauthorized: false
    };
}

const pool = mysql.createPool(dbConfig);

module.exports = pool;

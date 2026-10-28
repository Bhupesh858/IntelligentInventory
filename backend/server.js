const express = require("express");

const cors = require("cors");

const compression = require("compression");

const helmet = require("helmet");
const db = require("./db");

const path = require("path");



const productRoutes = require("./routes/productRoutes");

const purchaseRoutes = require("./routes/purchaseRoutes");

const salesRoutes = require("./routes/salesRoutes");

const categoryRoutes = require("./routes/categoryRoutes");

const supplierRoutes = require("./routes/supplierRoutes");

const authRoutes = require("./routes/authRoutes");

const inventoryRoutes = require("./routes/inventoryRoutes");

const reportRoutes = require("./routes/reportRoutes");

const settingsRoutes = require("./routes/settingsRoutes");

const forecastRoutes = require("./routes/forecastRoutes");



const app = express();

const PORT = process.env.PORT || 5000;



// Middleware

app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors());

app.use(compression());

app.use(express.json());



app.use(

    "/uploads",

    express.static(path.join(__dirname, "uploads"))

);



// Test route

app.get("/", (req, res) => {

    res.json({

        message: "Intelligent Inventory Backend is running!"

    });

});



// MySQL connection test

app.get("/api/test-db", async (req, res) => {

    try {

        const [rows] = await db.query("SELECT 1 AS result");



        res.json({

            success: true,

            message: "MySQL connection successful!",

            data: rows

        });

    } catch (error) {

        console.error("Database connection error:", error.message);



        res.status(500).json({

            success: false,

            message: "MySQL connection failed."

        });

    }

});



const { authenticateToken } = require("./middleware/authMiddleware");



// Public authentication routes

app.use("/api/auth", authRoutes);



// Protected business routes

app.use("/api/products", authenticateToken, productRoutes);

app.use("/api/purchases", authenticateToken, purchaseRoutes);

app.use("/api/sales", authenticateToken, salesRoutes);

app.use("/api/categories", authenticateToken, categoryRoutes);

app.use("/api/suppliers", authenticateToken, supplierRoutes);

app.use("/api/inventory", authenticateToken, inventoryRoutes);

app.use("/api/reports", authenticateToken, reportRoutes);

app.use("/api/settings", settingsRoutes);

app.use("/api/forecasts", authenticateToken, forecastRoutes);



// Start server

app.listen(PORT, () => {

    console.log(`Server running on http://localhost:${PORT}`);

});
const express = require("express");
const db = require("../db");
const { spawn } = require("child_process");
const path = require("path");

const router = express.Router();


// ==========================================
// RUN AI FORECASTING
// ==========================================

function runAIForecast() {

    return new Promise((resolve, reject) => {

        const forecastScript = path.join(
            __dirname,
            "../../ai/forecast.py"
        );

        const pythonCmd = process.env.PYTHON_PATH || "python";
        const pythonProcess = spawn(
            pythonCmd,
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

                resolve();

            } else {

                const message =
                    `AI forecast process exited with code ${code}.`;

                console.error(message);

                reject(new Error(message));

            }

        });

        pythonProcess.on("error", (error) => {

            console.error(
                "Failed to start AI forecast:",
                error.message
            );

            reject(error);

        });

    });

}


// ==========================================
// RUN AI FORECAST MANUALLY
// POST /api/forecasts/run
// ==========================================

router.post("/run", async (req, res) => {

    try {

        console.log(
            "Manual AI forecast requested."
        );

        // Wait for the AI forecasting process to finish.
        await runAIForecast();

        res.json({
            success: true,
            message: "AI forecast completed successfully."
        });

    } catch (error) {

        console.error(
            "Error running AI forecast:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "AI forecast failed."
        });

    }

});


// ==========================================
// GET ALL AI FORECASTS
// GET /api/forecasts
// ==========================================

router.get("/", async (req, res) => {

    try {

        const [rows] = await db.query(`
            SELECT
                f.forecast_id,
                f.product_id,
                p.product_name,
                c.category_name,
                DATE_FORMAT(
                    f.forecast_date,
                    '%Y-%m-%d'
                ) AS forecast_date,
                f.predicted_demand,
                f.model_used,
                f.forecast_confidence
            FROM forecasts f
            JOIN products p
                ON f.product_id = p.product_id
            JOIN categories c
                ON p.category_id = c.category_id
            ORDER BY
                f.product_id,
                f.forecast_date
        `);

        res.json({
            success: true,
            data: rows
        });

    } catch (error) {

        console.error(
            "Error fetching AI forecasts:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Failed to fetch AI forecasts."
        });

    }

});


// ==========================================
// GET AI REORDER RECOMMENDATIONS
// GET /api/forecasts/recommendations
// ==========================================

router.get("/recommendations", async (req, res) => {

    try {

        const [rows] = await db.query(`
            SELECT
                r.recommendation_id,
                r.product_id,
                p.product_name,
                c.category_name,
                p.current_stock,
                p.minimum_stock,
                p.reorder_level,
                r.forecast_7_days,
                r.demand_std,
                r.safety_stock,
                r.recommended_stock_level,
                r.recommended_reorder,
                r.stock_status,
                r.forecast_confidence,
                r.generated_at
            FROM ai_reorder_recommendations r
            JOIN products p
                ON r.product_id = p.product_id
            JOIN categories c
                ON p.category_id = c.category_id
            ORDER BY
                r.recommended_reorder DESC,
                p.product_name ASC
        `);

        res.json({
            success: true,
            data: rows
        });

    } catch (error) {

        console.error(
            "Error fetching AI recommendations:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Failed to fetch AI recommendations."
        });

    }

});


module.exports = router;
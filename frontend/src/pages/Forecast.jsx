import { useEffect, useMemo, useState } from "react";
import { API_BASE_URL } from "../config/api";

function Forecast() {

    // ==========================================
    // STATE
    // ==========================================

    const [products, setProducts] = useState([]);
    const [forecasts, setForecasts] = useState([]);
    const [recommendations, setRecommendations] = useState([]);

    const [selectedProduct, setSelectedProduct] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [runningAI, setRunningAI] = useState(false);


    // ==========================================
    // FETCH AI DATA + ALL PRODUCTS
    // ==========================================

    useEffect(() => {

        const fetchAIData = async () => {

            try {

                setLoading(true);
                setError("");

                const [
                    productsResponse,
                    forecastResponse,
                    recommendationResponse
                ] = await Promise.all([
                    fetch(`${API_BASE_URL}/api/products`),
                    fetch(`${API_BASE_URL}/api/forecasts`),
                    fetch(`${API_BASE_URL}/api/forecasts/recommendations`)
                ]);

                if (
                    !productsResponse.ok ||
                    !forecastResponse.ok ||
                    !recommendationResponse.ok
                ) {
                    throw new Error("Failed to fetch AI forecast data.");
                }

                const productsResult =
                    await productsResponse.json();

                const forecastResult =
                    await forecastResponse.json();

                const recommendationResult =
                    await recommendationResponse.json();

                // Store ALL products from the Products table.
                setProducts(productsResult.data || []);

                // Store AI forecast data.
                setForecasts(forecastResult.data || []);

                // Store AI recommendation data.
                setRecommendations(
                    recommendationResult.data || []
                );

            } catch (err) {

                console.error("AI forecast error:", err);

                setError(
                    "Unable to load AI forecast data. Please check that the backend is running."
                );

            } finally {

                setLoading(false);

            }

        };

        fetchAIData();

    }, []);


    // ==========================================
    // RUN AI FORECAST
    // ==========================================

    const handleRunAI = async () => {

        try {

            // Prevent multiple AI runs at the same time.
            if (runningAI) return;

            setRunningAI(true);
            setError("");

            // Start AI forecasting and wait for Python
            // to completely finish.
            const response = await fetch(
                `${API_BASE_URL}/api/forecasts/run`,
                {
                    method: "POST",
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "AI forecast failed."
                );
            }

            // Fetch the newly generated forecast data.
            const [
                forecastResponse,
                recommendationResponse
            ] = await Promise.all([
                fetch(`${API_BASE_URL}/api/forecasts`),
                fetch(
                    `${API_BASE_URL}/api/forecasts/recommendations`
                )
            ]);

            if (
                !forecastResponse.ok ||
                !recommendationResponse.ok
            ) {
                throw new Error(
                    "AI completed, but updated forecast data could not be loaded."
                );
            }

            const newForecasts =
                await forecastResponse.json();

            const newRecommendations =
                await recommendationResponse.json();

            // Update the page with the newly generated AI results.
            setForecasts(newForecasts.data || []);
            setRecommendations(
                newRecommendations.data || []
            );

        } catch (err) {

            console.error(
                "Error running AI forecast:",
                err
            );

            setError(
                err.message ||
                "Failed to run AI forecast."
            );

        } finally {

            setRunningAI(false);

        }

    };


    // ==========================================
    // DEFAULT PRODUCT
    // ==========================================

    useEffect(() => {

        if (!selectedProduct && products.length > 0) {

            setSelectedProduct(
                String(products[0].product_id)
            );

        }

    }, [products, selectedProduct]);


    // ==========================================
    // SELECTED PRODUCT
    // ==========================================

    const selectedProductData = useMemo(() => {

        if (!selectedProduct) {
            return null;
        }

        return (
            products.find(
                (product) =>
                    String(product.product_id) === selectedProduct
            ) || null
        );

    }, [products, selectedProduct]);


    // ==========================================
    // SELECTED PRODUCT FORECAST
    // ==========================================

    const selectedForecasts = useMemo(() => {

        if (!selectedProduct) {
            return [];
        }

        return forecasts
            .filter(
                (item) =>
                    String(item.product_id) === selectedProduct
            )
            .sort(
                (a, b) =>
                    new Date(a.forecast_date) -
                    new Date(b.forecast_date)
            );

    }, [forecasts, selectedProduct]);


    // ==========================================
    // SELECTED PRODUCT RECOMMENDATION
    // ==========================================

    const selectedRecommendation = useMemo(() => {

        if (!selectedProduct) {
            return null;
        }

        return (
            recommendations.find(
                (item) =>
                    String(item.product_id) === selectedProduct
            ) || null
        );

    }, [recommendations, selectedProduct]);


    // ==========================================
    // SUMMARY NUMBERS
    // ==========================================

    const productsAnalyzed = recommendations.length;

    const reorderRecommended = recommendations.filter(
        (item) =>
            item.stock_status === "REORDER RECOMMENDED"
    ).length;

    const monitorItems = recommendations.filter(
        (item) =>
            item.stock_status === "MONITOR"
    ).length;

    const moderateConfidence = recommendations.filter(
        (item) =>
            item.forecast_confidence === "MODERATE"
    ).length;


    // ==========================================
    // LOADING STATE
    // ==========================================

    if (loading) {

        return (
            <div className="forecast-page">

                <div className="forecast-loading">

                    <div className="forecast-loading-icon">
                        ✦
                    </div>

                    <h2>
                        AI Engine Analyzing Inventory
                    </h2>

                    <p>
                        Loading demand forecasts and inventory recommendations...
                    </p>

                </div>

            </div>
        );

    }


    // ==========================================
    // ERROR STATE
    // ==========================================

    if (error) {

        return (
            <div className="forecast-page">

                <div className="forecast-error">

                    <div className="forecast-error-icon">
                        !
                    </div>

                    <h2>
                        AI Forecast Unavailable
                    </h2>

                    <p>
                        {error}
                    </p>

                </div>

            </div>
        );

    }


    // ==========================================
    // MAIN PAGE
    // ==========================================

    return (

        <div className="forecast-page">


            {/* ==========================================
                AI PAGE HEADER
            ========================================== */}

            <div className="forecast-page-header">

                <div>

                    <div className="forecast-eyebrow">
                        <span className="forecast-ai-dot"></span>
                        AI ENGINE ACTIVE
                    </div>

                    <h1>
                        AI Demand Intelligence
                    </h1>

                    <p>
                        Predict future demand, analyze inventory risk,
                        and make smarter replenishment decisions.
                    </p>

                </div>

                <div className="forecast-header-actions">

                    <button
                        type="button"
                        className="forecast-run-ai-button"
                        onClick={handleRunAI}
                        disabled={runningAI}
                    >
                        <span className="forecast-run-ai-icon">
                            ✦
                        </span>

                        {runningAI
                            ? "Running AI..."
                            : "Run AI Forecast"
                        }
                    </button>

                    <div className="forecast-engine-status">

                        <div className="forecast-engine-icon">
                            ✦
                        </div>

                        <div>

                            <strong>
                                Prediction Engine
                            </strong>

                            <span>
                                Linear Regression
                            </span>

                        </div>

                    </div>

                </div>

            </div>


            {/* ==========================================
                AI SUMMARY CARDS
            ========================================== */}

            <div className="forecast-summary-grid">

                <div className="forecast-summary-card">

                    <div className="forecast-summary-label">
                        PRODUCTS ANALYZED
                    </div>

                    <div className="forecast-summary-value">
                        {productsAnalyzed}
                    </div>

                    <div className="forecast-summary-description">
                        Products with sufficient sales history
                    </div>

                </div>


                <div className="forecast-summary-card">

                    <div className="forecast-summary-label">
                        FORECAST HORIZON
                    </div>

                    <div className="forecast-summary-value">
                        7 Days
                    </div>

                    <div className="forecast-summary-description">
                        Future demand prediction window
                    </div>

                </div>


                <div className="forecast-summary-card">

                    <div className="forecast-summary-label">
                        REORDER REQUIRED
                    </div>

                    <div className="forecast-summary-value">
                        {reorderRecommended}
                    </div>

                    <div className="forecast-summary-description">
                        AI recommended replenishment
                    </div>

                </div>


                <div className="forecast-summary-card">

                    <div className="forecast-summary-label">
                        MODERATE CONFIDENCE
                    </div>

                    <div className="forecast-summary-value">
                        {moderateConfidence}
                    </div>

                    <div className="forecast-summary-description">
                        Predictions requiring normal monitoring
                    </div>

                </div>

            </div>


            {/* ==========================================
                AI DECISION CENTER
            ========================================== */}

            <div className="forecast-ai-decision">

                <div className="forecast-ai-decision-header">

                    <div>

                        <div className="forecast-ai-label">
                            ✦ AI DECISION CENTER
                        </div>

                        <h2>
                            Inventory Intelligence
                        </h2>

                        <p>
                            AI analysis of expected demand and current stock position.
                        </p>

                    </div>


                    {/* PRODUCT SELECTOR */}

                    <select
                        value={selectedProduct}
                        onChange={(e) =>
                            setSelectedProduct(e.target.value)
                        }
                        className="forecast-product-select"
                    >

                        {products.map((product) => (

                            <option
                                key={product.product_id}
                                value={product.product_id}
                            >
                                {product.product_name}
                            </option>

                        ))}

                    </select>

                </div>


                {/* ==========================================
                    PRODUCT WITH SUFFICIENT HISTORY
                ========================================== */}

                {selectedRecommendation && (

                    <>

                        {/* AI PRODUCT INFORMATION */}

                        <div className="forecast-ai-product">

                            <div>

                                <span className="forecast-ai-small-label">
                                    ANALYZED PRODUCT
                                </span>

                                <h3>
                                    {selectedRecommendation.product_name}
                                </h3>

                                <span className="forecast-category">
                                    {selectedRecommendation.category_name}
                                </span>

                            </div>


                            <div className="forecast-confidence">

                                <span>
                                    FORECAST CONFIDENCE
                                </span>

                                <strong>
                                    {selectedRecommendation.forecast_confidence}
                                </strong>

                            </div>

                        </div>


                        {/* AI METRICS */}

                        <div className="forecast-ai-metrics">

                            <div className="forecast-ai-metric">

                                <span>
                                    CURRENT STOCK
                                </span>

                                <strong>
                                    {selectedRecommendation.current_stock}
                                </strong>

                                <small>
                                    units available
                                </small>

                            </div>


                            <div className="forecast-ai-metric">

                                <span>
                                    7-DAY AI FORECAST
                                </span>

                                <strong>
                                    {Number(
                                        selectedRecommendation.forecast_7_days
                                    ).toFixed(2)}
                                </strong>

                                <small>
                                    units expected
                                </small>

                            </div>


                            <div className="forecast-ai-metric">

                                <span>
                                    SAFETY STOCK
                                </span>

                                <strong>
                                    {Number(
                                        selectedRecommendation.safety_stock
                                    ).toFixed(2)}
                                </strong>

                                <small>
                                    protection buffer
                                </small>

                            </div>


                            <div className="forecast-ai-metric">

                                <span>
                                    RECOMMENDED LEVEL
                                </span>

                                <strong>
                                    {Number(
                                        selectedRecommendation.recommended_stock_level
                                    ).toFixed(2)}
                                </strong>

                                <small>
                                    target inventory
                                </small>

                            </div>

                        </div>


                        {/* AI RECOMMENDATION */}

                        <div className="forecast-ai-recommendation">

                            <div className="forecast-recommendation-icon">
                                ✦
                            </div>

                            <div>

                                <span>
                                    AI RECOMMENDATION
                                </span>

                                <h3>
                                    {selectedRecommendation.stock_status}
                                </h3>

                                <p>

                                    {selectedRecommendation.recommended_reorder > 0

                                        ? `The AI recommends ordering ${selectedRecommendation.recommended_reorder} additional units.`

                                        : "Current inventory is sufficient to cover the predicted demand and safety stock requirement."
                                    }

                                </p>

                            </div>

                        </div>

                    </>

                )}


                {/* ==========================================
                    INSUFFICIENT HISTORY STATE
                ========================================== */}

                {!selectedRecommendation && selectedProductData && (

                    <div className="forecast-insufficient-history">

                        <div className="forecast-insufficient-icon">
                            ⚠
                        </div>

                        <div className="forecast-insufficient-content">

                            <span className="forecast-ai-label">
                                AI FORECAST UNAVAILABLE
                            </span>

                            <h2>
                                Not Enough Historical Data
                            </h2>

                            <p>
                                This product does not have enough historical
                                sales data to generate a reliable demand forecast.
                            </p>

                            <div className="forecast-history-requirement">

                                <span>
                                    MINIMUM REQUIRED
                                </span>

                                <strong>
                                    5 historical demand records
                                </strong>

                            </div>

                            <p>
                                Continue recording sales for this product
                                to enable AI demand forecasting.
                            </p>

                        </div>

                    </div>

                )}

            </div>


            {/* ==========================================
                AI DECISION PIPELINE
            ========================================== */}

            <div className="forecast-intelligence-card">

                <div className="forecast-section-header">

                    <div>

                        <div className="forecast-section-eyebrow">
                            ✦ HOW THE AI THINKS
                        </div>

                        <h2>
                            Intelligent Replenishment Pipeline
                        </h2>

                        <p>
                            The system transforms historical sales data into an actionable inventory decision.
                        </p>

                    </div>

                </div>


                <div className="forecast-ai-pipeline">

                    <div className="forecast-pipeline-step">

                        <div className="forecast-pipeline-number">
                            01
                        </div>

                        <strong>
                            Historical Sales
                        </strong>

                        <span>
                            Sales transactions
                        </span>

                    </div>


                    <div className="forecast-pipeline-arrow">
                        →
                    </div>


                    <div className="forecast-pipeline-step">

                        <div className="forecast-pipeline-number">
                            02
                        </div>

                        <strong>
                            Demand Analysis
                        </strong>

                        <span>
                            Patterns & variability
                        </span>

                    </div>


                    <div className="forecast-pipeline-arrow">
                        →
                    </div>


                    <div className="forecast-pipeline-step">

                        <div className="forecast-pipeline-number">
                            03
                        </div>

                        <strong>
                            AI Forecast
                        </strong>

                        <span>
                            Linear Regression
                        </span>

                    </div>


                    <div className="forecast-pipeline-arrow">
                        →
                    </div>


                    <div className="forecast-pipeline-step">

                        <div className="forecast-pipeline-number">
                            04
                        </div>

                        <strong>
                            Safety Stock
                        </strong>

                        <span>
                            Risk protection
                        </span>

                    </div>


                    <div className="forecast-pipeline-arrow">
                        →
                    </div>


                    <div className="forecast-pipeline-step">

                        <div className="forecast-pipeline-number">
                            05
                        </div>

                        <strong>
                            AI Decision
                        </strong>

                        <span>
                            Reorder recommendation
                        </span>

                    </div>

                </div>


                <div className="forecast-formula">

                    <span>
                        AI REORDER LOGIC
                    </span>

                    <strong>
                        Recommended Reorder = Forecasted Demand + Safety Stock − Current Stock
                    </strong>

                </div>

            </div>


            {/* ==========================================
                DAILY FORECAST
            ========================================== */}

            <div className="forecast-daily-card">

                <div className="forecast-section-header">

                    <div>

                        <div className="forecast-section-eyebrow">
                            ✦ DEMAND PREDICTION
                        </div>

                        <h2>
                            7-Day AI Forecast
                        </h2>

                        <p>
                            Daily predicted demand generated by the machine learning model.
                        </p>

                    </div>

                </div>


                <div className="forecast-daily-header">

                    <div>

                        <span>
                            SELECT PRODUCT
                        </span>

                        <select
                            value={selectedProduct}
                            onChange={(e) =>
                                setSelectedProduct(e.target.value)
                            }
                            className="forecast-product-select"
                        >

                            {products.map((product) => (

                                <option
                                    key={product.product_id}
                                    value={product.product_id}
                                >
                                    {product.product_name}
                                </option>

                            ))}

                        </select>

                    </div>


                    <div className="forecast-model-badge">

                        <span>
                            MODEL
                        </span>

                        <strong>
                            Linear Regression
                        </strong>

                    </div>

                </div>


                {/* ==========================================
                    FORECAST RESULTS
                ========================================== */}

                {selectedForecasts.length > 0 ? (

                    <div className="forecast-prediction-grid">

                        {selectedForecasts.map((forecast) => (

                            <div
                                className="forecast-prediction-item"
                                key={forecast.forecast_id}
                            >

                                <span>
                                    {forecast.forecast_date}
                                </span>

                                <strong>
                                    {Number(
                                        forecast.predicted_demand
                                    ).toFixed(2)}
                                </strong>

                                <small>
                                    units
                                </small>

                            </div>

                        ))}

                    </div>

                ) : (

                    <div className="forecast-no-prediction">

                        <div className="forecast-no-prediction-icon">
                            ⚠
                        </div>

                        <h3>
                            AI Forecast Unavailable
                        </h3>

                        <p>
                            There are not enough historical sales records
                            for this product to generate a reliable forecast.
                        </p>

                        <span>
                            Minimum required: 5 historical demand records
                        </span>

                    </div>

                )}

            </div>


            {/* ==========================================
                RECOMMENDATION TABLE
            ========================================== */}

            <div className="forecast-recommendations-card">

                <div className="forecast-section-header">

                    <div>

                        <div className="forecast-section-eyebrow">
                            ✦ INVENTORY RISK ANALYSIS
                        </div>

                        <h2>
                            AI Recommendations
                        </h2>

                        <p>
                            Inventory decisions generated from forecasted demand and current stock.
                        </p>

                    </div>

                </div>


                <div className="forecast-table-wrapper">

                    <table className="forecast-table">

                        <thead>

                            <tr>

                                <th>
                                    PRODUCT
                                </th>

                                <th>
                                    CATEGORY
                                </th>

                                <th>
                                    CURRENT STOCK
                                </th>

                                <th>
                                    7-DAY FORECAST
                                </th>

                                <th>
                                    SAFETY STOCK
                                </th>

                                <th>
                                    RECOMMENDED LEVEL
                                </th>

                                <th>
                                    REORDER
                                </th>

                                <th>
                                    CONFIDENCE
                                </th>

                                <th>
                                    AI DECISION
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {recommendations.map((item) => (

                                <tr key={item.recommendation_id}>

                                    <td>

                                        <strong>
                                            {item.product_name}
                                        </strong>

                                    </td>

                                    <td>
                                        {item.category_name}
                                    </td>

                                    <td>
                                        {item.current_stock}
                                    </td>

                                    <td>
                                        {Number(
                                            item.forecast_7_days
                                        ).toFixed(2)}
                                    </td>

                                    <td>
                                        {Number(
                                            item.safety_stock
                                        ).toFixed(2)}
                                    </td>

                                    <td>
                                        {Number(
                                            item.recommended_stock_level
                                        ).toFixed(2)}
                                    </td>

                                    <td>

                                        <strong>
                                            {item.recommended_reorder}
                                        </strong>

                                    </td>

                                    <td>

                                        <span
                                            className={`forecast-confidence forecast-confidence-${item.forecast_confidence.toLowerCase()}`}
                                        >
                                            {item.forecast_confidence}
                                        </span>

                                    </td>

                                    <td>

                                        <span
                                            className={`forecast-status forecast-status-${item.stock_status
                                                .toLowerCase()
                                                .replaceAll(" ", "-")}`}
                                        >
                                            {item.stock_status}
                                        </span>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>
    );
}

export default Forecast;
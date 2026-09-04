import { useEffect, useState } from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";


function Dashboard() {
    const [totalProducts, setTotalProducts] = useState(0);
    const [totalStock, setTotalStock] = useState(0);
    const [totalSales, setTotalSales] = useState(0);
    const [salesTrend, setSalesTrend] = useState([]);
    const [totalPurchases, setTotalPurchases] = useState(0);
    const [lowStockItems, setLowStockItems] = useState(0);
    const [outOfStockItems, setOutOfStockItems] = useState(0);
    const [healthyItems, setHealthyItems] = useState(0);

    useEffect(() => {
        // ==============================
        // FETCH PRODUCTS
        // ==============================
        fetch("http://localhost:5000/api/products")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch products.");
                }

                return response.json();
            })
            .then((result) => {
                if (result.success) {
                    setTotalProducts(result.data.length);

                    const stockTotal = result.data.reduce(
                        (total, product) =>
                            total + Number(product.current_stock || 0),
                        0
                    );

                    setTotalStock(stockTotal);

                    const lowStockTotal = result.data.filter(
                        (product) =>
                            Number(product.current_stock) > 0 &&
                            Number(product.current_stock) <=
                            Number(product.reorder_level)
                    ).length;

                    setLowStockItems(lowStockTotal);

                    const outOfStockTotal = result.data.filter(
                        (product) =>
                            Number(product.current_stock) === 0
                    ).length;

                    setOutOfStockItems(outOfStockTotal);

                    const healthyTotal = result.data.length - lowStockTotal - outOfStockTotal;

                    setHealthyItems(healthyTotal);
                } else {
                    throw new Error(
                        result.message || "Failed to fetch products."
                    );
                }
            })
            .catch((error) => {
                console.error(
                    "Error fetching dashboard products:",
                    error
                );
            });

        // ==============================
        // FETCH SALES
        // ==============================
        fetch("http://localhost:5000/api/sales")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch sales.");
                }

                return response.json();
            })
            .then((result) => {
               if (result.success) {

    const salesTotal = result.data.reduce(
    (total, sale) =>
        total +
        Number(sale.quantity || 0) *
        Number(sale.sale_price || 0),
    0
);

    setTotalSales(salesTotal);


    const dailySales = {};

    result.data.forEach((sale) => {

        const date = new Date(sale.sale_date);

        const dateKey = date.toISOString().split("T")[0];

        if (!dailySales[dateKey]) {
            dailySales[dateKey] = 0;
        }

        dailySales[dateKey] +=
    Number(sale.quantity || 0) *
    Number(sale.sale_price || 0);

    });


    const trendData = Object.entries(dailySales)
        .sort(([dateA], [dateB]) =>
            dateA.localeCompare(dateB)
        )
        .map(([date, amount]) => {

            const formattedDate = new Date(
                `${date}T00:00:00`
            ).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
            });

            return {
                date: formattedDate,
                sales: amount,
            };

        });


    setSalesTrend(trendData);
    console.log("Sales Trend Data:", trendData);
}
                else {
                    throw new Error(
                        result.message || "Failed to fetch sales."
                    );
                }
            })
            .catch((error) => {
                console.error(
                    "Error fetching dashboard sales:",
                    error
                );
            });

        // ==============================
        // FETCH PURCHASES
        // ==============================
        fetch("http://localhost:5000/api/purchases")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch purchases.");
                }

                return response.json();
            })
            .then((result) => {
                if (result.success) {
                    const purchasesTotal = result.data.reduce(
    (total, purchase) =>
        total +
        Number(purchase.quantity || 0) *
        Number(purchase.purchase_price || 0),
    0
);

                    setTotalPurchases(purchasesTotal);
                } else {
                    throw new Error(
                        result.message || "Failed to fetch purchases."
                    );
                }
            })
            .catch((error) => {
                console.error(
                    "Error fetching dashboard purchases:",
                    error
                );
            });
    }, []);

    return (
        <div className="dashboard-page">

            {/* ==============================
                DASHBOARD HEADER
            ============================== */}
            <div className="dashboard-header">

                <div>
                    <h1>Dashboard</h1>

                    <p>
                        Overview of your inventory system
                    </p>
                </div>

            </div>


{/* ==============================
    KPI CARDS
============================== */}

            <div className="dashboard-kpi-grid">

                {/* Total Products */}
                <div className="dashboard-kpi-card">

                    <div className="dashboard-kpi-content">

                        <span className="dashboard-kpi-label">
                            Total Products
                        </span>

                        <strong className="dashboard-kpi-value">
                            {totalProducts}
                        </strong>

                    </div>

                </div>


                {/* Total Current Stock */}
                <div className="dashboard-kpi-card">

                    <div className="dashboard-kpi-content">

                        <span className="dashboard-kpi-label">
                            Total Current Stock
                        </span>

                        <strong className="dashboard-kpi-value">
                            {totalStock}
                        </strong>

                    </div>

                </div>


                {/* Total Sales */}
                <div className="dashboard-kpi-card">

                    <div className="dashboard-kpi-content">

                        <span className="dashboard-kpi-label">
                            Total Sales
                        </span>

                        <strong className="dashboard-kpi-value">
                            ₹{totalSales.toFixed(2)}
                        </strong>

                    </div>

                </div>


                {/* Total Purchases */}
                <div className="dashboard-kpi-card">

                    <div className="dashboard-kpi-content">

                        <span className="dashboard-kpi-label">
                            Total Purchases
                        </span>

                        <strong className="dashboard-kpi-value">
                            ₹{totalPurchases.toFixed(2)}
                        </strong>

                    </div>

                </div>


                {/* Low Stock */}
                <div className="dashboard-kpi-card">

                    <div className="dashboard-kpi-content">

                        <span className="dashboard-kpi-label">
                            Low Stock Items
                        </span>

                        <strong className="dashboard-kpi-value">
                            {lowStockItems}
                        </strong>

                    </div>

                </div>


                {/* Out of Stock */}
                <div className="dashboard-kpi-card">

                    <div className="dashboard-kpi-content">

                        <span className="dashboard-kpi-label">
                            Out of Stock
                        </span>

                        <strong className="dashboard-kpi-value">
                            {outOfStockItems}
                        </strong>

                    </div>

                </div>

            </div>


{/* ==============================
    INVENTORY HEALTH
============================== */}

            <div className="dashboard-health-card">

                <div className="dashboard-health-content">

                    <div>

                        <span className="dashboard-health-label">
                            Inventory Health
                        </span>

                        <p className="dashboard-health-text">
                            {healthyItems} healthy · {lowStockItems} low stock ·{" "}
                            {outOfStockItems} out of stock
                        </p>

                    </div>

                    <strong className="dashboard-health-value">
                        {totalProducts > 0
                            ? Math.round(
                                (healthyItems / totalProducts) * 100
                            )
                            : 0}
                        %
                    </strong>

                </div>


                <div className="dashboard-health-bar">

                    <div
                        className="dashboard-health-progress"
                        style={{
                            width:
                                totalProducts > 0
                                    ? `${(healthyItems / totalProducts) * 100}%`
                                    : "0%",
                        }}
                    ></div>

                </div>

            </div>

{/* ==============================
    SALES TREND
============================== */}

<div className="dashboard-chart-card">

    <div className="dashboard-chart-header">

        <div>
            <span className="dashboard-chart-title">
                Sales Trend
            </span>

            <p className="dashboard-chart-subtitle">
                Sales performance over time
            </p>
        </div>

    </div>


    <div className="dashboard-chart-container">

        <ResponsiveContainer width="100%" height={300}>

            <LineChart data={salesTrend}>

                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
    dataKey="date"
    padding={{ left: 10, right: 30 }}
/>

                <YAxis
    domain={["auto", "auto"]}
    padding={{ top: 20, bottom: 10 }}
/>

                <Tooltip
                    formatter={(value) => [
                        `₹${Number(value).toFixed(2)}`,
                        "Sales",
                    ]}
                />

                <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{ r: 7 }}
                    activeDot={{ r: 8 }}
                />

            </LineChart>

        </ResponsiveContainer>

    </div>

</div>
        </div>
    );
}

export default Dashboard;
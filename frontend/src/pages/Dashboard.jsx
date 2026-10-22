import { useEffect, useState } from "react";
import {
    ResponsiveContainer,
    ComposedChart,
    Line,
    Area,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    PieChart,
    Pie,
    Cell
} from "recharts";
import { API_BASE_URL } from "../config/api";

// ==========================================
// DYNAMIC CATEGORY COLOR
// Generates distinct colors with a strong
// light-to-dark gradient effect
// ==========================================
const getCategoryColor = (index) => {

    // Golden-angle spacing keeps category
    // colors visually separated.
    const hue =
        (210 + index * 137.508) % 360;

    return {
        light: `hsl(${hue}, 85%, 68%)`,
        base: `hsl(${hue}, 75%, 50%)`,
        dark: `hsl(${hue}, 70%, 34%)`,
    };
};

function Dashboard() {
    const [totalProducts, setTotalProducts] = useState(0);
    const [totalStock, setTotalStock] = useState(0);
    const [totalSales, setTotalSales] = useState(0);
    const [salesTrend, setSalesTrend] = useState([]);
    const [totalPurchases, setTotalPurchases] = useState(0);
    const [lowStockItems, setLowStockItems] = useState(0);
    const [outOfStockItems, setOutOfStockItems] = useState(0);
    const [healthyItems, setHealthyItems] = useState(0);
    const [salesTrendPercentage, setSalesTrendPercentage] = useState(0);
    const [purchaseTrendPercentage, setPurchaseTrendPercentage] = useState(0);
    const [purchaseTrend, setPurchaseTrend] = useState([]);
    const [stockTrend, setStockTrend] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [categoryStockData, setCategoryStockData] = useState([]);
    const [lowStockTrend, setLowStockTrend] = useState([]);
    const [outOfStockTrend, setOutOfStockTrend] = useState([]);
    const [recentTransactions, setRecentTransactions] = useState([]);

    useEffect(() => {
        // ==============================
        // FETCH PRODUCTS
        // ==============================
        fetch(`${API_BASE_URL}/api/products`)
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

                    const stockTrendData = result.data.map((product) => ({
                        product: product.product_name,
                        stock: Number(product.current_stock || 0),
                    }));

                    setStockTrend(stockTrendData);

                    const stockByCategory = {};
                    
                    result.data.forEach((product) => {
                        const category = product.category_name || "Uncategorized";
                        
                        if (!stockByCategory[category]) {
                            stockByCategory[category] = 0;
                        }
                        
                        stockByCategory[category] += Number(
                            product.current_stock || 0
                        );
                    });
                    
                   const categoryStockChartData = Object.entries(stockByCategory).map(
                    ([category, stock]) => ({
                        category,
                        stock,
                    })
                );
                    
                    setCategoryStockData(categoryStockChartData);

                    const lowStockTotal = result.data.filter(
                        (product) =>
                            Number(product.current_stock) > 0 &&
                            Number(product.current_stock) <=
                            Number(product.reorder_level)
                    ).length;

                    setLowStockItems(lowStockTotal);

                    const lowStockData = result.data
                    .filter(
                        (product) =>
                            Number(product.current_stock) > 0 &&
                        Number(product.current_stock) <=
                        Number(product.reorder_level)
                    )
                    .map((product) => ({
                        product: product.product_name,
                        stock: Number(product.current_stock || 0),
                        reorder: Number(product.reorder_level || 0),
                    }));
                    
                    setLowStockTrend(lowStockData);

                    const outOfStockTotal = result.data.filter(
                        (product) =>
                            Number(product.current_stock) === 0
                    ).length;

                    setOutOfStockItems(outOfStockTotal);

                    const outOfStockData = result.data
                    .filter(
                        (product) =>
                            Number(product.current_stock) === 0
                    )
                    .map((product) => ({
                        product: product.product_name,
                        price: Number(product.price || 0),
                    }));
                    
                    setOutOfStockTrend(outOfStockData);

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
// FETCH RECENT TRANSACTIONS
// ==============================
fetch(`${API_BASE_URL}/api/inventory/transactions`)
    .then((response) => {
        if (!response.ok) {
            throw new Error("Failed to fetch inventory transactions.");
        }

        return response.json();
    })
    .then((result) => {
        if (result.success) {
            setRecentTransactions(result.data.slice(0, 5));
        } else {
            throw new Error(
                result.message || "Failed to fetch inventory transactions."
            );
        }
    })
    .catch((error) => {
        console.error(
            "Error fetching dashboard transactions:",
            error
        );
    });            

// ==============================
// FETCH CATEGORIES
// ==============================
fetch(`${API_BASE_URL}/api/categories`)
    .then((response) => {
        if (!response.ok) {
            throw new Error("Failed to fetch categories.");
        }

        return response.json();
    })
    .then((result) => {
        if (result.success) {
            setCategoryData(result.data);
        } else {
            throw new Error(
                result.message || "Failed to fetch categories."
            );
        }
    })
    .catch((error) => {
        console.error(
            "Error fetching dashboard categories:",
            error
        );
    });
// ==============================
// FETCH SALES
// ==============================
fetch(`${API_BASE_URL}/api/sales`)
    .then((response) => {
        if (!response.ok) {
            throw new Error("Failed to fetch sales.");
        }

        return response.json();
    })
    .then((result) => {

        if (result.success) {

            // ==============================
            // TOTAL SALES
            // ==============================
            const salesTotal = result.data.reduce(
                (total, sale) =>
                    total +
                    Number(sale.quantity || 0) *
                    Number(sale.sale_price || 0),
                0
            );

            setTotalSales(salesTotal);


            // ==============================
            // SALES TREND
            // Compare latest available date
            // with previous available date
            // ==============================
            const salesByDate = {};

            result.data.forEach((sale) => {

                const date = sale.sale_date;

                if (!date) {
                    return;
                }

                const amount =
                    Number(sale.quantity || 0) *
                    Number(sale.sale_price || 0);

                if (!salesByDate[date]) {
                    salesByDate[date] = 0;
                }

                salesByDate[date] += amount;
            });


            const sortedSalesDates =
                Object.keys(salesByDate).sort();


            if (sortedSalesDates.length >= 2) {

                const latestDate =
                    sortedSalesDates[
                        sortedSalesDates.length - 1
                    ];

                const previousDate =
                    sortedSalesDates[
                        sortedSalesDates.length - 2
                    ];


                const latestSales =
                    salesByDate[latestDate];

                const previousSales =
                    salesByDate[previousDate];


                if (previousSales > 0) {

                    const percentage =
                        ((latestSales - previousSales) /
                            previousSales) *
                        100;

                    setSalesTrendPercentage(
                        Number(percentage.toFixed(1))
                    );

                    console.log("Sales Trend Percentage:", percentage);
                }
            }


            // ==============================
// WEEKLY SALES FOR CHART
// Groups all sales into weekly totals
// so the 3-month trend stays clean.
// ==============================
const weeklySales = {};

result.data.forEach((sale) => {

    if (!sale.sale_date) {
        return;
    }

    const date = new Date(sale.sale_date);

    // Find Monday of the current week
    const day = date.getDay();

    const diff =
        day === 0
            ? -6
            : 1 - day;

    const weekStart = new Date(date);

    weekStart.setDate(
        date.getDate() + diff
    );

    weekStart.setHours(0, 0, 0, 0);

    const weekKey =
        weekStart.toISOString().split("T")[0];

    const amount =
        Number(sale.quantity || 0) *
        Number(sale.sale_price || 0);

    if (!weeklySales[weekKey]) {
        weeklySales[weekKey] = 0;
    }

    weeklySales[weekKey] += amount;
});


// ==============================
// FORMAT WEEKLY SALES TREND
// ==============================
const trendData =
    Object.entries(weeklySales)
        .sort(
            ([dateA], [dateB]) =>
                dateA.localeCompare(dateB)
        )
        .map(([date, amount]) => {

            const formattedDate =
                new Date(
                    `${date}T00:00:00`
                ).toLocaleDateString(
                    "en-IN",
                    {
                        day: "2-digit",
                        month: "short",
                    }
                );

            return {
                date: formattedDate,
                sales: amount,
            };
        });

setSalesTrend(trendData);

console.log(
    "Weekly Sales Trend Data:",
    trendData
);

            console.log(
                "Sales Trend Data:",
                trendData
            );

        } else {

            throw new Error(
                result.message ||
                "Failed to fetch sales."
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
fetch(`${API_BASE_URL}/api/purchases`)
    .then((response) => {
        if (!response.ok) {
            throw new Error("Failed to fetch purchases.");
        }

        return response.json();
    })
    .then((result) => {

        if (result.success) {

            // ==============================
            // TOTAL PURCHASES
            // ==============================
            const purchasesTotal = result.data.reduce(
                (total, purchase) =>
                    total +
                    Number(purchase.quantity || 0) *
                    Number(purchase.purchase_price || 0),
                0
            );

            setTotalPurchases(purchasesTotal);


            // ==============================
// WEEKLY PURCHASE TREND
// Groups all purchases by week
// ==============================

const purchasesByWeek = {};

result.data.forEach((purchase) => {

    const date = new Date(purchase.purchase_date);

    if (isNaN(date.getTime())) {
        return;
    }

    const amount =
        Number(purchase.quantity || 0) *
        Number(purchase.purchase_price || 0);

    // Find Monday of the current week.
    const day = date.getDay();

    const difference =
        day === 0
            ? -6
            : 1 - day;

    const weekStart = new Date(date);

    weekStart.setDate(
        date.getDate() + difference
    );

    const weekKey =
        weekStart.toISOString().split("T")[0];

    if (!purchasesByWeek[weekKey]) {
        purchasesByWeek[weekKey] = 0;
    }

    purchasesByWeek[weekKey] += amount;
});


// ==============================
// FORMAT WEEKLY PURCHASE DATA
// ==============================

const purchaseTrendData =
    Object.entries(purchasesByWeek)
        .sort(
            ([weekA], [weekB]) =>
                weekA.localeCompare(weekB)
        )
        .map(([weekStart, amount]) => {

            const formattedDate =
                new Date(
                    `${weekStart}T00:00:00`
                ).toLocaleDateString(
                    "en-IN",
                    {
                        day: "2-digit",
                        month: "short",
                    }
                );

            return {
                date: formattedDate,
                purchases: amount,
            };
        });


setPurchaseTrend(purchaseTrendData);

console.log(
    "WEEKLY PURCHASE GRAPH DATA:",
    purchaseTrendData
);


            // ==============================
            // PURCHASE TREND PERCENTAGE
            // Compare latest purchase date
            // with previous purchase date
            // ==============================
            if (purchaseTrendData.length >= 2) {

                const latestPurchases =
                    purchaseTrendData[
                        purchaseTrendData.length - 1
                    ].purchases;

                const previousPurchases =
                    purchaseTrendData[
                        purchaseTrendData.length - 2
                    ].purchases;


                console.log(
                    "Latest Purchases:",
                    latestPurchases,
                    "Previous Purchases:",
                    previousPurchases
                );


                if (previousPurchases > 0) {

                    const percentage =
                        ((latestPurchases - previousPurchases) /
                            previousPurchases) *
                        100;

                    setPurchaseTrendPercentage(
                        Number(percentage.toFixed(1))
                    );

                    console.log(
                        "Purchase Trend Percentage:",
                        percentage
                    );
                }
            }

        } else {

            throw new Error(
                result.message ||
                "Failed to fetch purchases."
            );
        }

    })
    .catch((error) => {

        console.error(
            "Error fetching dashboard purchases:",
            error
        );

    });    }, []);

    return (
        <div className="dashboard-page">

            

            {/* ==============================
                DASHBOARD HEADER
            ============================== */}
            <div className="dashboard-header">

                <h1>Overview</h1>
                <p>Monitor your inventory, sales, purchases and stock levels</p>

            </div>


{/* ==============================
    KPI CARDS
============================== */}

<div className="dashboard-kpi-grid">

    {/* Total Products */}
    <div className="dashboard-kpi-card dashboard-products-card">

        <div className="dashboard-kpi-icon products-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
        </div>

        <div className="dashboard-kpi-content">

            <span className="dashboard-kpi-label">
                Total Products
            </span>

            <strong className="dashboard-kpi-value">
                {totalProducts}
            </strong>

        </div>

        <div className="dashboard-products-visual">
    <svg viewBox="0 0 180 80" preserveAspectRatio="none">
        <defs>
            <linearGradient
                id="productsArea"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
            >
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.30" />
                <stop offset="45%" stopColor="#2563eb" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
            </linearGradient>
        </defs>

        {categoryData.length > 1 && (() => {
            const maxProducts = Math.max(
                ...categoryData.map(item => Number(item.product_count || 0))
            );

            const points = categoryData.map((item, index) => {
                const x =
                    (index / (categoryData.length - 1)) * 180;

                const y =
                    65 -
                    (Number(item.product_count || 0) / maxProducts) * 55;

                return `${x},${y}`;
            });

            const linePath = `M${points.join(" L")}`;

            const areaPath =
                `${linePath} L180,80 L0,80 Z`;

            return (
                <>
                    <path
                        className="products-area"
                        d={areaPath}
                    />

                    <path
                        className="products-line"
                        d={linePath}
                    />
                </>
            );
        })()}
    </svg>
</div>

    </div>


    {/* Total Current Stock */}
    <div className="dashboard-kpi-card dashboard-stock-card">

        <div className="dashboard-kpi-icon stock-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3h18v18H3z" />
                <path d="M7 16V9" />
                <path d="M12 16V6" />
                <path d="M17 16v-4" />
            </svg>
        </div>

        <div className="dashboard-kpi-content">

            <span className="dashboard-kpi-label">
                Total Current Stock
            </span>

            <strong className="dashboard-kpi-value">
                {totalStock}
            </strong>

        </div>

        <div className="dashboard-stock-visual">
    <svg viewBox="0 0 180 80" preserveAspectRatio="none">
        <defs>
            <linearGradient
                id="stockArea"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
            >
                <stop
                    offset="0%"
                    stopColor="#7c3aed"
                    stopOpacity="0.30"
                />

                <stop
                    offset="45%"
                    stopColor="#7c3aed"
                    stopOpacity="0.16"
                />

                <stop
                    offset="100%"
                    stopColor="#7c3aed"
                    stopOpacity="0.02"
                />
            </linearGradient>
        </defs>

        {stockTrend.length > 1 && (() => {

            const maxStock = Math.max(
                ...stockTrend.map(item => item.stock)
            );

            const minStock = Math.min(
                ...stockTrend.map(item => item.stock)
            );

            const range =
                maxStock - minStock || 1;

            const points = stockTrend.map(
                (item, index) => {

                    const x =
                        (index /
                            (stockTrend.length - 1)) *
                        180;

                    const y =
                        65 -
                        ((item.stock - minStock) /
                            range) *
                        55;

                    return `${x},${y}`;
                }
            );

            const linePath =
                `M${points.join(" L")}`;

            const areaPath =
                `${linePath} L180,80 L0,80 Z`;

            return (
                <>
                    <path
                        className="stock-area"
                        d={areaPath}
                    />

                    <path
                        className="stock-line"
                        d={linePath}
                    />
                </>
            );

        })()}
    </svg>
</div>

    </div>


   {/* Total Sales */}
<div className="dashboard-kpi-card dashboard-sales-card">

    <div className="dashboard-kpi-icon sales-icon">
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M6 2l1.5 4h9L18 2" />
            <path d="M4 6h16l-1 16H5L4 6z" />
            <path d="M9 11h6" />
            <path d="M9 15h6" />
        </svg>
    </div>

    <div className="dashboard-kpi-content">

        <span className="dashboard-kpi-label">
            Total Sales
        </span>

        <strong className="dashboard-kpi-value">
            ₹{totalSales.toFixed(2)}
        </strong>

        <span
            className={
                salesTrendPercentage > 0
                    ? "dashboard-kpi-trend trend-up"
                    : salesTrendPercentage < 0
                    ? "dashboard-kpi-trend trend-down"
                    : "dashboard-kpi-trend trend-neutral"
            }
        >
            <span className="dashboard-trend-arrow">
                {salesTrendPercentage > 0
                    ? "↑"
                    : salesTrendPercentage < 0
                    ? "↓"
                    : "→"}
            </span>

            {Math.abs(salesTrendPercentage).toFixed(1)}%
        </span>

    </div>

    <div className="dashboard-sales-visual">
    <svg viewBox="0 0 180 80" preserveAspectRatio="none">
        <defs>
            <linearGradient
    id="salesArea"
    x1="0"
    y1="0"
    x2="0"
    y2="1"
>
    <stop
        offset="0%"
        stopColor="#22c55e"
        stopOpacity="0.30"
    />

    <stop
        offset="45%"
        stopColor="#22c55e"
        stopOpacity="0.16"
    />

    <stop
        offset="100%"
        stopColor="#22c55e"
        stopOpacity="0.02"
    />
</linearGradient>
        </defs>

        {salesTrend.length > 1 && (() => {

            const maxSales = Math.max(
                ...salesTrend.map(item => item.sales)
            );

            const minSales = Math.min(
                ...salesTrend.map(item => item.sales)
            );

            const range = maxSales - minSales || 1;

            const points = salesTrend.map((item, index) => {

                const x =
                    (index / (salesTrend.length - 1)) * 180;

                const y =
                    65 -
                    ((item.sales - minSales) / range) * 55;

                return `${x},${y}`;
            });

            const linePath =
                `M${points.join(" L")}`;

            const areaPath =
                `${linePath} L180,80 L0,80 Z`;

            return (
                <>
                    <path
                        className="sales-area"
                        d={areaPath}
                    />

                    <path
                        className="sales-line"
                        d={linePath}
                    />
                </>
            );

        })()}
    </svg>
</div>
</div>

    {/* Total Purchases */}
    <div className="dashboard-kpi-card dashboard-purchases-card">

        <div className="dashboard-kpi-icon purchases-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3h2l2.4 12h10.2L21 6H6" />
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
            </svg>
        </div>

        <div className="dashboard-kpi-content">

            <span className="dashboard-kpi-label">
                Total Purchases
            </span>

            <strong className="dashboard-kpi-value">
                ₹{totalPurchases.toFixed(2)}
            </strong>

            <span
    className={
        purchaseTrendPercentage > 0
            ? "dashboard-kpi-trend trend-up"
            : purchaseTrendPercentage < 0
            ? "dashboard-kpi-trend trend-down"
            : "dashboard-kpi-trend trend-neutral"
    }
>
    <span className="dashboard-trend-arrow">
        {purchaseTrendPercentage > 0
            ? "↑"
            : purchaseTrendPercentage < 0
            ? "↓"
            : "→"}
    </span>

    {Math.abs(purchaseTrendPercentage).toFixed(1)}%
</span>

        </div>

        <div className="dashboard-purchases-visual">
    <svg viewBox="0 0 180 80" preserveAspectRatio="none">
        <defs>
            <linearGradient
                id="purchaseArea"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
            >
                <stop
                    offset="0%"
                    stopColor="#f97316"
                    stopOpacity="0.30"
                />

                <stop
                    offset="45%"
                    stopColor="#f97316"
                    stopOpacity="0.16"
                />

                <stop
                    offset="100%"
                    stopColor="#f97316"
                    stopOpacity="0.02"
                />
            </linearGradient>
        </defs>

        {purchaseTrend.length > 1 && (() => {

            const maxPurchases = Math.max(
                ...purchaseTrend.map(item => item.purchases)
            );

            const minPurchases = Math.min(
                ...purchaseTrend.map(item => item.purchases)
            );

            const range =
                maxPurchases - minPurchases || 1;

            const points = purchaseTrend.map(
                (item, index) => {

                    const x =
                        (index /
                            (purchaseTrend.length - 1)) *
                        180;

                    const y =
                        65 -
                        ((item.purchases - minPurchases) /
                            range) *
                        55;

                    return `${x},${y}`;
                }
            );

            const linePath =
                `M${points.join(" L")}`;

            const areaPath =
                `${linePath} L180,80 L0,80 Z`;

            return (
                <>
                    <path
                        className="purchase-area"
                        d={areaPath}
                    />

                    <path
                        className="purchase-line"
                        d={linePath}
                    />
                </>
            );

        })()}
    </svg>
</div>

    </div>


    {/* Low Stock */}
    <div className="dashboard-kpi-card dashboard-low-stock-card">

        <div className="dashboard-kpi-icon low-stock-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 9v4" />
                <path d="M12 17h.01" />
                <path d="M10.3 3.6L2.4 17a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0z" />
            </svg>
        </div>

        <div className="dashboard-kpi-content">

            <span className="dashboard-kpi-label">
                Low Stock Items
            </span>

            <strong className="dashboard-kpi-value">
                {lowStockItems}
            </strong>

        </div>

        <div className="dashboard-low-stock-visual">
    <svg
        viewBox="0 0 180 90"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
    >
        {/* Soft inventory shelf */}
        <path
            d="M48 67 H154"
            fill="none"
            stroke="#eab308"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.45"
        />

        <path
            d="M54 67 V31"
            fill="none"
            stroke="#eab308"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.35"
        />

        <path
            d="M148 67 V31"
            fill="none"
            stroke="#eab308"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.35"
        />

        {/* Inventory items */}
        <rect
            x="65"
            y="49"
            width="16"
            height="18"
            rx="3"
            fill="#fef3c7"
            stroke="#eab308"
            strokeWidth="2"
            opacity="0.7"
        />

        <rect
            x="88"
            y="43"
            width="16"
            height="24"
            rx="3"
            fill="#fef3c7"
            stroke="#eab308"
            strokeWidth="2"
            opacity="0.65"
        />

        <rect
            x="111"
            y="53"
            width="16"
            height="14"
            rx="3"
            fill="#fff7d6"
            stroke="#eab308"
            strokeWidth="2"
            opacity="0.55"
        />

        {/* Subtle low-stock indicator */}
        <circle
            cx="143"
            cy="28"
            r="7"
            fill="#f59e0b"
            opacity="0.10"
        />

        <circle
            cx="143"
            cy="28"
            r="3"
            fill="#f59e0b"
            opacity="0.45"
        />
    </svg>
</div>

        <div className="dashboard-low-stock-visual">
    <svg viewBox="0 0 180 80" preserveAspectRatio="none">
        <defs>
            <linearGradient
                id="lowStockArea"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
            >
               <stop offset="0%" stopColor="#eab308" stopOpacity="0.30" />
               <stop offset="45%" stopColor="#eab308" stopOpacity="0.16" />
               <stop offset="100%" stopColor="#eab308" stopOpacity="0.02" />
            </linearGradient>
        </defs>

        {lowStockTrend.length > 1 && (() => {
            const maxStock = Math.max(
                ...lowStockTrend.map(item => item.reorder)
            );

            const points = lowStockTrend.map((item, index) => {
                const x =
                    (index / (lowStockTrend.length - 1)) * 180;

                const y =
                    65 -
                    (item.stock / maxStock) * 55;

                return `${x},${y}`;
            });

            const linePath = `M${points.join(" L")}`;

            const areaPath =
                `${linePath} L180,80 L0,80 Z`;

            return (
                <>
                    <path
                        className="low-stock-area"
                        d={areaPath}
                    />

                    <path
                        className="low-stock-line"
                        d={linePath}
                    />
                </>
            );
        })()}
    </svg>
</div>

    </div>


    {/* Out of Stock */}
    <div className="dashboard-kpi-card dashboard-out-stock-card">

        <div className="dashboard-kpi-icon out-stock-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="9" />
                <line x1="8" y1="8" x2="16" y2="16" />
                <line x1="16" y1="8" x2="8" y2="16" />
            </svg>
        </div>

        <div className="dashboard-kpi-content">

            <span className="dashboard-kpi-label">
                Out of Stock
            </span>

            <strong className="dashboard-kpi-value">
                {outOfStockItems}
            </strong>

        </div>

        <div className="dashboard-out-stock-visual">
    <div className="out-stock-ring">
        <div className="out-stock-ring-inner">
            <span>!</span>
        </div>
    </div>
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
    className={`dashboard-health-gradient ${
        lowStockItems > 0
            ? "has-low-stock"
            : "no-low-stock"
    }`}
    style={{
        "--healthy": `${
            totalProducts > 0
                ? (healthyItems / totalProducts) * 100
                : 0
        }%`,
        "--low": `${
            totalProducts > 0
                ? ((healthyItems + lowStockItems) / totalProducts) * 100
                : 0
        }%`,
    }}
></div>

</div>

            </div>
<div className="dashboard-chart-grid">

{/* ==============================
    STOCK BY CATEGORY
============================== */}

<div className="dashboard-chart-card dashboard-stock-category-card">
    <div className="dashboard-chart-header">

        <div>
            <span className="dashboard-chart-title">
                Stock by Category
            </span>

            <p className="dashboard-chart-subtitle">
                Current stock distribution
            </p>
        </div>

        <div className="dashboard-category-legend">
    {categoryStockData.map((entry, index) => (
        <div className="dashboard-category-legend-item" key={entry.category}>
            <span
                className="dashboard-category-legend-dot"
               style={{
    background: `linear-gradient(
        135deg,
        ${getCategoryColor(index).light},
        ${getCategoryColor(index).base},
        ${getCategoryColor(index).dark}
    )`
}}
            ></span>

            <span>{entry.category}</span>
        </div>
    ))}
</div>

    </div>

<div className="dashboard-chart-container">

    <ResponsiveContainer width="100%" height={280}>

        <PieChart style={{ outline: "none" }}>

            <Pie
    data={categoryStockData}
    dataKey="stock"
    nameKey="category"
    cx="50%"
    cy="50%"
    outerRadius="80%"
    innerRadius="50%"
    strokeWidth={0}
    stroke="none"
    style={{ outline: "none" }}
>
    {categoryStockData.map((entry, index) => (
        <Cell
    key={`cell-${index}`}
    fill={`url(#categoryGradient-${index})`}
    stroke="none"
    style={{ outline: "none" }}
/>
    ))}
</Pie>

<defs>
    <linearGradient id="blueGlass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#60a5fa" />
        <stop offset="45%" stopColor="#2563eb" />
        <stop offset="100%" stopColor="#1d4ed8" />
    </linearGradient>

    <linearGradient id="purpleGlass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#a78bfa" />
        <stop offset="45%" stopColor="#7c3aed" />
        <stop offset="100%" stopColor="#6d28d9" />
    </linearGradient>

    <linearGradient id="greenGlass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#4ade80" />
        <stop offset="45%" stopColor="#16a34a" />
        <stop offset="100%" stopColor="#15803d" />
    </linearGradient>

    <linearGradient id="orangeGlass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fb923c" />
        <stop offset="45%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#ea580c" />
    </linearGradient>

    <linearGradient id="yellowGlass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#facc15" />
        <stop offset="45%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#ca8a04" />
    </linearGradient>
</defs>

            <Tooltip wrapperStyle={{ outline: "none" }} />

<defs>
    {categoryStockData.map((entry, index) => {

        const color = getCategoryColor(index);

        return (
            <linearGradient
                key={`categoryGradient-${index}`}
                id={`categoryGradient-${index}`}
                x1="0"
                y1="0"
                x2="0.9"
                y2="0.9"
            >
                <stop
                    offset="0%"
                    stopColor={color.light}
                />

                <stop
                    offset="45%"
                    stopColor={color.base}
                />

                <stop
                    offset="100%"
                    stopColor={color.dark}
                />
            </linearGradient>
        );
    })}
</defs>

        </PieChart>

    </ResponsiveContainer>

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

            <ComposedChart
    data={salesTrend}
    margin={{
        top: 10,
        right: 20,
        left: 0,
        bottom: 5,
    }}
    style={{ outline: "none" }}
>

    <defs>
       <linearGradient
    id="salesTrendFill"
    x1="0"
    y1="0"
    x2="0"
    y2="1"
>
    <stop
        offset="0%"
        stopColor="#2563eb"
        stopOpacity="0.30"
    />

    <stop
        offset="45%"
        stopColor="#2563eb"
        stopOpacity="0.16"
    />

    <stop
        offset="100%"
        stopColor="#2563eb"
        stopOpacity="0.02"
    />
       </linearGradient>
    </defs>

    <CartesianGrid
        stroke="#e5e7eb"
        strokeDasharray="4 4"
        vertical={false}
    />

    <XAxis
        dataKey="date"
        padding={{ left: 0, right: 30 }}
    />

    <YAxis
        domain={[0, "auto"]}
        padding={{ top: 20, bottom: 0 }}
    />

    <Tooltip
    wrapperStyle={{ outline: "none" }}
    content={({ active, payload, label }) => {
        if (!active || !payload || !payload.length) {
            return null;
        }

        return (
            <div
                style={{
                    background: "#ffffff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "8px 10px",
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.10)",
                }}
            >
                <div
                    style={{
                        color: "#64748b",
                        fontSize: "11px",
                        marginBottom: "3px",
                    }}
                >
                    {label}
                </div>

                <div
                    style={{
                        color: "#2563eb",
                        fontSize: "13px",
                        fontWeight: 600,
                    }}
                >
                    ₹{Number(payload[0].value).toFixed(2)}
                </div>
            </div>
        );
    }}
/>

    <Area
    type="monotone"
    dataKey="sales"
    stroke="none"
    fill="url(#salesTrendFill)"
    fillOpacity={1}
    baseValue={0}
/>

    <Line
        type="monotone"
        dataKey="sales"
        stroke="#2563eb"
        strokeWidth={3}
        style={{
            filter:
                "drop-shadow(0 3px 4px rgba(37, 99, 235, 0.30)) " +
                "drop-shadow(0 8px 10px rgba(37, 99, 235, 0.16))",
            outline: "none",
        }}
        dot={{
            r: 4,
            fill: "#ffffff",
            stroke: "#2563eb",
            strokeWidth: 2,
            style: { outline: "none" },
        }}
        activeDot={{
            r: 6,
            style: { outline: "none" },
        }}
        connectNulls={true}
    />

</ComposedChart>
        </ResponsiveContainer>

    </div>

</div>

</div>

{/* ==============================
    DASHBOARD BOTTOM GRID
============================== */}

<div className="dashboard-bottom-grid">

    {/* ==============================
        RECENT TRANSACTIONS
    ============================== */}

    <div className="dashboard-recent-card">

        <div className="dashboard-recent-header">

            <div>
                <span className="dashboard-chart-title">
                    Recent Transactions
                </span>

                <p className="dashboard-chart-subtitle">
                    Latest inventory activity
                </p>
            </div>

        </div>

        <div className="dashboard-recent-list">

            {recentTransactions.map((transaction) => {

                const isPositive =
                    transaction.transaction_type === "PURCHASE" ||
                    transaction.transaction_type === "ADJUSTMENT";

                const transactionClass =
                    transaction.transaction_type.toLowerCase();

                return (
                    <div
                        className="dashboard-recent-item"
                        key={transaction.transaction_id}
                    >

                        <div
                            className={`dashboard-recent-icon ${transactionClass}`}
                        >
                            {isPositive ? "↗" : "↘"}
                        </div>

                        <div className="dashboard-recent-info">

                            <strong>
                                {transaction.product_name}
                            </strong>

                            <span>
                                {transaction.transaction_type === "PURCHASE"
                                    ? "Stock purchased"
                                    : transaction.transaction_type === "SALE"
                                    ? "Stock sold"
                                    : transaction.transaction_type === "DAMAGE"
                                    ? "Stock damaged"
                                    : "Stock adjusted"}
                            </span>

                        </div>

                        <span
                            className={
                                isPositive
                                    ? "dashboard-recent-quantity positive"
                                    : "dashboard-recent-quantity negative"
                            }
                        >
                            {isPositive ? "+" : "-"}
                            {Math.abs(Number(transaction.quantity))}
                        </span>

                        <span className="dashboard-recent-date">
                            {transaction.transaction_date}
                        </span>

                    </div>
                );
            })}

        </div>

    </div>

 {/* ==============================
    PURCHASE TREND
============================== */}

<div className="dashboard-chart-card">

    <div className="dashboard-chart-header">

        <div>
            <span className="dashboard-chart-title">
                Purchase Trend
            </span>

            <p className="dashboard-chart-subtitle">
                Purchase performance over time
            </p>
        </div>

    </div>

    <div className="dashboard-chart-container">

        <ResponsiveContainer width="100%" height={300}>

            <ComposedChart
                data={purchaseTrend}
                margin={{
                    top: 10,
                    right: 20,
                    left: 0,
                    bottom: 5,
                }}
                style={{ outline: "none" }}
            >

                <defs>

                    <linearGradient
                        id="purchaseTrendFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >

                        <stop
                            offset="0%"
                            stopColor="#ea580c"
                            stopOpacity="0.30"
                        />

                        <stop
                            offset="45%"
                            stopColor="#ea580c"
                            stopOpacity="0.16"
                        />

                        <stop
                            offset="100%"
                            stopColor="#ea580c"
                            stopOpacity="0.02"
                        />

                    </linearGradient>

                </defs>

                <CartesianGrid
                    stroke="#e5e7eb"
                    strokeDasharray="4 4"
                    vertical={false}
                />

                <XAxis
                    dataKey="date"
                    padding={{ left: 0, right: 30 }}
                />

                <YAxis
                    domain={[0, "auto"]}
                    padding={{ top: 20, bottom: 0 }}
                />

                <Tooltip
    wrapperStyle={{ outline: "none" }}
    content={({ active, payload, label }) => {
        if (!active || !payload || !payload.length) {
            return null;
        }

        return (
            <div
                style={{
                    background: "#ffffff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "8px 10px",
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.10)",
                }}
            >
                <div
                    style={{
                        color: "#64748b",
                        fontSize: "11px",
                        marginBottom: "3px",
                    }}
                >
                    {label}
                </div>

                <div
                    style={{
                        color: "#ea580c",
                        fontSize: "13px",
                        fontWeight: 600,
                    }}
                >
                    ₹{Number(payload[0].value).toFixed(2)}
                </div>
            </div>
        );
    }}
/>
                <Area
                    type="monotone"
                    dataKey="purchases"
                    stroke="none"
                    fill="url(#purchaseTrendFill)"
                    fillOpacity={1}
                    baseValue={0}
                />

                <Line
                    type="monotone"
                    dataKey="purchases"
                    stroke="#ea580c"
                    strokeWidth={3}
                    style={{
                        filter:
                            "drop-shadow(0 3px 4px rgba(234, 88, 12, 0.30)) " +
                            "drop-shadow(0 8px 10px rgba(234, 88, 12, 0.16))",
                        outline: "none",
                    }}
                    dot={{
                        r: 4,
                        fill: "#ffffff",
                        stroke: "#ea580c",
                        strokeWidth: 2,
                        style: { outline: "none" },
                    }}
                    activeDot={{
                        r: 6,
                        style: { outline: "none" },
                    }}
                    connectNulls={true}
                />

            </ComposedChart>

        </ResponsiveContainer>

    </div>

</div>   

</div>

{/* ==============================
    LOW STOCK
============================== */}

<div className="dashboard-alert-grid">

    <div className="dashboard-low-stock-card">

        <div className="dashboard-recent-header">
            <div>
                <span className="dashboard-chart-title">
                    Low Stock
                </span>

                <p className="dashboard-chart-subtitle">
                    Products below reorder level
                </p>
            </div>
        </div>

        <div className="dashboard-low-stock-table">

            <div className="dashboard-low-stock-row dashboard-low-stock-header">
                <span>Product</span>
                <span>Stock</span>
                <span>Reorder Level</span>
            </div>

            {lowStockTrend.length === 0 ? (
    <div className="dashboard-empty-table-message">
        No low stock items
    </div>
) : (
    lowStockTrend.map((item) => (
        <div
            className="dashboard-low-stock-row"
            key={item.product}
        >
            <span className="dashboard-low-stock-product">
                {item.product}
            </span>

            <span className="dashboard-low-stock-stock">
                {item.stock}
            </span>

            <span className="dashboard-low-stock-reorder">
                {item.reorder}
            </span>
        </div>
    ))
)}

        </div>

    </div>

    <div className="dashboard-out-stock-card">

    <div className="dashboard-recent-header">
        <div>
            <span className="dashboard-chart-title">
                Out of Stock
            </span>

            <p className="dashboard-chart-subtitle">
                Products currently unavailable
            </p>
        </div>
    </div>

    <div className="dashboard-out-stock-table">

        <div className="dashboard-out-stock-row dashboard-out-stock-header">
            <span>Product</span>
            <span>Price</span>
            <span>Status</span>
        </div>

        {outOfStockTrend.map((item) => (
            <div className="dashboard-out-stock-row"
            key={item.product}
            >
                <span className="dashboard-out-stock-product">
                    {item.product}
                </span>
                
                <span className="dashboard-out-stock-price">
                    ₹{item.price.toFixed(2)}
                    </span>
                    
                <span className="dashboard-out-stock-badge">
                    Out of Stock
                </span>
            
            </div>
        ))}

    </div>

</div>

</div>
        </div>
    );
}

export default Dashboard;
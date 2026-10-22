import { useEffect, useState } from "react";
import Button from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import { API_BASE_URL } from "../config/api";

function Reports() {
    const [inventorySummary, setInventorySummary] = useState({
        total_products: 0,
        healthy_products: 0,
        low_stock_products: 0,
        out_of_stock_products: 0
    });

    const [salesSummary, setSalesSummary] = useState({
        total_sales: 0,
        total_units_sold: 0,
        total_transactions: 0,
        average_sale: 0
    });

    const [purchaseSummary, setPurchaseSummary] = useState({
        total_purchases: 0,
        total_units_purchased: 0,
        total_transactions: 0,
        average_purchase: 0
    });

    const [inventoryData, setInventoryData] = useState([]);
    const [inventorySearch, setInventorySearch] = useState("");
    const [inventoryCategory, setInventoryCategory] = useState("");
    const [inventoryStatus, setInventoryStatus] = useState("");
    const [salesData, setSalesData] = useState([]);
    const [salesSearch, setSalesSearch] = useState("");
    const [salesDate, setSalesDate] = useState("");
    const [salesProduct, setSalesProduct] = useState("");
    const [activeReport, setActiveReport] = useState("inventory");
    const [isDraggingTab, setIsDraggingTab] = useState(false);
    const [dragPosition, setDragPosition] = useState(0);
    const [purchaseData, setPurchaseData] = useState([]);
    const [purchaseSearch, setPurchaseSearch] = useState("");
    const [purchaseDate, setPurchaseDate] = useState("");
    const [purchaseProduct, setPurchaseProduct] = useState("");
    const [purchaseSupplier, setPurchaseSupplier] = useState("");

    useEffect(() => {
        fetch(`${API_BASE_URL}/api/reports/inventory`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch inventory report.");
                }

                return response.json();
            })
            .then((result) => {
                if (result.success) {
                    setInventorySummary(result.summary);
                    setInventoryData(result.data);
                } else {
                    throw new Error(
                        result.message || "Failed to fetch inventory report."
                    );
                }
            })
            .catch((error) => {
                console.error("Error fetching inventory report:", error);
            });
    }, []);

    useEffect(() => {
        fetch(`${API_BASE_URL}/api/reports/sales`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch sales report.");
                }

                return response.json();
            })
            .then((result) => {
                if (result.success) {
                    setSalesSummary(result.summary);
                    setSalesData(result.data);
                } else {
                    throw new Error(
                        result.message || "Failed to fetch sales report."
                    );
                }
            })
            .catch((error) => {
                console.error("Error fetching sales report:", error);
            });
    }, []);

    useEffect(() => {
        fetch(`${API_BASE_URL}/api/reports/purchases`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch purchase report.");
                }

                return response.json();
            })
            .then((result) => {
                if (result.success) {
                    setPurchaseSummary(result.summary);
                    setPurchaseData(result.data);
                } else {
                    throw new Error(
                        result.message || "Failed to fetch purchase report."
                    );
                }
            })
            .catch((error) => {
                console.error(
                    "Error fetching purchase report:",
                    error
                );
            });
    }, []);

    useEffect(() => {
        if (!isDraggingTab) {
            return;
        }

        const handleMouseMove = (event) => {
            setDragPosition(event.clientX);
        };

        const handleMouseUp = (event) => {
            setIsDraggingTab(false);

            const tabs = document.querySelector(".reports-tabs");

            if (!tabs) {
                return;
            }

            const rect = tabs.getBoundingClientRect();

            const relativeX =
                event.clientX - rect.left;

            const tabWidth =
                rect.width / 3;

            if (relativeX < tabWidth) {
                setActiveReport("inventory");
            } else if (relativeX < tabWidth * 2) {
                setActiveReport("sales");
            } else {
                setActiveReport("purchase");
            }
        };

        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);

        return () => {
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseup", handleMouseUp);
        };
    }, [isDraggingTab]);

    const filteredInventory = inventoryData.filter((product) => {
        const searchValue = inventorySearch.toLowerCase();

        const matchesSearch =
            product.product_name?.toLowerCase().includes(searchValue) ||
            product.category_name?.toLowerCase().includes(searchValue) ||
            product.supplier_name?.toLowerCase().includes(searchValue);

        const matchesCategory =
            inventoryCategory === "" ||
            product.category_name === inventoryCategory;

        const matchesStatus =
            inventoryStatus === "" ||
            product.stock_status === inventoryStatus;

        return (
            matchesSearch &&
            matchesCategory &&
            matchesStatus
        );
    });

    const filteredSales = salesData.filter((sale) => {
        const matchesSearch = sale.product_name
            ?.toLowerCase()
            .includes(salesSearch.toLowerCase());

        const matchesDate =
            salesDate === "" ||
            sale.sale_date === salesDate;

        const matchesProduct =
            salesProduct === "" ||
            sale.product_name === salesProduct;

        return (
            matchesSearch &&
            matchesDate &&
            matchesProduct
        );
    });

    const filteredPurchases = purchaseData.filter((purchase) => {
        const matchesSearch = purchase.product_name
            ?.toLowerCase()
            .includes(purchaseSearch.toLowerCase());

        const matchesDate =
            purchaseDate === "" ||
            purchase.purchase_date === purchaseDate;

        const matchesProduct =
            purchaseProduct === "" ||
            purchase.product_name === purchaseProduct;

        const matchesSupplier =
            purchaseSupplier === "" ||
            purchase.supplier_name === purchaseSupplier;

        return (
            matchesSearch &&
            matchesDate &&
            matchesProduct &&
            matchesSupplier
        );
    });

    const exportInventoryCSV = () => {
        const headers = [
            "Product",
            "Category",
            "Supplier",
            "Current Stock",
            "Reorder Level",
            "Status"
        ];

        const rows = filteredInventory.map((product) => [
            product.product_name,
            product.category_name || "",
            product.supplier_name || "",
            product.current_stock,
            product.reorder_level,
            product.stock_status
        ]);

        const csvContent = [
            headers,
            ...rows
        ]
            .map((row) =>
                row
                    .map((value) => `"${String(value).replace(/"/g, '""')}"`)
                    .join(",")
            )
            .join("\n");

        const blob = new Blob([csvContent], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "inventory-report.csv";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    const exportSalesCSV = () => {
        const headers = [
            "Product",
            "Quantity",
            "Sale Price",
            "Sale Date",
            "Total Amount"
        ];

        const rows = filteredSales.map((sale) => [
            sale.product_name,
            sale.quantity,
            sale.sale_price,
            sale.sale_date,
            sale.total_amount
        ]);

        const csvContent = [
            headers,
            ...rows
        ]
            .map((row) =>
                row
                    .map((value) =>
                        `"${String(value).replace(/"/g, '""')}"`
                    )
                    .join(",")
            )
            .join("\n");

        const blob = new Blob([csvContent], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "sales-report.csv";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    const exportPurchaseCSV = () => {
        const headers = [
            "Product",
            "Supplier",
            "Quantity",
            "Purchase Price",
            "Purchase Date",
            "Total Amount"
        ];

        const rows = filteredPurchases.map((purchase) => [
            purchase.product_name,
            purchase.supplier_name,
            purchase.quantity,
            purchase.purchase_price,
            purchase.purchase_date,
            purchase.total_amount
        ]);

        const csvContent = [
            headers,
            ...rows
        ]
            .map((row) =>
                row
                    .map((value) =>
                        `"${String(value).replace(/"/g, '""')}"`
                    )
                    .join(",")
            )
            .join("\n");

        const blob = new Blob([csvContent], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "purchase-report.csv";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    const printInventoryReport = () => {
        window.print();
    };

    const printSalesReport = () => {
        window.print();
    };

    const printPurchaseReport = () => {
        window.print();
    };

    return (
        <div className="reports-page">

            {/* ==============================
                PAGE HEADER
            ============================== */}

            <div className="reports-header">

                <div className="reports-title">

                    <h1>
                        Reports
                    </h1>

                    <p>
                        Analyze inventory, sales and purchase activity
                    </p>

                </div>

            </div>


            {/* ==============================
                REPORT TABS
            ============================== */}

            <div className="reports-tabs">

                <div
                    className={`reports-tab-slider ${activeReport}`}
                    onMouseDown={() => setIsDraggingTab(true)}
                ></div>

                <button className={`reports-tab ${activeReport === "inventory" ? "active" : ""
                    }`}
                    onClick={() => setActiveReport("inventory")}
                >
                    Inventory Report
                </button>

                <button className={`reports-tab ${activeReport === "sales" ? "active" : ""
                    }`}
                    onClick={() => setActiveReport("sales")}
                >
                    Sales Report
                </button>

                <button className={`reports-tab ${activeReport === "purchase" ? "active" : ""
                    }`}
                    onClick={() => setActiveReport("purchase")}
                >
                    Purchase Report
                </button>

            </div>


            {/* ==============================
                INVENTORY REPORT
            ============================== */}

            {activeReport === "inventory" && (
                <div className="reports-content">

                    {/* ==============================
                    INVENTORY SUMMARY
                ============================== */}

                    <div className="reports-inventory-summary">

                        {/* Total Products */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon products-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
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
                                    {inventorySummary.total_products}
                                </strong>

                                <span className="reports-summary-detail">
                                    Products in system
                                </span>

                            </div>

                        </div>


                        {/* Healthy */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon sales-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M5 12l4 4L19 6" />
                                </svg>

                            </div>

                            <div className="dashboard-kpi-content">

                                <span className="dashboard-kpi-label">
                                    Healthy
                                </span>

                                <strong className="dashboard-kpi-value">
                                    {inventorySummary.healthy_products}
                                </strong>

                                <span className="reports-summary-detail">
                                    {inventorySummary.total_products > 0
                                        ? (
                                            (inventorySummary.healthy_products /
                                                inventorySummary.total_products) *
                                            100
                                        ).toFixed(1)
                                        : 0}
                                    % of products
                                </span>

                            </div>

                        </div>


                        {/* Low Stock */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon low-stock-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M12 9v4" />
                                    <path d="M12 17h.01" />
                                    <path d="M10.3 3.6L2.4 17a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0z" />
                                </svg>

                            </div>

                            <div className="dashboard-kpi-content">

                                <span className="dashboard-kpi-label">
                                    Low Stock
                                </span>

                                <strong className="dashboard-kpi-value">
                                    {inventorySummary.low_stock_products}
                                </strong>

                                <span className="reports-summary-detail">
                                    Need attention
                                </span>

                            </div>

                        </div>


                        {/* Out of Stock */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon out-stock-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <circle cx="12" cy="12" r="9" />
                                    <line
                                        x1="8"
                                        y1="8"
                                        x2="16"
                                        y2="16"
                                    />
                                    <line
                                        x1="16"
                                        y1="8"
                                        x2="8"
                                        y2="16"
                                    />
                                </svg>

                            </div>

                            <div className="dashboard-kpi-content">

                                <span className="dashboard-kpi-label">
                                    Out of Stock
                                </span>

                                <strong className="dashboard-kpi-value">
                                    {inventorySummary.out_of_stock_products}
                                </strong>

                                <span className="reports-summary-detail">
                                    Currently unavailable
                                </span>

                            </div>

                        </div>

                    </div>


                    {/* ==============================
          INVENTORY FILTERS
============================== */}
                    <div className="products-filters reports-filters">
                        <div className="search-wrapper">
                            <span className="search-icon">🔍</span>

                            <input
                                type="text"
                                placeholder="Search products..."
                                className="search-input"
                                value={inventorySearch}
                                onChange={(event) =>
                                    setInventorySearch(event.target.value)
                                }
                            />
                        </div>

                        <select
                            className="filter-select"
                            value={inventoryCategory}
                            onChange={(event) =>
                                setInventoryCategory(event.target.value)
                            }
                        >
                            <option value="">All Categories</option>

                            {[...new Set(
                                inventoryData
                                    .map((product) => product.category_name)
                                    .filter(Boolean)
                            )]
                                .sort()
                                .map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                        </select>

                        <select
                            className="filter-select"
                            value={inventoryStatus}
                            onChange={(event) =>
                                setInventoryStatus(event.target.value)
                            }
                        >
                            <option value="">All Stock Status</option>
                            <option value="Healthy">Healthy</option>
                            <option value="Low Stock">Low Stock</option>
                            <option value="Out of Stock">Out of Stock</option>
                        </select>
                    </div>


                    {/* ==============================
         INVENTORY TABLE
============================== */}

                    <div className="reports-table-card">

                        <div className="reports-table-header">

                            <div>
                                <span className="reports-section-title">
                                    Inventory Details
                                </span>

                                <p className="reports-section-subtitle">
                                    Detailed view of all inventory items
                                </p>
                            </div>

                            <div className="reports-table-header-actions">

                                <span className="product-count">
                                    {filteredInventory.length}
                                    {" "}
                                    {filteredInventory.length === 1
                                        ? "Product"
                                        : "Products"}
                                </span>

                                <div className="reports-table-actions">
                                    <Button onClick={exportInventoryCSV}>
                                        Export CSV
                                    </Button>

                                    <Button onClick={printInventoryReport}>
                                        Print
                                    </Button>
                                </div>

                            </div>

                        </div>


                        <div className="reports-table-wrapper">

                            <table className="reports-table">

                                <thead>

                                    <tr>
                                        <th>Product</th>
                                        <th>Category</th>
                                        <th>Supplier</th>
                                        <th>Current Stock</th>
                                        <th>Reorder Level</th>
                                        <th>Status</th>
                                    </tr>

                                </thead>


                                <tbody>
                                    {filteredInventory.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="empty-product">
                                                <strong>No products to display</strong>
                                                <span>
                                                    Try changing your search or filters.
                                                </span>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredInventory.map((product) => (
                                            <tr key={product.product_id}>
                                                <td>{product.product_name}</td>
                                                <td>{product.category_name || "—"}</td>
                                                <td>{product.supplier_name || "—"}</td>
                                                <td>{product.current_stock}</td>
                                                <td>{product.reorder_level}</td>
                                                <td>
                                                    <StatusBadge
                                                        status={product.stock_status}
                                                    />
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>

                            </table>

                        </div>

                    </div>



                </div>
            )}

            {/* ==============================
        SALES SUMMARY
============================== */}

            {activeReport === "sales" && (
                <div className="reports-content">

                    <div className="reports-inventory-summary">

                        {/* Total Sales */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon sales-icon">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M3 3v18h18" />
                                    <path d="M7 16l4-5 3 3 5-7" />
                                </svg>
                            </div>

                            <div className="dashboard-kpi-content">

                                <span className="dashboard-kpi-label">
                                    Total Sales
                                </span>

                                <strong className="dashboard-kpi-value">
                                    ₹{salesSummary.total_sales.toLocaleString("en-IN")}
                                </strong>

                                <span className="reports-summary-detail">
                                    Total sales value
                                </span>

                            </div>

                        </div>


                        {/* Units Sold */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon products-icon">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                    <line x1="12" y1="22.08" x2="12" y2="12" />
                                </svg>
                            </div>

                            <div className="dashboard-kpi-content">

                                <span className="dashboard-kpi-label">
                                    Units Sold
                                </span>

                                <strong className="dashboard-kpi-value">
                                    {salesSummary.total_units_sold}
                                </strong>

                                <span className="reports-summary-detail">
                                    Total units sold
                                </span>

                            </div>

                        </div>


                        {/* Transactions */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon low-stock-icon">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M8 6h13" />
                                    <path d="M8 12h13" />
                                    <path d="M8 18h13" />
                                    <path d="M3 6h.01" />
                                    <path d="M3 12h.01" />
                                    <path d="M3 18h.01" />
                                </svg>
                            </div>

                            <div className="dashboard-kpi-content">

                                <span className="dashboard-kpi-label">
                                    Transactions
                                </span>

                                <strong className="dashboard-kpi-value">
                                    {salesSummary.total_transactions}
                                </strong>

                                <span className="reports-summary-detail">
                                    Total sales transactions
                                </span>

                            </div>

                        </div>


                        {/* Average Sale */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon out-stock-icon">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <circle cx="12" cy="12" r="9" />
                                    <path d="M8 12h8" />
                                </svg>
                            </div>

                            <div className="dashboard-kpi-content">

                                <span className="dashboard-kpi-label">
                                    Average Sale
                                </span>

                                <strong className="dashboard-kpi-value">
                                    ₹{Number(salesSummary.average_sale).toLocaleString("en-IN", {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </strong>

                                <span className="reports-summary-detail">
                                    Average transaction value
                                </span>

                            </div>

                        </div>

                    </div>

                    {/* ==============================
          SALES FILTERS
============================== */}
                    <div className="products-filters reports-filters">
                        <div className="search-wrapper">
                            <span className="search-icon">🔍</span>

                            <input
                                type="text"
                                placeholder="Search products..."
                                className="search-input"
                                value={salesSearch}
                                onChange={(event) =>
                                    setSalesSearch(event.target.value)
                                }
                            />
                        </div>

                        <input
                            type="date"
                            className="filter-select"
                            value={salesDate}
                            onChange={(event) =>
                                setSalesDate(event.target.value)
                            }
                        />

                        <select
                            className="filter-select"
                            value={salesProduct}
                            onChange={(event) =>
                                setSalesProduct(event.target.value)
                            }
                        >
                            <option value="">All Products</option>

                            {inventoryData
                                .map((product) => product.product_name)
                                .filter(Boolean)
                                .sort()
                                .map((productName) => (
                                    <option
                                        key={productName}
                                        value={productName}
                                    >
                                        {productName}
                                    </option>
                                ))}
                        </select>

                    </div>

                    {/* ==============================
          SALES DETAILS
============================== */}

                    <div className="reports-table-card sales-report-card">

                        {/* TABLE HEADER */}

                        <div className="reports-table-header">

                            <div>

                                <span className="reports-section-title">
                                    Sales Details
                                </span>

                                <p className="reports-section-subtitle">
                                    Detailed view of all sales transactions
                                </p>

                            </div>


                            {/* RESULT COUNT */}

                            <div className="reports-table-header-actions">

                                <span className="product-count">
                                    {filteredSales.length}
                                    {" "}
                                    {filteredSales.length === 1
                                        ? "Sale"
                                        : "Sales"}
                                </span>

                                <div className="reports-table-actions">

                                    <Button onClick={exportSalesCSV}>
                                        Export CSV
                                    </Button>

                                    <Button onClick={printSalesReport}>
                                        Print
                                    </Button>

                                </div>

                            </div>

                        </div>


                        {/* SALES TABLE */}

                        <div className="reports-table-wrapper">

                            <table className="reports-table sales-report-table">

                                {/* TABLE COLUMNS */}

                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Quantity</th>
                                        <th>Sale Price</th>
                                        <th>Sale Date</th>
                                        <th>Total Amount</th>
                                    </tr>
                                </thead>


                                {/* TABLE DATA */}

                                <tbody>

                                    {/* EMPTY STATE */}

                                    {filteredSales.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan="5"
                                                className="empty-product"
                                            >
                                                <strong>
                                                    No sales to display
                                                </strong>

                                                <span>
                                                    Try changing your search or filters.
                                                </span>

                                            </td>

                                        </tr>

                                    ) : (

                                        /* SALES ROWS */

                                        filteredSales.map((sale) => (

                                            <tr key={sale.sale_id}>

                                                {/* PRODUCT */}

                                                <td>
                                                    {sale.product_name}
                                                </td>


                                                {/* QUANTITY */}

                                                <td>
                                                    {sale.quantity}
                                                </td>


                                                {/* SALE PRICE */}

                                                <td>
                                                    ₹{Number(sale.sale_price).toLocaleString("en-IN")}
                                                </td>


                                                {/* SALE DATE */}

                                                <td>
                                                    {sale.sale_date}
                                                </td>


                                                {/* TOTAL AMOUNT */}

                                                <td>
                                                    ₹{Number(sale.total_amount).toLocaleString("en-IN")}
                                                </td>

                                            </tr>

                                        ))

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </div>
            )}

            {/* ==============================
        PURCHASE REPORT
============================== */}

            {activeReport === "purchase" && (
                <div className="reports-content">

                    {/* ==============================
              PURCHASE SUMMARY
        ============================== */}

                    <div className="reports-inventory-summary">

                        {/* Total Purchases */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon products-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M3 3h18v18H3z" />
                                    <path d="M8 8h8" />
                                    <path d="M8 12h8" />
                                    <path d="M8 16h5" />
                                </svg>

                            </div>

                            <div className="dashboard-kpi-content">

                                <span className="dashboard-kpi-label">
                                    Total Purchases
                                </span>

                                <strong className="dashboard-kpi-value">
                                    ₹{purchaseSummary.total_purchases.toLocaleString("en-IN")}
                                </strong>

                                <span className="reports-summary-detail">
                                    Total purchase value
                                </span>

                            </div>

                        </div>


                        {/* Units Purchased */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon sales-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M12 3v18" />
                                    <path d="M17 8l-5-5-5 5" />
                                    <path d="M7 16l5 5 5-5" />
                                </svg>

                            </div>

                            <div className="dashboard-kpi-content">

                                <span className="dashboard-kpi-label">
                                    Units Purchased
                                </span>

                                <strong className="dashboard-kpi-value">
                                    {purchaseSummary.total_units_purchased}
                                </strong>

                                <span className="reports-summary-detail">
                                    Total units purchased
                                </span>

                            </div>

                        </div>


                        {/* Transactions */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon low-stock-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M7 7h10l-3-3" />
                                    <path d="M17 7l-3 3" />
                                    <path d="M17 17H7l3 3" />
                                    <path d="M7 17l3-3" />
                                </svg>

                            </div>

                            <div className="dashboard-kpi-content">

                                <span className="dashboard-kpi-label">
                                    Transactions
                                </span>

                                <strong className="dashboard-kpi-value">
                                    {purchaseSummary.total_transactions}
                                </strong>

                                <span className="reports-summary-detail">
                                    Total purchase transactions
                                </span>

                            </div>

                        </div>


                        {/* Average Purchase */}

                        <div className="dashboard-kpi-card reports-summary-card">

                            <div className="dashboard-kpi-icon out-stock-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <circle cx="12" cy="12" r="9" />
                                    <path d="M8 12h8" />
                                </svg>

                            </div>

                            <div className="dashboard-kpi-content">

                                <span className="dashboard-kpi-label">
                                    Average Purchase
                                </span>

                                <strong className="dashboard-kpi-value">
                                    ₹{Number(purchaseSummary.average_purchase).toLocaleString("en-IN", {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </strong>

                                <span className="reports-summary-detail">
                                    Average transaction value
                                </span>

                            </div>

                        </div>

                    </div>


                    {/* ==============================
                PURCHASE FILTERS
        ============================== */}

                    <div className="products-filters reports-filters">

                        {/* Search products */}

                        <div className="search-wrapper">

                            <span className="search-icon">
                                🔍
                            </span>

                            <input
                                type="text"
                                placeholder="Search products..."
                                className="search-input"
                                value={purchaseSearch}
                                onChange={(event) =>
                                    setPurchaseSearch(event.target.value)
                                }
                            />

                        </div>


                        {/* Filter by purchase date */}

                        <input
                            type="date"
                            className="filter-select"
                            value={purchaseDate}
                            onChange={(event) =>
                                setPurchaseDate(event.target.value)
                            }
                        />


                        {/* Filter by product */}

                        <select
                            className="filter-select"
                            value={purchaseProduct}
                            onChange={(event) =>
                                setPurchaseProduct(event.target.value)
                            }
                        >

                            <option value="">
                                All Products
                            </option>

                            {inventoryData
                                .map((product) => product.product_name)
                                .filter(Boolean)
                                .sort()
                                .map((productName) => (

                                    <option
                                        key={productName}
                                        value={productName}
                                    >
                                        {productName}
                                    </option>

                                ))}

                        </select>


                        {/* Filter by supplier */}

                        <select
                            className="filter-select"
                            value={purchaseSupplier}
                            onChange={(event) =>
                                setPurchaseSupplier(event.target.value)
                            }
                        >

                            <option value="">
                                All Suppliers
                            </option>

                            {inventoryData
                                .map((product) => product.supplier_name)
                                .filter(Boolean)
                                .filter(
                                    (supplierName, index, suppliers) =>
                                        suppliers.indexOf(supplierName) === index
                                )
                                .sort()
                                .map((supplierName) => (

                                    <option
                                        key={supplierName}
                                        value={supplierName}
                                    >
                                        {supplierName}
                                    </option>

                                ))}

                        </select>

                    </div>


                    {/* ==============================
              PURCHASE REPORT TABLE
        ============================== */}

                    <div className="reports-table-card">

                        {/* Table header */}

                        <div className="reports-table-header">

                            <div>

                                <span className="reports-section-title">
                                    Purchase History
                                </span>

                                <p className="reports-section-subtitle">
                                    View all purchase transactions recorded in the system.
                                </p>

                            </div>


                            {/* Purchase count */}

                            <div className="reports-table-header-actions">

                                <span className="product-count">
                                    {filteredPurchases.length}
                                    {" "}
                                    {filteredPurchases.length === 1
                                        ? "Purchase"
                                        : "Purchases"}
                                </span>

                                <div className="reports-table-actions">

                                    <Button onClick={exportPurchaseCSV}>
                                        Export CSV
                                    </Button>

                                    <Button onClick={printPurchaseReport}>
                                        Print
                                    </Button>

                                </div>

                            </div>

                        </div>


                        {/* Purchase table */}

                        <div className="reports-table-wrapper">

                            <table className="reports-table">

                                <thead>

                                    <tr>

                                        <th>
                                            Product
                                        </th>

                                        <th>
                                            Supplier
                                        </th>

                                        <th>
                                            Quantity
                                        </th>

                                        <th>
                                            Purchase Price
                                        </th>

                                        <th>
                                            Purchase Date
                                        </th>

                                        <th>
                                            Total Amount
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {filteredPurchases.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan="6"
                                                className="empty-product"
                                            >

                                                <strong>
                                                    No purchases to display
                                                </strong>

                                                <span>
                                                    Try changing your search or filters.
                                                </span>

                                            </td>

                                        </tr>

                                    ) : (

                                        filteredPurchases.map((purchase) => (

                                            <tr key={purchase.purchase_id}>

                                                {/* Product */}

                                                <td>
                                                    {purchase.product_name}
                                                </td>


                                                {/* Supplier */}

                                                <td>
                                                    {purchase.supplier_name}
                                                </td>


                                                {/* Quantity */}

                                                <td>
                                                    {purchase.quantity}
                                                </td>


                                                {/* Purchase Price */}

                                                <td>
                                                    ₹{Number(
                                                        purchase.purchase_price
                                                    ).toLocaleString("en-IN")}
                                                </td>


                                                {/* Purchase Date */}

                                                <td>
                                                    {purchase.purchase_date}
                                                </td>


                                                {/* Total Amount */}

                                                <td>
                                                    ₹{Number(
                                                        purchase.total_amount
                                                    ).toLocaleString("en-IN")}
                                                </td>

                                            </tr>

                                        ))

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default Reports;
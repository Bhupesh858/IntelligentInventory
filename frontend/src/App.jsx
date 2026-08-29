import { useState } from "react";
import "./App.css";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Suppliers from "./pages/Suppliers";

function App() {
  const [currentPage, setCurrentPage] = useState("dashboard");
    return (
        <div className="app">

            {/* ==========================================
                SIDEBAR
            ========================================== */}

            <aside className="sidebar">

                <div className="sidebar-brand">
                    <div className="brand-icon">
                        📦
                    </div>

                    <div>
                        <h1>Intelligent</h1>
                        <span>Inventory</span>
                    </div>
                </div>

                <nav className="sidebar-navigation">

                    <div className="nav-section">
                        <p className="nav-section-title">
                            MAIN
                        </p>

                       <button
    className={`nav-item ${
        currentPage === "dashboard" ? "active" : ""
    }`}
    onClick={() => setCurrentPage("dashboard")}
>
    <span className="nav-icon">▣</span>
    <span>Dashboard</span>
</button>

                        <button
    className={`nav-item ${
        currentPage === "products" ? "active" : ""
    }`}
    onClick={() => setCurrentPage("products")}
>
    <span className="nav-icon">▤</span>
    <span>Products</span>
</button>

                        <button
    className={`nav-item ${
        currentPage === "categories" ? "active" : ""
    }`}
    onClick={() => setCurrentPage("categories")}
>
    <span className="nav-icon">◈</span>
    <span>Categories</span>
</button>

                        <button
                        className={`nav-item ${
                            currentPage === "suppliers" ? "active" : ""}`}
                            onClick={() => setCurrentPage("suppliers")}
                        >
                            <span className="nav-icon">♙</span>
                            <span>Suppliers</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <p className="nav-section-title">
                            INVENTORY
                        </p>

                        <a href="#" className="nav-item">
                            <span className="nav-icon">↓</span>
                            <span>Purchases</span>
                        </a>

                        <a href="#" className="nav-item">
                            <span className="nav-icon">↑</span>
                            <span>Sales</span>
                        </a>

                        <a href="#" className="nav-item">
                            <span className="nav-icon">▥</span>
                            <span>Inventory</span>
                        </a>
                    </div>

                    <div className="nav-section">
                        <p className="nav-section-title">
                            INTELLIGENCE
                        </p>

                        <a href="#" className="nav-item ai-nav">
                            <span className="nav-icon">✦</span>
                            <span>AI Forecast</span>
                        </a>

                        <a href="#" className="nav-item">
                            <span className="nav-icon">▥</span>
                            <span>Reports</span>
                        </a>
                    </div>

                </nav>

                <div className="sidebar-footer">

                    <a href="#" className="nav-item">
                        <span className="nav-icon">⚙</span>
                        <span>Settings</span>
                    </a>

                </div>

            </aside>

            {/* ==========================================
                MAIN AREA
            ========================================== */}

            <div className="main-area">

                {/* TOP HEADER */}

                <header className="top-header">

                    <div className="header-left">
                        <div>
                            <h2>Dashboard</h2>
                            <p>
                                Overview of your inventory
                            </p>
                        </div>
                    </div>

                    <div className="header-right">

                        <button className="notification-button">
                            🔔
                        </button>

                        <div className="user-profile">

                            <div className="user-avatar">
                                A
                            </div>

                            <div className="user-info">
                                <strong>Admin</strong>
                                <span>Inventory Manager</span>
                            </div>

                        </div>

                    </div>

                </header>

                {/* CONTENT */}

                <main className="content">

    <div className="content-container">

        {currentPage === "dashboard" && (
            <div className="welcome-section">
                <h1>
                    Welcome to Intelligent Inventory
                </h1>

                <p>
                    Manage your products, stock, sales,
                    purchases and demand forecasts from one place.
                </p>
            </div>
        )}

        {currentPage === "products" && (
            <Products />
        )}
        {currentPage === "categories" && (
            <Categories />
        )}
        {currentPage === "suppliers" && (
            <Suppliers />
        )}

    </div>

</main>

            </div>

        </div>
    );
}

export default App;
import { useState } from "react";
import "./App.css";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Suppliers from "./pages/Suppliers";
import Staff from "./pages/Staff";
import Purchases from "./pages/Purchases";
import Sales from "./pages/Sales";
import Inventory from "./pages/Inventory";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Forecast from "./pages/Forecast";
import { API_BASE_URL } from "./config/api";

function App() {

    // ==========================================
    // AUTHENTICATION
    // ==========================================

    const [user, setUser] = useState(() => {

        const savedUser =
            localStorage.getItem("user");

        return savedUser
            ? JSON.parse(savedUser)
            : null;

    });

    const [authPage, setAuthPage] =
    useState("login");


    // ==========================================
    // CURRENT PAGE
    // ==========================================

    const [currentPage, setCurrentPage] =
        useState("dashboard");


    // ==========================================
    // LOGIN
    // ==========================================

    const handleLogin = (loggedInUser) => {

        setUser(loggedInUser);

        setCurrentPage("dashboard");

    };


    // ==========================================
    // SHOW LOGIN IF NOT AUTHENTICATED
    // ==========================================
if (!user) {

    if (authPage === "register") {

        return (
            <Register
                onRegister={() =>
                    setAuthPage("login")
                }
            />
        );

    }

    return (
        <Login
            onLogin={handleLogin}
            onRegister={() =>
                setAuthPage("register")
            }
        />
    );

}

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
                                currentPage === "dashboard"
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                setCurrentPage("dashboard")
                            }
                        >

                            <span className="nav-icon">
                                ▣
                            </span>

                            <span>
                                Dashboard
                            </span>

                        </button>


                        <button
                            className={`nav-item ${
                                currentPage === "products"
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                setCurrentPage("products")
                            }
                        >

                            <span className="nav-icon">
                                ▤
                            </span>

                            <span>
                                Products
                            </span>

                        </button>


                        <button
                            className={`nav-item ${
                                currentPage === "categories"
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                setCurrentPage("categories")
                            }
                        >

                            <span className="nav-icon">
                                ◈
                            </span>

                            <span>
                                Categories
                            </span>

                        </button>


                        <button
                            className={`nav-item ${
                                currentPage === "suppliers"
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                setCurrentPage("suppliers")
                            }
                        >

                            <span className="nav-icon">
                                ♙
                            </span>

                            <span>
                                Suppliers
                            </span>

                        </button>

                    </div>


                    <div className="nav-section">

                        <p className="nav-section-title">
                            INVENTORY
                        </p>


                       <button
                       className={`nav-item ${
                        currentPage === "purchases" ? "active" : ""
                    }`}
                     onClick={() => setCurrentPage("purchases")}
                     >
                        <span className="nav-icon">
                            🛒
                        </span>
                        <span>
                            Purchases
                        </span>
                        </button>


                        <button 
                        className={`nav-item ${
                            currentPage === "sales" ? "active" : ""
                        }`}
                        onClick={() =>
                            setCurrentPage("sales")
                            }
                        >

    <span className="nav-icon">
        ↑
    </span>

    <span>
        Sales
    </span>

</button>


                        <button
    className={`nav-item ${
        currentPage === "inventory"
            ? "active"
            : ""
    }`}
    onClick={() =>
        setCurrentPage("inventory")
    }
>

    <span className="nav-icon">
        ▥
    </span>

    <span>
        Inventory
    </span>

</button>

                    </div>

                    {user?.role === "admin" && (

    <div className="nav-section">

        <p className="nav-section-title">
            MANAGEMENT
        </p>

        <button
            className={`nav-item ${
                currentPage === "staff"
                    ? "active"
                    : ""
            }`}
            onClick={() =>
                setCurrentPage("staff")
            }
        >

            <span className="nav-icon">
                👥
            </span>

            <span>
                Staff Management
            </span>

        </button>

    </div>

)}


                    <div className="nav-section">

                        <p className="nav-section-title">
                            INTELLIGENCE
                        </p>


                        <button
    className={`nav-item ai-nav ${
        currentPage === "forecast"
            ? "active"
            : ""
    }`}
    onClick={() =>
        setCurrentPage("forecast")
    }
>

    <span className="nav-icon">
        ✦
    </span>

    <span>
        AI Forecast
    </span>

</button>


                       <button
    className={`nav-item ${
        currentPage === "reports"
            ? "active"
            : ""
    }`}
    onClick={() =>
        setCurrentPage("reports")
    }
>

    <span className="nav-icon">
        ▤
    </span>

    <span>
        Reports
    </span>

</button>


                    </div>

                </nav>


                <div className="sidebar-footer">

                    <button
                    className={`nav-item ${
                        currentPage === "settings"
                        ? "active"
                        : ""
                    }`}
                    
                    onClick={() =>
                        setCurrentPage("settings")
                        }
                    >
                        <span className="nav-icon">
                            ⚙
                        </span>
                        
                        <span>
                            Settings
                        </span>
                    </button>

                </div>

            </aside>


            {/* ==========================================
                MAIN AREA
            ========================================== */}

            <div className="main-area">


                {/* ==========================================
                    TOP HEADER
                ========================================== */}

                <header className="top-header">

                    <div className="header-left">

                        <div>

                            <h2>
                                {currentPage === "dashboard"
                                ? "Dashboard"
                                : currentPage === "products"
                                ? "Products"
                                : currentPage === "categories"
                                ? "Categories"
                                : currentPage === "suppliers"
                                ? "Suppliers"
                                : currentPage === "staff"
                                ? "Staff Management"
                                : currentPage === "purchases"
                                ? "Purchases"
                                : currentPage === "sales"
                                ? "Sales"
                                : currentPage === "inventory"
                                ? "Inventory"
                                : currentPage === "reports"
                                ? "Reports"
                                : currentPage === "forecast"
                                ? "AI Forecast"
                                : currentPage === "settings"
                                ? "Settings"
                                : "Dashboard"
                                

                                                
                                }
                            </h2>
                            <p>
                                {currentPage === "dashboard"
                                ? "Overview of your inventory"
                                : currentPage === "settings"
                                ? "Manage your profile and account settings."
                                : "Manage your inventory system"
                                }
                            </p>

                        </div>

                    </div>


                 <div className="header-right">

    <div className="user-profile">
        <div className="user-avatar">

    {user?.profile_image ? (
        <img
            src={`${API_BASE_URL}${user.profile_image}`}
            alt="Profile"
        />
    ) : (
        user?.name
            ?.charAt(0)
            ?.toUpperCase()
    )}

</div>

        <div className="user-info">

            <strong>
                {user?.name}
            </strong>

            <span>
                {user?.role === "admin"
                    ? "Administrator"
                    : "Inventory Staff"
                }
            </span>

        </div>

        <button
            className="logout-button"
            onClick={() => {

                localStorage.removeItem("token");
                localStorage.removeItem("user");

                setUser(null);
                setCurrentPage("dashboard");

            }}
        >
            Logout
        </button>

    </div>

</div>
                </header>


                {/* ==========================================
                    CONTENT
                ========================================== */}

                <main className="content">

                    <div className="content-container">
                        
                        {currentPage === "dashboard" && (
                            <Dashboard />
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
                        {currentPage === "staff" && user?.role === "admin" && (
                            <Staff />
                        )}
                        {currentPage === "purchases" && (
                            <Purchases />
                        )}
                        {currentPage === "sales" && (
                            <Sales />
                        )}
                        {currentPage === "inventory" && (
                            <Inventory />
                        )}
                        {currentPage === "reports" && (
                            <Reports />
                        )}
                        {currentPage === "forecast" && (
                            <Forecast />
                        )}
                        {currentPage === "settings" && (
                            <Settings
                            user={user}
                            setUser={setUser}
                            />
                        )}

                    </div>

                </main>

            </div>

        </div>

    );

}

export default App;
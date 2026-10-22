
import { useState } from "react";
import { API_BASE_URL } from "../config/api";

function Register({ onRegister }) {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleRegister = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");

        if (!name.trim() || !email.trim() || !password || !confirmPassword) {
            setError("Please fill in all fields.");
            return;
        }

        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {

            setLoading(true);

            const response = await fetch(
                `${API_BASE_URL}/api/auth/register`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: name.trim(),
                        email: email.trim(),
                        password: password
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Registration failed."
                );
            }

            setSuccess(
                "Account created successfully. You can now sign in."
            );

            setName("");
            setEmail("");
            setPassword("");
            setConfirmPassword("");

            if (onRegister) {
                onRegister();
            }

        } catch (error) {

            console.error(
                "Registration error:",
                error
            );

            setError(error.message);

        } finally {

            setLoading(false);

        }

    };

    return (

        <div className="login-page">

            {/* ==========================================
                BACKGROUND
            ========================================== */}

            <div className="login-background-shape login-shape-one"></div>
            <div className="login-background-shape login-shape-two"></div>


            {/* ==========================================
                LEFT BRANDING
            ========================================== */}

            <div className="login-brand-section">

                <div className="login-brand">

                    <div className="login-brand-icon">
                        📦
                    </div>

                    <div>
                        <h1>
                            Intelligent
                        </h1>

                        <span>
                            Inventory
                        </span>
                    </div>

                </div>


                <div className="login-brand-content">

                    <span className="login-eyebrow">
                        SMART INVENTORY MANAGEMENT
                    </span>

                    <h2>
                        Build smarter.
                        <br />
                        <span>Manage better.</span>
                    </h2>

                    <p>
                        Create your account and take control
                        of your products, stock, suppliers,
                        sales and intelligent demand forecasts.
                    </p>

                </div>


                <div className="login-preview">

                    <div className="preview-header">

                        <span>
                            Intelligent Inventory
                        </span>

                        <span className="preview-live">
                            ● Smart
                        </span>

                    </div>


                    <div className="preview-stats">

                        <div className="preview-stat">

                            <span className="preview-stat-icon">
                                📦
                            </span>

                            <div>

                                <strong>
                                    Products
                                </strong>

                                <small>
                                    Manage inventory
                                </small>

                            </div>

                        </div>


                        <div className="preview-stat">

                            <span className="preview-stat-icon">
                                ✦
                            </span>

                            <div>

                                <strong>
                                    AI Forecast
                                </strong>

                                <small>
                                    Predict demand
                                </small>

                            </div>

                        </div>

                    </div>

                </div>

            </div>


            {/* ==========================================
                REGISTER FORM
            ========================================== */}

            <div className="login-form-section">

                <div className="login-card">

                    <div className="login-header">

                        <div className="login-mobile-icon">
                            📦
                        </div>

                        <h1>
                            Create your account
                        </h1>

                        <p>
                            Get started with Intelligent Inventory
                        </p>

                    </div>


                    {/* ERROR */}

                    {error && (

                        <div className="login-error">

                            <span className="login-error-icon">
                                !
                            </span>

                            <span>
                                {error}
                            </span>

                        </div>

                    )}


                    {/* SUCCESS */}

                    {success && (

                        <div className="login-success">

                            <span className="login-success-icon">
                                ✓
                            </span>

                            <span>
                                {success}
                            </span>

                        </div>

                    )}


                    <form onSubmit={handleRegister}>

                        {/* NAME */}

                        <div className="login-form-group">

                            <label>
                                Full name
                            </label>

                            <div className="login-input-wrapper">

                                <span className="login-input-icon">
                                    👤
                                </span>

                                <input
                                    type="text"
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    placeholder="Enter your full name"
                                    autoComplete="name"
                                />

                            </div>

                        </div>


                        {/* EMAIL */}

                        <div className="login-form-group">

                            <label>
                                Email address
                            </label>

                            <div className="login-input-wrapper">

                                <span className="login-input-icon">
                                    ✉
                                </span>

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    placeholder="Enter your email"
                                    autoComplete="email"
                                />

                            </div>

                        </div>


                        {/* PASSWORD */}

                        <div className="login-form-group">

                            <label>
                                Password
                            </label>

                            <div className="login-input-wrapper">

                                <span className="login-input-icon">
                                    🔒
                                </span>

                                <input
                                    type="password"
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                />

                            </div>

                        </div>


                        {/* CONFIRM PASSWORD */}

                        <div className="login-form-group">

                            <label>
                                Confirm password
                            </label>

                            <div className="login-input-wrapper">

                                <span className="login-input-icon">
                                    🔐
                                </span>

                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(event) =>
                                        setConfirmPassword(event.target.value)
                                    }
                                    placeholder="Confirm your password"
                                    autoComplete="new-password"
                                />

                            </div>

                        </div>


                        {/* REGISTER BUTTON */}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >

                            <span>
                                {loading
                                    ? "Creating account..."
                                    : "Create Account"
                                }
                            </span>

                            {!loading && (
                                <span className="login-button-arrow">
                                    →
                                </span>
                            )}

                        </button>

                    </form>


                    <div className="login-footer">

                        <span>
                            Already have an account?
                        </span>

                        <button
                            type="button"
                            className="forgot-password-link"
                            onClick={() => {
                                if (onRegister) {
                                    onRegister();
                                }
                            }}
                        >
                            Sign In
                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

}

export default Register;


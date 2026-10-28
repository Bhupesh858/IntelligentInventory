
import { useState } from "react";
import { API_BASE_URL } from "../config/api";

function Login({ onLogin, onRegister }) {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [showForgotPassword, setShowForgotPassword] =
        useState(false);
    const [resetEmail, setResetEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [resetStep, setResetStep] = useState(1);
    const [resetLoading, setResetLoading] = useState(false);
    const [resetError, setResetError] = useState("");
    const [resetSuccess, setResetSuccess] = useState("");
    const [resetToken, setResetToken] = useState("");

    // ==========================================
    // LOGIN
    // ==========================================

    const handleLogin = async (event) => {

        event.preventDefault();

        setError("");

        if (!email.trim() || !password) {

            setError(
                "Please enter your email and password."
            );

            return;
        }

        try {

            setLoading(true);

            const response = await fetch(
                `${API_BASE_URL}/api/auth/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email.trim(),
                        password: password
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message || "Login failed."
                );

            }


            localStorage.setItem(
                "token",
                result.token
            );

            localStorage.setItem(
                "user",
                JSON.stringify(result.user)
            );


            if (onLogin) {

                onLogin(result.user);

            }


        } catch (error) {

            console.error(
                "Login error:",
                error
            );

            setError(error.message);

        } finally {

            setLoading(false);

        }

    };

    // ==========================================
    // RESET PASSWORD
    // ==========================================

    const handlePasswordReset = async () => {

        setResetError("");
        setResetSuccess("");

        // STEP 1: VERIFY EMAIL
        if (resetStep === 1) {

            if (!resetEmail.trim()) {

                setResetError(
                    "Please enter your email address."
                );

                return;
            }

            try {

                setResetLoading(true);

                const response = await fetch(
                    `${API_BASE_URL}/api/auth/forgot-password`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            email: resetEmail.trim()
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {

                    throw new Error(
                        result.message ||
                        "Unable to verify email."
                    );

                }

                if (result.resetToken) {
                    setResetToken(result.resetToken);
                }
                setResetStep(2);

            } catch (error) {

                console.error(
                    "Forgot password error:",
                    error
                );

                setResetError(
                    error.message
                );

            } finally {

                setResetLoading(false);

            }

            return;
        }


        // STEP 2: RESET PASSWORD
        if (resetStep === 2) {

            if (!newPassword || !confirmPassword) {

                setResetError(
                    "Please enter and confirm your new password."
                );

                return;
            }


            if (newPassword.length < 6) {

                setResetError(
                    "Password must contain at least 6 characters."
                );

                return;
            }


            if (newPassword !== confirmPassword) {

                setResetError(
                    "Passwords do not match."
                );

                return;
            }


            try {

                setResetLoading(true);

                const response = await fetch(
                    `${API_BASE_URL}/api/auth/reset-password`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            email: resetEmail.trim(),
                            resetToken: resetToken,
                            newPassword: newPassword
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {

                    throw new Error(
                        result.message ||
                        "Password reset failed."
                    );

                }


                setResetSuccess(
                    "Password reset successfully."
                );

                setNewPassword("");
                setConfirmPassword("");

            } catch (error) {

                console.error(
                    "Password reset error:",
                    error
                );

                setResetError(
                    error.message
                );

            } finally {

                setResetLoading(false);

            }

        }

    };


    // ==========================================
    // PAGE
    // ==========================================

    return (

        <div className="login-page">


            {/* ==========================================
                DECORATIVE BACKGROUND
            ========================================== */}

            <div className="login-background-shape login-shape-one"></div>

            <div className="login-background-shape login-shape-two"></div>


            {/* ==========================================
                LEFT BRANDING SECTION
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

                        Manage inventory.
                        <br />

                        <span>
                            Predict demand.
                        </span>

                    </h2>

                    <p>

                        Keep your stock under control with
                        intelligent inventory management and
                        AI-powered demand forecasting.

                    </p>

                </div>


                {/* ==========================================
                    MINI DASHBOARD PREVIEW
                ========================================== */}

                <div className="login-preview">

                    <div className="preview-header">

                        <span>
                            Inventory Overview
                        </span>

                        <span className="preview-live">
                            ● Live
                        </span>

                    </div>


                    <div className="preview-stats">

                        <div className="preview-stat">

                            <span className="preview-stat-icon">
                                📦
                            </span>

                            <div>

                                <strong>
                                    1,248
                                </strong>

                                <small>
                                    Total Products
                                </small>

                            </div>

                        </div>


                        <div className="preview-stat">

                            <span className="preview-stat-icon">
                                ✦
                            </span>

                            <div>

                                <strong>
                                    94%
                                </strong>

                                <small>
                                    Stock Health
                                </small>

                            </div>

                        </div>

                    </div>


                    <div className="preview-chart">

                        <div className="chart-line">

                            <span></span>
                            <span></span>
                            <span></span>
                            <span></span>
                            <span></span>
                            <span></span>
                            <span></span>

                        </div>

                    </div>

                </div>

            </div>


            {/* ==========================================
                LOGIN SECTION
            ========================================== */}

            <div className="login-form-section">

                <div className="login-card">


                    {/* ==========================================
                        LOGIN HEADER
                    ========================================== */}

                    <div className="login-header">

                        <div className="login-mobile-icon">
                            📦
                        </div>

                        <h1>
                            Welcome back
                        </h1>

                        <p>
                            Sign in to continue to your dashboard
                        </p>

                    </div>


                    {/* ==========================================
                        ERROR
                    ========================================== */}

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


                    {/* ==========================================
                        LOGIN FORM
                    ========================================== */}

                    <form onSubmit={handleLogin}>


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
                                    placeholder="admin@inventory.com"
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
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                />

                            </div>

                        </div>


                        {/* LOGIN BUTTON */}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >

                            <span>

                                {loading
                                    ? "Signing in..."
                                    : "Sign In"
                                }

                            </span>


                            {!loading && (

                                <span className="login-button-arrow">
                                    →
                                </span>

                            )}

                        </button>

                    </form>


                    {/* ==========================================
                        FORGOT PASSWORD
                    ========================================== */}

                    <div className="login-options">

                        <button
                            type="button"
                            className="forgot-password-link"
                            onClick={() =>
                                setShowForgotPassword(true)
                            }
                        >
                            Forgot Password?
                        </button>

                    </div>


                    {/* ==========================================
                        SIGN UP
                    ========================================== */}

                    <div className="login-signup">

                        <span>
                            Don't have an account?
                        </span>

                        <button
                            type="button"
                            className="signup-link"
                            onClick={() => {

                                if (onRegister) {

                                    onRegister();

                                }

                            }}
                        >
                            Sign Up
                        </button>

                    </div>


                    {/* ==========================================
                        FOOTER
                    ========================================== */}

                    <div className="login-footer">

                        <span>
                            Intelligent Inventory Management System
                        </span>

                    </div>

                </div>

            </div>


            {/* ==========================================
    FORGOT PASSWORD MODAL
========================================== */}

{showForgotPassword && (

    <div className="forgot-password-overlay">

        <div className="forgot-password-modal">


            {/* ==========================================
                CLOSE BUTTON
            ========================================== */}

            <button
                type="button"
                className="forgot-password-close"
                onClick={() => {

                    setShowForgotPassword(false);
                    setResetStep(1);
                    setResetEmail("");
                    setNewPassword("");
                    setConfirmPassword("");
                    setResetError("");
                    setResetSuccess("");

                }}
            >
                ×
            </button>


            {/* ==========================================
                ICON
            ========================================== */}

            <div className="forgot-password-icon">
                🔐
            </div>


            {/* ==========================================
                HEADER
            ========================================== */}

            <div className="forgot-password-header">

                <h2>
                    {resetStep === 1
                        ? "Forgot Password?"
                        : "Create New Password"
                    }
                </h2>

                <p>

                    {resetStep === 1
                        ? "Enter your registered email address to continue."
                        : "Enter a new password for your account."
                    }

                </p>

            </div>


            {/* ==========================================
                ERROR
            ========================================== */}

            {resetError && (

                <div className="login-error">

                    <span className="login-error-icon">
                        !
                    </span>

                    <span>
                        {resetError}
                    </span>

                </div>

            )}


            {/* ==========================================
                SUCCESS
            ========================================== */}

            {resetSuccess && (

                <div className="forgot-password-success">

                    <span>
                        ✓
                    </span>

                    <span>
                        {resetSuccess}
                    </span>

                </div>

            )}


            {/* ==========================================
                STEP 1 — EMAIL
            ========================================== */}

            {resetStep === 1 && !resetSuccess && (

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
                            value={resetEmail}
                            onChange={(event) =>
                                setResetEmail(event.target.value)
                            }
                            placeholder="admin@inventory.com"
                            autoComplete="email"
                        />

                    </div>

                </div>

            )}


            {/* ==========================================
                STEP 2 — NEW PASSWORD
            ========================================== */}

            {resetStep === 2 && !resetSuccess && (

                <>

                    <div className="login-form-group">

                        <label>
                            New Password
                        </label>

                        <div className="login-input-wrapper">

                            <span className="login-input-icon">
                                🔒
                            </span>

                            <input
                                type="password"
                                value={newPassword}
                                onChange={(event) =>
                                    setNewPassword(event.target.value)
                                }
                                placeholder="Enter new password"
                                autoComplete="new-password"
                            />

                        </div>

                    </div>


                    <div className="login-form-group">

                        <label>
                            Confirm Password
                        </label>

                        <div className="login-input-wrapper">

                            <span className="login-input-icon">
                                🔒
                            </span>

                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(event) =>
                                    setConfirmPassword(event.target.value)
                                }
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                            />

                        </div>

                    </div>

                </>

            )}


            {/* ==========================================
                CONTINUE / RESET BUTTON
            ========================================== */}

            {!resetSuccess && (

                <button
                    type="button"
                    className="login-button"
                    onClick={handlePasswordReset}
                    disabled={resetLoading}
                >

                    <span>

                        {resetLoading
                            ? "Please wait..."
                            : resetStep === 1
                                ? "Continue"
                                : "Reset Password"
                        }

                    </span>

                    {!resetLoading && (

                        <span className="login-button-arrow">
                            →
                        </span>

                    )}

                </button>

            )}


            {/* ==========================================
                BACK / CLOSE
            ========================================== */}

            <button
                type="button"
                className="forgot-password-back"
                onClick={() => {

                    if (resetSuccess) {

                        setShowForgotPassword(false);
                        setResetStep(1);
                        setResetEmail("");
                        setResetSuccess("");

                    } else if (resetStep === 2) {

                        setResetStep(1);
                        setNewPassword("");
                        setConfirmPassword("");
                        setResetError("");

                    } else {

                        setShowForgotPassword(false);
                        setResetEmail("");
                        setResetError("");

                    }

                }}
            >

                {resetSuccess
                    ? "← Back to Sign In"
                    : resetStep === 2
                        ? "← Back"
                        : "← Back to Sign In"
                }

            </button>

        </div>

    </div>

)}

        </div>

    );

}

export default Login;


const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("../db");

const {
    authenticateToken,
    requireAdmin
} = require("../middleware/authMiddleware");

const rateLimit = require("express-rate-limit");

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});

const router = express.Router();


// ==========================================
// LOGIN
// POST /api/auth/login
// ==========================================

router.post("/login", loginLimiter, async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;


        // ==========================================
        // VALIDATION
        // ==========================================

        if (!email || !password) {

            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });

        }


        // ==========================================
        // FIND USER
        // ==========================================

        const [users] = await db.query(
            `
            SELECT
            user_id,
            name,
            email,
            password,
            profile_image,
            role
        FROM users
            WHERE email = ?
            AND is_active = TRUE
            `,
            [email.trim()]
        );


        if (users.length === 0) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }


        const user = users[0];


        // ==========================================
        // CHECK PASSWORD
        // ==========================================

        const passwordMatch =
            await bcrypt.compare(
                password,
                user.password
            );


        if (!passwordMatch) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }


        // ==========================================
        // CREATE JWT TOKEN
        // ==========================================

        const token =
            jwt.sign(

                {
                    user_id: user.user_id,
                    role: user.role
                },

                process.env.JWT_SECRET,

                {
                    expiresIn: "1d"
                }

            );


        // ==========================================
        // SUCCESS RESPONSE
        // ==========================================

        return res.status(200).json({

            success: true,

            message: "Login successful.",

            token,

           user: {

    user_id:
        user.user_id,

    name:
        user.name,

    email:
        user.email,

    profile_image:
        user.profile_image,

    role:
        user.role

}
        });


    } catch (error) {

        console.error(
            "Login error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error during login."

        });

    }

});

// ==========================================
// REGISTER
// POST /api/auth/register
// ==========================================

router.post("/register", async (req, res) => {

    try {

        const {
            name,
            email,
            password
        } = req.body;


        // ==========================================
        // VALIDATION
        // ==========================================

        if (!name || !email || !password) {

            return res.status(400).json({
                success: false,
                message: "Name, email and password are required."
            });

        }


        const trimmedName = name.trim();
        const trimmedEmail = email.trim().toLowerCase();


        if (trimmedName.length < 2) {

            return res.status(400).json({
                success: false,
                message: "Name must contain at least 2 characters."
            });

        }


        if (password.length < 6) {

            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters."
            });

        }


        // ==========================================
        // CHECK IF EMAIL ALREADY EXISTS
        // ==========================================

        const [existingUsers] = await db.query(
            `
            SELECT user_id
            FROM users
            WHERE email = ?
            `,
            [trimmedEmail]
        );


        if (existingUsers.length > 0) {

            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });

        }


        // ==========================================
        // HASH PASSWORD
        // ==========================================

        const hashedPassword =
            await bcrypt.hash(password, 10);


        // ==========================================
        // CREATE USER
        // ==========================================

        const [result] = await db.query(
            `
            INSERT INTO users
                (name, email, password, role)
            VALUES
                (?, ?, ?, 'admin')
            `,
            [
                trimmedName,
                trimmedEmail,
                hashedPassword
            ]
        );


        // ==========================================
        // SUCCESS
        // ==========================================

        return res.status(201).json({

            success: true,

            message: "Account created successfully.",

            user: {
                user_id: result.insertId,
                name: trimmedName,
                email: trimmedEmail,
                role: "admin"
            }

        });


    } catch (error) {

        console.error(
            "Registration error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error during registration."

        });

    }

});

// ==========================================
// CREATE STAFF ACCOUNT
// POST /api/auth/staff
// ADMIN ONLY
// ==========================================

router.post(
    "/staff",
    authenticateToken,
    requireAdmin,
    async (req, res) => {

        try {

            const {
                name,
                email,
                password
            } = req.body;


            // ==========================================
            // VALIDATION
            // ==========================================

            if (!name || !email || !password) {

                return res.status(400).json({
                    success: false,
                    message: "Name, email and password are required."
                });

            }


            const trimmedName = name.trim();
            const trimmedEmail = email.trim().toLowerCase();


            if (trimmedName.length < 2) {

                return res.status(400).json({
                    success: false,
                    message: "Name must contain at least 2 characters."
                });

            }


            if (password.length < 6) {

                return res.status(400).json({
                    success: false,
                    message: "Password must contain at least 6 characters."
                });

            }


            // ==========================================
            // CHECK EXISTING EMAIL
            // ==========================================

            const [existingUsers] = await db.query(
                `
                SELECT user_id
                FROM users
                WHERE email = ?
                `,
                [trimmedEmail]
            );


            if (existingUsers.length > 0) {

                return res.status(409).json({
                    success: false,
                    message: "An account with this email already exists."
                });

            }


            // ==========================================
            // HASH PASSWORD
            // ==========================================

            const hashedPassword =
                await bcrypt.hash(password, 10);


            // ==========================================
            // CREATE STAFF
            // ==========================================

            const [result] = await db.query(
                `
                INSERT INTO users
                    (name, email, password, role)
                VALUES
                    (?, ?, ?, 'staff')
                `,
                [
                    trimmedName,
                    trimmedEmail,
                    hashedPassword
                ]
            );


            // ==========================================
            // SUCCESS
            // ==========================================

            return res.status(201).json({

                success: true,

                message: "Staff account created successfully.",

                user: {

                    user_id:
                        result.insertId,

                    name:
                        trimmedName,

                    email:
                        trimmedEmail,

                    role:
                        "staff"

                }

            });


        } catch (error) {

            console.error(
                "Create staff error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Server error while creating staff account."

            });

        }

    }
);

// ==========================================
// GET ALL STAFF
// GET /api/auth/staff
// ADMIN ONLY
// ==========================================

router.get(
    "/staff",
    authenticateToken,
    requireAdmin,
    async (req, res) => {

        try {

            const [staff] = await db.query(
                `
               SELECT
               user_id,
               name,
               email,
               role,
               is_active
               
                FROM users
                WHERE role = 'staff'
                ORDER BY user_id DESC
                `
            );

            return res.status(200).json({

                success: true,

                staff

            });

        } catch (error) {

            console.error(
                "Get staff error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Server error while fetching staff."

            });

        }

    }
);

// ==========================================
// UPDATE STAFF STATUS
// PATCH /api/auth/staff/:id/status
// ADMIN ONLY
// ==========================================

router.patch(
    "/staff/:id/status",
    authenticateToken,
    requireAdmin,
    async (req, res) => {

        try {

            const staffId = req.params.id;

            // ==========================================
            // GET CURRENT STAFF STATUS
            // ==========================================

            const [staff] = await db.query(
                `
                SELECT
                    user_id,
                    name,
                    email,
                    role,
                    is_active
                FROM users
                WHERE user_id = ?
                AND role = 'staff'
                `,
                [staffId]
            );


            if (staff.length === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Staff member not found."
                });

            }


            const currentStatus = staff[0].is_active;

            const newStatus = currentStatus ? 0 : 1;


            // ==========================================
            // UPDATE STATUS
            // ==========================================

            await db.query(
                `
                UPDATE users
                SET is_active = ?
                WHERE user_id = ?
                AND role = 'staff'
                `,
                [
                    newStatus,
                    staffId
                ]
            );


            // ==========================================
            // SUCCESS
            // ==========================================

            return res.status(200).json({

                success: true,

                message: newStatus
                    ? "Staff account activated successfully."
                    : "Staff account deactivated successfully.",

                is_active: newStatus

            });


        } catch (error) {

            console.error(
                "Update staff status error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Server error while updating staff status."

            });

        }

    }
);
// ==========================================
// CHECK EMAIL FOR PASSWORD RESET
// POST /api/auth/forgot-password
// ==========================================

router.post("/forgot-password", async (req, res) => {

    try {

        const { email } = req.body;


        // ==========================================
        // VALIDATION
        // ==========================================

        if (!email) {

            return res.status(400).json({
                success: false,
                message: "Email is required."
            });

        }


        const trimmedEmail =
            email.trim().toLowerCase();


        // ==========================================
        // FIND USER
        // ==========================================

        const [users] = await db.query(
            `
            SELECT
                user_id
            FROM users
            WHERE email = ?
            AND is_active = TRUE
            `,
            [trimmedEmail]
        );


        // ==========================================
        // EMAIL NOT FOUND
        // ==========================================

        if (users.length === 0) {

            return res.status(404).json({
                success: false,
                message: "No active account found with this email."
            });

        }


        // ==========================================
        // EMAIL FOUND
        // ==========================================

        const resetToken = jwt.sign(
            {
                email: trimmedEmail,
                purpose: "password_reset"
            },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        return res.status(200).json({
            success: true,
            message: "Email verified successfully.",
            resetToken
        });


    } catch (error) {

        console.error(
            "Forgot password error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error while checking email."

        });

    }

});
// ==========================================
// RESET PASSWORD
// POST /api/auth/reset-password
// ==========================================

router.post("/reset-password", async (req, res) => {

    try {

        const {
            email,
            resetToken,
            newPassword
        } = req.body;


        // ==========================================
        // VALIDATION & TOKEN VERIFICATION
        // ==========================================

        if (!newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password is required."
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters."
            });
        }

        let verifiedEmail = null;

        if (resetToken) {
            try {
                const decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
                if (decoded.purpose !== "password_reset") {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid password reset token."
                    });
                }
                verifiedEmail = decoded.email;
            } catch (err) {
                return res.status(400).json({
                    success: false,
                    message: "Password reset token has expired or is invalid. Please request a new one."
                });
            }
        } else {
            return res.status(400).json({
                success: false,
                message: "Password reset token is required."
            });
        }


        // ==========================================
        // FIND USER
        // ==========================================

        const [users] = await db.query(
            `
            SELECT
                user_id,
                email
            FROM users
            WHERE email = ?
            `,
            [verifiedEmail]
        );


        if (users.length === 0) {

            return res.status(404).json({
                success: false,
                message: "No account found with this email."
            });

        }


        // ==========================================
        // HASH NEW PASSWORD
        // ==========================================

        const hashedPassword =
            await bcrypt.hash(newPassword, 10);


        // ==========================================
        // UPDATE PASSWORD
        // ==========================================

        await db.query(
            `
            UPDATE users
            SET password = ?
            WHERE user_id = ?
            `,
            [
                hashedPassword,
                users[0].user_id
            ]
        );


        // ==========================================
        // SUCCESS
        // ==========================================

        return res.status(200).json({

            success: true,

            message:
                "Password reset successfully."

        });


    } catch (error) {

        console.error(
            "Reset password error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error while resetting password."

        });

    }

});
module.exports = router;
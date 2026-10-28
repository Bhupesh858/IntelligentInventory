const multer = require("multer");
const path = require("path");
const express = require("express");
const bcrypt = require("bcryptjs");
const fs = require("fs");

const db = require("../db");

const {
    authenticateToken
} = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// PROFILE IMAGE UPLOAD CONFIGURATION
// ==========================================

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },

    filename: (req, file, cb) => {

        const ext = path.extname(file.originalname).toLowerCase();
        const safeExtension = [".png", ".jpg", ".jpeg", ".webp"].includes(ext) ? ext : ".png";

        cb(
            null,
            `profile-${req.user.user_id}${safeExtension}`
        );

    }

});


const upload = multer({
    storage,

    limits: {
        fileSize: 2 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {

            cb(null, true);

        } else {

            cb(
                new Error(
                    "Only JPG, PNG and WEBP images are allowed."
                )
            );

        }

    }

});

// ==========================================
// GET CURRENT USER PROFILE
// GET /api/settings/profile
// ==========================================

router.get(
    "/profile",
    authenticateToken,
    async (req, res) => {

        try {

            const userId = req.user.user_id;

            


            const [users] = await db.query(
                `
                SELECT
                    user_id,
                    name,
                    email,
                    mobile_number,
                    profile_image,
                    role,
                    is_active
                FROM users
                WHERE user_id = ?
                `,
                [userId]
            );


            if (users.length === 0) {

                return res.status(404).json({
                    success: false,
                    message: "User profile not found."
                });

            }


            return res.status(200).json({

                success: true,

                user: users[0]

            });


        } catch (error) {

            console.error(
                "Get profile error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Server error while fetching profile."

            });

        }

    }
);

// ==========================================
// UPDATE CURRENT USER PROFILE
// PUT /api/settings/profile
// ==========================================

router.put(
    "/profile",
    authenticateToken,
    async (req, res) => {

        try {

            const userId = req.user.user_id;

            const {
                name,
                email,
                mobile_number
            } = req.body;


            // ==========================================
            // VALIDATION
            // ==========================================

            if (!name || !email) {

                return res.status(400).json({
                    success: false,
                    message: "Name and email are required."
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


            // ==========================================
            // CHECK EMAIL
            // ==========================================

            const [existingUsers] = await db.query(
                `
                SELECT
                    user_id
                FROM users
                WHERE email = ?
                AND user_id != ?
                `,
                [
                    trimmedEmail,
                    userId
                ]
            );


            if (existingUsers.length > 0) {

                return res.status(409).json({
                    success: false,
                    message: "This email is already being used by another account."
                });

            }


            // ==========================================
            // UPDATE PROFILE
            // ==========================================

            await db.query(
                `
                UPDATE users
                SET
                    name = ?,
                    email = ?,
                    mobile_number = ?
                WHERE user_id = ?
                `,
                [
                    trimmedName,
                    trimmedEmail,
                    mobile_number
                        ? mobile_number.trim()
                        : null,
                    userId
                ]
            );


            // ==========================================
            // GET UPDATED PROFILE
            // ==========================================

            const [users] = await db.query(
                `
                SELECT
                    user_id,
                    name,
                    email,
                    mobile_number,
                    profile_image,
                    role,
                    is_active
                FROM users
                WHERE user_id = ?
                `,
                [userId]
            );


            return res.status(200).json({

                success: true,

                message:
                    "Profile updated successfully.",

                user:
                    users[0]

            });


        } catch (error) {

            console.error(
                "Update profile error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Server error while updating profile."

            });

        }

    }
);

// ==========================================
// UPLOAD PROFILE IMAGE
// POST /api/settings/profile/image
// ==========================================

router.post(
    "/profile/image",
    authenticateToken,
    (req, res, next) => {

        upload.single("profile_image")(
            req,
            res,
            (error) => {

                if (error) {

                    return res.status(400).json({
                        success: false,
                        message: error.message
                    });

                }

                next();

            }
        );

    },
    async (req, res) => {

        try {

            const userId = req.user.user_id;

// Get the user's current profile image
// before replacing it
const [users] = await db.query(
    `
    SELECT profile_image
    FROM users
    WHERE user_id = ?
    `,
    [userId]
);

const oldProfileImage =
    users.length > 0
        ? users[0].profile_image
        : null;


            // ==========================================
            // CHECK FILE
            // ==========================================

            if (!req.file) {

                return res.status(400).json({
                    success: false,
                    message: "Profile image is required."
                });

            }


            // ==========================================
            // SAVE IMAGE PATH
            // ==========================================

            const imagePath =
                `/uploads/${req.file.filename}`;


            await db.query(
                `
                UPDATE users
                SET profile_image = ?
                WHERE user_id = ?
                `,
                [
                    imagePath,
                    userId
                ]
            );

// Delete the previous profile image
// after the new image has been saved successfully
if (oldProfileImage) {

    const oldImagePath = path.join(
        __dirname,
        "..",
        oldProfileImage
    );

    if (fs.existsSync(oldImagePath)) {

        fs.unlinkSync(oldImagePath);

    }

}
            // ==========================================
            // SUCCESS
            // ==========================================

            return res.status(200).json({

                success: true,

                message:
                    "Profile image uploaded successfully.",

                profile_image:
                    imagePath

            });


        } catch (error) {

            console.error(
                "Profile image upload error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Server error while uploading profile image."

            });

        }

    }
);

// ==========================================
// CHANGE CURRENT USER PASSWORD
// PUT /api/settings/password
// ==========================================

router.put(
    "/password",
    authenticateToken,
    async (req, res) => {

        try {

            const userId = req.user.user_id;

            const {
                currentPassword,
                newPassword
            } = req.body;


            // ==========================================
            // VALIDATION
            // ==========================================

            if (!currentPassword || !newPassword) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Current password and new password are required."
                });

            }


            if (newPassword.length < 6) {

                return res.status(400).json({
                    success: false,
                    message:
                        "New password must contain at least 6 characters."
                });

            }


            // ==========================================
            // GET CURRENT PASSWORD
            // ==========================================

            const [users] = await db.query(
                `
                SELECT
                    user_id,
                    password
                FROM users
                WHERE user_id = ?
                `,
                [userId]
            );


            if (users.length === 0) {

                return res.status(404).json({
                    success: false,
                    message: "User account not found."
                });

            }


            // ==========================================
            // VERIFY CURRENT PASSWORD
            // ==========================================

            const passwordMatch =
                await bcrypt.compare(
                    currentPassword,
                    users[0].password
                );


            if (!passwordMatch) {

                return res.status(401).json({
                    success: false,
                    message: "Current password is incorrect."
                });

            }


            // ==========================================
            // HASH NEW PASSWORD
            // ==========================================

            const hashedPassword =
                await bcrypt.hash(
                    newPassword,
                    10
                );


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
                    userId
                ]
            );


            // ==========================================
            // SUCCESS
            // ==========================================

            return res.status(200).json({

                success: true,

                message:
                    "Password changed successfully."

            });


        } catch (error) {

            console.error(
                "Change password error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Server error while changing password."

            });

        }

    }
);

// ==========================================
// REMOVE PROFILE IMAGE
// DELETE /api/settings/profile/image
// ==========================================

router.delete(
    "/profile/image",
    authenticateToken,
    async (req, res) => {

        try {

            // Get the logged-in user's ID
            // directly from the JWT token
            const userId = req.user.user_id;

            // Get the current profile image
// before removing it
const [users] = await db.query(
    `
    SELECT profile_image
    FROM users
    WHERE user_id = ?
    `,
    [userId]
);

const oldProfileImage =
    users.length > 0
        ? users[0].profile_image
        : null;


// Remove the profile image path
// from the user's database record
await db.query(
    `
    UPDATE users
    SET profile_image = NULL
    WHERE user_id = ?
    `,
    [userId]
);


// Delete the physical image file
// after the database is updated
if (oldProfileImage) {

    const oldImagePath = path.join(
        __dirname,
        "..",
        oldProfileImage
    );

    if (fs.existsSync(oldImagePath)) {

        fs.unlinkSync(oldImagePath);

    }

}

            // Send success response
            return res.status(200).json({
                success: true,
                message:
                    "Profile photo removed successfully."
            });

        } catch (error) {

            // Log server-side error
            console.error(
                "Remove profile image error:",
                error
            );

            // Send error response
            return res.status(500).json({
                success: false,
                message:
                    "Server error while removing profile photo."
            });
        }

    }
);

module.exports = router;
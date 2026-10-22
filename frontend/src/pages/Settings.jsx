import { useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { API_BASE_URL } from "../config/api";

function Settings({ user, setUser }) {

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const fileInputRef = useRef(null);
    const [showPhotoMenu, setShowPhotoMenu] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [crop, setCrop] = useState({
        x: 0,
        y: 0
    });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        mobile_number: "",
        role: "",
        is_active: 1
    });


    useEffect(() => {

        fetch(`${API_BASE_URL}/api/settings/profile`, {
            headers: {
                Authorization:
                    `Bearer ${localStorage.getItem("token")}`
            }
        })
            .then((response) => response.json())
            .then((result) => {

                if (result.success) {

                    setProfile(result.user);

                }

            })
            .catch((error) => {

                console.error(
                    "Error fetching profile:",
                    error
                );

            });

    }, []);

    const handleSaveProfile = () => {

        // Validate mobile number if provided
        if (
            profile.mobile_number &&
            !/^[0-9]{10}$/.test(profile.mobile_number.trim())
        ) {
            alert("Mobile number must contain exactly 10 digits.");
            return;
        }

        // Validate email format
        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                profile.email.trim()
            )
        ) {
            alert("Please enter a valid email address.");
            return;
        }

        fetch(`${API_BASE_URL}/api/settings/profile`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization:
                    `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify({
                name: profile.name,
                email: profile.email,
                mobile_number: profile.mobile_number
            })
        })
            .then((response) => response.json())
            .then((result) => {

                if (result.success) {

                    // Update Settings profile
                    setProfile(result.user);

                    // Update fixed header user information
                    setUser({
                        ...user,
                        name: result.user.name,
                        email: result.user.email,
                        mobile_number: result.user.mobile_number,
                        profile_image: result.user.profile_image
                    });

                    // Update stored user information
                    // so the changes remain after refresh
                    localStorage.setItem(
                        "user",
                        JSON.stringify({
                            ...user,
                            name: result.user.name,
                            email: result.user.email,
                            mobile_number: result.user.mobile_number,
                            profile_image: result.user.profile_image
                        })
                    );

                    alert("Profile updated successfully.");

                } else {

                    alert(
                        result.message ||
                        "Failed to update profile."
                    );

                }

            })
            .catch((error) => {

                console.error(
                    "Error updating profile:",
                    error
                );

                alert(
                    "Unable to update profile."
                );

            });

    };

    const handleChangePassword = () => {

        if (!currentPassword || !newPassword || !confirmPassword) {
            alert("Please fill in all password fields.");
            return;
        }

        if (newPassword !== confirmPassword) {
            alert("New password and confirm password do not match.");
            return;
        }

        fetch(`${API_BASE_URL}/api/settings/password`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization:
                    `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        })
            .then((response) => response.json())
            .then((result) => {

                if (result.success) {

                    alert("Password changed successfully.");

                    setCurrentPassword("");
                    setNewPassword("");
                    setConfirmPassword("");

                } else {

                    alert(
                        result.message ||
                        "Failed to change password."
                    );

                }

            })
            .catch((error) => {

                console.error(
                    "Error changing password:",
                    error
                );

                alert(
                    "Unable to change password."
                );

            });
    };

    const handleProfileImageChange = (event) => {

        const file = event.target.files[0];

        if (!file) {
            return;
        }

        const imageUrl = URL.createObjectURL(file);

        setSelectedImage(imageUrl);

        setCrop({
            x: 0,
            y: 0
        });

        setZoom(1);

        setCroppedAreaPixels(null);

        setShowPhotoMenu(false);

        event.target.value = "";
    };

    const createCroppedImage = async (
        imageSrc,
        pixelCrop
    ) => {

        const image = new Image();

        image.src = imageSrc;

        await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = reject;
        });

        const canvas = document.createElement("canvas");

        const ctx = canvas.getContext("2d");

        const scaleX =
            image.naturalWidth / image.width;

        const scaleY =
            image.naturalHeight / image.height;

        canvas.width =
            Math.round(pixelCrop.width * scaleX);

        canvas.height =
            Math.round(pixelCrop.height * scaleY);

        ctx.drawImage(
            image,
            pixelCrop.x * scaleX,
            pixelCrop.y * scaleY,
            pixelCrop.width * scaleX,
            pixelCrop.height * scaleY,
            0,
            0,
            canvas.width,
            canvas.height
        );

        return new Promise((resolve, reject) => {

            canvas.toBlob(
                (blob) => {

                    if (!blob) {
                        reject(
                            new Error(
                                "Could not create cropped image."
                            )
                        );

                        return;
                    }

                    resolve(blob);
                },
                "image/jpeg",
                0.95
            );

        });
    };

    const handleSaveCroppedPhoto = async () => {

        if (!selectedImage || !croppedAreaPixels) {
            return;
        }

        try {

            const croppedBlob = await createCroppedImage(
                selectedImage,
                croppedAreaPixels
            );

            const formData = new FormData();

            formData.append(
                "profile_image",
                croppedBlob,
                "profile-photo.jpg"
            );

            const response = await fetch(
                `${API_BASE_URL}/api/settings/profile/image`,
                {
                    method: "POST",
                    headers: {
                        Authorization:
                            `Bearer ${localStorage.getItem("token")}`
                    },
                    body: formData
                }
            );

            const result = await response.json();

            if (result.success) {

                setProfile({
                    ...profile,
                    profile_image:
                        result.profile_image
                });

                const updatedUser = {
                    ...user,
                    profile_image:
                        result.profile_image
                };

                setUser(updatedUser);

                localStorage.setItem(
                    "user",
                    JSON.stringify(updatedUser)
                );

                setSelectedImage(null);

                setCrop({
                    x: 0,
                    y: 0
                });

                setZoom(1);

                setCroppedAreaPixels(null);

                alert(
                    "Profile photo updated successfully."
                );

            } else {

                alert(
                    result.message ||
                    "Failed to upload profile photo."
                );

            }

        } catch (error) {

            console.error(
                "Error saving cropped profile photo:",
                error
            );

            alert(
                "Unable to save profile photo."
            );

        }
    };
    return (

        <div className="settings-page">

            <div className="settings-card settings-profile-card">

                <div className="settings-profile-image">

                    {profile.profile_image ? (
                        <img
                            src={`${API_BASE_URL}${profile.profile_image}?t=${Date.now()}`}
                            alt="Profile"
                        />
                    ) : (
                        <div className="settings-profile-placeholder">
                            {profile.name
                                ?.charAt(0)
                                ?.toUpperCase()}
                        </div>
                    )}

                    <button
                        type="button"
                        className="settings-profile-edit-button"
                        onClick={() =>
                            setShowPhotoMenu(!showPhotoMenu)
                        }
                    >
                        <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M4 20h4L19.5 8.5a2.12 2.12 0 0 0-3-3L5 17v3z" />
                        </svg>
                    </button>

                    {showPhotoMenu && (
                        <div className="settings-photo-menu">

                            <button
                                type="button"
                                onClick={() => {
                                    fileInputRef.current.click();
                                    setShowPhotoMenu(false);
                                }}
                            >
                                Change Profile Photo
                            </button>

                            <button
                                type="button"
                                onClick={() => {

                                    setShowPhotoMenu(false);

                                    if (!profile.profile_image) {
                                        return;
                                    }

                                    const confirmed = window.confirm(
                                        "Are you sure you want to remove your profile photo?"
                                    );

                                    if (!confirmed) {
                                        return;
                                    }

                                    fetch(
                                        `${API_BASE_URL}/api/settings/profile/image`,
                                        {
                                            method: "DELETE",
                                            headers: {
                                                Authorization:
                                                    `Bearer ${localStorage.getItem("token")}`
                                            }
                                        }
                                    )
                                        .then((response) => response.json())
                                        .then((result) => {

                                            if (result.success) {

                                                // Remove image from Settings
                                                setProfile({
                                                    ...profile,
                                                    profile_image: null
                                                });

                                                // Remove image from fixed header
                                                const updatedUser = {
                                                    ...user,
                                                    profile_image: null
                                                };

                                                setUser(updatedUser);

                                                // Update stored user so the old photo
                                                // does not return after page refresh
                                                localStorage.setItem(
                                                    "user",
                                                    JSON.stringify(updatedUser)
                                                );

                                                alert(
                                                    "Profile photo removed successfully."
                                                );

                                            } else {

                                                alert(
                                                    result.message ||
                                                    "Failed to remove profile photo."
                                                );

                                            }

                                        })
                                        .catch((error) => {

                                            console.error(
                                                "Error removing profile photo:",
                                                error
                                            );

                                            alert(
                                                "Unable to remove profile photo."
                                            );

                                        });

                                }}
                            >
                                Remove Profile Photo
                            </button>

                        </div>
                    )}

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleProfileImageChange}
                        style={{ display: "none" }}
                    />

                </div>

                <div className="settings-card-header">

                    <h2>
                        Profile
                    </h2>

                    <p>
                        Manage your personal account information.
                    </p>

                </div>


                <div className="settings-form">

                    <div className="settings-form-group">

                        <label>
                            Full Name
                        </label>

                        <input
                            type="text"
                            value={profile.name}
                            onChange={(event) =>
                                setProfile({
                                    ...profile,
                                    name: event.target.value
                                })
                            }
                        />

                    </div>


                    <div className="settings-form-group">

                        <label>
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={profile.email}
                            onChange={(event) =>
                                setProfile({
                                    ...profile,
                                    email: event.target.value
                                })
                            }
                        />

                    </div>


                    <div className="settings-form-group">

                        <label>
                            Mobile Number
                        </label>

                        <input
                            type="text"
                            value={profile.mobile_number || ""}
                            onChange={(event) =>
                                setProfile({
                                    ...profile,
                                    mobile_number: event.target.value
                                })
                            }
                        />

                    </div>


                    <div className="settings-form-group">

                        <label>
                            Role
                        </label>

                        <input
                            type="text"
                            value={
                                profile.role === "admin"
                                    ? "Administrator"
                                    : "Inventory Staff"
                            }
                            readOnly
                        />

                    </div>


                    <div className="settings-form-group">

                        <label>
                            Account Status
                        </label>

                        <input
                            type="text"
                            value={
                                profile.is_active
                                    ? "Active"
                                    : "Inactive"
                            }
                            readOnly
                        />

                    </div>

                </div>

                <div className="settings-card-actions">
                    <button
                        className="settings-save-button"
                        onClick={handleSaveProfile}
                    >
                        Save Changes
                    </button>
                </div>

            </div>

            <div className="settings-card settings-security-card">

                <div className="settings-card-header">

                    <h2>
                        Security
                    </h2>

                    <p>
                        Change your account password.
                    </p>

                </div>


                <div className="settings-form">

                    <div className="settings-form-group">

                        <label>
                            Current Password
                        </label>

                        <div className="settings-password-input-wrapper">

                            <input
                                type={showCurrentPassword ? "text" : "password"}
                                value={currentPassword}
                                onChange={(e) =>
                                    setCurrentPassword(e.target.value)
                                }
                            />

                            <button
                                type="button"
                                className="settings-password-toggle"
                                onClick={() =>
                                    setShowCurrentPassword(!showCurrentPassword)
                                }
                                aria-label={
                                    showCurrentPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showCurrentPassword ? (
                                    <svg
                                        width="19"
                                        height="19"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M3 3l18 18" />
                                        <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
                                        <path d="M9.88 4.24A9.77 9.77 0 0 1 12 4c5 0 9 8 9 8a16.16 16.16 0 0 1-3.17 4.11" />
                                        <path d="M6.61 6.61C4.23 8.26 3 12 3 12s4 8 9 8a9.74 9.74 0 0 0 3.39-.61" />
                                    </svg>
                                ) : (
                                    <svg
                                        width="19"
                                        height="19"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                )}
                            </button>

                        </div>
                    </div>


                    <div className="settings-form-group">

                        <label>
                            New Password
                        </label>

                        <div className="settings-password-input-wrapper">

                            <input
                                type={showNewPassword ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) =>
                                    setNewPassword(e.target.value)
                                }
                            />

                            <button
                                type="button"
                                className="settings-password-toggle"
                                onClick={() =>
                                    setShowNewPassword(!showNewPassword)
                                }
                                aria-label={
                                    showNewPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showNewPassword ? (
                                    /* Eye with slash */
                                    <svg
                                        width="19"
                                        height="19"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M3 3l18 18" />
                                        <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
                                        <path d="M9.88 4.24A9.77 9.77 0 0 1 12 4c5 0 9 8 9 8a16.16 16.16 0 0 1-3.17 4.11" />
                                        <path d="M6.61 6.61C4.23 8.26 3 12 3 12s4 8 9 8a9.74 9.74 0 0 0 3.39-.61" />
                                    </svg>
                                ) : (
                                    /* Eye */
                                    <svg
                                        width="19"
                                        height="19"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                )}
                            </button>

                        </div>

                    </div>


                    <div className="settings-form-group">

                        <label>
                            Confirm New Password
                        </label>

                        <div className="settings-password-input-wrapper">

                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                            />

                            <button
                                type="button"
                                className="settings-password-toggle"
                                onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showConfirmPassword ? (
                                    /* Eye with slash */
                                    <svg
                                        width="19"
                                        height="19"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M3 3l18 18" />
                                        <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
                                        <path d="M9.88 4.24A9.77 9.77 0 0 1 12 4c5 0 9 8 9 8a16.16 16.16 0 0 1-3.17 4.11" />
                                        <path d="M6.61 6.61C4.23 8.26 3 12 3 12s4 8 9 8a9.74 9.74 0 0 0 3.39-.61" />
                                    </svg>
                                ) : (
                                    /* Eye */
                                    <svg
                                        width="19"
                                        height="19"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                )}
                            </button>

                        </div>

                    </div>

                </div>


                <div className="settings-card-actions">

                    <button
                        className="settings-save-button"
                        onClick={handleChangePassword}
                    >
                        Change Password
                    </button>

                </div>

            </div>

            {selectedImage && (
                <div className="settings-crop-overlay">

                    <div className="settings-crop-modal">

                        <div className="settings-crop-header">
                            <h2>Adjust Profile Photo</h2>

                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedImage(null);
                                    setCrop({
                                        x: 0,
                                        y: 0
                                    });
                                    setZoom(1);
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <div className="settings-crop-container">

                            <Cropper
                                image={selectedImage}
                                crop={crop}
                                zoom={zoom}
                                minZoom={1}
                                maxZoom={3}
                                aspect={1}
                                cropSize={{
                                    width: 260,
                                    height: 260
                                }}
                                cropShape="round"
                                showGrid={false}
                                onCropChange={setCrop}
                                onZoomChange={setZoom}
                                onCropComplete={(
                                    croppedArea,
                                    croppedAreaPixels
                                ) => {
                                    setCroppedAreaPixels(
                                        croppedAreaPixels
                                    );
                                }}
                            />

                        </div>



                        <div className="settings-crop-actions">

                            <button
                                type="button"
                                className="settings-crop-cancel"
                                onClick={() => {
                                    setSelectedImage(null);
                                    setCrop({
                                        x: 0,
                                        y: 0
                                    });
                                    setZoom(1);
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="settings-save-button"
                                onClick={handleSaveCroppedPhoto}
                            >
                                Save Photo
                            </button>

                        </div>

                    </div>

                </div>
            )}
        </div>

    );

}


export default Settings;
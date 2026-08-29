import { useEffect, useState } from "react";

function Staff() {

    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showAddModal, setShowAddModal] = useState(false);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [addingStaff, setAddingStaff] = useState(false);


    // ==========================================
    // FETCH STAFF
    // ==========================================

    const fetchStaff = async () => {

        try {

            setLoading(true);
            setError("");

            const token =
                localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/auth/staff",
                {
                    method: "GET",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );

            const result =
                await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to load staff."
                );

            }

            setStaff(result.staff || []);

        } catch (error) {

            console.error(
                "Fetch staff error:",
                error
            );

            setError(error.message);

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // ADD STAFF
    // ==========================================

    const handleAddStaff = async (event) => {

        event.preventDefault();

        setError("");

        if (!name.trim() || !email.trim() || !password) {

            setError(
                "Name, email and password are required."
            );

            return;
        }

        try {

            setAddingStaff(true);

            const token =
                localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/auth/staff",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        name: name.trim(),
                        email: email.trim(),
                        password
                    })
                }
            );

            const result =
                await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to create staff account."
                );

            }

            // Clear form
            setName("");
            setEmail("");
            setPassword("");

            // Close modal
            setShowAddModal(false);

            // Refresh staff list
            fetchStaff();

        } catch (error) {

            console.error(
                "Add staff error:",
                error
            );

            setError(error.message);

        } finally {

            setAddingStaff(false);

        }

    };


    // ==========================================
    // TOGGLE STAFF STATUS
    // ==========================================

    const toggleStaffStatus = async (staffId) => {

        try {

            setError("");

            const token =
                localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:5000/api/auth/staff/${staffId}/status`,
                {
                    method: "PATCH",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );

            const result =
                await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to update staff status."
                );

            }

            fetchStaff();

        } catch (error) {

            console.error(
                "Update staff status error:",
                error
            );

            setError(error.message);

        }

    };


    // ==========================================
    // LOAD STAFF
    // ==========================================

    useEffect(() => {

        fetchStaff();

    }, []);


    return (

        <div className="staff-page">

            {/* ==========================================
                HEADER
            ========================================== */}

            <div className="staff-page-header">

                <div>

                    <h1>
                        Staff Management
                    </h1>

                    <p>
                        Manage staff members who can access
                        your inventory system.
                    </p>

                </div>

                <button
                    className="add-staff-button"
                    onClick={() => {
                        setError("");
                        setShowAddModal(true);
                    }}
                >
                    <span>+</span>
                    Add Staff
                </button>

            </div>


            {/* ==========================================
                ERROR
            ========================================== */}

            {error && (

                <div className="staff-error">
                    {error}
                </div>

            )}


            {/* ==========================================
                STAFF LIST
            ========================================== */}

            {loading ? (

                <div className="staff-loading">
                    Loading staff...
                </div>

            ) : staff.length === 0 ? (

                <div className="staff-empty">

                    <div className="staff-empty-icon">
                        👥
                    </div>

                    <h2>
                        No staff members yet
                    </h2>

                    <p>
                        Add your first staff member to
                        help manage inventory.
                    </p>

                </div>

            ) : (

                <div className="staff-table-card">

                    <table className="staff-table">

                        <thead>

                            <tr>

                                <th>
                                    Staff Member
                                </th>

                                <th>
                                    Email
                                </th>

                                <th>
                                    Role
                                </th>

                                <th>
                                    Status
                                </th>

                                <th>
                                    Action
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {staff.map((member) => (

                                <tr key={member.user_id}>

                                    <td>

                                        <div className="staff-name">

                                            <div className="staff-avatar">
                                                {member.name
                                                    ?.charAt(0)
                                                    ?.toUpperCase()}
                                            </div>

                                            <strong>
                                                {member.name}
                                            </strong>

                                        </div>

                                    </td>

                                    <td>
                                        {member.email}
                                    </td>

                                    <td>

                                        <span className="staff-role">
                                            Staff
                                        </span>

                                    </td>

                                    <td>

                                        <span
                                            className={
                                                member.is_active
                                                    ? "staff-status active"
                                                    : "staff-status inactive"
                                            }
                                        >
                                            {member.is_active
                                                ? "Active"
                                                : "Inactive"}
                                        </span>

                                    </td>

                                    <td>

                                        <button
                                            className={
                                                member.is_active
                                                    ? "staff-action-button deactivate"
                                                    : "staff-action-button activate"
                                            }
                                            onClick={() =>
                                                toggleStaffStatus(
                                                    member.user_id
                                                )
                                            }
                                        >
                                            {member.is_active
                                                ? "Deactivate"
                                                : "Activate"}
                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}


            {/* ==========================================
                ADD STAFF MODAL
            ========================================== */}

            {showAddModal && (

                <div
                    className="staff-modal-overlay"
                    onClick={() => {
                        if (!addingStaff) {
                            setShowAddModal(false);
                        }
                    }}
                >

                    <div
                        className="staff-modal"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <div className="staff-modal-header">

                            <div>

                                <h2>
                                    Add Staff Member
                                </h2>

                                <p>
                                    Create an account for a staff member.
                                </p>

                            </div>

                            <button
                                className="staff-modal-close"
                                onClick={() =>
                                    setShowAddModal(false)
                                }
                                disabled={addingStaff}
                            >
                                ×
                            </button>

                        </div>


                        <form
                            className="staff-modal-form"
                            onSubmit={handleAddStaff}
                        >

                            <div className="staff-form-group">

                                <label>
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    placeholder="Enter staff name"
                                    disabled={addingStaff}
                                />

                            </div>


                            <div className="staff-form-group">

                                <label>
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    placeholder="staff@inventory.com"
                                    disabled={addingStaff}
                                />

                            </div>


                            <div className="staff-form-group">

                                <label>
                                    Password
                                </label>

                                <input
                                    type="password"
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    placeholder="Minimum 6 characters"
                                    disabled={addingStaff}
                                />

                            </div>


                            <div className="staff-modal-actions">

                                <button
                                    type="button"
                                    className="staff-cancel-button"
                                    onClick={() =>
                                        setShowAddModal(false)
                                    }
                                    disabled={addingStaff}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="staff-save-button"
                                    disabled={addingStaff}
                                >
                                    {addingStaff
                                        ? "Creating..."
                                        : "Create Staff"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );

}

export default Staff;
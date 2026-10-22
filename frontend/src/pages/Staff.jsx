import { useEffect, useState } from "react";
import Button from "../components/Button";
import { API_BASE_URL } from "../config/api";

function Staff() {

    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");

    const [showAddModal, setShowAddModal] = useState(false);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [addingStaff, setAddingStaff] = useState(false);

// ==========================================
// FILTERS
// ==========================================

const [searchTerm, setSearchTerm] = useState("");

const [statusFilter, setStatusFilter] = useState("");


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
                `${API_BASE_URL}/api/auth/staff`,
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

        setFormError("");

        if (!name.trim() || !email.trim() || !password) {

            setFormError(
    "Name, email and password are required."
);

            return;
        }

        try {

            setAddingStaff(true);

            const token =
                localStorage.getItem("token");

            const response = await fetch(
                `${API_BASE_URL}/api/auth/staff`,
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

            // Clear form error
            setFormError("");
            
            // Close modal
            setShowAddModal(false);

            // Refresh staff list
            fetchStaff();

        } catch (error) {

            console.error(
                "Add staff error:",
                error
            );

            setFormError(error.message);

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
                `${API_BASE_URL}/api/auth/staff/${staffId}/status`,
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
            setFormError("");

        }

    };


    // ==========================================
    // LOAD STAFF
    // ==========================================

    useEffect(() => {

        fetchStaff();

    }, []);
    // ==========================================
// FILTER STAFF
// ==========================================

const filteredStaff = staff.filter((member) => {

    const search = searchTerm.toLowerCase();

    const matchesSearch =
        member.name
            ?.toLowerCase()
            .includes(search)

        ||

        member.email
            ?.toLowerCase()
            .includes(search);


    const matchesStatus =
        statusFilter === "" ||

        (statusFilter === "active" &&
            member.is_active)

        ||

        (statusFilter === "inactive" &&
            !member.is_active);


    return (
        matchesSearch &&
        matchesStatus
    );

});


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

                <Button
    onClick={() => {
        setShowAddModal(true);
        setFormError("");
    }}
>
    + Add Staff
</Button>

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

{/* ==========================================
    FILTERS
========================================== */}

<div className="products-filters">

    <div className="search-wrapper">

        <span className="search-icon">
            🔍
        </span>

        <input
            type="text"
            placeholder="Search staff..."
            className="search-input"
            value={searchTerm}
            onChange={(event) =>
                setSearchTerm(event.target.value)
            }
        />

    </div>


    <select
        className="filter-select"
        value={statusFilter}
        onChange={(event) =>
            setStatusFilter(event.target.value)
        }
    >

        <option value="">
            All Status
        </option>

        <option value="active">
            Active
        </option>

        <option value="inactive">
            Inactive
        </option>

    </select>

</div>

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

    <div className="staff-card-header">

        <div>

            <h2>
                Staff Members
            </h2>

            <p>
                View and manage staff members with system access.
            </p>

        </div>

        <span className="product-count">

           {filteredStaff.length}

            {" "}

            {
                staff.length === 1
                    ? "Staff Member"
                    : "Staff Members"
            }

        </span>

    </div>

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

    {filteredStaff.length === 0 ? (

        <tr>

            <td
                colSpan="5"
                className="empty-product"
            >

                <strong>
                    No staff members found
                </strong>

                <span>
                    Try changing your search or status filter.
                </span>

            </td>

        </tr>

    ) : (

        filteredStaff.map((member) => (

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

        ))

    )}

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
                            setFormError("");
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
                                onClick={() => {
                                    setShowAddModal(false);
                                    setFormError("");
                                }}
                                disabled={addingStaff}
                            >
                                ×
                            </button>

                        </div>


                        <form
                            className="staff-modal-form"
                            onSubmit={handleAddStaff}
                        >
                            {formError && (
        <div className="form-error">
            {formError}
        </div>
    )}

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


                           {/* MODAL ACTIONS */}

<div className="product-form-actions">

    <Button
        type="button"
        className="app-button app-button-secondary"
        onClick={() => {
    setShowAddModal(false);
    setFormError("");
}}
        disabled={addingStaff}
    >
        Cancel
    </Button>

    <Button
        type="submit"
        className="app-button app-button-primary"
        disabled={addingStaff}
    >
        {addingStaff
            ? "Creating..."
            : "Create Staff"
        }
    </Button>

</div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );

}

export default Staff;
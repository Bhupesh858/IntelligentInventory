
import { useEffect, useState } from "react";

import Button from "../components/Button";
import { API_BASE_URL } from "../config/api";

function Suppliers() {

    // ==========================================
    // SUPPLIER DATA
    // ==========================================

    const [suppliers, setSuppliers] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");
    
    const [deleteError, setDeleteError] = useState("");


    // ==========================================
    // SEARCH
    // ==========================================

    const [searchTerm, setSearchTerm] = useState("");


    // ==========================================
    // ADD / EDIT SUPPLIER MODAL
    // ==========================================

    const [showSupplierModal, setShowSupplierModal] = useState(false);

    const [editingSupplierId, setEditingSupplierId] = useState(null);

    const [formLoading, setFormLoading] = useState(false);

    const [formError, setFormError] = useState("");


    // ==========================================
    // FORM DATA
    // ==========================================

    const [formData, setFormData] = useState({
        supplier_name: "",
        contact: "",
        email: "",
        address: ""
    });


    // ==========================================
    // FETCH SUPPLIERS
    // ==========================================

    const fetchSuppliers = () => {

        setLoading(true);

        fetch(`${API_BASE_URL}/api/suppliers`)

            .then((response) => {

                if (!response.ok) {
                    throw new Error("Failed to fetch suppliers.");
                }

                return response.json();

            })

            .then((result) => {

                if (result.success) {

                    setSuppliers(result.data);

                    setError("");

                } else {

                    throw new Error(
                        result.message || "Failed to fetch suppliers."
                    );

                }

            })

            .catch((error) => {

                console.error(
                    "Error fetching suppliers:",
                    error
                );

                setError(error.message);

            })

            .finally(() => {

                setLoading(false);

            });

    };


    // ==========================================
    // INITIAL LOAD
    // ==========================================

    useEffect(() => {

        fetchSuppliers();

    }, []);


    // ==========================================
    // OPEN ADD MODAL
    // ==========================================

    const openAddModal = () => {

        setFormData({
            supplier_name: "",
            contact: "",
            email: "",
            address: ""
        });

        setEditingSupplierId(null);

        setFormError("");

        setShowSupplierModal(true);

    };


    // ==========================================
    // CLOSE MODAL
    // ==========================================

    const closeSupplierModal = () => {

        if (formLoading) {
            return;
        }

        setShowSupplierModal(false);

        setFormError("");

    };


    // ==========================================
    // HANDLE FORM INPUT
    // ==========================================

    const handleInputChange = (event) => {

        const {
            name,
            value
        } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));

    };


    // ==========================================
    // ADD / UPDATE SUPPLIER
    // ==========================================

    const handleSaveSupplier = async (event) => {

        event.preventDefault();

        setFormError("");


        // ==========================================
        // VALIDATION
        // ==========================================

        if (!formData.supplier_name.trim()) {

            setFormError(
                "Supplier name is required."
            );

            return;
        }


        try {

            setFormLoading(true);


            const isEditing =
                editingSupplierId !== null;


            const url = isEditing

                ? `${API_BASE_URL}/api/suppliers/${editingSupplierId}`

                : `${API_BASE_URL}/api/suppliers`;


            const method =
                isEditing
                    ? "PUT"
                    : "POST";


            const response = await fetch(
                url,
                {
                    method: method,

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        supplier_name:
                            formData.supplier_name.trim(),

                        contact:
                            formData.contact.trim(),

                        email:
                            formData.email.trim(),

                        address:
                            formData.address.trim()

                    })
                }
            );


            const result =
                await response.json();


            if (
                !response.ok ||
                !result.success
            ) {

                throw new Error(
                    result.message ||
                    (
                        isEditing
                            ? "Failed to update supplier."
                            : "Failed to add supplier."
                    )
                );

            }


            // CLOSE MODAL

            setShowSupplierModal(false);

            setEditingSupplierId(null);

            setFormError("");


            // REFRESH SUPPLIERS

            fetchSuppliers();


        } catch (error) {

            console.error(
                "Error saving supplier:",
                error
            );

            setFormError(
                error.message
            );

        } finally {

            setFormLoading(false);

        }

    };


    // ==========================================
    // OPEN EDIT SUPPLIER
    // ==========================================

    const handleEditSupplier = async (supplierId) => {

        try {

            setFormError("");

            const response = await fetch(
                `${API_BASE_URL}/api/suppliers/${supplierId}`
            );


            const result =
                await response.json();


            if (
                !response.ok ||
                !result.success
            ) {

                throw new Error(
                    result.message ||
                    "Failed to fetch supplier."
                );

            }


            const supplier =
                result.data;


            setFormData({

                supplier_name:
                    supplier.supplier_name || "",

                contact:
                    supplier.contact || "",

                email:
                    supplier.email || "",

                address:
                    supplier.address || ""

            });


            setEditingSupplierId(
                supplierId
            );


            setShowSupplierModal(
                true
            );


        } catch (error) {

            console.error(
                "Error loading supplier:",
                error
            );

            setError(
                error.message
            );

        }

    };


// ==========================================
// DELETE SUPPLIER
// ==========================================

const handleDeleteSupplier = async (supplierId) => {

    const confirmed =
        window.confirm(
            "Are you sure you want to delete this supplier?"
        );

    if (!confirmed) {
        return;
    }

    // Clear previous delete error
    setDeleteError("");

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/suppliers/${supplierId}`,
            {
                method: "DELETE"
            }
        );

        const result =
            await response.json();

        if (
            !response.ok ||
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Failed to delete supplier."
            );

        }

        // Refresh supplier list
        fetchSuppliers();

    } catch (error) {

        console.error(
            "Error deleting supplier:",
            error
        );

        // Show delete error without hiding the table
        setDeleteError(
            error.message
        );

    }

};


    // ==========================================
    // FILTER SUPPLIERS
    // ==========================================

    const filteredSuppliers =
        suppliers.filter((supplier) => {

            const search =
                searchTerm.toLowerCase();


            return (

                supplier.supplier_name
                    ?.toLowerCase()
                    .includes(search)

                ||

                supplier.contact
                    ?.toLowerCase()
                    .includes(search)

                ||

                supplier.email
                    ?.toLowerCase()
                    .includes(search)

                ||

                supplier.address
                    ?.toLowerCase()
                    .includes(search)

            );

        });


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div className="suppliers-page">


            {/* ==================================
                PAGE HEADER
            ================================== */}

            <div className="products-header">

                <div className="products-title">

                    <h1>
                        Suppliers
                    </h1>

                    <p>
                        Manage your suppliers and
                        their contact information.
                    </p>

                </div>


                <Button
                    onClick={openAddModal}
                >
                    + Add Supplier
                </Button>

            </div>


            {/* ==================================
                SEARCH
            ================================== */}

            <div className="products-filters">

                <div className="search-wrapper">

                    <span className="search-icon">
                        🔍
                    </span>


                    <input
                        type="text"
                        placeholder="Search suppliers..."
                        className="search-input"

                        value={searchTerm}

                        onChange={(event) =>
                            setSearchTerm(
                                event.target.value
                            )
                        }
                    />

                </div>

            </div>


            {/* ==================================
                SUPPLIERS CARD
            ================================== */}

            <div className="products-card">


                <div className="products-card-header">

                    <div>

                        <h2>
                            Supplier Directory
                        </h2>

                        <p>
                            View and manage all suppliers
                            in your inventory system.
                        </p>

                    </div>


                    <span className="product-count">

                        {filteredSuppliers.length}

                        {" "}

                        {
                            filteredSuppliers.length === 1
                                ? "Supplier"
                                : "Suppliers"
                        }

                    </span>

                </div>


                {/* LOADING */}

                {loading && (

                    <div className="products-message">

                        Loading suppliers...

                    </div>

                )}


                {/* ERROR */}

                {!loading && error && (

                    <div className="products-message products-error">

                        {error}

                    </div>

                )}

{/* DELETE ERROR */}

{deleteError && (

    <div className="supplier-delete-error">

        <span>
            {deleteError}
        </span>

        <button
            type="button"
            onClick={() => setDeleteError("")}
        >
            ×
        </button>

    </div>

)}                {/* TABLE */}

                {!loading && !error && (

                    <div className="products-table-wrapper">

                        <table className="products-table">

                            <thead>

                                <tr>

                                    <th>
                                        Supplier
                                    </th>

                                    <th>
                                        Contact
                                    </th>

                                    <th>
                                        Email
                                    </th>

                                    <th>
                                        Address
                                    </th>

                                    <th>
                                        Actions
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {filteredSuppliers.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="5"
                                            className="empty-product"
                                        >

                                            <strong>
                                                No suppliers to display
                                            </strong>

                                            <span>
                                                Try changing your search.
                                            </span>

                                        </td>

                                    </tr>

                                ) : (

                                    filteredSuppliers.map(
                                        (supplier) => (

                                            <tr
                                                key={
                                                    supplier.supplier_id
                                                }
                                            >

                                                <td>

                                                    <strong>
                                                        {
                                                            supplier.supplier_name
                                                        }
                                                    </strong>

                                                </td>


                                                <td>
                                                    {
                                                        supplier.contact ||
                                                        "-"
                                                    }
                                                </td>


                                                <td>
                                                    {
                                                        supplier.email ||
                                                        "-"
                                                    }
                                                </td>


                                                <td>
                                                    {
                                                        supplier.address ||
                                                        "-"
                                                    }
                                                </td>


                                                <td>

                                                    <div className="table-actions">

                                                        <Button
                                                            onClick={() =>
                                                                handleEditSupplier(
                                                                    supplier.supplier_id
                                                                )
                                                            }
                                                        >
                                                            Edit
                                                        </Button>


                                                        <Button
                                                            variant="danger"
                                                            onClick={() =>
                                                                handleDeleteSupplier(
                                                                    supplier.supplier_id
                                                                )
                                                            }
                                                        >
                                                            Delete
                                                        </Button>

                                                    </div>

                                                </td>

                                            </tr>

                                        )
                                    )

                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>


            {/* ==================================
                ADD / EDIT SUPPLIER MODAL
            ================================== */}

            {showSupplierModal && (

                <div
                    className="modal-overlay"

                    onClick={closeSupplierModal}
                >

                    <div
                        className="product-modal"

                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        {/* MODAL HEADER */}

                        <div className="product-modal-header">

                            <div>

                                <h2>

                                    {
                                        editingSupplierId !== null
                                            ? "Edit Supplier"
                                            : "Add New Supplier"
                                    }

                                </h2>

                                <p>

                                    {
                                        editingSupplierId !== null
                                            ? "Update the supplier information below."
                                            : "Enter the supplier information below."
                                    }

                                </p>

                            </div>


                            <button
                                type="button"
                                className="modal-close"
                                onClick={closeSupplierModal}
                            >
                                ×
                            </button>

                        </div>


                        {/* FORM */}

                        <form
                            className="product-form"
                            onSubmit={handleSaveSupplier}
                        >

                            {/* ERROR */}

                            {formError && (

                                <div className="form-error">

                                    {formError}

                                </div>

                            )}


                            {/* SUPPLIER NAME */}

                            <div className="form-group">

                                <label>
                                    Supplier Name
                                </label>

                                <input
                                    type="text"
                                    name="supplier_name"

                                    value={
                                        formData.supplier_name
                                    }

                                    onChange={
                                        handleInputChange
                                    }

                                    placeholder="Enter supplier name"
                                />

                            </div>


                            {/* CONTACT + EMAIL */}

                            <div className="form-row">

                                <div className="form-group">

                                    <label>
                                        Contact
                                    </label>

                                    <input
                                        type="text"
                                        name="contact"

                                        value={
                                            formData.contact
                                        }

                                        onChange={
                                            handleInputChange
                                        }

                                        placeholder="Phone number"
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Email
                                    </label>

                                    <input
                                        type="email"
                                        name="email"

                                        value={
                                            formData.email
                                        }

                                        onChange={
                                            handleInputChange
                                        }

                                        placeholder="Email address"
                                    />

                                </div>

                            </div>


                            {/* ADDRESS */}

                            <div className="form-group">

                                <label>
                                    Address
                                </label>

                                <input
                                    type="text"
                                    name="address"

                                    value={
                                        formData.address
                                    }

                                    onChange={
                                        handleInputChange
                                    }

                                    placeholder="Supplier address"
                                />

                            </div>


                            {/* BUTTONS */}

                            <div className="product-form-actions">

                                <Button
                                    type="button"
                                    onClick={closeSupplierModal}
                                >
                                    Cancel
                                </Button>


                                <Button
                                    type="submit"
                                    disabled={formLoading}
                                >

                                    {
                                        formLoading
                                            ? "Saving..."
                                            : editingSupplierId !== null
                                                ? "Update Supplier"
                                                : "Add Supplier"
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

export default Suppliers;


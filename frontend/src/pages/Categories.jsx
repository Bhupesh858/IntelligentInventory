import { useEffect, useState } from "react";

import Button from "../components/Button";
import { API_BASE_URL } from "../config/api";

function Categories() {

    // ==========================================
    // CATEGORY DATA
    // ==========================================

    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [deleteError, setDeleteError] = useState("");

    // ==========================================
    // SEARCH
    // ==========================================

    const [searchTerm, setSearchTerm] = useState("");


    // ==========================================
    // MODAL
    // ==========================================

    const [showModal, setShowModal] = useState(false);

    const [editingCategoryId, setEditingCategoryId] = useState(null);


    // ==========================================
    // FORM
    // ==========================================

    const [categoryName, setCategoryName] = useState("");

    const [formLoading, setFormLoading] = useState(false);

    const [formError, setFormError] = useState("");


    // ==========================================
    // FETCH CATEGORIES
    // ==========================================

    const fetchCategories = () => {

        setLoading(true);

        fetch(`${API_BASE_URL}/api/categories`)

            .then((response) => {

                if (!response.ok) {
                    throw new Error(
                        "Failed to fetch categories."
                    );
                }

                return response.json();

            })

            .then((result) => {

                if (result.success) {

                    setCategories(result.data);

                    setError("");

                } else {

                    throw new Error(
                        result.message ||
                        "Failed to fetch categories."
                    );

                }

            })

            .catch((error) => {

                console.error(
                    "Error fetching categories:",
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

        fetchCategories();

    }, []);


    // ==========================================
    // OPEN ADD MODAL
    // ==========================================

    const openAddModal = () => {

        setCategoryName("");

        setFormError("");

        setEditingCategoryId(null);

        setShowModal(true);

    };


    // ==========================================
    // OPEN EDIT MODAL
    // ==========================================

    const handleEditCategory = async (categoryId) => {

        try {

            setFormError("");

            const response = await fetch(
                `${API_BASE_URL}/api/categories/${categoryId}`
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to fetch category."
                );

            }

            setCategoryName(
                result.data.category_name || ""
            );

            setEditingCategoryId(categoryId);

            setShowModal(true);

        } catch (error) {

            console.error(
                "Error loading category:",
                error
            );

            setError(error.message);

        }

    };


    // ==========================================
    // CLOSE MODAL
    // ==========================================

    const closeModal = () => {

        if (formLoading) {
            return;
        }

        setShowModal(false);

        setCategoryName("");

        setFormError("");

        setEditingCategoryId(null);

    };


    // ==========================================
    // ADD / UPDATE CATEGORY
    // ==========================================

    const handleSaveCategory = async (event) => {

        event.preventDefault();

        setFormError("");


        // ==========================================
        // VALIDATION
        // ==========================================

        if (!categoryName.trim()) {

            setFormError(
                "Category name is required."
            );

            return;

        }


        try {

            setFormLoading(true);


            const isEditing =
                editingCategoryId !== null;


            const url = isEditing

                ? `${API_BASE_URL}/api/categories/${editingCategoryId}`

                : `${API_BASE_URL}/api/categories`;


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
                        category_name:
                            categoryName.trim()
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
                            ? "Failed to update category."
                            : "Failed to add category."
                    )
                );

            }


            // ==========================================
            // CLOSE MODAL
            // ==========================================

            setShowModal(false);

            setCategoryName("");

            setEditingCategoryId(null);

            setFormError("");


            // ==========================================
            // REFRESH CATEGORY LIST
            // ==========================================

            fetchCategories();


        } catch (error) {

            console.error(
                "Error saving category:",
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
    // DELETE CATEGORY
    // ==========================================

    const handleDeleteCategory = async (categoryId) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this category?"
        );


        if (!confirmed) {
            return;
        }

        setDeleteError("");

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/categories/${categoryId}`,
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
                    "Failed to delete category."
                );

            }


            // Refresh categories

            fetchCategories();


        } catch (error) {

            console.error("Error deleting category:", error);
            setDeleteError(error.message);
        }

    };

    // ==========================================
    // FILTER CATEGORIES
    // ==========================================

    const filteredCategories =
        categories.filter((category) => {

            const search =
                searchTerm.toLowerCase();

            return category.category_name
                ?.toLowerCase()
                .includes(search);

        });
    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div className="categories-page">


            {/* ==========================================
                PAGE HEADER
            ========================================== */}

            <div className="categories-header">

                <div className="categories-title">

                    <h1>
                        Categories
                    </h1>

                    <p>
                        Manage product categories in your inventory.
                    </p>

                </div>


                <Button
                    onClick={openAddModal}
                >
                    + Add Category
                </Button>

            </div>

            {/* ==========================================
                SEARCH
            ========================================== */}

            <div className="products-filters">

                <div className="search-wrapper">

                    <span className="search-icon">
                        🔍
                    </span>

                    <input
                        type="text"
                        placeholder="Search categories..."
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
            {/* ==========================================
                CATEGORIES CARD
            ========================================== */}

            <div className="categories-card">

                <div className="categories-card-header">

                    <div>

                        <h2>
                            Category Management
                        </h2>

                        <p>
                            View and manage all product categories.
                        </p>

                    </div>


                    <span className="product-count">

                        {filteredCategories.length}

                        {" "}

                        {
                            filteredCategories.length === 1
                                ? "Category"
                                : "Categories"
                        }

                    </span>

                </div>


                {/* ==========================================
                    LOADING
                ========================================== */}

                {loading && (

                    <div className="categories-message">

                        Loading categories...

                    </div>

                )}


                {/* ==========================================
                     ERROR
                    ========================================== */}

                {deleteError && (

                    <div className="form-error">

                        <span>
                            {deleteError}
                        </span>

                        <button
                            type="button"
                            className="error-close-button"
                            onClick={() => setDeleteError("")}
                        >
                            ×
                        </button>

                    </div>

                )}


                {/* ==========================================
                    TABLE
                ========================================== */}

                {!loading && (

                    <div className="categories-table-wrapper">

                        <table className="categories-table">

                            <thead>

                                <tr>

                                    <th>
                                        Category
                                    </th>

                                    <th>
                                        Products
                                    </th>

                                    <th>
                                        Actions
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {filteredCategories.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="3"
                                            className="empty-product"
                                        >

                                            <strong>
                                                No categories found
                                            </strong>

                                            <span>
                                                {
                                                    searchTerm
                                                        ? "Try changing your search."
                                                        : "Add a category to get started."
                                                }
                                            </span>

                                        </td>

                                    </tr>

                                ) : (

                                    filteredCategories.map(
                                        (category) => (

                                            <tr
                                                key={
                                                    category.category_id
                                                }
                                            >

                                                <td>

                                                    <strong>
                                                        {
                                                            category.category_name
                                                        }
                                                    </strong>

                                                </td>


                                                <td>
                                                    {category.product_count}
                                                </td>


                                                <td>

                                                    <div className="table-actions">

                                                        <Button
                                                            onClick={() =>
                                                                handleEditCategory(
                                                                    category.category_id
                                                                )
                                                            }
                                                        >
                                                            Edit
                                                        </Button>


                                                        <Button
                                                            variant="danger"
                                                            onClick={() =>
                                                                handleDeleteCategory(
                                                                    category.category_id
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


            {/* ==========================================
                ADD / EDIT CATEGORY MODAL
            ========================================== */}

            {showModal && (

                <div
                    className="modal-overlay"
                    onClick={closeModal}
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
                                        editingCategoryId !== null
                                            ? "Edit Category"
                                            : "Add New Category"
                                    }

                                </h2>

                                <p>

                                    {
                                        editingCategoryId !== null
                                            ? "Update the category information below."
                                            : "Enter the category information below."
                                    }

                                </p>

                            </div>


                            <button
                                type="button"
                                className="modal-close"
                                onClick={closeModal}
                            >
                                ×
                            </button>

                        </div>


                        {/* FORM */}

                        <form
                            className="product-form"
                            onSubmit={handleSaveCategory}
                        >

                            {/* ERROR */}

                            {formError && (

                                <div className="form-error">

                                    {formError}

                                </div>

                            )}


                            {/* CATEGORY NAME */}

                            <div className="form-group">

                                <label>
                                    Category Name
                                </label>

                                <input
                                    type="text"
                                    value={categoryName}
                                    onChange={(event) =>
                                        setCategoryName(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Enter category name"
                                />

                            </div>


                            {/* BUTTONS */}

                            <div className="product-form-actions">

                                <Button
                                    type="button"
                                    onClick={closeModal}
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
                                            : editingCategoryId !== null
                                                ? "Update Category"
                                                : "Add Category"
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

export default Categories;
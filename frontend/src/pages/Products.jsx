
import { useEffect, useState } from "react";

import Button from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import { API_BASE_URL } from "../config/api";

function Products() {

    // ==========================================
    // PRODUCT DATA
    // ==========================================

    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // ==========================================
    // SEARCH & FILTERS
    // ==========================================

    const [searchTerm, setSearchTerm] = useState("");

    const [selectedCategory, setSelectedCategory] = useState("");

    const [selectedStatus, setSelectedStatus] = useState("");


    // ==========================================
    // ADD PRODUCT MODAL
    // ==========================================

    const [showAddModal, setShowAddModal] = useState(false);

    const [editingProductId, setEditingProductId] = useState(null);

    const [categories, setCategories] = useState([]);

    const [suppliers, setSuppliers] = useState([]);

    const [formLoading, setFormLoading] = useState(false);

    const [formError, setFormError] = useState("");

    const [showSupplierForm, setShowSupplierForm] = useState(false);

    const [showCategoryForm, setShowCategoryForm] = useState(false);

    const [supplierForm, setSupplierForm] = useState({
        supplier_name: "",
        contact: "",
        email: "",
        address: ""
    });

    const [categoryForm, setCategoryForm] = useState({
        category_name: ""
    });

    const [savingSupplier, setSavingSupplier] = useState(false);

    const [savingCategory, setSavingCategory] = useState(false);

    const [inlineFormError, setInlineFormError] = useState("");


    // ==========================================
    // FORM DATA
    // ==========================================

    const [formData, setFormData] = useState({
        product_name: "",
        category_id: "",
        supplier_id: "",
        price: "",
        current_stock: "",
        minimum_stock: "",
        reorder_level: ""
    });


    // ==========================================
    // FETCH PRODUCTS
    // ==========================================

    const fetchProducts = () => {

        setLoading(true);

        fetch(`${API_BASE_URL}/api/products`)

            .then((response) => {

                if (!response.ok) {
                    throw new Error("Failed to fetch products.");
                }

                return response.json();

            })

            .then((result) => {

                if (result.success) {

                    setProducts(result.data);

                    setError("");

                } else {

                    throw new Error(
                        result.message || "Failed to fetch products."
                    );

                }

            })

            .catch((error) => {

                console.error(
                    "Error fetching products:",
                    error
                );

                setError(error.message);

            })

            .finally(() => {

                setLoading(false);

            });

    };


    // ==========================================
    // INITIAL PRODUCT LOAD
    // ==========================================

    useEffect(() => {

        fetchProducts();

    }, []);


    // ==========================================
    // FETCH CATEGORIES
    // ==========================================

    const fetchCategories = () => {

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

                }

            })

            .catch((error) => {

                console.error(
                    "Error fetching categories:",
                    error
                );

            });

    };


    // ==========================================
    // FETCH SUPPLIERS
    // ==========================================

    const fetchSuppliers = () => {

        fetch(`${API_BASE_URL}/api/suppliers`)

            .then((response) => {

                if (!response.ok) {
                    throw new Error(
                        "Failed to fetch suppliers."
                    );
                }

                return response.json();

            })

            .then((result) => {

                if (result.success) {

                    setSuppliers(result.data);

                }

            })

            .catch((error) => {

                console.error(
                    "Error fetching suppliers:",
                    error
                );

            });

    };


    // ==========================================
    // OPEN ADD PRODUCT MODAL
    // ==========================================

    const openAddModal = () => {

        setFormData({
            product_name: "",
            category_id: "",
            supplier_id: "",
            price: "",
            current_stock: "",
            minimum_stock: "",
            reorder_level: ""
        });

        setFormError("");

        setEditingProductId(null);

        fetchCategories();

        fetchSuppliers();

        setShowAddModal(true);

    };


    // ==========================================
    // CLOSE ADD PRODUCT MODAL
    // ==========================================

    const closeAddModal = () => {

        if (formLoading) {
            return;
        }

        setShowAddModal(false);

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
    // HANDLE SUPPLIER FORM INPUT
    // ==========================================

    const handleSupplierInputChange = (event) => {

        const {
            name,
            value
        } = event.target;

        setSupplierForm((previousData) => ({
            ...previousData,
            [name]: value
        }));

    };


    // ==========================================
    // HANDLE CATEGORY FORM INPUT
    // ==========================================

    const handleCategoryInputChange = (event) => {

        const {
            name,
            value
        } = event.target;

        setCategoryForm((previousData) => ({
            ...previousData,
            [name]: value
        }));

    };


    // ==========================================
    // ADD SUPPLIER FROM PRODUCT FORM
    // ==========================================

    const handleAddSupplier = async (event) => {

        event.preventDefault();

        setInlineFormError("");

        if (!supplierForm.supplier_name.trim()) {

            setInlineFormError(
                "Supplier name is required."
            );

            return;
        }

        try {

            setSavingSupplier(true);

            const response = await fetch(
                `${API_BASE_URL}/api/suppliers`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        supplier_name:
                            supplierForm.supplier_name.trim(),

                        contact:
                            supplierForm.contact.trim(),

                        email:
                            supplierForm.email.trim(),

                        address:
                            supplierForm.address.trim()

                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to add supplier."
                );

            }

            // Refresh supplier list
            fetchSuppliers();

            // Automatically select new supplier
            setFormData((previousData) => ({
                ...previousData,
                supplier_id: String(result.supplier_id)
            }));

            // Reset supplier form
            setSupplierForm({
                supplier_name: "",
                contact: "",
                email: "",
                address: ""
            });

            setShowSupplierForm(false);

            setInlineFormError("");

        } catch (error) {

            console.error(
                "Error adding supplier:",
                error
            );

            setInlineFormError(
                error.message
            );

        } finally {

            setSavingSupplier(false);

        }

    };


    // ==========================================
    // ADD CATEGORY FROM PRODUCT FORM
    // ==========================================

    const handleAddCategory = async (event) => {

        event.preventDefault();

        setInlineFormError("");

        if (!categoryForm.category_name.trim()) {

            setInlineFormError(
                "Category name is required."
            );

            return;
        }

        try {

            setSavingCategory(true);

            const response = await fetch(
                `${API_BASE_URL}/api/categories`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        category_name:
                            categoryForm.category_name.trim()

                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to add category."
                );

            }

            // Refresh category list
            fetchCategories();

            // Automatically select new category
            setFormData((previousData) => ({
                ...previousData,
                category_id: String(result.category_id)
            }));

            // Reset category form
            setCategoryForm({
                category_name: ""
            });

            setShowCategoryForm(false);

            setInlineFormError("");

        } catch (error) {

            console.error(
                "Error adding category:",
                error
            );

            setInlineFormError(
                error.message
            );

        } finally {

            setSavingCategory(false);

        }

    };

    // ==========================================
    // DELETE PRODUCT
    // ==========================================

    const handleDeleteProduct = async (productId) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) {
            return;
        }

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/products/${productId}`,
                {
                    method: "DELETE"
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to delete product."
                );

            }

            // Refresh product list
            fetchProducts();

        } catch (error) {

            console.error(
                "Error deleting product:",
                error
            );

            setError(error.message);

        }

    };

    // ==========================================
    // OPEN EDIT PRODUCT
    // ==========================================

    const handleEditProduct = async (productId) => {

        try {

            setFormError("");

            const response = await fetch(
                `${API_BASE_URL}/api/products/${productId}`
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to fetch product."
                );

            }

            const product = result.data;
            console.log("EDIT PRODUCT DATA:", product);

            setEditingProductId(productId);

            fetchCategories();
            fetchSuppliers();

            setFormData({
                product_name: product.product_name || "",
                category_id: String(product.category_id),
                supplier_id: String(product.supplier_id),
                price: product.price ?? "",
                current_stock: product.current_stock ?? "",
                minimum_stock: product.minimum_stock ?? "",
                reorder_level: product.reorder_level ?? ""
            });

            setShowAddModal(true);

        } catch (error) {

            console.error(
                "Error loading product:",
                error
            );

            setError(error.message);

        }

    };

    // ==========================================
    // ADD / UPDATE PRODUCT
    // ==========================================

    const handleAddProduct = async (event) => {

        event.preventDefault();

        setFormError("");

        // ==========================================
        // VALIDATION
        // ==========================================

        if (!formData.product_name.trim()) {

            setFormError(
                "Product name is required."
            );

            return;
        }

        if (!formData.category_id) {

            setFormError(
                "Please select a category."
            );

            return;
        }

        if (!formData.supplier_id) {

            setFormError(
                "Please select a supplier."
            );

            return;
        }

        if (
            formData.price === "" ||
            Number(formData.price) < 0
        ) {

            setFormError(
                "Please enter a valid price."
            );

            return;
        }


        try {

            setFormLoading(true);


            // ==========================================
            // DETERMINE ADD OR EDIT
            // ==========================================

            const isEditing =
                editingProductId !== null;


            const url = isEditing

                ? `${API_BASE_URL}/api/products/${editingProductId}`

                : `${API_BASE_URL}/api/products`;


            const method =
                isEditing
                    ? "PUT"
                    : "POST";


            // ==========================================
            // SEND REQUEST
            // ==========================================

            const response = await fetch(
                url,
                {
                    method: method,

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        product_name:
                            formData.product_name.trim(),

                        category_id:
                            Number(formData.category_id),

                        supplier_id:
                            Number(formData.supplier_id),

                        price:
                            Number(formData.price),

                        current_stock:
                            Number(formData.current_stock) || 0,

                        minimum_stock:
                            Number(formData.minimum_stock) || 0,

                        reorder_level:
                            Number(formData.reorder_level) || 0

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
                            ? "Failed to update product."
                            : "Failed to add product."
                    )
                );

            }


            // ==========================================
            // CLOSE MODAL
            // ==========================================

            setShowAddModal(false);

            setEditingProductId(null);

            setFormError("");


            // ==========================================
            // REFRESH PRODUCTS
            // ==========================================

            fetchProducts();


        } catch (error) {

            console.error(
                editingProductId !== null
                    ? "Error updating product:"
                    : "Error adding product:",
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
    // DETERMINE STOCK STATUS
    // ==========================================

    const getStockStatus = (product) => {

        if (
            Number(product.current_stock) === 0
        ) {

            return "Out of Stock";

        }

        if (
            Number(product.current_stock) <=
            Number(product.reorder_level)
        ) {

            return "Low Stock";

        }

        return "Healthy";

    };


    // ==========================================
    // FILTER PRODUCTS
    // ==========================================

    const filteredProducts =
        products.filter((product) => {

            const search =
                searchTerm.toLowerCase();


            const matchesSearch =

                product.product_name
                    ?.toLowerCase()
                    .includes(search)

                ||

                product.category_name
                    ?.toLowerCase()
                    .includes(search)

                ||

                product.supplier_name
                    ?.toLowerCase()
                    .includes(search);


            const matchesCategory =

                selectedCategory === "" ||

                product.category_name ===
                selectedCategory;


            const productStatus =
                getStockStatus(product);


            const matchesStatus =

                selectedStatus === "" ||

                productStatus ===
                selectedStatus;


            return (
                matchesSearch &&
                matchesCategory &&
                matchesStatus
            );

        });


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div className="products-page">


            {/* ==================================
                PAGE HEADER
            ================================== */}

            <div className="products-header">

                <div className="products-title">

                    <h1>
                        Products
                    </h1>

                    <p>
                        Manage your products, stock levels
                        and inventory information.
                    </p>

                </div>


                <Button
                    onClick={openAddModal}
                >
                    + Add Product
                </Button>

            </div>


            {/* ==================================
                SEARCH & FILTERS
            ================================== */}

            <div className="products-filters">


                <div className="search-wrapper">

                    <span className="search-icon">
                        🔍
                    </span>


                    <input
                        type="text"
                        placeholder="Search products..."
                        className="search-input"

                        value={searchTerm}

                        onChange={(event) =>
                            setSearchTerm(
                                event.target.value
                            )
                        }
                    />

                </div>


                <select
                    className="filter-select"

                    value={selectedCategory}

                    onChange={(event) =>
                        setSelectedCategory(
                            event.target.value
                        )
                    }
                >

                    <option value="">
                        All Categories
                    </option>


                    {
                        [
                            ...new Set(
                                products
                                    .map(
                                        (product) =>
                                            product.category_name
                                    )
                                    .filter(Boolean)
                            )
                        ]
                            .map((category) => (

                                <option
                                    key={category}
                                    value={category}
                                >
                                    {category}
                                </option>

                            ))
                    }

                </select>


                <select
                    className="filter-select"

                    value={selectedStatus}

                    onChange={(event) =>
                        setSelectedStatus(
                            event.target.value
                        )
                    }
                >

                    <option value="">
                        All Stock Status
                    </option>

                    <option value="Healthy">
                        Healthy
                    </option>

                    <option value="Low Stock">
                        Low Stock
                    </option>

                    <option value="Out of Stock">
                        Out of Stock
                    </option>

                </select>

            </div>


            {/* ==================================
                PRODUCTS CARD
            ================================== */}

            <div className="products-card">


                <div className="products-card-header">

                    <div>

                        <h2>
                            Product Inventory
                        </h2>

                        <p>
                            View and manage all products
                            in your inventory.
                        </p>

                    </div>


                    <span className="product-count">

                        {filteredProducts.length}

                        {" "}

                        {
                            filteredProducts.length === 1
                                ? "Product"
                                : "Products"
                        }

                    </span>

                </div>


                {/* LOADING */}

                {loading && (

                    <div className="products-message">

                        Loading products...

                    </div>

                )}


                {/* ERROR */}

                {!loading && error && (

                    <div className="products-message products-error">

                        {error}

                    </div>

                )}


                {/* TABLE */}

                {!loading && !error && (

                    <div className="products-table-wrapper">

                        <table className="products-table">


                            <thead>

                                <tr>

                                    <th>
                                        Product
                                    </th>

                                    <th>
                                        Category
                                    </th>

                                    <th>
                                        Supplier
                                    </th>

                                    <th>
                                        Price
                                    </th>

                                    <th>
                                        Stock
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                    <th>
                                        Actions
                                    </th>

                                </tr>

                            </thead>


                            <tbody>


                                {filteredProducts.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="7"
                                            className="empty-product"
                                        >

                                            <strong>
                                                No products to display
                                            </strong>

                                            <span>
                                                Try changing your
                                                search or filters.
                                            </span>

                                        </td>

                                    </tr>

                                ) : (


                                    filteredProducts.map(
                                        (product) => (

                                            <tr
                                                key={
                                                    product.product_id
                                                }
                                            >

                                                <td>

                                                    <strong>
                                                        {
                                                            product.product_name
                                                        }
                                                    </strong>

                                                </td>


                                                <td>
                                                    {
                                                        product.category_name ||
                                                        "-"
                                                    }
                                                </td>


                                                <td>
                                                    {
                                                        product.supplier_name ||
                                                        "-"
                                                    }
                                                </td>


                                                <td>
                                                    ₹
                                                    {
                                                        Number(
                                                            product.price
                                                        ).toLocaleString(
                                                            "en-IN"
                                                        )
                                                    }
                                                </td>


                                                <td>
                                                    {
                                                        product.current_stock
                                                    }
                                                </td>


                                                <td>

                                                    <StatusBadge
                                                        status={
                                                            getStockStatus(
                                                                product
                                                            )
                                                        }
                                                    />

                                                </td>


                                                <td>

                                                    <div className="table-actions">
                                                        <Button type="button" onClick={() =>
                                                            handleEditProduct(product.product_id)
                                                        }
                                                        >
                                                            Edit
                                                        </Button>

                                                        <Button
                                                            variant="danger"
                                                            onClick={() =>
                                                                handleDeleteProduct(
                                                                    product.product_id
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
                ADD PRODUCT MODAL
            ================================== */}

            {showAddModal && (

                <div
                    className="modal-overlay"

                    onClick={closeAddModal}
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
                                    {editingProductId !== null
                                        ? "Edit Product"
                                        : "Add Product"}
                                </h2>

                                <p>
                                    {editingProductId !== null
                                        ? "Update the product information below."
                                        : "Enter the product information below."}
                                </p>

                            </div>


                            <button
                                type="button"
                                className="modal-close"
                                onClick={closeAddModal}
                            >
                                ×
                            </button>

                        </div>


                        {/* FORM */}

                        <form
                            className="product-form"
                            onSubmit={handleAddProduct}
                        >


                            {/* ERROR */}

                            {formError && (

                                <div className="form-error">

                                    {formError}

                                </div>

                            )}


                            {/* PRODUCT NAME */}

                            <div className="form-group">

                                <label>
                                    Product Name
                                </label>

                                <input
                                    type="text"
                                    name="product_name"

                                    value={
                                        formData.product_name
                                    }

                                    onChange={
                                        handleInputChange
                                    }

                                    placeholder="Enter product name"
                                />

                            </div>


                            {/* ==================================
                             CATEGORY + SUPPLIER
                             ================================== */}

                            <div className="form-row">

                                {/* CATEGORY */}

                                <div className="form-group">

                                    <label>
                                        Category
                                    </label>

                                    <select
                                        name="category_id"
                                        value={formData.category_id}
                                        onChange={handleInputChange}
                                    >

                                        <option value="">
                                            Select category
                                        </option>

                                        {categories.map((category) => (

                                            <option
                                                key={category.category_id}
                                                value={category.category_id}
                                            >
                                                {category.category_name}
                                            </option>

                                        ))}

                                    </select>

                                    <button
                                        type="button"
                                        className="app-button app-button-secondary"
                                        onClick={() => {

                                            setShowCategoryForm(
                                                !showCategoryForm
                                            );

                                            setShowSupplierForm(false);

                                            setInlineFormError("");

                                        }}
                                    >
                                        + Add New Category
                                    </button>

                                </div>


                                {/* SUPPLIER */}

                                <div className="form-group">

                                    <label>
                                        Supplier
                                    </label>

                                    <select
                                        name="supplier_id"
                                        value={formData.supplier_id}
                                        onChange={handleInputChange}
                                    >

                                        <option value="">
                                            Select supplier
                                        </option>

                                        {suppliers.map((supplier) => (

                                            <option
                                                key={supplier.supplier_id}
                                                value={supplier.supplier_id}
                                            >
                                                {supplier.supplier_name}
                                            </option>

                                        ))}

                                    </select>

                                    <button
                                        type="button"
                                        className="app-button app-button-secondary"
                                        onClick={() => {

                                            setShowSupplierForm(
                                                !showSupplierForm
                                            );

                                            setShowCategoryForm(false);

                                            setInlineFormError("");

                                        }}
                                    >
                                        + Add New Supplier
                                    </button>

                                </div>

                            </div>


                            {/* ==================================
    INLINE CATEGORY FORM
================================== */}

                            {showCategoryForm && (

                                <div className="inline-create-box">

                                    <div className="inline-create-header">

                                        <div>

                                            <h3>
                                                Add New Category
                                            </h3>

                                            <p>
                                                Create a category without leaving this form.
                                            </p>

                                        </div>

                                        <button
                                            type="button"
                                            className="inline-close-button"
                                            onClick={() => {
                                                setShowCategoryForm(false);
                                                setInlineFormError("");
                                            }}
                                        >
                                            ×
                                        </button>

                                    </div>


                                    {inlineFormError && (

                                        <div className="form-error">

                                            {inlineFormError}

                                        </div>

                                    )}


                                    <div className="inline-create-content">

                                        <div className="form-group">

                                            <label>
                                                Category Name
                                            </label>

                                            <input
                                                type="text"
                                                name="category_name"
                                                value={categoryForm.category_name}
                                                onChange={handleCategoryInputChange}
                                                placeholder="Enter category name"
                                            />

                                        </div>


                                        <div className="product-form-actions">

                                            <Button
                                                type="button"
                                                className="app-button app-button-secondary"
                                                onClick={() => {
                                                    setShowCategoryForm(false);
                                                    setInlineFormError("");
                                                }}
                                                disabled={savingCategory}
                                            >
                                                Cancel
                                            </Button>

                                            <Button
                                                type="button"
                                                className="app-button app-button-primary"
                                                disabled={savingCategory}
                                                onClick={handleAddCategory}
                                            >
                                                {savingCategory
                                                    ? "Adding..."
                                                    : "Add Category"}
                                            </Button>

                                        </div>

                                    </div>

                                </div>

                            )}

                            {/* ==================================
    INLINE SUPPLIER FORM
================================== */}

                            {showSupplierForm && (

                                <div className="inline-create-box">

                                    <div className="inline-create-header">

                                        <div>

                                            <h3>
                                                Add New Supplier
                                            </h3>

                                            <p>
                                                Create a supplier without leaving this form.
                                            </p>

                                        </div>

                                        <button
                                            type="button"
                                            className="inline-close-button"
                                            onClick={() => {
                                                setShowSupplierForm(false);
                                                setInlineFormError("");
                                            }}
                                        >
                                            ×
                                        </button>

                                    </div>


                                    {inlineFormError && (

                                        <div className="form-error">

                                            {inlineFormError}

                                        </div>

                                    )}


                                    <div className="inline-create-content">

                                        {/* SUPPLIER NAME */}

                                        <div className="form-group">

                                            <label>
                                                Supplier Name
                                            </label>

                                            <input
                                                type="text"
                                                name="supplier_name"
                                                value={supplierForm.supplier_name}
                                                onChange={handleSupplierInputChange}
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
                                                    value={supplierForm.contact}
                                                    onChange={handleSupplierInputChange}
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
                                                    value={supplierForm.email}
                                                    onChange={handleSupplierInputChange}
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
                                                value={supplierForm.address}
                                                onChange={handleSupplierInputChange}
                                                placeholder="Supplier address"
                                            />

                                        </div>


                                        {/* BUTTONS */}

                                        <div className="inline-form-actions">

                                            <Button
                                                type="button"
                                                onClick={() => {
                                                    setShowSupplierForm(false);
                                                    setInlineFormError("");
                                                }}
                                            >
                                                Cancel
                                            </Button>


                                            <Button
                                                type="button"
                                                disabled={savingSupplier}
                                                onClick={handleAddSupplier}
                                            >
                                                {savingSupplier
                                                    ? "Adding..."
                                                    : "Add Supplier"}
                                            </Button>

                                        </div>

                                    </div>

                                </div>

                            )}

                            {/* PRICE + STOCK */}

                            <div className="form-row">


                                <div className="form-group">

                                    <label>
                                        Price (₹)
                                    </label>

                                    <input
                                        type="number"
                                        name="price"

                                        value={
                                            formData.price
                                        }

                                        onChange={
                                            handleInputChange
                                        }

                                        min="0"
                                        step="0.01"

                                        placeholder="0.00"
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Current Stock
                                    </label>

                                    <input
                                        type="number"
                                        name="current_stock"

                                        value={
                                            formData.current_stock
                                        }

                                        onChange={
                                            handleInputChange
                                        }

                                        min="0"

                                        placeholder="0"
                                    />

                                </div>

                            </div>


                            {/* MINIMUM + REORDER */}

                            <div className="form-row">


                                <div className="form-group">

                                    <label>
                                        Minimum Stock
                                    </label>

                                    <input
                                        type="number"
                                        name="minimum_stock"

                                        value={
                                            formData.minimum_stock
                                        }

                                        onChange={
                                            handleInputChange
                                        }

                                        min="0"

                                        placeholder="0"
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Reorder Level
                                    </label>

                                    <input
                                        type="number"
                                        name="reorder_level"

                                        value={
                                            formData.reorder_level
                                        }

                                        onChange={
                                            handleInputChange
                                        }

                                        min="0"

                                        placeholder="0"
                                    />

                                </div>

                            </div>


                            {/* BUTTONS */}

                            <div className="product-form-actions">

                                <Button
                                    type="button"
                                    onClick={closeAddModal}
                                >
                                    Cancel
                                </Button>


                                <Button
                                    type="submit"
                                    disabled={formLoading}
                                >

                                    {
                                        formLoading
                                            ? (editingProductId !== null
                                                ? "Updating..."
                                                : "Adding...")
                                            : (editingProductId !== null
                                                ? "Update Product"
                                                : "Add Product")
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

export default Products;


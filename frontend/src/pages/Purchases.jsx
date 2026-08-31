
import { useEffect, useState } from "react";

function Purchases() {

    // ==========================================
    // PURCHASE DATA
    // ==========================================

    const [purchases, setPurchases] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [purchaseLoading, setPurchaseLoading] = useState(false);
    const [purchaseError, setPurchaseError] = useState("");

// ==========================================
// SEARCH & FILTERS
// ==========================================

const [searchTerm, setSearchTerm] = useState("");

const [dateFilter, setDateFilter] = useState("");

const [supplierFilter, setSupplierFilter] = useState("");

    // ==========================================
    // MODAL STATES
    // ==========================================

    const [showPurchaseModal, setShowPurchaseModal] = useState(false);
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [showProductModal, setShowProductModal] = useState(false);
    const [editingPurchase, setEditingPurchase] = useState(null);

    // ==========================================
    // PURCHASE FORM
    // ==========================================

    const [purchaseForm, setPurchaseForm] = useState({
        supplier_id: "",
        product_id: "",
        quantity: "",
        purchase_price: "",
        purchase_date: new Date().toISOString().split("T")[0]
    });

    // ==========================================
    // SUPPLIER FORM
    // ==========================================

    const [supplierForm, setSupplierForm] = useState({
        supplier_name: "",
        contact: "",
        email: "",
        address: ""
    });

    const [supplierLoading, setSupplierLoading] = useState(false);
    const [supplierError, setSupplierError] = useState("");

    // ==========================================
    // PRODUCT FORM
    // ==========================================

    const [productForm, setProductForm] = useState({
        product_name: "",
        category_id: "",
        supplier_id: "",
        price: "",
        current_stock: "0",
        minimum_stock: "0",
        reorder_level: "0"
    });

    const [productLoading, setProductLoading] = useState(false);
    const [productError, setProductError] = useState("");

    // ==========================================
    // FETCH PURCHASES
    // ==========================================

    const fetchPurchases = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:5000/api/purchases"
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to load purchases."
                );

            }

            setPurchases(result.data || []);

        } catch (error) {

            console.error(
                "Fetch purchases error:",
                error
            );

            setError(error.message);

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // FETCH SUPPLIERS
    // ==========================================

    const fetchSuppliers = async () => {

        try {

            const response = await fetch(
                "http://localhost:5000/api/suppliers"
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to load suppliers."
                );

            }

            setSuppliers(result.data || []);

        } catch (error) {

            console.error(
                "Fetch suppliers error:",
                error
            );

            setError(error.message);

        }

    };


    // ==========================================
    // FETCH PRODUCTS
    // ==========================================

    const fetchProducts = async () => {

        try {

            const response = await fetch(
                "http://localhost:5000/api/products"
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to load products."
                );

            }

            setProducts(result.data || []);

        } catch (error) {

            console.error(
                "Fetch products error:",
                error
            );

            setError(error.message);

        }

    };


    // ==========================================
    // FETCH CATEGORIES
    // ==========================================

    const fetchCategories = async () => {

        try {

            const response = await fetch(
                "http://localhost:5000/api/categories"
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to load categories."
                );

            }

            setCategories(result.data || []);

        } catch (error) {

            console.error(
                "Fetch categories error:",
                error
            );

        }

    };


    // ==========================================
    // LOAD ALL DATA
    // ==========================================

    useEffect(() => {

        fetchPurchases();
        fetchSuppliers();
        fetchProducts();
        fetchCategories();

    }, []);


    // ==========================================
    // PURCHASE FORM CHANGE
    // ==========================================

    const handlePurchaseChange = (event) => {

        const {
            name,
            value
        } = event.target;

        setPurchaseForm((previous) => ({
            ...previous,
            [name]: value
        }));

    };

 // ==========================================
// ADD PURCHASE
// ==========================================

const handleAddPurchase = async (event) => {

    event.preventDefault();
    console.log("SAVE PURCHASE CLICKED");

    try {

        setPurchaseLoading(true);
        setPurchaseError("");

        // Basic validation
        if (
            !purchaseForm.supplier_id ||
            !purchaseForm.product_id ||
            !purchaseForm.quantity ||
            purchaseForm.purchase_price === ""
        ) {
            throw new Error(
                "Supplier, product, quantity and purchase price are required."
            );
        }

        const response = await fetch(
            editingPurchase
        ? `http://localhost:5000/api/purchases/${editingPurchase.purchase_id}`
        : "http://localhost:5000/api/purchases",
    {
        method: editingPurchase ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    supplier_id: Number(
                        purchaseForm.supplier_id
                    ),

                    product_id: Number(
                        purchaseForm.product_id
                    ),

                    quantity: Number(
                        purchaseForm.quantity
                    ),

                   purchase_price: Number(
                        purchaseForm.purchase_price
                    ),
                    purchase_date:
                    purchaseForm.purchase_date
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {

            throw new Error(
                result.message ||
                "Failed to add purchase."
            );

        }

        // Refresh purchase table
        await fetchPurchases();

        // Refresh products so stock is updated
        await fetchProducts();

        // Reset purchase form
        setPurchaseForm({
            supplier_id: "",
            product_id: "",
            quantity: "",
            purchase_price: "",
            purchase_date:
                new Date().toISOString().split("T")[0]
        });

        // Close modal
        setShowPurchaseModal(false);

    } catch (error) {

        console.error(
            "Add purchase error:",
            error
        );

        setPurchaseError(
            error.message
        );

    } finally {

        setPurchaseLoading(false);

    }

};

// ==========================================
// EDIT PURCHASE
// ==========================================

const handleEditPurchase = (purchase) => {

    setEditingPurchase(purchase);

    setPurchaseError("");

    setPurchaseForm({
        supplier_id: String(purchase.supplier_id),
        product_id: String(purchase.product_id),
        quantity: String(purchase.quantity),
        purchase_price: String(purchase.purchase_price),
        purchase_date: purchase.purchase_date
            ? new Date(purchase.purchase_date)
                .toISOString()
                .split("T")[0]
            : new Date().toISOString().split("T")[0]
    });

    setShowPurchaseModal(true);

};
// ==========================================
// DELETE PURCHASE
// ==========================================

const handleDeletePurchase = async (purchaseId) => {

    const confirmed = window.confirm(
        "Are you sure you want to delete this purchase?"
    );

    if (!confirmed) {
        return;
    }

    try {

        setPurchaseError("");

        const response = await fetch(
            `http://localhost:5000/api/purchases/${purchaseId}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {

            throw new Error(
                result.message ||
                "Failed to delete purchase."
            );

        }

        // Refresh purchase table
        await fetchPurchases();

        // Refresh products so stock is updated
        await fetchProducts();

    } catch (error) {

        console.error(
            "Delete purchase error:",
            error
        );

        setPurchaseError(
            error.message
        );

    }

};
    // ==========================================
    // SUPPLIER FORM CHANGE
    // ==========================================

    const handleSupplierChange = (event) => {

        const {
            name,
            value
        } = event.target;

        setSupplierForm((previous) => ({
            ...previous,
            [name]: value
        }));

    };


    // ==========================================
    // PRODUCT FORM CHANGE
    // ==========================================

    const handleProductChange = (event) => {

        const {
            name,
            value
        } = event.target;

        setProductForm((previous) => ({
            ...previous,
            [name]: value
        }));

    };


    // ==========================================
    // ADD SUPPLIER
    // ==========================================

    const handleAddSupplier = async (event) => {

        event.preventDefault();
        setSupplierError(""); 
        if (!supplierForm.supplier_name.trim()) {
            setSupplierError(
                "Supplier name is required."
            );
            return;
        }
        
        try {

            setSupplierLoading(true);
            

            const response = await fetch(
                "http://localhost:5000/api/suppliers",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(
                        supplierForm
                    )
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to add supplier."
                );

            }

            // Refresh suppliers
            await fetchSuppliers();

            // Automatically select new supplier
            setPurchaseForm((previous) => ({
                ...previous,
                supplier_id: String(
                    result.supplier_id
                )
            }));

            // Reset form
            setSupplierForm({
                supplier_name: "",
                contact: "",
                email: "",
                address: ""
            });

            setShowSupplierModal(false);

        } catch (error) {

            console.error(
                "Add supplier error:",
                error
            );

            setSupplierError(
                error.message
            );

        } finally {

            setSupplierLoading(false);

        }

    };


    // ==========================================
    // ADD PRODUCT
    // ==========================================

    const handleAddProduct = async (event) => {

    event.preventDefault();

    setProductError("");

    if (!productForm.product_name.trim()) {

        setProductError(
            "Product name is required."
        );

        return;
    }

    if (!productForm.category_id) {

        setProductError(
            "Please select a category."
        );

        return;
    }

    if (!productForm.supplier_id) {

        setProductError(
            "Please select a supplier."
        );

        return;
    }

    if (
        productForm.price === "" ||
        Number(productForm.price) < 0
    ) {

        setProductError(
            "Please enter a valid price."
        );

        return;
    }

    try {

        setProductLoading(true);

            const response = await fetch(
                "http://localhost:5000/api/products",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(
                        productForm
                    )
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to add product."
                );

            }

            // Refresh products
            await fetchProducts();

            // Automatically select new product
            setPurchaseForm((previous) => ({
                ...previous,
                product_id: String(
                    result.product_id
                )
            }));

            // Reset form
            setProductForm({
                product_name: "",
                category_id: "",
                supplier_id: "",
                price: "",
                current_stock: "0",
                minimum_stock: "0",
                reorder_level: "0"
            });

            setShowProductModal(false);

        } catch (error) {

            console.error(
                "Add product error:",
                error
            );

            setProductError(
                error.message
            );

        } finally {

            setProductLoading(false);

        }

    };


    // ==========================================
    // OPEN SUPPLIER MODAL
    // ==========================================

    const openSupplierModal = () => {

        setSupplierError("");

        setSupplierForm({
            supplier_name: "",
            contact: "",
            email: "",
            address: ""
        });

        setShowSupplierModal(true);

    };


    // ==========================================
    // OPEN PRODUCT MODAL
    // ==========================================

    const openProductModal = () => {

        setProductError("");

        setProductForm({
            product_name: "",
            category_id: "",
            supplier_id:
                purchaseForm.supplier_id || "",
            price: "",
            current_stock: "0",
            minimum_stock: "0",
            reorder_level: "0"
        });

        setShowProductModal(true);

    };


    // ==========================================
    // OPEN PURCHASE MODAL
    // ==========================================

    const openPurchaseModal = () => {

        setError("");

        setShowPurchaseModal(true);

    };


    // ==========================================
    // CLOSE PURCHASE MODAL
    // ==========================================

    const closePurchaseModal = () => {

        setShowPurchaseModal(false);
        setPurchaseError("");

    };

// ==========================================
// FILTER PURCHASES
// ==========================================

const filteredPurchases = purchases.filter((purchase) => {

    const search = searchTerm.toLowerCase();

    const matchesSearch =
        purchase.product_name
            ?.toLowerCase()
            .includes(search)

        ||

        purchase.supplier_name
            ?.toLowerCase()
            .includes(search);


    const matchesSupplier =
        supplierFilter === "" ||
        String(purchase.supplier_id) ===
        String(supplierFilter);


    // ==========================================
    // DATE FILTER
    // ==========================================

    let matchesDate = true;

    if (dateFilter !== "") {

        const purchaseDate = new Date(
            purchase.purchase_date
        );

        const year =
            purchaseDate.getFullYear();

        const month =
            String(
                purchaseDate.getMonth() + 1
            ).padStart(2, "0");

        const day =
            String(
                purchaseDate.getDate()
            ).padStart(2, "0");

        const formattedPurchaseDate =
            `${year}-${month}-${day}`;


        matchesDate =
            formattedPurchaseDate === dateFilter;

    }


    return (
        matchesSearch &&
        matchesSupplier &&
        matchesDate
    );

});
    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div className="purchases-page">

            {/* ==========================================
                PAGE HEADER
            ========================================== */}

    <div className="purchases-page-header">

    <div>

        <h1>
            Purchase Management
        </h1>

        <p>
            Record and manage incoming inventory stock.
        </p>

    </div>

    <button
        className="app-button app-button-primary"
        onClick={openPurchaseModal}
    >
        + Add Purchase
    </button>

</div>

{/* ==========================================
    SEARCH + FILTERS
========================================== */}

<div className="products-filters">

    {/* SEARCH */}

    <div className="search-wrapper">

        <span className="search-icon">
            🔍
        </span>

        <input
            type="text"
            placeholder="Search purchases..."
            className="search-input"
            value={searchTerm}
            onChange={(event) =>
                setSearchTerm(event.target.value)
            }
        />

    </div>


    {/* DATE FILTER */}

    <div className="date-filter-wrapper">

        

        <input
    type="date"
    className="date-filter"
    value={dateFilter}
    onChange={(event) =>
        setDateFilter(event.target.value)
    }
/>

    </div>


    {/* SUPPLIER FILTER */}

    <select
        className="filter-select"
        value={supplierFilter}
        onChange={(event) =>
            setSupplierFilter(event.target.value)
        }
    >

        <option value="">
            All Suppliers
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

</div>
            {/* ==========================================
                ERROR
            ========================================== */}

            {error && (

                <div className="purchase-error">
                    {error}
                </div>

            )}


            {/* ==========================================
                LOADING
            ========================================== */}

            {loading ? (

                <div className="purchase-loading">
                    Loading purchases...
                </div>

            ) : purchases.length === 0 ? (

                /* ==========================================
                   EMPTY STATE
                ========================================== */

                <div className="purchase-empty">

                    <div className="purchase-empty-icon">
                        ↓
                    </div>

                    <h2>
                        No purchases yet
                    </h2>

                    <p>
                        Add your first purchase to increase
                        product stock.
                    </p>

                </div>

            ) : (

                

                /* ==========================================
                   PURCHASE TABLE
                ========================================== */

                <div className="purchase-table-card">

    <div className="purchase-card-header">

        <div>

            <h2>
                Purchase History
            </h2>

            <p>
                View and manage all purchase records.
            </p>

        </div>

        <span className="product-count">

            {filteredPurchases.length}

            {" "}

            {
                purchases.length === 1
                    ? "Purchase"
                    : "Purchases"
            }

        </span>

    </div>

  

    <table className="purchase-table">

        <thead>

                            <tr>

                                <th>
                                    Product
                                </th>

                                <th>
                                    Supplier
                                </th>

                                <th>
                                    Quantity
                                </th>

                                <th>
                                    Purchase Price
                                </th>

                                <th>
                                    Purchase Date
                                </th>
                                
                                <th>
                                    Actions
                                </th>

                            </tr>

                        </thead>

                       <tbody>

    {filteredPurchases.length === 0 ? (

        <tr>

            <td
                colSpan="6"
                className="empty-product"
            >

                <strong>
                    No purchases found
                </strong>

                <span>
                    Try changing your search.
                </span>

            </td>

        </tr>

    ) : (

        filteredPurchases.map((purchase) => (

            <tr key={purchase.purchase_id}>

                <td>
                    <strong>
                        {purchase.product_name}
                    </strong>
                </td>

                <td>
                    {purchase.supplier_name}
                </td>

                <td>
                    {purchase.quantity}
                </td>

                <td>
                    ₹
                    {Number(
                        purchase.purchase_price
                    ).toFixed(2)}
                </td>

                <td>
                    {purchase.purchase_date
                        ? new Date(
                            purchase.purchase_date
                        ).toLocaleString()
                        : "-"
                    }
                </td>

                <td style={{ display: "flex", gap: "10px" }}>

                    <button
                        className="app-button app-button-primary"
                        onClick={() =>
                            handleEditPurchase(purchase)
                        }
                    >
                        Edit
                    </button>

                    <button
                        className="app-button app-button-danger"
                        onClick={() =>
                            handleDeletePurchase(
                                purchase.purchase_id
                            )
                        }
                    >
                        Delete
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
                ADD PURCHASE MODAL
            ========================================== */}

            {showPurchaseModal && (

                <div className="modal-overlay">

                    <div className="product-modal">

                        <div className="product-modal-header">

                            <div>

                                <h2>
                                    Add New Purchase
                                </h2>

                                <p>
                                    Record incoming inventory stock.
                                </p>

                            </div>

                            <button
                                className="modal-close"
                                onClick={closePurchaseModal}
                            >
                                ×
                            </button>

                        </div>


                       <form 
                       className="product-form" 
                       onSubmit={handleAddPurchase}
                       noValidate
                       >
                           {purchaseError && (
                            <div className="form-error">
                                {purchaseError}
                                </div>
                            )}

                            {/* SUPPLIER */}

                            <div className="form-group">

                                <label>
                                    Supplier
                                </label>

                                <div
                                    style={{
                                        display: "flex",
                                        gap: "10px"
                                    }}
                                >

                                    <select
                                        name="supplier_id"
                                        value={
                                            purchaseForm.supplier_id
                                        }
                                        onChange={
                                            handlePurchaseChange
                                        }
                                        className="filter-select"
                                        style={{
                                            flex: 1,
                                            width: "auto"
                                        }}
                                    >

                                        <option value="">
                                            Select Supplier
                                        </option>

                                        {suppliers.map(
                                            (supplier) => (

                                                <option
                                                    key={
                                                        supplier.supplier_id
                                                    }
                                                    value={
                                                        supplier.supplier_id
                                                    }
                                                >
                                                    {
                                                        supplier.supplier_name
                                                    }
                                                </option>

                                            )
                                        )}

                                    </select>

                                    <button
                                        type="button"
                                        className="app-button app-button-secondary"
                                        onClick={
                                            openSupplierModal
                                        }
                                    >
                                        + New Supplier
                                    </button>

                                </div>

                            </div>


                            {/* PRODUCT */}

                            <div className="form-group">

                                <label>
                                    Product
                                </label>

                                <div
                                    style={{
                                        display: "flex",
                                        gap: "10px"
                                    }}
                                >

                                    <select
                                        name="product_id"
                                        value={
                                            purchaseForm.product_id
                                        }
                                        onChange={
                                            handlePurchaseChange
                                        }
                                        className="filter-select"
                                        style={{
                                            flex: 1,
                                            width: "auto"
                                        }}
                                    >

                                        <option value="">
                                            Select Product
                                        </option>
                                        
                                        {products
                                        .filter(
                                            (product) =>
                                                String(product.supplier_id) ===
                                            String(purchaseForm.supplier_id)
                                        )
                                        .map(
                                            (product) => (
                                            <option 
                                            key={ 
                                                product.product_id
                                            }
                                            value={
                                                product.product_id
                                            }
                                            >
                                                {
                                                product.product_name
                                                }
                                            </option>
                                            ))}

                                    </select>

                                    <button
                                        type="button"
                                        className="app-button app-button-secondary"
                                        onClick={
                                            openProductModal
                                        }
                                    >
                                        + New Product
                                    </button>

                                </div>

                            </div>


                            {/* QUANTITY + PRICE */}

                            <div className="form-row">

                                <div className="form-group">

                                    <label>
                                        Quantity
                                    </label>

                                    <input
                                        type="number"
                                        name="quantity"
                                        min="1"
                                        value={
                                            purchaseForm.quantity
                                        }
                                        onChange={
                                            handlePurchaseChange
                                        }
                                        placeholder="Enter quantity"
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Purchase Price
                                    </label>

                                    <input
                                        type="number"
                                        name="purchase_price"
                                        min="0"
                                        step="0.01"
                                        value={
                                            purchaseForm.purchase_price
                                        }
                                        onChange={
                                            handlePurchaseChange
                                        }
                                        placeholder="Enter price"
                                    />

                                </div>

                            </div>


                            {/* PURCHASE DATE */}

                            <div className="form-group">

                                <label>
                                    Purchase Date
                                </label>

                                <input
                                    type="date"
                                    name="purchase_date"
                                    value={
                                        purchaseForm.purchase_date
                                    }
                                    onChange={
                                        handlePurchaseChange
                                    }
                                />

                            </div>


                            {/* ACTIONS */}

                           <div className="product-form-actions">
                            <button 
                            type="button" className="app-button app-button-secondary" 
                            onClick={closePurchaseModal}
                            disabled={purchaseLoading} 
                            >
                                Cancel
                            </button>
                            
                            <button
                            type="submit"
                            className="app-button app-button-primary"
                            disabled={purchaseLoading}
                            >
                                {purchaseLoading
                                ? "Saving..."
                                : "Save Purchase"
                                }
                            </button>
                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* ==========================================
                ADD SUPPLIER MODAL
            ========================================== */}

            {showSupplierModal && (

                <div className="modal-overlay">

                    <div className="product-modal">

                        <div className="product-modal-header">

                            <div>

                                <h2>
                                    Add New Supplier
                                </h2>

                                <p>
                                    Add a supplier to your inventory.
                                </p>

                            </div>

                            <button
                                className="modal-close"
                                onClick={() => {
                                    setShowSupplierModal(false);
                                    setSupplierError("");
                                }}
                            >
                                ×
                            </button>

                        </div>


                       <form
                       className="product-form"
                       onSubmit={handleAddSupplier}
                       noValidate
                       >

                        {supplierError && (

                                <div className="form-error">
                                    {supplierError}

                                </div>

                            )}

                            <div className="form-group">

                                <label>
                                    Supplier Name
                                </label>

                                <input
                                type="text"
                                name="supplier_name"
                                value={
                                    supplierForm.supplier_name
                                }
                                onChange={
                                    handleSupplierChange
                                }
                                placeholder="Enter supplier name"
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Contact
                                </label>

                                <input
                                    type="text"
                                    name="contact"
                                    value={
                                        supplierForm.contact
                                    }
                                    onChange={
                                        handleSupplierChange
                                    }
                                    placeholder="Enter contact number"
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
                                        supplierForm.email
                                    }
                                    onChange={
                                        handleSupplierChange
                                    }
                                    placeholder="Enter email address"
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Address
                                </label>

                                <input
                                    type="text"
                                    name="address"
                                    value={
                                        supplierForm.address
                                    }
                                    onChange={
                                        handleSupplierChange
                                    }
                                    placeholder="Enter supplier address"
                                />

                            </div>


                            


                            <div className="product-form-actions">

                                <button
                                    type="button"
                                    className="app-button app-button-secondary"
                                    onClick={() =>
                                        setShowSupplierModal(false)
                                    }
                                    disabled={supplierLoading}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="app-button app-button-primary"
                                    disabled={supplierLoading}
                                >
                                    {supplierLoading
                                        ? "Saving..."
                                        : "Save Supplier"
                                    }
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* ==========================================
                ADD PRODUCT MODAL
            ========================================== */}

            {showProductModal && (

                <div className="modal-overlay">

                    <div className="product-modal">

                        <div className="product-modal-header">

                            <div>

                                <h2>
                                    Add New Product
                                </h2>

                                <p>
                                    Add a product to your inventory.
                                </p>

                            </div>

                            <button
                                className="modal-close"
                                onClick={() => {
                                    setShowProductModal(false);
                                    setProductError("");
                                }}
                            >
                                ×
                            </button>

                        </div>


                        <form
                            className="product-form"
                            onSubmit={handleAddProduct}
                            noValidate
                        >
                            {productError && (

                                <div className="form-error">
                                    {productError}
                                </div>

                            )}

                            <div className="form-group">

                                <label>
                                    Product Name
                                </label>

                                <input
                                    type="text"
                                    name="product_name"
                                    value={
                                        productForm.product_name
                                    }
                                    onChange={
                                        handleProductChange
                                    }
                                    placeholder="Enter product name"
                                    
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Category
                                </label>

                                <select
                                name="category_id"
                                value={productForm.category_id}
                                onChange={handleProductChange}
                                >

                                    <option value="">
                                        Select Category
                                    </option>

                                    {categories.map(
                                        (category) => (

                                            <option
                                                key={
                                                    category.category_id
                                                }
                                                value={
                                                    category.category_id
                                                }
                                            >
                                                {
                                                    category.category_name
                                                }
                                            </option>

                                        )
                                    )}

                                </select>

                            </div>


                            <div className="form-group">

                                <label>
                                    Supplier
                                </label>

                                <select
                                    name="supplier_id"
                                    value={
                                        productForm.supplier_id
                                    }
                                    onChange={
                                        handleProductChange
                                    }
                                    
                                >

                                    <option value="">
                                        Select Supplier
                                    </option>

                                    {suppliers.map(
                                        (supplier) => (

                                            <option
                                                key={
                                                    supplier.supplier_id
                                                }
                                                value={
                                                    supplier.supplier_id
                                                }
                                            >
                                                {
                                                    supplier.supplier_name
                                                }
                                            </option>

                                        )
                                    )}

                                </select>

                            </div>


                            <div className="form-row">

                                <div className="form-group">

                                    <label>
                                        Price
                                    </label>

                                    <input
                                        type="number"
                                        name="price"
                                        min="0"
                                        step="0.01"
                                        value={
                                            productForm.price
                                        }
                                        onChange={
                                            handleProductChange
                                        }
                                        placeholder="Enter price"
                                        
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Current Stock
                                    </label>

                                    <input
                                        type="number"
                                        name="current_stock"
                                        min="0"
                                        value={
                                            productForm.current_stock
                                        }
                                        onChange={
                                            handleProductChange
                                        }
                                    />

                                </div>

                            </div>


                            <div className="form-row">

                                <div className="form-group">

                                    <label>
                                        Minimum Stock
                                    </label>

                                    <input
                                        type="number"
                                        name="minimum_stock"
                                        min="0"
                                        value={
                                            productForm.minimum_stock
                                        }
                                        onChange={
                                            handleProductChange
                                        }
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Reorder Level
                                    </label>

                                    <input
                                        type="number"
                                        name="reorder_level"
                                        min="0"
                                        value={
                                            productForm.reorder_level
                                        }
                                        onChange={
                                            handleProductChange
                                        }
                                    />

                                </div>

                            </div>


                            


                            <div className="product-form-actions">

                                <button
                                    type="button"
                                    className="app-button app-button-secondary"
                                    onClick={() =>
                                        setShowProductModal(false)
                                    }
                                    disabled={productLoading}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="app-button app-button-primary"
                                    disabled={productLoading}
                                >
                                    {productLoading
                                        ? "Saving..."
                                        : "Save Product"
                                    }
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );

}

export default Purchases;


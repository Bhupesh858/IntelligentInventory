import { useEffect, useState } from "react";
import Button from "../components/Button";
import { API_BASE_URL } from "../config/api";

function Sales() {

    // ==========================================
    // SALES DATA
    // ==========================================

    const [sales, setSales] = useState([]);
    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [saleError, setSaleError] = useState("");

// ==========================================
// SEARCH & FILTERS
// ==========================================

const [searchTerm, setSearchTerm] = useState("");
const [dateFilter, setDateFilter] = useState("");
const [productFilter, setProductFilter] = useState("");


    // ==========================================
    // MODAL
    // ==========================================

    const [showSaleModal, setShowSaleModal] = useState(false);
    const [editingSale, setEditingSale] = useState(null);


    // ==========================================
    // SALE FORM
    // ==========================================

    const [saleForm, setSaleForm] = useState({
    product_id: "",
    quantity: "",
    sale_price: "",
    sale_date: ""
});

    const [saleLoading, setSaleLoading] = useState(false);


    // ==========================================
    // FETCH SALES
    // ==========================================

    const fetchSales = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_BASE_URL}/api/sales`
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to load sales."
                );

            }

            setSales(result.data || []);

        } catch (error) {

            console.error(
                "Fetch sales error:",
                error
            );

            setError(error.message);

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // FETCH PRODUCTS
    // ==========================================

    const fetchProducts = async () => {

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/products`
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
    // INITIAL LOAD
    // ==========================================

    useEffect(() => {

        fetchSales();
        fetchProducts();

    }, []);


    // ==========================================
    // FORM CHANGE
    // ==========================================

    const handleSaleChange = (event) => {

        const {
            name,
            value
        } = event.target;

        setSaleForm((previous) => ({
            ...previous,
            [name]: value
        }));

    };


// ==========================================
// FILTER SALES
// ==========================================

const filteredSales = sales.filter((sale) => {

    const search = searchTerm.toLowerCase();

    const matchesSearch =
        sale.product_name
            ?.toLowerCase()
            .includes(search);

    const purchaseDate = sale.sale_date
        ? new Date(sale.sale_date)
            .toISOString()
            .substring(0, 10)
        : "";

    const matchesDate =
        dateFilter === "" ||
        purchaseDate === dateFilter;

    const matchesProduct =
    productFilter === "" ||
    String(sale.product_id) === String(productFilter);    

    return (
        matchesSearch &&
        matchesDate &&
        matchesProduct
    );

});
// ==========================================
// ADD / UPDATE SALE
// ==========================================

const handleSaveSale = async (event) => {

    event.preventDefault();

    setSaleError("");

    // ==========================================
    // VALIDATION
    // ==========================================

    if (!saleForm.product_id) {

        setSaleError(
            "Please select a product."
        );

        return;
    }

    if (
        !saleForm.quantity ||
        Number(saleForm.quantity) <= 0
    ) {

        setSaleError(
            "Quantity must be greater than 0."
        );

        return;
    }

    if (
        saleForm.sale_price === "" ||
        Number(saleForm.sale_price) < 0
    ) {

        setSaleError(
            "Please enter a valid sale price."
        );

        return;
    }


    try {

        setSaleLoading(true);


        const isEditing =
            editingSale !== null;


        const url = isEditing

            ? `${API_BASE_URL}/api/sales/${editingSale.sale_id}`

            : `${API_BASE_URL}/api/sales`;


        const response = await fetch(
            url,
            {
                method: isEditing
                    ? "PUT"
                    : "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
    product_id:
        Number(
            saleForm.product_id
        ),

    quantity:
        Number(
            saleForm.quantity
        ),

    sale_price:
        Number(
            saleForm.sale_price
        ),

    sale_date:
        saleForm.sale_date
})

            }
        );

console.log("SALE FORM DATA:", saleForm);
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
                        ? "Failed to update sale."
                        : "Failed to record sale."
                )
            );

        }

        if (!saleForm.sale_date) {

    setSaleError(
        "Please select a sale date."
    );

    return;
}


        // ==========================================
        // REFRESH DATA
        // ==========================================

        await fetchSales();

        await fetchProducts();


        // ==========================================
        // RESET FORM
        // ==========================================

        setSaleForm({
    product_id: "",
    quantity: "",
    sale_price: "",
    sale_date: ""
});


        setEditingSale(null);

        setSaleError("");

        setShowSaleModal(false);


    } catch (error) {

        console.error(
            "Save sale error:",
            error
        );

        setSaleError(
            error.message
        );

    } finally {

        setSaleLoading(false);

    }

};
// ==========================================
// EDIT SALE
// ==========================================

const handleEditSale = (sale) => {

    setEditingSale(sale);

    setSaleError("");

   setSaleForm({
    product_id: String(sale.product_id),
    quantity: String(sale.quantity),
    sale_price: String(sale.sale_price),
    sale_date: String(sale.sale_date).slice(0, 10)
});

    setShowSaleModal(true);

};

// ==========================================
// DELETE SALE
// ==========================================

const handleDeleteSale = async (saleId) => {

    const confirmed = window.confirm(
        "Are you sure you want to delete this sale?"
    );

    if (!confirmed) {
        return;
    }

    try {

        setError("");

        const response = await fetch(
            `${API_BASE_URL}/api/sales/${saleId}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {

            throw new Error(
                result.message ||
                "Failed to delete sale."
            );

        }

        // Refresh sales table
        await fetchSales();

        // Refresh products so stock is updated
        await fetchProducts();

    } catch (error) {

        console.error(
            "Delete sale error:",
            error
        );

        setError(error.message);

    }
};
    // ==========================================
    // OPEN ADD SALE MODAL
    // ==========================================

    const openSaleModal = () => {

        setEditingSale(null);

        setSaleError("");

       setSaleForm({
    product_id: "",
    quantity: "",
    sale_price: "",
    sale_date: ""
});

        setShowSaleModal(true);

    };


    // ==========================================
    // CLOSE SALE MODAL
    // ==========================================

    const closeSaleModal = () => {

        if (saleLoading) {
            return;
        }

        setShowSaleModal(false);

        setEditingSale(null);

        setSaleError("");

        setSaleForm({
    product_id: "",
    quantity: "",
    sale_price: "",
    sale_date: ""
});
    };


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div className="sales-page">

            {/* ==========================================
                PAGE HEADER
            ========================================== */}

            <div className="sales-page-header">

                <div>

                    <h1>
                        Sales Management
                    </h1>

                    <p>
                        Record and manage outgoing inventory sales.
                    </p>

                </div>

                <Button
                    onClick={openSaleModal}
                >
                    + Add Sale
                </Button>

            </div>


            {/* ==========================================
                ERROR
            ========================================== */}

            {error && (

                <div className="sales-error">

                    {error}

                </div>

            )}


            {/* ==========================================
                SALES CARD
            ========================================== */}

            {loading ? (

                <div className="sales-loading">

                    Loading sales...

                </div>

            ) : (

                <div className="sales-table-card">

{/* ==========================================
    SEARCH & DATE FILTER
========================================== */}

<div className="sales-filters">

    <div className="search-wrapper">

        <span className="search-icon">
            🔍
        </span>

        <input
            type="text"
            placeholder="Search sales..."
            className="search-input"
            value={searchTerm}
            onChange={(event) =>
                setSearchTerm(event.target.value)
            }
        />

    </div>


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

<div className="product-filter-wrapper">

    <select
        className="product-filter"
        value={productFilter}
        onChange={(event) =>
            setProductFilter(event.target.value)
        }
    >

        <option value="">
            All Products
        </option>

        {products.map((product) => (

            <option
                key={product.product_id}
                value={product.product_id}
            >
                {product.product_name}
            </option>

        ))}

    </select>

</div>

</div>

                    {/* ==========================================
                        CARD HEADER
                    ========================================== */}

                    <div className="sales-card-header">

                        <div>

                            <h2>
                                Sales History
                            </h2>

                            <p>
                                View and manage all sales records.
                            </p>

                        </div>


                        <span className="product-count">

                            {filteredSales.length}

                            {" "}

                            {
                            filteredSales.length === 1
                            ? "Sale"
                            : "Sales"
                            }

                        </span>

                    </div>




                    {/* ==========================================
                        TABLE
                    ========================================== */}

                    <div className="sales-table-wrapper">

                        <table className="sales-table">

                            <thead>

                                <tr>

                                    <th>
                                        Product
                                    </th>

                                    <th>
                                        Quantity
                                    </th>

                                    <th>
                                        Sale Price
                                    </th>

                                    <th>
                                        Sale Date
                                    </th>

                                    <th>
                                        Actions
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {filteredSales.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="5"
                                            className="empty-sale"
                                        >

                                            <strong>
    {sales.length === 0
        ? "No sales found"
        : "No matching sales found"
    }
</strong>

<span>
    {sales.length === 0
        ? "Record your first sale to get started."
        : "Try adjusting your search or date filter."
    }
</span>

                                        </td>

                                    </tr>

                                ) : (

                                    filteredSales.map((sale) => (

                                        <tr
                                            key={sale.sale_id}
                                        >

                                            <td>

                                                <strong>
                                                    {sale.product_name}
                                                </strong>

                                            </td>


                                            <td>
                                                {sale.quantity}
                                            </td>


                                            <td>
                                                ₹
                                                {Number(
                                                    sale.sale_price
                                                ).toFixed(2)}
                                            </td>


                                            <td>

                                               {sale.sale_date
                                               ? sale.sale_date
                                               : "-"
                                               }

                                            </td>


                                            <td>

                                                <div className="table-actions">

                                                    <Button
                                                    onClick={() => handleEditSale(sale)}
                                                    >
                                                        Edit
                                                    </Button>

                                                    <Button
                                                    variant="danger"
                                                    onClick={() =>
                                                        handleDeleteSale(sale.sale_id)
                                                        }
                                                        >
                                                            Delete
                                                    </Button>
                                                </div>

                                            </td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            )}


            {/* ==========================================
                ADD / EDIT SALE MODAL
            ========================================== */}

            {showSaleModal && (

                <div
                    className="modal-overlay"
                    onClick={closeSaleModal}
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
                                        editingSale
                                            ? "Edit Sale"
                                            : "Add New Sale"
                                    }

                                </h2>

                                <p>

                                    {
                                        editingSale
                                            ? "Update the sale information below."
                                            : "Record an outgoing inventory sale."
                                    }

                                </p>

                            </div>


                            <button
                                type="button"
                                className="modal-close"
                                onClick={closeSaleModal}
                            >
                                ×
                            </button>

                        </div>


                        {/* FORM */}

                      <form
                      className="product-form"
                      onSubmit={handleSaveSale}
                      noValidate
                      >

                            {saleError && (

                                <div className="form-error">

                                    {saleError}

                                </div>

                            )}


                            {/* PRODUCT */}

                            <div className="form-group">

                                <label>
                                    Product
                                </label>

                                <select
                                    name="product_id"
                                    value={
                                        saleForm.product_id
                                    }
                                    onChange={
                                        handleSaleChange
                                    }
                                >

                                    <option value="">
                                        Select Product
                                    </option>

                                    {products.map(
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

                                        )
                                    )}

                                </select>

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
                                            saleForm.quantity
                                        }
                                        onChange={
                                            handleSaleChange
                                        }
                                        placeholder="Enter quantity"
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Sale Price
                                    </label>

                                    <input
                                        type="number"
                                        name="sale_price"
                                        min="0"
                                        step="0.01"
                                        value={
                                            saleForm.sale_price
                                        }
                                        onChange={
                                            handleSaleChange
                                        }
                                        placeholder="Enter sale price"
                                    />

                                </div>

                            </div>

{/* SALE DATE */}

<div className="form-group">

    <label>
        Sale Date
    </label>

    <input
        type="date"
        name="sale_date"
        value={saleForm.sale_date || ""}
        onChange={handleSaleChange}
    />

</div>

                            {/* ACTIONS */}

                            <div className="product-form-actions">

                                <Button
                                    type="button"
                                    onClick={closeSaleModal}
                                    disabled={saleLoading}
                                >
                                    Cancel
                                </Button>


                                <Button
                                    type="submit"
                                    disabled={saleLoading}
                                >
                                    {saleLoading
                                        ? "Saving..."
                                        : editingSale
                                            ? "Update Sale"
                                            : "Save Sale"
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

export default Sales;
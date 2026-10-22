import { useEffect, useState } from "react";
import Button from "../components/Button";
import { API_BASE_URL } from "../config/api";

function Inventory() {

    // ==========================================
    // TRANSACTION DATA
    // ==========================================

    const [transactions, setTransactions] = useState([]);
    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [modalError, setModalError] = useState("");

    // ==========================================
    // SEARCH & FILTER STATES
    // ==========================================

    const [searchTerm, setSearchTerm] = useState("");

    const [transactionType, setTransactionType] = useState("");

    const [dateFilter, setDateFilter] = useState("");


    // ==========================================
    // EDIT & DELETE STATES
    // ==========================================

    const [editingTransactionId, setEditingTransactionId] = useState(null);

    const [deletingTransactionId, setDeletingTransactionId] = useState(null);


    // ==========================================
    // TRANSACTION FORM
    // ==========================================

    const [transactionForm, setTransactionForm] = useState({
        product_id: "",
        transaction_type: "",
        quantity: "",
        transaction_date: ""
    });


    // ==========================================
    // TRANSACTION MODAL
    // ==========================================

    const [showTransactionModal, setShowTransactionModal] = useState(false);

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

        }

    };
    // ==========================================
    // FETCH INVENTORY TRANSACTIONS
    // ==========================================

    const fetchTransactions = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_BASE_URL}/api/inventory/transactions`
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to load inventory transactions."
                );

            }

            setTransactions(result.data || []);

        } catch (error) {

            console.error(
                "Fetch transactions error:",
                error
            );

            setError(error.message);

        } finally {

            setLoading(false);

        }

    };

    // ==========================================
    // VALIDATE TRANSACTION FORM
    // ==========================================

    const validateTransaction = () => {

        if (!transactionForm.product_id) {

            setModalError("Please select a product.");
            return false;

        }

        if (!transactionForm.transaction_type) {

            setModalError("Please select a transaction type.");
            return false;

        }

        if (!transactionForm.transaction_date) {

            setModalError("Please select a transaction date.");
            return false;
        }

        const quantity = Number(transactionForm.quantity);

        if (
            transactionForm.quantity === "" ||
            !Number.isInteger(quantity)
        ) {

            setModalError("Please enter a valid whole number.");
            return false;

        }

        // Adjustment can be positive or negative
        if (
            transactionForm.transaction_type === "ADJUSTMENT" &&
            quantity === 0
        ) {

            setModalError(
                "Adjustment quantity cannot be zero."
            );

            return false;

        }

        // Purchase, Sale and Damage must be positive
        if (
            transactionForm.transaction_type !== "ADJUSTMENT" &&
            quantity <= 0
        ) {

            setModalError(
                "Quantity must be greater than zero."
            );

            return false;

        }

        setModalError("");

        return true;

    };
    // ==========================================
    // ADD INVENTORY TRANSACTION
    // ==========================================

    const handleAddTransaction = async () => {

        if (!validateTransaction()) {
            return;
        }

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/inventory/transactions`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        product_id: transactionForm.product_id,
                        transaction_type:
                            transactionForm.transaction_type,
                        quantity:
                            Number(transactionForm.quantity),
                        transaction_date:
                            transactionForm.transaction_date
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to add transaction."
                );

            }

            await fetchTransactions();

            setShowTransactionModal(false);

            setTransactionForm({
                product_id: "",
                transaction_type: "",
                quantity: ""
            });

            setError("");

        } catch (error) {

            console.error(
                "Add transaction error:",
                error
            );

            setModalError(error.message);

        }

    };

    // ==========================================
    // OPEN EDIT TRANSACTION
    // ==========================================

    const handleEditTransaction = async (transactionId) => {

        try {

            setModalError("");

            const response = await fetch(
                `${API_BASE_URL}/api/inventory/transactions/${transactionId}`
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to fetch transaction."
                );

            }

            const transaction = result.data;

            setEditingTransactionId(transactionId);

            setTransactionForm({
                product_id: String(transaction.product_id),

                transaction_type:
                    transaction.transaction_type || "",

                quantity:
                    String(transaction.quantity),

                transaction_date:
                    transaction.transaction_date
                        ? String(transaction.transaction_date).slice(0, 10)
                        : ""
            });

            setShowTransactionModal(true);

        } catch (error) {

            console.error(
                "Error loading transaction:",
                error
            );

            setError(error.message);

        }

    };// ==========================================
    // UPDATE INVENTORY TRANSACTION
    // ==========================================

    const handleUpdateTransaction = async () => {

        if (!validateTransaction()) {
            return;
        }

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/inventory/transactions/${editingTransactionId}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        product_id: transactionForm.product_id,
                        transaction_type:
                            transactionForm.transaction_type,
                        quantity:
                            Number(transactionForm.quantity),
                        transaction_date:
                            transactionForm.transaction_date
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to update transaction."
                );

            }

            // Refresh transactions
            await fetchTransactions();

            // Close modal
            setShowTransactionModal(false);

            // Reset edit state
            setEditingTransactionId(null);

            // Reset form
            setTransactionForm({
                product_id: "",
                transaction_type: "",
                quantity: ""
            });

            setModalError("");
            setError("");

        } catch (error) {

            console.error(
                "Update transaction error:",
                error
            );

            setModalError(error.message);

        }

    };

    // ==========================================
    // DELETE INVENTORY TRANSACTION
    // ==========================================

    const handleDeleteTransaction = async (transactionId) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmed) {
            return;
        }

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/inventory/transactions/${transactionId}`,
                {
                    method: "DELETE"
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Failed to delete transaction."
                );

            }

            // Refresh transaction list
            await fetchTransactions();

            setError("");

        } catch (error) {

            console.error(
                "Delete transaction error:",
                error
            );

            setError(error.message);

        }

    };
    // ==========================================
    // INITIAL LOAD
    // ==========================================

    useEffect(() => {

        fetchTransactions();
        fetchProducts();

    }, []);

    // ==========================================
    // FILTER TRANSACTIONS
    // ==========================================

    const filteredTransactions = transactions.filter((transaction) => {

        // SEARCH FILTER
        const matchesSearch =
            transaction.product_name
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase());


        // DATE FILTER
        const matchesDate =
            dateFilter === "" ||
            transaction.transaction_date === dateFilter;

        // TRANSACTION TYPE FILTER
        const matchesType =
            transactionType === "" ||
            transaction.transaction_type === transactionType;


        return (
            matchesSearch &&
            matchesType &&
            matchesDate
        );

    });
    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div className="inventory-page">

            {/* ==========================================
                PAGE HEADER
            ========================================== */}

            <div className="inventory-page-header">

                <div className="inventory-title">

                    <h1>
                        Inventory
                    </h1>

                    <p>
                        Track stock movements and inventory transactions.
                    </p>

                </div>

                <Button
                    type="button"
                    onClick={() => {
                        setEditingTransactionId(null);
                        setModalError("");

                        setTransactionForm({
                            product_id: "",
                            transaction_type: "",
                            quantity: "",
                            transaction_date: ""
                        });

                        setShowTransactionModal(true);
                    }}
                >
                    + Add Transaction
                </Button>

            </div>


            {/* ==========================================
                ERROR
            ========================================== */}

            {error && (

                <div className="inventory-error">

                    {error}

                </div>

            )}


            {/* ==========================================
                INVENTORY TRANSACTIONS
            ========================================== */}

            {loading ? (

                <div className="inventory-loading">

                    Loading transactions...

                </div>

            ) : (

                <div className="inventory-card">

                    {/* ==========================================
    TRANSACTION FILTERS
========================================== */}

                    <div className="inventory-filters">

                        <div className="search-wrapper">

                            <span className="search-icon">
                                🔍
                            </span>

                            <input
                                type="text"
                                id="transaction-search"
                                name="transaction-search"
                                placeholder="Search transactions..."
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
                                id="transaction-date"
                                name="transaction-date"
                                className="date-filter"
                                value={dateFilter}
                                onChange={(event) =>
                                    setDateFilter(event.target.value)
                                }
                            />

                        </div>


                        <div className="transaction-type-wrapper">

                            <select
                                id="transaction-type"
                                name="transaction-type"
                                className="transaction-type-filter"
                                value={transactionType}
                                onChange={(event) =>
                                    setTransactionType(event.target.value)
                                }
                            >

                                <option value="">
                                    All Types
                                </option>

                                <option value="PURCHASE">
                                    Purchase
                                </option>

                                <option value="SALE">
                                    Sale
                                </option>

                                <option value="ADJUSTMENT">
                                    Adjustment
                                </option>

                                <option value="DAMAGE">
                                    Damage
                                </option>

                            </select>

                        </div>

                    </div>

                    {/* ==========================================
                        CARD HEADER
                    ========================================== */}

                    <div className="inventory-card-header">

                        <div>

                            <h2>
                                Inventory Transactions
                            </h2>

                            <p>
                                View and manage all stock movements.
                            </p>

                        </div>


                        <span className="inventory-count">

                            {filteredTransactions.length}

                            {" "}

                            {
                                filteredTransactions.length === 1
                                    ? "Transaction"
                                    : "Transactions"
                            }

                        </span>

                    </div>


                    {/* ==========================================
                        TRANSACTION TABLE
                    ========================================== */}

                    <div className="inventory-table-wrapper">

                        <table className="inventory-table">

                            <thead>

                                <tr>

                                    <th>
                                        Product
                                    </th>

                                    <th>
                                        Transaction Type
                                    </th>

                                    <th>
                                        Quantity
                                    </th>

                                    <th>
                                        Transaction Date
                                    </th>
                                    <th>
                                        Actions
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {filteredTransactions.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="5"
                                            className="empty-inventory"
                                        >

                                            <strong>
                                                No transactions found
                                            </strong>

                                            <span>
                                                Inventory transactions will appear here.
                                            </span>

                                        </td>

                                    </tr>

                                ) : (

                                    filteredTransactions.map((transaction) => (

                                        <tr
                                            key={transaction.transaction_id}
                                        >

                                            <td>

                                                <strong>
                                                    {transaction.product_name}
                                                </strong>

                                            </td>


                                            <td>
                                                {transaction.transaction_type
                                                    ?.toLowerCase()
                                                    .replace(/\b\w/g, (letter) =>
                                                        letter.toUpperCase()
                                                    )}
                                            </td>


                                            <td>
                                                {transaction.quantity}
                                            </td>


                                            <td>
                                                {transaction.transaction_date
                                                    ? transaction.transaction_date
                                                    : "-"}
                                            </td>

                                            <td>

                                                <div className="table-actions">
                                                    <Button
                                                        type="button"
                                                        onClick={() =>
                                                            handleEditTransaction(
                                                                transaction.transaction_id
                                                            )
                                                        }
                                                    >
                                                        Edit
                                                    </Button>

                                                    <Button
                                                        variant="danger"
                                                        type="button"
                                                        onClick={() =>
                                                            handleDeleteTransaction(
                                                                transaction.transaction_id
                                                            )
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
    ADD TRANSACTION MODAL
========================================== */}

            {showTransactionModal && (

                <div
                    className="modal-overlay"
                    onClick={() => {
                        setShowTransactionModal(false);
                        setModalError("");
                        setEditingTransactionId(null);

                        setTransactionForm({
                            product_id: "",
                            transaction_type: "",
                            quantity: ""
                        });
                    }}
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
                                    {editingTransactionId
                                        ? "Edit Inventory Transaction"
                                        : "Add Inventory Transaction"}
                                </h2>

                                <p>
                                    {editingTransactionId
                                        ? "Update the stock movement or adjustment."
                                        : "Record a stock movement or adjustment."}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="modal-close"
                                onClick={() => {
                                    setShowTransactionModal(false);
                                    setModalError("");

                                    setTransactionForm({
                                        product_id: "",
                                        transaction_type: "",
                                        quantity: ""
                                    });
                                }}
                            >
                                ×
                            </button>

                        </div>


                        {/* FORM */}

                        <form
                            className="product-form"
                            onSubmit={(event) => {
                                event.preventDefault();

                                if (editingTransactionId) {
                                    handleUpdateTransaction();
                                } else {
                                    handleAddTransaction();
                                }
                            }}
                        >

                            {/* ERROR */}

                            {modalError && (

                                <div className="form-error">

                                    {modalError}

                                </div>

                            )}


                            {/* PRODUCT */}

                            <div className="form-group">

                                <label>
                                    Product
                                </label>

                                <select
                                    id="transaction-product"
                                    name="transaction-product"
                                    value={transactionForm.product_id}
                                    onChange={(event) =>
                                        setTransactionForm({
                                            ...transactionForm,
                                            product_id:
                                                event.target.value
                                        })
                                    }
                                >

                                    <option value="">
                                        Select Product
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


                            {/* TRANSACTION TYPE */}

                            <div className="form-group">

                                <label>
                                    Transaction Type
                                </label>

                                <select
                                    id="transaction-type-modal"
                                    name="transaction-type-modal"
                                    value={transactionForm.transaction_type}
                                    onChange={(event) =>
                                        setTransactionForm({
                                            ...transactionForm,
                                            transaction_type:
                                                event.target.value
                                        })
                                    }
                                >
                                    {!editingTransactionId && (
                                        <option value="">
                                            Select Transaction Type
                                        </option>
                                    )}

                                    {editingTransactionId &&
                                        transactionForm.transaction_type === "" && (
                                            <option value="">
                                                Select Transaction Type
                                            </option>
                                        )}

                                    {editingTransactionId &&
                                        transactionForm.transaction_type === "PURCHASE" && (
                                            <option value="PURCHASE">
                                                Purchase
                                            </option>
                                        )}

                                    {editingTransactionId &&
                                        transactionForm.transaction_type === "SALE" && (
                                            <option value="SALE">
                                                Sale
                                            </option>
                                        )}

                                    <option value="ADJUSTMENT">
                                        Adjustment
                                    </option>

                                    <option value="DAMAGE">
                                        Damage
                                    </option>
                                </select>

                            </div>


                            {/* ==========================================
    QUANTITY
========================================== */}

                            <div className="form-group">

                                <label htmlFor="transaction-quantity">
                                    Quantity
                                </label>

                                <input
                                    type="number"
                                    id="transaction-quantity"
                                    name="transaction-quantity"
                                    step="1"
                                    min={
                                        transactionForm.transaction_type === "ADJUSTMENT"
                                            ? undefined
                                            : 1
                                    }
                                    placeholder={
                                        transactionForm.transaction_type === "ADJUSTMENT"
                                            ? "Enter adjustment (+ or -)"
                                            : "Enter quantity"
                                    }
                                    value={transactionForm.quantity}
                                    onChange={(event) => {
                                        setTransactionForm({
                                            ...transactionForm,
                                            quantity: event.target.value
                                        });
                                    }}
                                />

                                {transactionForm.transaction_type === "ADJUSTMENT" && (
                                    <span className="form-help">
                                        Use a positive number to increase stock or a negative number to decrease stock.
                                    </span>
                                )}

                            </div>

                            {/* TRANSACTION DATE */}

                            <div className="form-group">

                                <label htmlFor="transaction-date-modal">
                                    Transaction Date
                                </label>

                                <input
                                    type="date"
                                    id="transaction-date-modal"
                                    name="transaction-date-modal"
                                    value={transactionForm.transaction_date}
                                    onChange={(event) =>
                                        setTransactionForm({
                                            ...transactionForm,
                                            transaction_date: event.target.value
                                        })
                                    }
                                />

                            </div>
                            {/* BUTTONS */}

                            <div className="product-form-actions">

                                <Button
                                    type="button"
                                    onClick={() => {
                                        setShowTransactionModal(false);
                                        setModalError("");

                                        setTransactionForm({
                                            product_id: "",
                                            transaction_type: "",
                                            quantity: ""
                                        });
                                    }}
                                >
                                    Cancel
                                </Button>


                                <Button
                                    type="submit"
                                >
                                    {editingTransactionId
                                        ? "Update Transaction"
                                        : "Add Transaction"}
                                </Button>

                            </div>

                        </form>

                    </div>

                </div>

            )}
        </div>

    );

}

export default Inventory;
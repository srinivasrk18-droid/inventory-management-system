
// ==========================================
// INVENTORY MANAGEMENT SYSTEM
// Storage: Browser LocalStorage
// ==========================================

// Load saved products or initialize sample data
const STORAGE_KEY = "inventoryProducts";

const sampleProducts = [
    {
        id: 1,
        name: "Laptop",
        category: "Electronics",
        price: 55000,
        quantity: 12,
        threshold: 5,
        active: true
    },
    {
        id: 2,
        name: "Wireless Mouse",
        category: "Accessories",
        price: 750,
        quantity: 4,
        threshold: 5,
        active: true
    },
    {
        id: 3,
        name: "Office Chair",
        category: "Furniture",
        price: 4500,
        quantity: 0,
        threshold: 5,
        active: false
    },
    {
        id: 4,
        name: "Keyboard",
        category: "Accessories",
        price: 1200,
        quantity: 20,
        threshold: 5,
        active: true
    }
];

let products;

try {
    const savedProducts = localStorage.getItem(STORAGE_KEY);
    products = savedProducts === null
        ? sampleProducts
        : JSON.parse(savedProducts);

    if (!Array.isArray(products)) {
        products = sampleProducts;
    }
} catch (error) {
    products = sampleProducts;
}

// Save inventory
function saveProducts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

// Escape user-entered content before inserting HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

    renderProducts();
});

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function updateDashboard() {

    const totalProducts = products.length;

    const totalUnits = products.reduce(
        (total, product) => total + product.quantity, 0
    );

    const inventoryValue = products.reduce(
        (total, product) =>
            total + product.price * product.quantity, 0
    );

    const lowStock = products.filter(
        product =>
            product.quantity <= product.threshold
    ).length;

    document.getElementById("totalProducts").textContent =
        totalProducts;

    document.getElementById("totalUnits").textContent =
        totalUnits;

    document.getElementById("inventoryValue").textContent =
        "₹" + inventoryValue.toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });

    document.getElementById("lowStock").textContent =
        lowStock;
}

// ==========================================
// PRODUCT TABLE
// ==========================================

function renderProducts() {

    const table = document.getElementById("productTable");

    const search = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const status = document.getElementById("statusFilter").value;

    const stock = document.getElementById("stockFilter").value;

    const sort = document.getElementById("sortFilter").value;

    let filteredProducts = products.filter(product => {

        const matchesSearch =
            product.name.toLowerCase().includes(search) ||
            product.category.toLowerCase().includes(search);

        const matchesStatus =
            status === "all" ||
            (status === "active" && product.active) ||
            (status === "inactive" && !product.active);

        let matchesStock = true;

        if (stock === "available") {
            matchesStock = product.quantity > product.threshold;
        }

        if (stock === "low") {
            matchesStock =
                product.quantity > 0 &&
                product.quantity <= product.threshold;
        }

        if (stock === "out") {
            matchesStock = product.quantity === 0;
        }

        return matchesSearch && matchesStatus && matchesStock;
    });

    // Sorting
    if (sort === "name") {
        filteredProducts.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }

    if (sort === "price") {
        filteredProducts.sort((a, b) =>
            a.price - b.price
        );
    }

    if (sort === "quantity") {
        filteredProducts.sort((a, b) =>
            b.quantity - a.quantity
        );
    }

    // Empty state
    if (filteredProducts.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    No products found.
                </td>
            </tr>
        `;
    } else {

        table.innerHTML = filteredProducts.map(product => {

            let stockStatus = "";
            let stockClass = "";

            if (product.quantity === 0) {
                stockStatus = "Out of Stock";
                stockClass = "out-stock";
            } else if (product.quantity <= product.threshold) {
                stockStatus = "Low Stock";
                stockClass = "low-stock";
            } else {
                stockStatus = "In Stock";
                stockClass = "in-stock";
            }

            const availability = product.active
                ? "Active"
                : "Inactive";

            const availabilityClass = product.active
                ? "active"
                : "inactive";

            return `
                <tr>
                    <td>
                        <span class="product-name">
                            ${escapeHTML(product.name)}
                        </span>
                    </td>

                    <td>
                        <span class="product-category">
                            ${escapeHTML(product.category)}
                        </span>
                    </td>

                    <td>
                        ₹${product.price.toLocaleString("en-IN", {
                            maximumFractionDigits: 2
                        })}
                    </td>

                    <td>
                        <div class="quantity-control">

                            <button
                                onclick="changeQuantity(${product.id}, -1)"
                                title="Decrease quantity"
                                aria-label="Decrease quantity"
                                ${product.quantity === 0 ? "disabled" : ""}
                            >−</button>

                            <strong>${product.quantity}</strong>

                            <button
                                onclick="changeQuantity(${product.id}, 1)"
                                title="Increase quantity"
                                aria-label="Increase quantity"
                            >+</button>

                        </div>
                    </td>

                    <td>
                        <span class="status ${stockClass}">
                            ${stockStatus}
                        </span>
                    </td>

                    <td>
                        <button
                            class="action-btn toggle-btn"
                            onclick="toggleAvailability(${product.id})"
                        >
                            <span class="status ${availabilityClass}">
                                ${availability}
                            </span>
                        </button>
                    </td>

                    <td>
                        <div class="actions">

                            <button
                                class="action-btn edit-btn"
                                onclick="editProduct(${product.id})"
                            >
                                Edit
                            </button>

                            <button
                                class="action-btn delete-btn"
                                onclick="deleteProduct(${product.id})"
                            >
                                Delete
                            </button>

                        </div>
                    </td>
                </tr>
            `;
        }).join("");
    }

    document.getElementById("productCount").textContent =
        `Showing ${filteredProducts.length} of ${products.length} products`;

    updateDashboard();
}

// ==========================================
// ADD PRODUCT
// ==========================================

function openModal() {

    document.getElementById("productForm").reset();

    document.getElementById("productId").value = "";

    document.getElementById("productThreshold").value = 5;

    document.getElementById("modalTitle").textContent =
        "Add New Product";

    document.getElementById("productModal").style.display =
        "flex";
}

// Close Modal
function closeModal() {
    document.getElementById("productModal").style.display =
        "none";
}

// ==========================================
// SAVE PRODUCT (ADD / UPDATE)
// ==========================================

document.getElementById("productForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const id = document.getElementById("productId").value;

        const name = document.getElementById("productName")
            .value.trim();

        const category = document.getElementById("productCategory")
            .value.trim();

        const price = Number(
            document.getElementById("productPrice").value
        );

        const quantity = Number(
            document.getElementById("productQuantity").value
        );

        const threshold = Number(
            document.getElementById("productThreshold").value
        );

        if (
            !name ||
            !category ||
            !Number.isFinite(price) ||
            !Number.isInteger(quantity) ||
            !Number.isInteger(threshold) ||
            price < 0 ||
            quantity < 0 ||
            threshold < 0
        ) {
            alert("Please enter valid product information.");
            return;
        }

        if (id) {

            // Update existing product
            const product = products.find(
                item => item.id === Number(id)
            );

            if (!product) {
                alert("Product not found.");
                return;
            }

            product.name = name;
            product.category = category;
            product.price = price;
            product.quantity = quantity;
            product.threshold = threshold;

            alert("Product updated successfully!");

        } else {

            // Add new product
            const newProduct = {
                id: Date.now(),
                name,
                category,
                price,
                quantity,
                threshold,
                active: true
            };

            products.push(newProduct);

            alert("Product added successfully!");
        }

        saveProducts();
        renderProducts();
        closeModal();
    }
);

// ==========================================
// EDIT PRODUCT
// ==========================================

function editProduct(id) {

    const product = products.find(
        item => item.id === id
    );

    if (!product) return;

    document.getElementById("productId").value =
        product.id;

    document.getElementById("productName").value =
        product.name;

    document.getElementById("productCategory").value =
        product.category;

    document.getElementById("productPrice").value =
        product.price;

    document.getElementById("productQuantity").value =
        product.quantity;

    document.getElementById("productThreshold").value =
        product.threshold;

    document.getElementById("modalTitle").textContent =
        "Edit Product";

    document.getElementById("productModal").style.display =
        "flex";
}

// ==========================================
// DELETE PRODUCT
// ==========================================

function deleteProduct(id) {

    const product = products.find(
        item => item.id === id
    );

    if (!product) return;

    const confirmDelete = confirm(
        `Are you sure you want to delete "${product.name}"?`
    );

    if (confirmDelete) {

        products = products.filter(
            item => item.id !== id
        );

        saveProducts();
        renderProducts();

        alert("Product deleted successfully!");
    }
}

// ==========================================
// INCREMENT / DECREMENT QUANTITY
// ==========================================

function changeQuantity(id, amount) {

    const product = products.find(
        item => item.id === id
    );

    if (!product) return;

    const newQuantity = product.quantity + amount;

    if (newQuantity < 0) {
        alert("Stock quantity cannot be negative!");
        return;
    }

    product.quantity = newQuantity;

    saveProducts();
    renderProducts();
}

// ==========================================
// TOGGLE PRODUCT AVAILABILITY
// ==========================================

function toggleAvailability(id) {

    const product = products.find(
        item => item.id === id
    );

    if (!product) return;

    product.active = !product.active;

    saveProducts();
    renderProducts();
}

// ==========================================
// RESET FILTERS
// ==========================================

function resetFilters() {

    document.getElementById("searchInput").value = "";

    document.getElementById("statusFilter").value = "all";

    document.getElementById("stockFilter").value = "all";

    document.getElementById("sortFilter").value = "default";

    renderProducts();
}

// ==========================================
// EXPORT INVENTORY TO CSV
// ==========================================

function exportCSV() {

    if (products.length === 0) {
        alert("No products available to export.");
        return;
    }

    const headers = [
        "ID",
        "Product Name",
        "Category",
        "Price",
        "Quantity",
        "Low Stock Threshold",
        "Availability",
        "Stock Value"
    ];

    const rows = products.map(product => [
        product.id,
        product.name,
        product.category,
        product.price,
        product.quantity,
        product.threshold,
        product.active ? "Active" : "Inactive",
        product.price * product.quantity
    ]);

    function escapeCSV(value) {
        return '"' + String(value).replace(/"/g, '""') + '"';
    }

    const csvContent = [
        headers,
        ...rows
    ].map(row =>
        row.map(escapeCSV).join(",")
    ).join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "inventory_report.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

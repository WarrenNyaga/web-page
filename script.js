const products = [
    { id: 1, name: "Apple", price: 100, category: "Fruit" ,emoji: "🍎" }, 
    { id: 2, name: "Vegetable oil", price: 1500, category: "Oil", emoji : "🛢️" }, 
    { id: 3, name: "Milk", price: 200, category: "Dairy",emoji: ",🥛" },
    { id: 4, name: "Bread", price: 100, category: "Bakery",emoji: "🍞" },
    { id: 5, name: "Eggs", price: 300, category: "Dairy" ,emoji: "🥚" },
    { id: 6, name: "Pampers:", price: 1400, category: "Baby", emoji: "👶" },

];

// Global State
let cart = [];
let filteredProducts = [...products];
let currentFilter = 'all';

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const searchInput = document.getElementById('searchInput');
const clearBtn = document.getElementById('clearBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartSummary = document.getElementById('cartSummary');
const noResults = document.getElementById('noResults');
const addToCartForm = document.getElementById('addToCartForm');
const productSelect = document.getElementById('productSelect');
const quantityInput = document.getElementById('quantity');
const checkoutBtn = document.getElementById('checkoutBtn');
const clearCartBtn = document.getElementById('clearCartBtn');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    renderProducts(products);
    populateProductSelect();
    attachEventListeners();
});

// Attach Event Listeners
function attachEventListeners() {
    // Search functionality with debounce
    searchInput.addEventListener('input', debounce(handleSearch, 300));
    
    // Clear search button
    clearBtn.addEventListener('click', clearSearch);
    
    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', handleFilter);
    });
    
    // Form submission
    addToCartForm.addEventListener('submit', handleFormSubmit);
    
    // Cart buttons
    checkoutBtn.addEventListener('click', handleCheckout);
    clearCartBtn.addEventListener('click', clearCart);
}

// Debounce Function - Prevents excessive function calls
function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
}

// Search Handler
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    // Show/hide clear button
    clearBtn.style.display = searchTerm ? 'block' : 'none';
    
    if (searchTerm.length === 0) {
        filteredProducts = products.filter(p => 
            currentFilter === 'all' ? true : p.category === currentFilter
        );
    } else {
        // Filter by search term AND current category filter
        filteredProducts = products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm) ||
                                p.category.toLowerCase().includes(searchTerm);
            const matchesCategory = currentFilter === 'all' ? true : p.category === currentFilter;
            return matchesSearch && matchesCategory;
        });
    }
    
    renderProducts(filteredProducts);
}

// Clear Search
function clearSearch() {
    searchInput.value = '';
    clearBtn.style.display = 'none';
    filteredProducts = products.filter(p => 
        currentFilter === 'all' ? true : p.category === currentFilter
    );
    renderProducts(filteredProducts);
    searchInput.focus();
}

// Filter Handler
function handleFilter(e) {
    // Update active button
    filterBtns.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    // Update current filter
    currentFilter = e.target.dataset.filter;
    
    // Apply filter to current search results
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (searchTerm.length === 0) {
        filteredProducts = currentFilter === 'all' 
            ? [...products]
            : products.filter(p => p.category === currentFilter);
    } else {
        filteredProducts = products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm);
            const matchesCategory = currentFilter === 'all' ? true : p.category === currentFilter;
            return matchesSearch && matchesCategory;
        });
    }
    
    renderProducts(filteredProducts);
}

// Render Products to DOM
function renderProducts(productsToRender) {
    productsGrid.innerHTML = '';
    
    if (productsToRender.length === 0) {
        noResults.style.display = 'block';
        return;
    }
    
    noResults.style.display = 'none';
    
    productsToRender.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create Product Card Element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <div class="product-image">${product.emoji}</div>
        <div class="product-info">
            <h4 class="product-name">${product.name}</h4>
            <span class="product-category">${capitalizeCategory(product.category)}</span>
            <div class="price-section">
                <span class="product-price">$${product.price.toFixed(2)}</span>
                <button class="add-to-cart-btn" data-id="${product.id}">Add</button>
            </div>
        </div>
    `;
    
    // Add to cart button event listener
    card.querySelector('.add-to-cart-btn').addEventListener('click', () => {
        addToCart(product, 1);
        showToast(`${product.name} added to cart!`);
    });
    
    return card;
}

// Add to Cart
function addToCart(product, quantity = 1) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            ...product,
            quantity: quantity
        });
    }
    
    updateCart();
}

// Remove from Cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
    showToast('Item removed from cart');
}

// Update Cart Display
function updateCart() {
    // Update cart count badge
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Render cart items
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Cart is empty</p>';
        cartSummary.style.display = 'none';
        return;
    }
    
    cartItems.innerHTML = '';
    
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="item-details">
                <div class="item-name">${item.name}</div>
                <div class="item-quantity">Qty: ${item.quantity}</div>
            </div>
            <span class="item-price">$${(item.price * item.quantity).toFixed(2)}</span>
            <button class="remove-btn" data-id="${item.id}">Remove</button>
        `;
        
        // Remove button event listener
        cartItem.querySelector('.remove-btn').addEventListener('click', () => {
            removeFromCart(item.id);
        });
        
        cartItems.appendChild(cartItem);
    });
    
    // Update summary
    updateCartSummary();
    cartSummary.style.display = 'block';
}

// Update Cart Summary (Subtotal, Tax, Total)
function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

// Populate Product Select in Form
function populateProductSelect() {
    const fragment = document.createDocumentFragment();
    
    products.forEach(product => {
        const option = document.createElement('option');
        option.value = product.id;
        option.textContent = `${product.name} - $${product.price.toFixed(2)}`;
        fragment.appendChild(option);
    });
    
    productSelect.appendChild(fragment);
}

// Form Submit Handler
function handleFormSubmit(e) {
    e.preventDefault();
    
    const productId = parseInt(productSelect.value);
    const quantity = parseInt(quantityInput.value);
    
    const product = products.find(p => p.id === productId);
    
    if (product && quantity > 0) {
        addToCart(product, quantity);
        showToast(`${quantity} x ${product.name} added to cart!`);
        
        // Reset form
        addToCartForm.reset();
    }
}

// Checkout Handler
function handleCheckout() {
    if (cart.length === 0) {
        showToast('Cart is empty!', 'error');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = total * 0.1;
    const finalTotal = total + tax;
    
    showToast(`✅ Order confirmed! Total: $${finalTotal.toFixed(2)}`);
    
    // Simulate checkout process
    setTimeout(() => {
        clearCart();
    }, 1500);
}

// Clear Cart
function clearCart() {
    cart = [];
    updateCart();
    showToast('Cart cleared');
}

// Toast Notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // Auto remove toast after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Helper: Capitalize Category Name
function capitalizeCategory(category) {
    return category.charAt(0).toUpperCase() + category.slice(1);
}

// Event Delegation - Handle dynamically added elements
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('add-to-cart-btn')) {
        const productId = parseInt(e.target.dataset.id);
        const product = products.find(p => p.id === productId);
        if (product) {
            addToCart(product, 1);
        }
    }
});

// Keyboard Shortcut - Press 'Escape' to clear search
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchInput.value) {
        clearSearch();
    }
});

// Log Initialization
console.log('🛍️ MobileShop App loaded successfully!');
console.log(`📦 ${products.length} products available`);

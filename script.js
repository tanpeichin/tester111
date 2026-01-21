// 404WEAR Payment System - Enhanced with Cart Management
// =====================================================

// Global Variables
let shoppingCart = [];
let currentOrderId = '404-' + Math.floor(1000 + Math.random() * 9000);
const shippingFee = 10.00;
const taxRate = 0.06; // 6%

// DOM Elements
const cartItemsContainer = document.getElementById('cart-items');
const subtotalElement = document.getElementById('subtotal');
const shippingElement = document.getElementById('shipping');
const taxElement = document.getElementById('tax');
const totalElement = document.getElementById('total');
const proceedButton = document.getElementById('proceed-btn');
const resetButton = document.getElementById('reset-cart');

// Initialize the payment system
document.addEventListener('DOMContentLoaded', function() {
    console.log('404WEAR Payment System Initialized');
    
    // Check for URL parameters on page load
    processUrlParameters();
    
    // Initialize cart display
    updateCartDisplay();
    updateOrderSummary();
    
    // Set up event listeners
    setupEventListeners();
    
    // Update order ID display if element exists
    const orderIdElement = document.getElementById('order-id');
    if (orderIdElement) {
        orderIdElement.textContent = currentOrderId;
    }
});

// Process URL parameters from Wix links
function processUrlParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.has('product')) {
        const productName = decodeURIComponent(urlParams.get('product'));
        const price = parseFloat(urlParams.get('price')) || 0;
        const quantity = parseInt(urlParams.get('quantity')) || 1;
        const image = urlParams.get('image') || 'tshirt'; // Default image
        
        addToCart(productName, price, quantity, image);
        
        // Clear URL parameters to prevent duplicate adds on refresh
        window.history.replaceState({}, document.title, window.location.pathname);
        
        // Show notification
        showNotification(`Added ${productName} to cart!`);
    }
}

// Add item to shopping cart
function addToCart(name, price, quantity = 1, imageType = 'tshirt') {
    // Validate input
    if (!name || price <= 0 || quantity <= 0) {
        console.error('Invalid product data:', { name, price, quantity });
        return;
    }
    
    // Check if item already exists in cart
    const existingIndex = shoppingCart.findIndex(item => 
        item.name.toLowerCase() === name.toLowerCase()
    );
    
    if (existingIndex !== -1) {
        // Update existing item quantity
        shoppingCart[existingIndex].quantity += quantity;
        console.log(`Updated quantity for ${name}: ${shoppingCart[existingIndex].quantity}`);
    } else {
        // Add new item to cart
        const newItem = {
            id: Date.now() + Math.random(),
            name: name,
            price: parseFloat(price),
            quantity: quantity,
            image: getImageIcon(imageType),
            sku: generateSKU(name)
        };
        
        shoppingCart.push(newItem);
        console.log(`Added new item: ${name}`);
    }
    
    // Update UI
    updateCartDisplay();
    updateOrderSummary();
    
    // Save cart to localStorage for persistence
    saveCartToStorage();
}

// Remove item from cart
function removeFromCart(itemId) {
    shoppingCart = shoppingCart.filter(item => item.id !== itemId);
    updateCartDisplay();
    updateOrderSummary();
    saveCartToStorage();
    showNotification('Item removed from cart');
}

// Update item quantity
function updateQuantity(itemId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(itemId);
        return;
    }
    
    const itemIndex = shoppingCart.findIndex(item => item.id === itemId);
    if (itemIndex !== -1) {
        shoppingCart[itemIndex].quantity = newQuantity;
        updateCartDisplay();
        updateOrderSummary();
        saveCartToStorage();
    }
}

// Calculate cart totals
function calculateTotals() {
    let subtotal = 0;
    
    shoppingCart.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    const tax = subtotal * taxRate;
    const total = subtotal + shippingFee + tax;
    
    return {
        subtotal: parseFloat(subtotal.toFixed(2)),
        shipping: parseFloat(shippingFee.toFixed(2)),
        tax: parseFloat(tax.toFixed(2)),
        total: parseFloat(total.toFixed(2))
    };
}

// Update cart display
function updateCartDisplay() {
    if (!cartItemsContainer) return;
    
    // Clear existing content
    cartItemsContainer.innerHTML = '';
    
    if (shoppingCart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
                <p>Add items from the Wix store to see them here</p>
            </div>
        `;
        
        // Disable proceed button if cart is empty
        if (proceedButton) {
            proceedButton.disabled = true;
            proceedButton.style.opacity = '0.6';
        }
        
        return;
    }
    
    // Enable proceed button
    if (proceedButton) {
        proceedButton.disabled = false;
        proceedButton.style.opacity = '1';
    }
    
    // Render each cart item
    shoppingCart.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <div class="item-image">
                ${item.image}
            </div>
            <div class="item-details">
                <div class="item-name">${item.name}</div>
                <div class="item-sku">${item.sku}</div>
                <div class="item-price">RM ${item.price.toFixed(2)}</div>
                <div class="item-quantity">
                    <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn increase" data-id="${item.id}">+</button>
                    <button class="remove-item" data-id="${item.id}">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </div>
                <div class="item-total">RM ${(item.price * item.quantity).toFixed(2)}</div>
            </div>
        `;
        
        cartItemsContainer.appendChild(itemElement);
    });
    
    // Add event listeners to dynamic elements
    setTimeout(() => {
        document.querySelectorAll('.quantity-btn.decrease').forEach(button => {
            button.addEventListener('click', function() {
                const itemId = parseFloat(this.getAttribute('data-id'));
                const item = shoppingCart.find(item => item.id === itemId);
                if (item) {
                    updateQuantity(itemId, item.quantity - 1);
                }
            });
        });
        
        document.querySelectorAll('.quantity-btn.increase').forEach(button => {
            button.addEventListener('click', function() {
                const itemId = parseFloat(this.getAttribute('data-id'));
                const item = shoppingCart.find(item => item.id === itemId);
                if (item) {
                    updateQuantity(itemId, item.quantity + 1);
                }
            });
        });
        
        document.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', function() {
                const itemId = parseFloat(this.getAttribute('data-id'));
                removeFromCart(itemId);
            });
        });
    }, 100);
}

// Update order summary
function updateOrderSummary() {
    const totals = calculateTotals();
    
    if (subtotalElement) subtotalElement.textContent = `RM ${totals.subtotal.toFixed(2)}`;
    if (shippingElement) shippingElement.textContent = `RM ${totals.shipping.toFixed(2)}`;
    if (taxElement) taxElement.textContent = `RM ${totals.tax.toFixed(2)}`;
    if (totalElement) totalElement.textContent = `RM ${totals.total.toFixed(2)}`;
    
    // Update item count in header if exists
    const itemCountElement = document.querySelector('.cart-item-count');
    if (itemCountElement) {
        itemCountElement.textContent = shoppingCart.length;
    }
}

// Set up event listeners
function setupEventListeners() {
    // Reset cart button
    if (resetButton) {
        resetButton.addEventListener('click', function() {
            if (shoppingCart.length > 0) {
                if (confirm('Are you sure you want to clear your cart?')) {
                    shoppingCart = [];
                    updateCartDisplay();
                    updateOrderSummary();
                    saveCartToStorage();
                    showNotification('Cart cleared successfully');
                }
            } else {
                showNotification('Cart is already empty');
            }
        });
    }
    
    // Proceed to checkout button
    if (proceedButton) {
        proceedButton.addEventListener('click', function() {
            if (shoppingCart.length === 0) {
                showNotification('Please add items to your cart before proceeding', 'error');
                return;
            }
            
            // Navigate to next step (assuming you have checkout steps)
            navigateToStep(2); // Step 2 would be customer details
        });
    }
    
    // Payment button event (if exists)
    const paymentButton = document.getElementById('payment-button');
    if (paymentButton) {
        paymentButton.addEventListener('click', function() {
            processPayment();
        });
    }
    
    // Test button for adding sample items (for development)
    const testButton = document.getElementById('test-add-item');
    if (testButton) {
        testButton.addEventListener('click', function() {
            addSampleItems();
        });
    }
}

// Process payment simulation
function processPayment() {
    if (shoppingCart.length === 0) {
        showNotification('Cannot process payment with empty cart', 'error');
        return;
    }
    
    // Simulate payment processing
    showNotification('Processing payment...', 'info');
    
    // Simulate API call delay
    setTimeout(() => {
        // Generate receipt
        const receiptData = generateReceipt();
        
        // Show success message
        showNotification('Payment successful! Receipt generated.', 'success');
        
        // Display receipt if receipt section exists
        displayReceipt(receiptData);
        
        // Clear cart after successful payment
        shoppingCart = [];
        updateCartDisplay();
        updateOrderSummary();
        saveCartToStorage();
        
        // Generate new order ID for next purchase
        currentOrderId = '404-' + Math.floor(1000 + Math.random() * 9000);
        
    }, 2000);
}

// Generate receipt data
function generateReceipt() {
    const totals = calculateTotals();
    const now = new Date();
    
    return {
        orderId: currentOrderId,
        date: now.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }),
        items: [...shoppingCart],
        subtotal: totals.subtotal,
        shipping: totals.shipping,
        tax: totals.tax,
        total: totals.total,
        paymentMethod: 'Credit Card', // Default
        customerName: document.getElementById('customer-name')?.value || 'Guest Customer',
        customerEmail: document.getElementById('customer-email')?.value || 'guest@example.com'
    };
}

// Display receipt
function displayReceipt(receiptData) {
    const receiptSection = document.getElementById('receipt-section');
    const receiptItemsList = document.getElementById('receipt-items-list');
    const receiptTotal = document.getElementById('receipt-total');
    
    if (!receiptSection || !receiptItemsList) return;
    
    // Update receipt items
    receiptItemsList.innerHTML = '';
    receiptData.items.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'receipt-item';
        itemElement.innerHTML = `
            <span>${item.name} (x${item.quantity})</span>
            <span>RM ${(item.price * item.quantity).toFixed(2)}</span>
        `;
        receiptItemsList.appendChild(itemElement);
    });
    
    // Update totals
    if (receiptTotal) {
        receiptTotal.textContent = `RM ${receiptData.total.toFixed(2)}`;
    }
    
    // Update other receipt fields if they exist
    const receiptIdElement = document.getElementById('receipt-id');
    const receiptDateElement = document.getElementById('receipt-date');
    
    if (receiptIdElement) receiptIdElement.textContent = receiptData.orderId;
    if (receiptDateElement) receiptDateElement.textContent = receiptData.date;
    
    // Show receipt section
    receiptSection.style.display = 'block';
    
    // Scroll to receipt
    receiptSection.scrollIntoView({ behavior: 'smooth' });
}

// Save cart to localStorage
function saveCartToStorage() {
    try {
        localStorage.setItem('404wear_cart', JSON.stringify(shoppingCart));
        localStorage.setItem('404wear_cart_saved', Date.now().toString());
    } catch (e) {
        console.error('Error saving cart to storage:', e);
    }
}

// Load cart from localStorage
function loadCartFromStorage() {
    try {
        const savedCart = localStorage.getItem('404wear_cart');
        if (savedCart) {
            shoppingCart = JSON.parse(savedCart);
            return true;
        }
    } catch (e) {
        console.error('Error loading cart from storage:', e);
    }
    return false;
}

// Show notification
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    // Add styles if not already present
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 5px;
                color: white;
                font-weight: 500;
                z-index: 1000;
                display: flex;
                align-items: center;
                justify-content: space-between;
                min-width: 300px;
                max-width: 400px;
                animation: slideIn 0.3s ease;
            }
            .notification.success { background-color: #28a745; }
            .notification.error { background-color: #dc3545; }
            .notification.info { background-color: #17a2b8; }
            .notification-close {
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
                margin-left: 15px;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
    
    // Close button event
    notification.querySelector('.notification-close').addEventListener('click', function() {
        notification.parentNode.removeChild(notification);
    });
}

// Helper function: Get appropriate icon for product type
function getImageIcon(imageType) {
    const icons = {
        'tshirt': '<i class="fas fa-tshirt"></i>',
        'electronics': '<i class="fas fa-headphones"></i>',
        'accessories': '<i class="fas fa-gem"></i>',
        'shoes': '<i class="fas fa-shoe-prints"></i>',
        'default': '<i class="fas fa-shopping-bag"></i>'
    };
    
    return icons[imageType.toLowerCase()] || icons['default'];
}

// Helper function: Generate SKU
function generateSKU(productName) {
    const prefix = '404';
    const category = productName.split(' ')[0].toUpperCase().substring(0, 3);
    const random = Math.floor(100 + Math.random() * 900);
    return `${prefix}-${category}-${random}`;
}

// Helper function: Navigate between checkout steps
function navigateToStep(stepNumber) {
    // This function would handle showing/hiding different sections
    // of your checkout process based on your HTML structure
    console.log(`Navigating to step ${stepNumber}`);
    
    // Example implementation:
    const steps = document.querySelectorAll('.checkout-step');
    steps.forEach(step => step.style.display = 'none');
    
    const targetStep = document.getElementById(`step-${stepNumber}`);
    if (targetStep) {
        targetStep.style.display = 'block';
    }
}

// Add sample items for testing
function addSampleItems() {
    const sampleItems = [
    ];
    
    sampleItems.forEach(item => {
        addToCart(item.name, item.price, item.quantity, item.image);
    });
    
    showNotification('Sample items added to cart');
}

// Export functions for global access (if needed)
window.checkoutSystem = {
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    updateQuantity: updateQuantity,
    getCart: () => [...shoppingCart],
    getTotal: () => calculateTotals().total,
    processPayment: processPayment,
    clearCart: function() {
        shoppingCart = [];
        updateCartDisplay();
        updateOrderSummary();
        saveCartToStorage();
    }
};

// Auto-load cart from storage on page load
setTimeout(() => {
    if (loadCartFromStorage()) {
        console.log('Cart loaded from storage:', shoppingCart.length, 'items');
        updateCartDisplay();
        updateOrderSummary();
    }
}, 100);
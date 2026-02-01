// Order Confirmation Module
const OrderConfirmationModule = (() => {
    // Initialize
    function init() {
        loadOrderDetails();
        setupEventListeners();
    }

    // Setup Event Listeners
    function setupEventListeners() {
        // Mobile menu
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const mobileNav = document.getElementById('mobileNav');
        const mobileCloseBtn = document.getElementById('mobileCloseBtn');

        if (mobileMenuBtn && mobileNav) {
            mobileMenuBtn.addEventListener('click', toggleMobileMenu);
            if (mobileCloseBtn) {
                mobileCloseBtn.addEventListener('click', closeMobileMenu);
            }
        }
    }

    // Mobile Menu Functions
    function toggleMobileMenu() {
        const mobileNav = document.getElementById('mobileNav');
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        
        if (mobileNav && mobileMenuBtn) {
            mobileNav.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                icon.className = mobileNav.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
            }
        }
    }

    function closeMobileMenu() {
        const mobileNav = document.getElementById('mobileNav');
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        
        if (mobileNav && mobileMenuBtn) {
            mobileNav.classList.remove('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                icon.className = 'fas fa-bars';
            }
        }
    }

    // Load order details
    function loadOrderDetails() {
        try {
            const orderData = JSON.parse(localStorage.getItem('smartfruit_last_order'));
            
            if (!orderData) {
                // No order found, redirect to home
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
                return;
            }
            
            displayOrderDetails(orderData);
        } catch (error) {
            console.error('Error loading order details:', error);
        }
    }

    // Display order details
    function displayOrderDetails(orderData) {
        // Update tracking number
        const trackingNumber = document.getElementById('trackingNumber');
        if (trackingNumber && orderData.trackingNumber) {
            trackingNumber.textContent = orderData.trackingNumber;
        }
        
        // Update order details
        const orderDetails = document.getElementById('orderDetails');
        if (orderDetails) {
            let html = '<h3>Order Summary</h3>';
            
            // Add order items
            if (orderData.items && orderData.items.length > 0) {
                let subtotal = 0;
                
                orderData.items.forEach(item => {
                    const fruit = getFruitById(item.id);
                    if (fruit) {
                        const price = parseFloat(fruit.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
                        const itemTotal = price * item.quantity;
                        subtotal += itemTotal;
                        
                        html += `
                            <div class="order-row">
                                <span>${fruit.name} × ${item.quantity}</span>
                                <span>$${itemTotal.toFixed(2)}</span>
                            </div>
                        `;
                    }
                });
                
                // Add totals
                const totals = orderData.totals || calculateTotals(orderData.items);
                
                html += `
                    <div class="order-row">
                        <span>Subtotal</span>
                        <span>$${totals.subtotal}</span>
                    </div>
                    <div class="order-row">
                        <span>Shipping</span>
                        <span>$${totals.shipping}</span>
                    </div>
                    <div class="order-row">
                        <span>Tax</span>
                        <span>$${totals.tax}</span>
                    </div>
                    <div class="order-row total">
                        <span>Total</span>
                        <span>$${totals.total}</span>
                    </div>
                `;
            }
            
            orderDetails.innerHTML = html;
        }
        
        // Update shipping info
        const shippingInfo = document.getElementById('shippingInfo');
        if (shippingInfo && orderData.shippingAddress) {
            const address = orderData.shippingAddress;
            shippingInfo.innerHTML = `
                <h3>Shipping Address</h3>
                <p>${orderData.userName}</p>
                <p>${address.address}</p>
                <p>${address.city}, ${address.state} ${address.zip}</p>
                <p>${address.country}</p>
                ${orderData.userPhone ? `<p><i class="fas fa-phone"></i> ${orderData.userPhone}</p>` : ''}
                <p><i class="fas fa-envelope"></i> ${orderData.userEmail}</p>
            `;
        }
    }

    // Get fruit by ID
    function getFruitById(id) {
        if (typeof fruits !== 'undefined') {
            return fruits.find(fruit => fruit.id === id);
        }
        return null;
    }

    // Calculate totals
    function calculateTotals(items) {
        let subtotal = 0;
        
        items.forEach(item => {
            const fruit = getFruitById(item.id);
            if (fruit) {
                const price = parseFloat(fruit.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
                subtotal += price * item.quantity;
            }
        });
        
        const shipping = 5.99;
        const tax = subtotal * 0.10;
        const total = subtotal + shipping + tax;
        
        return {
            subtotal: subtotal.toFixed(2),
            shipping: shipping.toFixed(2),
            tax: tax.toFixed(2),
            total: total.toFixed(2)
        };
    }

    // Public API
    return {
        init
    };
})();

// Initialize order confirmation module
document.addEventListener('DOMContentLoaded', () => {
    OrderConfirmationModule.init();
});
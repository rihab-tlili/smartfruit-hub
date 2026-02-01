// Checkout Module
const CheckoutModule = (() => {
    // State
    const state = {
        currentStep: 1,
        order: null,
        shipping: 5.99,
        taxRate: 0.10
    };

    // DOM Elements
    let elements = {};

    // Initialize
    function init() {
        cacheElements();
        loadOrder();
        setupEventListeners();
        updateStep(1);
        populateUserInfo();
        
        // Check authentication
        if (!checkAuthentication()) {
            return;
        }
    }

    // Cache DOM Elements
    function cacheElements() {
        elements = {
            // Steps
            nextBtn: document.getElementById('nextBtn'),
            backBtn: document.getElementById('backBtn'),
            placeOrderBtn: document.getElementById('placeOrderBtn'),
            finalActions: document.getElementById('finalActions'),
            
            // Sections
            contactSection: document.getElementById('contactSection'),
            shippingSection: document.getElementById('shippingSection'),
            paymentSection: document.getElementById('paymentSection'),
            reviewSection: document.getElementById('reviewSection'),
            
            // Summary
            summarySubtotal: document.getElementById('summarySubtotal'),
            summaryShipping: document.getElementById('summaryShipping'),
            summaryTax: document.getElementById('summaryTax'),
            summaryTotal: document.getElementById('summaryTotal'),
            
            // Review
            reviewSubtotal: document.getElementById('reviewSubtotal'),
            reviewShipping: document.getElementById('reviewShipping'),
            reviewTax: document.getElementById('reviewTax'),
            reviewTotal: document.getElementById('reviewTotal'),
            orderReviewItems: document.getElementById('orderReviewItems'),
            
            // Form fields
            firstName: document.getElementById('firstName'),
            lastName: document.getElementById('lastName'),
            email: document.getElementById('email'),
            phone: document.getElementById('phone'),
            address: document.getElementById('address'),
            city: document.getElementById('city'),
            state: document.getElementById('state'),
            zip: document.getElementById('zip'),
            country: document.getElementById('country'),
            
            // Payment
            cardPayment: document.getElementById('cardPayment'),
            paypalPayment: document.getElementById('paypalPayment'),
            cardDetails: document.getElementById('cardDetails'),
            paypalDetails: document.getElementById('paypalDetails'),
            cardNumber: document.getElementById('cardNumber'),
            expiry: document.getElementById('expiry'),
            cvv: document.getElementById('cvv'),
            cardName: document.getElementById('cardName'),
            
            // Shipping info
            shippingEstimate: document.getElementById('shippingEstimate'),
            shippingAddress: document.getElementById('shippingAddress'),
            
            // Terms
            orderTerms: document.getElementById('orderTerms')
        };
    }

    // Setup Event Listeners
    function setupEventListeners() {
        // Next button
        if (elements.nextBtn) {
            elements.nextBtn.addEventListener('click', nextStep);
        }

        // Back button
        if (elements.backBtn) {
            elements.backBtn.addEventListener('click', prevStep);
        }

        // Place order button
        if (elements.placeOrderBtn) {
            elements.placeOrderBtn.addEventListener('click', placeOrder);
        }

        // Payment method selection
        document.querySelectorAll('.payment-option').forEach(option => {
            option.addEventListener('click', function() {
                selectPaymentMethod(this.dataset.method);
            });
        });

        // Card number formatting
        if (elements.cardNumber) {
            elements.cardNumber.addEventListener('input', formatCardNumber);
        }

        // Expiry date formatting
        if (elements.expiry) {
            elements.expiry.addEventListener('input', formatExpiryDate);
        }

        // Address changes update shipping info
        if (elements.address) {
            elements.address.addEventListener('input', updateShippingInfo);
        }
        if (elements.city) {
            elements.city.addEventListener('input', updateShippingInfo);
        }
        if (elements.state) {
            elements.state.addEventListener('change', updateShippingInfo);
        }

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
        
        // Logout button
        const logoutBtn = document.getElementById('mobileLogoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.AuthModule && window.AuthModule.logout) {
                    window.AuthModule.logout();
                }
            });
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

    // Load order from localStorage
    function loadOrder() {
        try {
            const savedOrder = localStorage.getItem('smartfruit_current_order');
            if (savedOrder) {
                state.order = JSON.parse(savedOrder);
                updateOrderSummary();
            } else {
                // No order found, redirect to cart
                showNotification('No items in cart. Redirecting to cart page...', 'error');
                setTimeout(() => {
                    window.location.href = 'cart.html';
                }, 2000);
            }
        } catch (error) {
            console.error('Error loading order:', error);
            showNotification('Error loading order. Please try again.', 'error');
            setTimeout(() => {
                window.location.href = 'cart.html';
            }, 2000);
        }
    }

    // Check authentication
    function checkAuthentication() {
        const currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
        
        if (!currentUser) {
            showNotification('Please login to checkout', 'error');
            setTimeout(() => {
                window.location.href = 'login.html?redirect=checkout';
            }, 1500);
            return false;
        }
        return true;
    }

    // Populate user information
    function populateUserInfo() {
        const currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
        
        if (currentUser && elements.firstName) {
            elements.firstName.value = currentUser.firstName || '';
            elements.lastName.value = currentUser.lastName || '';
            elements.email.value = currentUser.email || '';
        }
    }

    // Update step
    function updateStep(step) {
        state.currentStep = step;
        
        // Update steps UI
        document.querySelectorAll('.checkout-step').forEach((stepElement, index) => {
            if (index + 1 <= step) {
                stepElement.classList.add('active');
            } else {
                stepElement.classList.remove('active');
            }
        });
        
        // Show/hide sections
        if (elements.contactSection) elements.contactSection.style.display = step === 1 ? 'block' : 'none';
        if (elements.shippingSection) elements.shippingSection.style.display = step === 2 ? 'block' : 'none';
        if (elements.paymentSection) elements.paymentSection.style.display = step === 3 ? 'block' : 'none';
        if (elements.reviewSection) elements.reviewSection.style.display = step === 4 ? 'block' : 'none';
        
        // Show/hide final actions
        if (elements.finalActions) elements.finalActions.style.display = step === 4 ? 'flex' : 'none';
        
        // Update buttons
        if (elements.nextBtn) {
            if (step === 4) {
                elements.nextBtn.style.display = 'none';
                if (elements.backBtn) elements.backBtn.style.display = 'block';
            } else if (step === 1) {
                elements.nextBtn.innerHTML = 'Continue to Shipping <i class="fas fa-arrow-right"></i>';
                if (elements.backBtn) elements.backBtn.style.display = 'none';
            } else if (step === 2) {
                elements.nextBtn.innerHTML = 'Continue to Payment <i class="fas fa-arrow-right"></i>';
                if (elements.backBtn) elements.backBtn.style.display = 'block';
            } else if (step === 3) {
                elements.nextBtn.innerHTML = 'Review Order <i class="fas fa-arrow-right"></i>';
                if (elements.backBtn) elements.backBtn.style.display = 'block';
            }
        }
    }

    // Next step
    function nextStep() {
        if (!validateCurrentStep()) {
            return;
        }
        
        if (state.currentStep < 4) {
            updateStep(state.currentStep + 1);
            if (state.currentStep === 4) {
                updateReviewSection();
            }
        }
    }

    // Previous step
    function prevStep() {
        if (state.currentStep > 1) {
            updateStep(state.currentStep - 1);
        }
    }

    // Validate current step
    function validateCurrentStep() {
        switch (state.currentStep) {
            case 1: // Contact info
                if (!elements.firstName || !elements.firstName.value.trim()) {
                    showNotification('Please enter your first name', 'error');
                    if (elements.firstName) elements.firstName.focus();
                    return false;
                }
                if (!elements.lastName || !elements.lastName.value.trim()) {
                    showNotification('Please enter your last name', 'error');
                    if (elements.lastName) elements.lastName.focus();
                    return false;
                }
                if (!elements.email || !elements.email.value.trim() || !validateEmail(elements.email.value)) {
                    showNotification('Please enter a valid email address', 'error');
                    if (elements.email) elements.email.focus();
                    return false;
                }
                if (!elements.phone || !elements.phone.value.trim()) {
                    showNotification('Please enter your phone number', 'error');
                    if (elements.phone) elements.phone.focus();
                    return false;
                }
                break;
                
            case 2: // Shipping address
                if (!elements.address || !elements.address.value.trim()) {
                    showNotification('Please enter your address', 'error');
                    if (elements.address) elements.address.focus();
                    return false;
                }
                if (!elements.city || !elements.city.value.trim()) {
                    showNotification('Please enter your city', 'error');
                    if (elements.city) elements.city.focus();
                    return false;
                }
                if (!elements.state || !elements.state.value) {
                    showNotification('Please select your state', 'error');
                    if (elements.state) elements.state.focus();
                    return false;
                }
                if (!elements.zip || !elements.zip.value.trim()) {
                    showNotification('Please enter your ZIP code', 'error');
                    if (elements.zip) elements.zip.focus();
                    return false;
                }
                break;
                
            case 3: // Payment
                if (elements.cardPayment && elements.cardPayment.checked) {
                    if (!elements.cardNumber || !elements.cardNumber.value.trim()) {
                        showNotification('Please enter card number', 'error');
                        if (elements.cardNumber) elements.cardNumber.focus();
                        return false;
                    }
                    if (!elements.expiry || !elements.expiry.value.trim()) {
                        showNotification('Please enter expiry date', 'error');
                        if (elements.expiry) elements.expiry.focus();
                        return false;
                    }
                    if (!elements.cvv || !elements.cvv.value.trim()) {
                        showNotification('Please enter CVV', 'error');
                        if (elements.cvv) elements.cvv.focus();
                        return false;
                    }
                    if (!elements.cardName || !elements.cardName.value.trim()) {
                        showNotification('Please enter name on card', 'error');
                        if (elements.cardName) elements.cardName.focus();
                        return false;
                    }
                }
                break;
        }
        
        return true;
    }

    // Validate email
    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Update order summary
    function updateOrderSummary() {
        if (!state.order || !state.order.totals) return;
        
        const totals = state.order.totals;
        
        // Update summary
        if (elements.summarySubtotal) elements.summarySubtotal.textContent = `$${totals.subtotal}`;
        if (elements.summaryShipping) elements.summaryShipping.textContent = `$${totals.shipping}`;
        if (elements.summaryTax) elements.summaryTax.textContent = `$${totals.tax}`;
        if (elements.summaryTotal) elements.summaryTotal.textContent = `$${totals.total}`;
    }

    // Update review section
    function updateReviewSection() {
        if (!state.order || !elements.orderReviewItems) return;
        
        const totals = state.order.totals || calculateOrderTotals();
        
        // Update totals in review
        if (elements.reviewSubtotal) elements.reviewSubtotal.textContent = `$${totals.subtotal}`;
        if (elements.reviewShipping) elements.reviewShipping.textContent = `$${totals.shipping}`;
        if (elements.reviewTax) elements.reviewTax.textContent = `$${totals.tax}`;
        if (elements.reviewTotal) elements.reviewTotal.textContent = `$${totals.total}`;
        
        // Update order items
        elements.orderReviewItems.innerHTML = '';
        if (state.order.items && state.order.items.length > 0) {
            state.order.items.forEach(item => {
                const fruit = getFruitById(item.id);
                if (fruit) {
                    const price = parseFloat(fruit.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
                    const itemTotal = price * item.quantity;
                    
                    const div = document.createElement('div');
                    div.className = 'order-review-item';
                    div.innerHTML = `
                        <div class="item-details">
                            <img src="${fruit.img}" alt="${fruit.name}">
                            <div>
                                <h4>${fruit.name}</h4>
                                <p>Quantity: ${item.quantity} × ${fruit.price}</p>
                            </div>
                        </div>
                        <div class="item-total">$${itemTotal.toFixed(2)}</div>
                    `;
                    elements.orderReviewItems.appendChild(div);
                }
            });
        }
        
        // Add shipping info
        if (elements.firstName && elements.address) {
            const shippingDiv = document.createElement('div');
            shippingDiv.className = 'order-review-item';
            shippingDiv.innerHTML = `
                <div>
                    <h4>Shipping Address</h4>
                    <p>${elements.firstName.value} ${elements.lastName.value}</p>
                    <p>${elements.address.value}</p>
                    <p>${elements.city.value}, ${elements.state.value} ${elements.zip.value}</p>
                    <p>${elements.country ? elements.country.value : 'United States'}</p>
                </div>
            `;
            elements.orderReviewItems.appendChild(shippingDiv);
        }
    }

    // Calculate order totals
    function calculateOrderTotals() {
        if (!state.order || !state.order.items) {
            return {
                subtotal: '0.00',
                shipping: state.shipping.toFixed(2),
                tax: '0.00',
                total: state.shipping.toFixed(2)
            };
        }
        
        let subtotal = 0;
        state.order.items.forEach(item => {
            const fruit = getFruitById(item.id);
            if (fruit) {
                const price = parseFloat(fruit.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
                subtotal += price * item.quantity;
            }
        });
        
        const shipping = state.shipping;
        const tax = subtotal * state.taxRate;
        const total = subtotal + shipping + tax;
        
        return {
            subtotal: subtotal.toFixed(2),
            shipping: shipping.toFixed(2),
            tax: tax.toFixed(2),
            total: total.toFixed(2)
        };
    }

    // Get fruit by ID
    function getFruitById(id) {
        if (typeof fruits !== 'undefined') {
            return fruits.find(fruit => fruit.id === id);
        }
        return null;
    }

    // Select payment method
    function selectPaymentMethod(method) {
        // Update radio buttons
        document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
            radio.checked = radio.id === `${method}Payment`;
        });
        
        // Update UI
        document.querySelectorAll('.payment-option').forEach(option => {
            if (option.dataset.method === method) {
                option.classList.add('selected');
            } else {
                option.classList.remove('selected');
            }
        });
        
        // Show/hide details
        document.querySelectorAll('.payment-details').forEach(details => {
            details.classList.remove('active');
        });
        
        if (method === 'card' && elements.cardDetails) {
            elements.cardDetails.classList.add('active');
        } else if (method === 'paypal' && elements.paypalDetails) {
            elements.paypalDetails.classList.add('active');
        }
    }

    // Format card number
    function formatCardNumber(e) {
        let value = e.target.value.replace(/\D/g, '');
        value = value.replace(/(\d{4})/g, '$1 ').trim();
        e.target.value = value.substring(0, 19);
    }

    // Format expiry date
    function formatExpiryDate(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        e.target.value = value.substring(0, 5);
    }

    // Update shipping info
    function updateShippingInfo() {
        if (!elements.shippingAddress) return;
        
        let addressText = '';
        if (elements.address && elements.address.value.trim()) {
            addressText = elements.address.value;
            if (elements.city && elements.city.value.trim()) {
                addressText += `, ${elements.city.value}`;
                if (elements.state && elements.state.value) {
                    addressText += `, ${elements.state.value}`;
                    if (elements.zip && elements.zip.value.trim()) {
                        addressText += ` ${elements.zip.value}`;
                    }
                }
            }
        }
        
        elements.shippingAddress.textContent = addressText || 'Address will be shown after input';
    }

    // Place order
    function placeOrder() {
        // Validate terms
        if (elements.orderTerms && !elements.orderTerms.checked) {
            showNotification('Please agree to the terms and conditions', 'error');
            return;
        }
        
        // Validate payment
        if (!validateCurrentStep()) {
            return;
        }
        
        // Get current user
        const currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
        if (!currentUser) {
            showNotification('Please login to place order', 'error');
            return;
        }
        
        // Prepare order data
        const orderData = {
            id: state.order ? state.order.id : Date.now(),
            userId: currentUser.id,
            userEmail: currentUser.email,
            userName: `${elements.firstName.value} ${elements.lastName.value}`,
            userPhone: elements.phone ? elements.phone.value : '',
            shippingAddress: {
                address: elements.address.value,
                city: elements.city.value,
                state: elements.state.value,
                zip: elements.zip.value,
                country: elements.country ? elements.country.value : 'US'
            },
            items: state.order ? state.order.items : [],
            totals: state.order ? state.order.totals : calculateOrderTotals(),
            paymentMethod: elements.cardPayment && elements.cardPayment.checked ? 'card' : 'paypal',
            orderDate: new Date().toISOString(),
            status: 'confirmed',
            trackingNumber: 'TRK' + Date.now().toString().slice(-8)
        };
        
        // Save order to localStorage
        saveOrderToHistory(orderData);
        
        // Clear cart
        clearCart();
        
        // Show success message
        showNotification('Order placed successfully! Thank you for your purchase.', 'success');
        
        // Redirect to order confirmation
        setTimeout(() => {
            localStorage.setItem('smartfruit_last_order', JSON.stringify(orderData));
            window.location.href = 'order-confirmation.html';
        }, 2000);
    }

    // Save order to history
    function saveOrderToHistory(orderData) {
        try {
            const orders = JSON.parse(localStorage.getItem('smartfruit_orders') || '[]');
            orders.push(orderData);
            localStorage.setItem('smartfruit_orders', JSON.stringify(orders));
        } catch (error) {
            console.error('Error saving order:', error);
        }
    }

    // Clear cart
    function clearCart() {
        try {
            // Clear cart from localStorage
            localStorage.removeItem('smartfruit_cart');
            localStorage.removeItem('smartfruit_current_order');
            
            // Update cart display
            if (typeof CartModule !== 'undefined' && CartModule.clearCurrentOrder) {
                CartModule.clearCurrentOrder();
            }
            
            if (typeof SmartFruitApp !== 'undefined' && SmartFruitApp.updateBasketDisplay) {
                SmartFruitApp.updateBasketDisplay();
            }
        } catch (error) {
            console.error('Error clearing cart:', error);
        }
    }

    // Show notification
    function showNotification(message, type) {
        if (typeof SmartFruitApp !== 'undefined' && SmartFruitApp.showNotification) {
            SmartFruitApp.showNotification(message, type);
        } else {
            // Fallback notification
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 100px;
                right: 20px;
                background-color: ${type === 'success' ? '#2ED573' : type === 'error' ? '#FF4757' : '#FFD700'};
                color: ${type === 'success' || type === 'info' ? '#2C3A47' : 'white'};
                padding: 15px 25px;
                border-radius: 10px;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                z-index: 10000;
                font-weight: 600;
                animation: slideInRight 0.3s ease, fadeOut 0.3s ease 2.7s forwards;
            `;
            notification.textContent = message;
            document.body.appendChild(notification);
            
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 3000);
        }
    }

    // Public API
    return {
        init
    };
})();

// Initialize checkout module
document.addEventListener('DOMContentLoaded', () => {
    CheckoutModule.init();
});

// Make available globally
window.CheckoutModule = CheckoutModule;
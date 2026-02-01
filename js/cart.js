// Cart Module - Updated
const CartModule = (() => {
    // State
    const state = {
        cartItems: [],
        promoCode: null,
        promoDiscount: 0,
        shipping: 5.99,
        taxRate: 0.10,
        isCheckout: false
    };

    // DOM Elements
    let elements = {};

    // Initialize
    function init() {
        cacheElements();
        loadCart();
        renderCart();
        setupEventListeners();
        updateCartCounts();
        
        // Check if user is logged in
        const currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
        
        // Update checkout button based on login status
        if (elements.checkoutBtn) {
            if (state.cartItems.length === 0) {
                elements.checkoutBtn.disabled = true;
                elements.checkoutBtn.innerHTML = '<i class="fas fa-shopping-cart"></i> Cart is Empty';
            } else {
                elements.checkoutBtn.disabled = false;
                elements.checkoutBtn.innerHTML = '<i class="fas fa-lock"></i> Proceed to Checkout';
            }
        }
    }

    // Cache DOM Elements
    function cacheElements() {
        elements = {
            cartItemsList: document.getElementById('cartItemsList'),
            emptyCartMessage: document.getElementById('emptyCartMessage'),
            cartItemsCount: document.getElementById('cartItemsCount'),
            subtotal: document.getElementById('subtotal'),
            shipping: document.getElementById('shipping'),
            tax: document.getElementById('tax'),
            total: document.getElementById('total'),
            clearCartBtn: document.getElementById('clearCartBtn'),
            updateCartBtn: document.getElementById('updateCartBtn'),
            checkoutBtn: document.getElementById('checkoutBtn'),
            promoCode: document.getElementById('promoCode'),
            applyPromoBtn: document.getElementById('applyPromoBtn'),
            recommendedProducts: document.getElementById('recommendedProducts'),
            recommendedGrid: document.getElementById('recommendedGrid'),
            headerCartCount: document.getElementById('headerCartCount'),
            mobileCartCount: document.getElementById('mobileCartCount'),
            basketCount: document.getElementById('basketCount')
        };
        
        // Check if we're on checkout page
        state.isCheckout = window.location.pathname.includes('checkout');
    }

    // Setup Event Listeners
    function setupEventListeners() {
        // Clear cart button
        if (elements.clearCartBtn) {
            elements.clearCartBtn.addEventListener('click', clearCart);
        }

        // Update cart button
        if (elements.updateCartBtn) {
            elements.updateCartBtn.addEventListener('click', updateCart);
        }

        // Checkout button
        if (elements.checkoutBtn) {
            elements.checkoutBtn.addEventListener('click', proceedToCheckout);
        }

        // Apply promo code button
        if (elements.applyPromoBtn) {
            elements.applyPromoBtn.addEventListener('click', applyPromoCode);
        }

        // Enter key for promo code
        if (elements.promoCode) {
            elements.promoCode.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    applyPromoCode();
                }
            });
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

    // Load cart from localStorage
    function loadCart() {
        try {
            const savedCart = localStorage.getItem('smartfruit_cart');
            if (savedCart) {
                state.cartItems = JSON.parse(savedCart);
            }
        } catch (error) {
            console.error('Error loading cart:', error);
            state.cartItems = [];
        }
    }

    // Save cart to localStorage
    function saveCart() {
        try {
            localStorage.setItem('smartfruit_cart', JSON.stringify(state.cartItems));
            updateCartCounts();
        } catch (error) {
            console.error('Error saving cart:', error);
        }
    }

    // Render cart items
    function renderCart() {
        if (state.cartItems.length === 0) {
            showEmptyCart();
            return;
        }

        // Show cart items
        if (elements.emptyCartMessage) {
            elements.emptyCartMessage.style.display = 'none';
        }
        
        if (elements.cartItemsList) {
            elements.cartItemsList.innerHTML = '';
            
            state.cartItems.forEach((item, index) => {
                const cartItem = createCartItemElement(item, index);
                elements.cartItemsList.appendChild(cartItem);
            });
        }

        // Update counts and totals
        updateCartCounts();
        calculateTotals();
        
        // Show recommended products
        if (!state.isCheckout && elements.recommendedProducts) {
            showRecommendedProducts();
        }
        
        // Attach event listeners to cart item controls
        attachCartItemEventListeners();
    }

    // Create cart item element
    function createCartItemElement(item, index) {
        const fruit = getFruitById(item.id);
        if (!fruit) return document.createElement('div');
        
        const price = parseFloat(fruit.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
        const total = price * item.quantity;
        
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.dataset.index = index;
        
        div.innerHTML = `
            <div class="cart-item-image">
                <img src="${fruit.img}" alt="${fruit.name}" loading="lazy">
            </div>
            <div class="cart-item-details">
                <h3>${fruit.name}</h3>
                <div class="cart-item-price">${fruit.price}</div>
                <div class="cart-item-actions">
                    <div class="quantity-control">
                        <button class="quantity-btn decrease" data-index="${index}">
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" class="quantity-input" value="${item.quantity}" min="1" max="99" data-index="${index}">
                        <button class="quantity-btn increase" data-index="${index}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <button class="remove-item-btn" data-index="${index}">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </div>
            </div>
            <div class="cart-item-total">
                <div class="total-price">$${total.toFixed(2)}</div>
                <button class="save-later" data-index="${index}">
                    <i class="far fa-bookmark"></i> Save for later
                </button>
            </div>
        `;
        
        return div;
    }

    // Get fruit by ID
    function getFruitById(id) {
        if (typeof fruits !== 'undefined') {
            return fruits.find(fruit => fruit.id === id);
        }
        return null;
    }

    // Show empty cart message
    function showEmptyCart() {
        if (!elements.cartItemsList || !elements.emptyCartMessage) return;
        
        elements.cartItemsList.innerHTML = '';
        elements.emptyCartMessage.style.display = 'block';
        
        if (elements.cartItemsCount) {
            elements.cartItemsCount.textContent = '0';
        }
        
        if (elements.recommendedProducts) {
            elements.recommendedProducts.style.display = 'none';
        }
        
        // Update totals
        if (elements.subtotal) elements.subtotal.textContent = '$0.00';
        if (elements.tax) elements.tax.textContent = '$0.00';
        if (elements.total) elements.total.textContent = '$0.00';
        
        // Disable checkout
        if (elements.checkoutBtn) {
            elements.checkoutBtn.disabled = true;
            elements.checkoutBtn.innerHTML = '<i class="fas fa-shopping-cart"></i> Cart is Empty';
        }
    }

    // Update cart counts
    function updateCartCounts() {
        const totalItems = state.cartItems.reduce((sum, item) => sum + item.quantity, 0);
        
        // Update cart page count
        if (elements.cartItemsCount) {
            elements.cartItemsCount.textContent = totalItems;
        }
        
        // Update header cart count
        if (elements.headerCartCount) {
            elements.headerCartCount.textContent = totalItems;
        }
        
        // Update mobile cart count
        if (elements.mobileCartCount) {
            elements.mobileCartCount.textContent = totalItems;
        }
        
        // Update basket count in navbar
        if (elements.basketCount) {
            elements.basketCount.textContent = totalItems;
        }
        
        return totalItems;
    }

    // Calculate totals
    function calculateTotals() {
        let subtotal = 0;
        
        state.cartItems.forEach(item => {
            const fruit = getFruitById(item.id);
            if (fruit) {
                const price = parseFloat(fruit.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
                subtotal += price * item.quantity;
            }
        });
        
        // Apply promo discount
        const discount = subtotal * state.promoDiscount;
        subtotal -= discount;
        
        const shipping = state.shipping;
        const tax = subtotal * state.taxRate;
        const total = subtotal + shipping + tax;
        
        // Update display
        if (elements.subtotal) elements.subtotal.textContent = `$${subtotal.toFixed(2)}`;
        if (elements.shipping) elements.shipping.textContent = `$${shipping.toFixed(2)}`;
        if (elements.tax) elements.tax.textContent = `$${tax.toFixed(2)}`;
        if (elements.total) elements.total.textContent = `$${total.toFixed(2)}`;
        
        return {
            subtotal: subtotal.toFixed(2),
            shipping: shipping.toFixed(2),
            tax: tax.toFixed(2),
            total: total.toFixed(2)
        };
    }

    // Attach event listeners to cart items
    function attachCartItemEventListeners() {
        // Quantity buttons
        document.querySelectorAll('.quantity-btn').forEach(button => {
            button.addEventListener('click', function() {
                const index = parseInt(this.dataset.index);
                const isIncrease = this.classList.contains('increase');
                updateQuantity(index, isIncrease);
            });
        });
        
        // Quantity input changes
        document.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('change', function() {
                const index = parseInt(this.dataset.index);
                const newQuantity = parseInt(this.value) || 1;
                setQuantity(index, newQuantity);
            });
        });
        
        // Remove buttons
        document.querySelectorAll('.remove-item-btn').forEach(button => {
            button.addEventListener('click', function() {
                const index = parseInt(this.dataset.index);
                removeItem(index);
            });
        });
        
        // Save for later buttons
        document.querySelectorAll('.save-later').forEach(button => {
            button.addEventListener('click', function() {
                const index = parseInt(this.dataset.index);
                saveForLater(index);
            });
        });
    }

    // Update item quantity
    function updateQuantity(index, increase) {
        if (index >= 0 && index < state.cartItems.length) {
            if (increase) {
                state.cartItems[index].quantity += 1;
            } else {
                if (state.cartItems[index].quantity > 1) {
                    state.cartItems[index].quantity -= 1;
                }
            }
            
            saveCart();
            renderCart();
            showNotification('Cart updated!', 'success');
        }
    }

    // Set item quantity
    function setQuantity(index, quantity) {
        if (index >= 0 && index < state.cartItems.length && quantity > 0) {
            state.cartItems[index].quantity = Math.min(quantity, 99);
            saveCart();
            renderCart();
            showNotification('Quantity updated!', 'success');
        }
    }

    // Remove item from cart
    function removeItem(index) {
        if (index >= 0 && index < state.cartItems.length) {
            const removedItem = state.cartItems.splice(index, 1)[0];
            saveCart();
            renderCart();
            
            const fruit = getFruitById(removedItem.id);
            if (fruit) {
                showNotification(`${fruit.name} removed from cart`, 'info');
            }
        }
    }

    // Save item for later (wishlist)
    function saveForLater(index) {
        if (index >= 0 && index < state.cartItems.length) {
            const item = state.cartItems[index];
            
            // Add to wishlist
            const wishlist = JSON.parse(localStorage.getItem('smartfruit_wishlist') || '[]');
            if (!wishlist.includes(item.id)) {
                wishlist.push(item.id);
                localStorage.setItem('smartfruit_wishlist', JSON.stringify(wishlist));
            }
            
            // Remove from cart
            state.cartItems.splice(index, 1);
            saveCart();
            renderCart();
            
            const fruit = getFruitById(item.id);
            if (fruit) {
                showNotification(`${fruit.name} saved to wishlist!`, 'success');
            }
        }
    }

    // Clear cart
    function clearCart() {
        if (state.cartItems.length === 0) return;
        
        if (confirm('Are you sure you want to clear your cart?')) {
            state.cartItems = [];
            state.promoCode = null;
            state.promoDiscount = 0;
            saveCart();
            renderCart();
            showNotification('Cart cleared!', 'info');
        }
    }

    // Update cart from quantity inputs
    function updateCart() {
        // Re-read all quantity inputs
        document.querySelectorAll('.quantity-input').forEach(input => {
            const index = parseInt(input.dataset.index);
            const quantity = parseInt(input.value) || 1;
            if (index >= 0 && index < state.cartItems.length) {
                state.cartItems[index].quantity = Math.min(quantity, 99);
            }
        });
        
        saveCart();
        renderCart();
        showNotification('Cart updated successfully!', 'success');
    }

    // Apply promo code
    function applyPromoCode() {
        if (!elements.promoCode) return;
        
        const code = elements.promoCode.value.trim().toUpperCase();
        
        if (!code) {
            showNotification('Please enter a promo code', 'error');
            return;
        }
        
        // Demo promo codes
        const validPromoCodes = {
            'FRUIT10': 0.10,  // 10% off
            'WELCOME15': 0.15, // 15% off
            'SAVE20': 0.20     // 20% off
        };
        
        if (validPromoCodes[code]) {
            state.promoCode = code;
            state.promoDiscount = validPromoCodes[code];
            
            // Update display
            elements.promoCode.style.borderColor = '#2ED573';
            elements.promoCode.style.color = '#2ED573';
            
            calculateTotals();
            showNotification(`Promo code "${code}" applied! ${state.promoDiscount * 100}% discount added.`, 'success');
        } else {
            state.promoCode = null;
            state.promoDiscount = 0;
            
            // Update display
            elements.promoCode.style.borderColor = '#FF4757';
            elements.promoCode.style.color = '#FF4757';
            
            calculateTotals();
            showNotification('Invalid promo code', 'error');
        }
    }

    // Show recommended products
    function showRecommendedProducts() {
        if (typeof fruits === 'undefined' || fruits.length === 0) return;
        if (!elements.recommendedProducts || !elements.recommendedGrid) return;
        
        // Get fruits not in cart
        const cartIds = state.cartItems.map(item => item.id);
        const recommended = fruits
            .filter(fruit => !cartIds.includes(fruit.id))
            .slice(0, 4); // Show 4 recommendations
        
        if (recommended.length === 0) {
            elements.recommendedProducts.style.display = 'none';
            return;
        }
        
        elements.recommendedProducts.style.display = 'block';
        elements.recommendedGrid.innerHTML = '';
        
        recommended.forEach(fruit => {
            const card = createRecommendedCard(fruit);
            elements.recommendedGrid.appendChild(card);
        });
        
        // Attach event listeners to recommended product buttons
        attachRecommendedEventListeners();
    }

    // Create recommended product card
    function createRecommendedCard(fruit) {
        const div = document.createElement('div');
        div.className = 'recommended-card';
        
        div.innerHTML = `
            <img src="${fruit.img}" alt="${fruit.name}" loading="lazy">
            <h4>${fruit.name}</h4>
            <div class="price">${fruit.price}</div>
            <button class="add-recommended-btn" data-id="${fruit.id}">
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        `;
        
        return div;
    }

    // Attach event listeners to recommended products
    function attachRecommendedEventListeners() {
        document.querySelectorAll('.add-recommended-btn').forEach(button => {
            button.addEventListener('click', function() {
                const fruitId = parseInt(this.dataset.id);
                addItemToCart(fruitId);
            });
        });
    }

    // Proceed to checkout
    function proceedToCheckout() {
        // Check if user is logged in - ONLY HERE AT CHECKOUT
        const currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
        
        if (!currentUser) {
            showNotification('Please login to proceed to checkout', 'error');
            
            // Redirect to login page
            setTimeout(() => {
                window.location.href = 'login.html?redirect=checkout';
            }, 2000);
            return;
        }
        
        if (state.cartItems.length === 0) {
            showNotification('Your cart is empty!', 'error');
            return;
        }
        
        // Save order details before checkout
        const totals = calculateTotals();
        const order = {
            id: Date.now(),
            userId: currentUser.id,
            userEmail: currentUser.email,
            userName: currentUser.firstName + ' ' + currentUser.lastName,
            items: state.cartItems,
            totals: totals,
            promoCode: state.promoCode,
            date: new Date().toISOString(),
            status: 'pending'
        };
        
        localStorage.setItem('smartfruit_current_order', JSON.stringify(order));
        
        // Redirect to checkout page
        window.location.href = 'checkout.html';
    }

    // Add item to cart (public method) - UPDATED: Removed login requirement
    function addItemToCart(productId, quantity = 1) {
        const existingItem = state.cartItems.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            state.cartItems.push({
                id: productId,
                quantity: quantity
            });
        }
        
        saveCart();
        renderCart();
        
        const fruit = getFruitById(productId);
        if (fruit) {
            showNotification(`${fruit.name} added to cart!`, 'success');
        }
        
        return true;
    }

    // Get cart items (for checkout)
    function getCartItems() {
        return state.cartItems;
    }

    // Get cart totals (for checkout)
    function getCartTotals() {
        return calculateTotals();
    }

    // Get cart count
    function getCartCount() {
        return state.cartItems.reduce((sum, item) => sum + item.quantity, 0);
    }

    // Clear current order
    function clearCurrentOrder() {
        localStorage.removeItem('smartfruit_current_order');
    }

    // Show notification
    function showNotification(message, type) {
        if (typeof SmartFruitApp !== 'undefined' && SmartFruitApp.showNotification) {
            SmartFruitApp.showNotification(message, type);
            return;
        }
        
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

    // Public API
    return {
        init,
        addItemToCart,
        getCartCount,
        updateCartCounts,
        getCartItems,
        getCartTotals,
        clearCurrentOrder,
        renderCart
    };
})();

// Initialize cart module
document.addEventListener('DOMContentLoaded', () => {
    CartModule.init();
});

// Make available globally
window.CartModule = CartModule;
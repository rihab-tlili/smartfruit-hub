// Profile Module with Admin Dashboard Link
const ProfileModule = (() => {
    // State
    const state = {
        currentUser: null,
        currentSection: 'profile',
        orders: [],
        wishlist: []
    };

    // DOM Elements
    let elements = {};

    // Initialize
    function init() {
        cacheElements();
        checkAuthentication();
        loadUserData();
        setupEventListeners();
        loadOrders();
        loadWishlist();
        updateStats();
        checkAndShowAdminLinks();
    }

    // Cache DOM Elements
    function cacheElements() {
        elements = {
            // User info
            profileAvatar: document.getElementById('profileAvatar'),
            profileName: document.getElementById('profileName'),
            profileEmail: document.getElementById('profileEmail'),
            profileRole: document.getElementById('profileRole'),
            
            // Form fields
            editFirstName: document.getElementById('editFirstName'),
            editLastName: document.getElementById('editLastName'),
            editEmail: document.getElementById('editEmail'),
            editPhone: document.getElementById('editPhone'),
            editRole: document.getElementById('editRole'),
            
            // Form
            profileForm: document.getElementById('profileForm'),
            cancelEdit: document.getElementById('cancelEdit'),
            
            // Sections
            profileSection: document.getElementById('profileSection'),
            ordersSection: document.getElementById('ordersSection'),
            wishlistSection: document.getElementById('wishlistSection'),
            settingsSection: document.getElementById('settingsSection'),
            
            // Lists
            ordersList: document.getElementById('ordersList'),
            wishlistGrid: document.getElementById('wishlistGrid'),
            
            // Stats
            totalOrders: document.getElementById('totalOrders'),
            wishlistCount: document.getElementById('wishlistCount'),
            memberSince: document.getElementById('memberSince'),
            
            // Settings
            emailNotifications: document.getElementById('emailNotifications'),
            smsNotifications: document.getElementById('smsNotifications'),
            twoFactorAuth: document.getElementById('twoFactorAuth'),
            saveSettings: document.getElementById('saveSettings'),
            
            // Navigation
            profileLogoutBtn: document.getElementById('profileLogoutBtn'),
            mobileLogoutBtn: document.getElementById('mobileLogoutBtn'),
            
            // Admin dashboard links
            adminDashboardLinkSidebar: document.getElementById('adminDashboardLinkSidebar'),
            adminDashboardLinkMobile: document.getElementById('adminDashboardLinkMobile')
        };
    }

    // Check Authentication
    function checkAuthentication() {
        state.currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
        
        if (!state.currentUser) {
            showNotification('Please login to view your profile', 'error');
            setTimeout(() => {
                window.location.href = 'login.html?redirect=profile';
            }, 1500);
            return false;
        }
        return true;
    }

    // Check and show admin dashboard links
    function checkAndShowAdminLinks() {
        if (!state.currentUser) return;
        
        const isAdmin = state.currentUser.role === 'admin';
        
        // Show/hide admin dashboard links
        if (elements.adminDashboardLinkSidebar) {
            elements.adminDashboardLinkSidebar.style.display = isAdmin ? 'block' : 'none';
        }
        
        if (elements.adminDashboardLinkMobile) {
            elements.adminDashboardLinkMobile.style.display = isAdmin ? 'block' : 'none';
        }
    }

    // Setup Event Listeners
    function setupEventListeners() {
        // Profile form submission
        if (elements.profileForm) {
            elements.profileForm.addEventListener('submit', updateProfile);
        }

        // Cancel edit button
        if (elements.cancelEdit) {
            elements.cancelEdit.addEventListener('click', () => {
                loadUserData();
            });
        }

        // Navigation links
        document.querySelectorAll('.profile-nav a[data-section]').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const section = this.dataset.section;
                switchSection(section);
                
                // Update active state
                document.querySelectorAll('.profile-nav a').forEach(a => {
                    a.classList.remove('active');
                });
                this.classList.add('active');
            });
        });

        // Logout buttons
        if (elements.profileLogoutBtn) {
            elements.profileLogoutBtn.addEventListener('click', handleLogout);
        }
        if (elements.mobileLogoutBtn) {
            elements.mobileLogoutBtn.addEventListener('click', handleLogout);
        }

        // Save settings button
        if (elements.saveSettings) {
            elements.saveSettings.addEventListener('click', saveSettings);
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

    // Load user data
    function loadUserData() {
        if (!state.currentUser) return;
        
        // Update profile display
        if (elements.profileName) {
            elements.profileName.textContent = `${state.currentUser.firstName || ''} ${state.currentUser.lastName || ''}`.trim() || 'User';
        }
        if (elements.profileEmail) {
            elements.profileEmail.textContent = state.currentUser.email || '';
        }
        if (elements.profileRole) {
            elements.profileRole.textContent = state.currentUser.role === 'admin' ? 'Administrator' : 'Regular User';
            elements.profileRole.style.background = state.currentUser.role === 'admin' ? '#FF4757' : '#2ED573';
        }
        
        // Update form fields
        if (elements.editFirstName) {
            elements.editFirstName.value = state.currentUser.firstName || '';
        }
        if (elements.editLastName) {
            elements.editLastName.value = state.currentUser.lastName || '';
        }
        if (elements.editEmail) {
            elements.editEmail.value = state.currentUser.email || '';
        }
        if (elements.editPhone) {
            elements.editPhone.value = state.currentUser.phone || '';
        }
        if (elements.editRole) {
            elements.editRole.value = state.currentUser.role || 'user';
        }
        
        // Update avatar
        if (elements.profileAvatar) {
            const initials = `${(state.currentUser.firstName || 'U').charAt(0)}${(state.currentUser.lastName || '').charAt(0)}`.toUpperCase();
            elements.profileAvatar.innerHTML = `<span style="font-weight: 600;">${initials}</span>`;
        }
        
        // Update member since
        if (elements.memberSince) {
            elements.memberSince.textContent = state.currentUser.joined || '2023';
        }
    }

    // Update profile
    function updateProfile(e) {
        e.preventDefault();
        
        if (!state.currentUser) return;
        
        const updatedData = {
            firstName: elements.editFirstName.value.trim(),
            lastName: elements.editLastName.value.trim(),
            phone: elements.editPhone.value.trim()
        };
        
        // Update via AuthModule
        if (window.AuthModule && window.AuthModule.updateUserProfile) {
            const success = window.AuthModule.updateUserProfile(updatedData);
            if (success) {
                // Reload user data
                state.currentUser = window.AuthModule.getCurrentUser();
                loadUserData();
                showNotification('Profile updated successfully!', 'success');
            } else {
                showNotification('Failed to update profile', 'error');
            }
        }
    }

    // Switch section
    function switchSection(section) {
        state.currentSection = section;
        
        // Hide all sections
        if (elements.profileSection) elements.profileSection.classList.remove('active');
        if (elements.ordersSection) elements.ordersSection.classList.remove('active');
        if (elements.wishlistSection) elements.wishlistSection.classList.remove('active');
        if (elements.settingsSection) elements.settingsSection.classList.remove('active');
        
        // Show active section
        switch(section) {
            case 'profile':
                if (elements.profileSection) elements.profileSection.classList.add('active');
                break;
            case 'orders':
                if (elements.ordersSection) elements.ordersSection.classList.add('active');
                loadOrders();
                break;
            case 'wishlist':
                if (elements.wishlistSection) elements.wishlistSection.classList.add('active');
                loadWishlist();
                break;
            case 'settings':
                if (elements.settingsSection) elements.settingsSection.classList.add('active');
                loadSettings();
                break;
        }
    }

    // Load orders
    function loadOrders() {
        if (!elements.ordersList) return;
        
        try {
            const orders = JSON.parse(localStorage.getItem('smartfruit_orders') || '[]');
            state.orders = orders.filter(order => order.userId === state.currentUser.id);
            
            if (state.orders.length === 0) {
                elements.ordersList.innerHTML = `
                    <div class="empty-state" style="text-align: center; padding: 40px 20px;">
                        <i class="fas fa-shopping-bag" style="font-size: 3rem; color: #FFD700; margin-bottom: 20px;"></i>
                        <h3>No Orders Yet</h3>
                        <p>Start shopping to see your orders here!</p>
                        <a href="products.html" class="continue-shopping-btn" style="display: inline-flex; margin-top: 20px;">
                            <i class="fas fa-store"></i> Start Shopping
                        </a>
                    </div>
                `;
                return;
            }
            
            elements.ordersList.innerHTML = '';
            
            state.orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)).forEach(order => {
                const orderCard = createOrderCard(order);
                elements.ordersList.appendChild(orderCard);
            });
            
            updateStats();
            
        } catch (error) {
            console.error('Error loading orders:', error);
        }
    }

    // Create order card
    function createOrderCard(order) {
        const div = document.createElement('div');
        div.className = 'order-card';
        
        const orderDate = new Date(order.orderDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        const statusClass = `status-${order.status || 'pending'}`;
        const statusText = (order.status || 'pending').charAt(0).toUpperCase() + (order.status || 'pending').slice(1);
        
        let itemsHTML = '';
        if (order.items && order.items.length > 0) {
            order.items.slice(0, 3).forEach(item => {
                const fruit = getFruitById(item.id);
                if (fruit) {
                    const price = parseFloat(fruit.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
                    const itemTotal = price * item.quantity;
                    itemsHTML += `
                        <div class="order-item">
                            <span>${fruit.name} × ${item.quantity}</span>
                            <span>$${itemTotal.toFixed(2)}</span>
                        </div>
                    `;
                }
            });
            
            if (order.items.length > 3) {
                itemsHTML += `<div class="order-item"><span>+ ${order.items.length - 3} more items</span><span></span></div>`;
            }
        }
        
        div.innerHTML = `
            <div class="order-header">
                <div>
                    <div class="order-id">Order #${order.id.toString().slice(-6)}</div>
                    <div class="order-date">${orderDate}</div>
                </div>
                <span class="order-status ${statusClass}">${statusText}</span>
            </div>
            <div class="order-items">
                ${itemsHTML}
            </div>
            <div class="order-total">
                <span>Total</span>
                <span>$${order.totals ? order.totals.total : '0.00'}</span>
            </div>
            <div class="order-actions">
                <button class="view-order-btn" data-order-id="${order.id}">
                    <i class="fas fa-eye"></i> View Details
                </button>
                <button class="track-order-btn" data-order-id="${order.id}">
                    <i class="fas fa-shipping-fast"></i> Track Order
                </button>
            </div>
        `;
        
        return div;
    }

    // Load wishlist
    function loadWishlist() {
        if (!elements.wishlistGrid) return;
        
        try {
            const wishlist = JSON.parse(localStorage.getItem('smartfruit_wishlist') || '[]');
            state.wishlist = wishlist;
            
            if (wishlist.length === 0) {
                elements.wishlistGrid.innerHTML = `
                    <div class="empty-state" style="grid-column: 1 / -1; text-align: center; padding: 40px 20px;">
                        <i class="far fa-heart" style="font-size: 3rem; color: #FFD700; margin-bottom: 20px;"></i>
                        <h3>Your Wishlist is Empty</h3>
                        <p>Add some fruits to your wishlist!</p>
                        <a href="products.html" class="continue-shopping-btn" style="display: inline-flex; margin-top: 20px;">
                            <i class="fas fa-store"></i> Browse Products
                        </a>
                    </div>
                `;
                updateStats();
                return;
            }
            
            elements.wishlistGrid.innerHTML = '';
            
            wishlist.forEach(fruitId => {
                const fruit = getFruitById(fruitId);
                if (fruit) {
                    const wishlistCard = createWishlistCard(fruit);
                    elements.wishlistGrid.appendChild(wishlistCard);
                }
            });
            
            updateStats();
            
            // Attach event listeners
            attachWishlistEventListeners();
            
        } catch (error) {
            console.error('Error loading wishlist:', error);
        }
    }

    // Create wishlist card
    function createWishlistCard(fruit) {
        const div = document.createElement('div');
        div.className = 'wishlist-card';
        div.dataset.id = fruit.id;
        
        div.innerHTML = `
            <img src="${fruit.img}" alt="${fruit.name}" loading="lazy">
            <div class="wishlist-card-content">
                <h4>${fruit.name}</h4>
                <div class="price">${fruit.price}</div>
                <div class="wishlist-actions">
                    <button class="add-to-cart-btn" data-id="${fruit.id}">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                    <button class="remove-wishlist-btn" data-id="${fruit.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        
        return div;
    }

    // Attach wishlist event listeners
    function attachWishlistEventListeners() {
        // Add to cart buttons
        document.querySelectorAll('.wishlist-card .add-to-cart-btn').forEach(button => {
            button.addEventListener('click', function() {
                const fruitId = parseInt(this.dataset.id);
                addToCartFromWishlist(fruitId);
            });
        });
        
        // Remove from wishlist buttons
        document.querySelectorAll('.wishlist-card .remove-wishlist-btn').forEach(button => {
            button.addEventListener('click', function() {
                const fruitId = parseInt(this.dataset.id);
                removeFromWishlist(fruitId);
            });
        });
    }

    // Add to cart from wishlist
    function addToCartFromWishlist(fruitId) {
        if (typeof SmartFruitApp !== 'undefined' && SmartFruitApp.addToBasket) {
            SmartFruitApp.addToBasket(fruitId);
            showNotification('Added to cart!', 'success');
        }
    }

    // Remove from wishlist
    function removeFromWishlist(fruitId) {
        const wishlist = JSON.parse(localStorage.getItem('smartfruit_wishlist') || '[]');
        const index = wishlist.indexOf(fruitId);
        
        if (index !== -1) {
            wishlist.splice(index, 1);
            localStorage.setItem('smartfruit_wishlist', JSON.stringify(wishlist));
            
            // Update wishlist display
            loadWishlist();
            
            // Update wishlist count in header
            if (typeof ProductsModule !== 'undefined' && ProductsModule.updateWishlistDisplay) {
                ProductsModule.updateWishlistDisplay();
            }
            
            showNotification('Removed from wishlist', 'info');
        }
    }

    // Load settings
    function loadSettings() {
        if (!elements.emailNotifications) return;
        
        const settings = JSON.parse(localStorage.getItem('smartfruit_settings') || '{}');
        
        elements.emailNotifications.checked = settings.emailNotifications !== false;
        elements.smsNotifications.checked = settings.smsNotifications === true;
        elements.twoFactorAuth.checked = settings.twoFactorAuth === true;
    }

    // Save settings
    function saveSettings() {
        const settings = {
            emailNotifications: elements.emailNotifications.checked,
            smsNotifications: elements.smsNotifications.checked,
            twoFactorAuth: elements.twoFactorAuth.checked
        };
        
        localStorage.setItem('smartfruit_settings', JSON.stringify(settings));
        showNotification('Settings saved successfully!', 'success');
    }

    // Update stats
    function updateStats() {
        if (elements.totalOrders) {
            elements.totalOrders.textContent = state.orders.length;
        }
        
        if (elements.wishlistCount) {
            elements.wishlistCount.textContent = state.wishlist.length;
        }
    }

    // Get fruit by ID
    function getFruitById(id) {
        if (typeof fruits !== 'undefined') {
            return fruits.find(fruit => fruit.id === id);
        }
        return null;
    }

    // Handle logout
    function handleLogout(e) {
        e.preventDefault();
        
        if (window.AuthModule && window.AuthModule.logout) {
            window.AuthModule.logout();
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

// Initialize profile module
document.addEventListener('DOMContentLoaded', () => {
    ProfileModule.init();
});
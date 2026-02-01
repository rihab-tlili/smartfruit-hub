// Product Details Module - Updated
const ProductDetailsModule = (() => {
    // State
    const state = {
        product: null,
        quantity: 1,
        isInWishlist: false,
        relatedProducts: []
    };

    // DOM Elements
    let elements = {};

    // Initialize
    function init() {
        cacheElements();
        loadProduct();
        setupEventListeners();
        checkWishlistStatus();
        updateNavigation();
    }

    // Cache DOM Elements
    function cacheElements() {
        elements = {
            productTitle: document.getElementById('productTitle'),
            productCategoryBadge: document.getElementById('productCategoryBadge'),
            productCategory: document.getElementById('productCategory'),
            productRating: document.getElementById('productRating'),
            ratingCount: document.getElementById('ratingCount'),
            productPrice: document.getElementById('productPrice'),
            priceUnit: document.getElementById('priceUnit'),
            productDescription: document.getElementById('productDescription'),
            productFeatures: document.getElementById('productFeatures'),
            
            mainProductImage: document.getElementById('mainProductImage'),
            imageThumbnails: document.getElementById('imageThumbnails'),
            
            productQuantity: document.getElementById('productQuantity'),
            decreaseQty: document.getElementById('decreaseQty'),
            increaseQty: document.getElementById('increaseQty'),
            addToCartBtn: document.getElementById('addToCartBtn'),
            wishlistBtn: document.getElementById('wishlistBtn'),
            
            nutritionGrid: document.getElementById('nutritionGrid'),
            reviewsList: document.getElementById('reviewsList'),
            
            relatedGrid: document.getElementById('relatedGrid')
        };
    }

    // Setup Event Listeners
    function setupEventListeners() {
        // Quantity controls
        if (elements.decreaseQty) {
            elements.decreaseQty.addEventListener('click', decreaseQuantity);
        }
        if (elements.increaseQty) {
            elements.increaseQty.addEventListener('click', increaseQuantity);
        }
        if (elements.productQuantity) {
            elements.productQuantity.addEventListener('change', updateQuantity);
        }

        // Add to cart button - UPDATED: No login required
        if (elements.addToCartBtn) {
            elements.addToCartBtn.addEventListener('click', addToCart);
        }

        // Wishlist button - Still requires login
        if (elements.wishlistBtn) {
            elements.wishlistBtn.addEventListener('click', toggleWishlist);
        }

        // Tab buttons
        document.querySelectorAll('.tab-btn').forEach(button => {
            button.addEventListener('click', function() {
                switchTab(this.dataset.tab);
                document.querySelectorAll('.tab-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                this.classList.add('active');
            });
        });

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

    // Update navigation based on login status
    function updateNavigation() {
        const currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
        
        // Update profile links
        const profileLinks = document.querySelectorAll('a[href="profile.html"]');
        if (profileLinks.length > 0) {
            profileLinks.forEach(link => {
                if (currentUser) {
                    link.style.display = 'block';
                } else {
                    link.style.display = 'none';
                }
            });
        }
        
        // Update mobile nav
        const mobileProfileLinks = document.querySelectorAll('.mobile-nav-links a[href="profile.html"]');
        if (mobileProfileLinks.length > 0) {
            mobileProfileLinks.forEach(link => {
                if (currentUser) {
                    link.style.display = 'block';
                } else {
                    link.style.display = 'none';
                }
            });
        }
        
        // Update logout button in mobile nav
        const logoutBtn = document.getElementById('mobileLogoutBtn');
        if (logoutBtn) {
            if (currentUser) {
                logoutBtn.style.display = 'block';
            } else {
                logoutBtn.style.display = 'none';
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

    // Load product from URL
    function loadProduct() {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = parseInt(urlParams.get('id'));
        
        if (!productId) {
            showNotification('Product not found', 'error');
            setTimeout(() => {
                window.location.href = 'products.html';
            }, 2000);
            return;
        }
        
        const product = getFruitById(productId);
        
        if (!product) {
            showNotification('Product not found', 'error');
            setTimeout(() => {
                window.location.href = 'products.html';
            }, 2000);
            return;
        }
        
        state.product = product;
        displayProduct();
        loadRelatedProducts();
        loadNutritionInfo();
        loadReviews();
    }

    // Get fruit by ID
    function getFruitById(id) {
        if (typeof fruits !== 'undefined') {
            return fruits.find(fruit => fruit.id === id);
        }
        return null;
    }

    // Display product
    function displayProduct() {
        if (!state.product) return;
        
        if (elements.productTitle) {
            elements.productTitle.textContent = state.product.name;
        }
        if (elements.productCategory) {
            elements.productCategory.textContent = state.product.category.charAt(0).toUpperCase() + state.product.category.slice(1);
        }
        if (elements.productCategoryBadge) {
            elements.productCategoryBadge.textContent = state.product.category.charAt(0).toUpperCase() + state.product.category.slice(1);
        }
        if (elements.productPrice) {
            elements.productPrice.textContent = state.product.price;
        }
        if (elements.priceUnit) {
            const unit = state.product.price.includes('/kg') ? 'per kg' : 
                        state.product.price.includes('/unit') ? 'per unit' : '';
            elements.priceUnit.textContent = unit;
        }
        if (elements.productDescription) {
            elements.productDescription.textContent = state.product.description;
        }
        
        if (elements.productFeatures) {
            const features = getProductFeatures();
            elements.productFeatures.innerHTML = features;
        }
        
        updateProductImages();
    }

    // Get product features
    function getProductFeatures() {
        if (!state.product) return '';
        
        const features = [
            { icon: 'fas fa-leaf', text: 'Fresh & Organic' },
            { icon: 'fas fa-truck', text: 'Free Shipping over $50' },
            { icon: 'fas fa-recycle', text: 'Eco-friendly Packaging' },
            { icon: 'fas fa-clock', text: 'Same-day Shipping' }
        ];
        
        return features.map(feature => `
            <li>
                <i class="${feature.icon}"></i>
                ${feature.text}
            </li>
        `).join('');
    }

    // Update product images
    function updateProductImages() {
        if (!state.product || !elements.mainProductImage) return;
        
        elements.mainProductImage.src = state.product.img;
        elements.mainProductImage.alt = state.product.name;
        
        if (elements.imageThumbnails) {
            elements.imageThumbnails.innerHTML = '';
            
            const mainThumbnail = document.createElement('div');
            mainThumbnail.className = 'thumbnail active';
            mainThumbnail.innerHTML = `<img src="${state.product.img}" alt="${state.product.name}">`;
            mainThumbnail.addEventListener('click', () => {
                elements.mainProductImage.src = state.product.img;
                updateActiveThumbnail(mainThumbnail);
            });
            elements.imageThumbnails.appendChild(mainThumbnail);
            
            for (let i = 1; i <= 3; i++) {
                const thumbnail = document.createElement('div');
                thumbnail.className = 'thumbnail';
                thumbnail.innerHTML = `<img src="${state.product.img}" alt="${state.product.name} ${i}">`;
                thumbnail.addEventListener('click', () => {
                    elements.mainProductImage.src = state.product.img;
                    updateActiveThumbnail(thumbnail);
                });
                elements.imageThumbnails.appendChild(thumbnail);
            }
        }
    }

    // Update active thumbnail
    function updateActiveThumbnail(activeThumb) {
        document.querySelectorAll('.thumbnail').forEach(thumb => {
            thumb.classList.remove('active');
        });
        activeThumb.classList.add('active');
    }

    // Load related products
    function loadRelatedProducts() {
        if (!state.product || !elements.relatedGrid) return;
        
        state.relatedProducts = fruits.filter(fruit => 
            fruit.category === state.product.category && 
            fruit.id !== state.product.id
        ).slice(0, 4);
        
        if (state.relatedProducts.length === 0) {
            state.relatedProducts = fruits
                .filter(fruit => fruit.id !== state.product.id)
                .sort(() => 0.5 - Math.random())
                .slice(0, 4);
        }
        
        displayRelatedProducts();
    }

    // Display related products
    function displayRelatedProducts() {
        if (!elements.relatedGrid) return;
        
        elements.relatedGrid.innerHTML = '';
        
        state.relatedProducts.forEach(product => {
            const card = createRelatedProductCard(product);
            elements.relatedGrid.appendChild(card);
        });
        
        attachRelatedProductEventListeners();
    }

    // Create related product card
    function createRelatedProductCard(product) {
        const div = document.createElement('div');
        div.className = 'related-card';
        
        div.innerHTML = `
            <img src="${product.img}" alt="${product.name}" loading="lazy">
            <h4>${product.name}</h4>
            <div class="price">${product.price}</div>
            <button class="add-related-btn" data-id="${product.id}">
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        `;
        
        return div;
    }

    // Attach related product event listeners
    function attachRelatedProductEventListeners() {
        document.querySelectorAll('.add-related-btn').forEach(button => {
            button.addEventListener('click', function() {
                const fruitId = parseInt(this.dataset.id);
                addRelatedToCart(fruitId);
            });
        });
    }

    // Load nutrition info
    function loadNutritionInfo() {
        if (!elements.nutritionGrid) return;
        
        const nutritionData = [
            { label: 'Calories', value: '89', unit: 'kcal' },
            { label: 'Vitamin C', value: '53', unit: 'mg' },
            { label: 'Fiber', value: '2.6', unit: 'g' },
            { label: 'Sugar', value: '12', unit: 'g' },
            { label: 'Potassium', value: '358', unit: 'mg' },
            { label: 'Vitamin A', value: '54', unit: 'IU' }
        ];
        
        elements.nutritionGrid.innerHTML = nutritionData.map(item => `
            <div class="nutrition-item">
                <div class="nutrition-value">${item.value}<small>${item.unit}</small></div>
                <div class="nutrition-label">${item.label}</div>
            </div>
        `).join('');
    }

    // Load reviews
    function loadReviews() {
        if (!elements.reviewsList) return;
        
        const reviews = [
            {
                name: 'Sarah Johnson',
                date: '2 days ago',
                rating: 5,
                comment: 'Absolutely delicious! The fruits were fresh and perfectly ripe. Will definitely order again!'
            },
            {
                name: 'Mike Chen',
                date: '1 week ago',
                rating: 4,
                comment: 'Great quality fruits. Packaging was excellent and they arrived fresh.'
            },
            {
                name: 'Emma Wilson',
                date: '2 weeks ago',
                rating: 5,
                comment: 'Best fruits I\'ve ever ordered online. The taste is incredible!'
            }
        ];
        
        elements.reviewsList.innerHTML = reviews.map(review => `
            <div class="review-card">
                <div class="review-header">
                    <div class="reviewer-info">
                        <div class="reviewer-avatar">${review.name.charAt(0)}</div>
                        <div>
                            <div class="reviewer-name">${review.name}</div>
                            <div class="review-date">${review.date}</div>
                        </div>
                    </div>
                    <div class="stars">
                        ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
                    </div>
                </div>
                <div class="review-content">
                    ${review.comment}
                </div>
            </div>
        `).join('');
    }

    // Switch tab
    function switchTab(tabName) {
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        
        const tabElement = document.getElementById(tabName + 'Tab');
        if (tabElement) {
            tabElement.classList.add('active');
        }
    }

    // Quantity controls
    function decreaseQuantity() {
        if (state.quantity > 1) {
            state.quantity--;
            updateQuantityDisplay();
        }
    }

    function increaseQuantity() {
        if (state.quantity < 99) {
            state.quantity++;
            updateQuantityDisplay();
        }
    }

    function updateQuantity() {
        const value = parseInt(elements.productQuantity.value) || 1;
        state.quantity = Math.min(Math.max(value, 1), 99);
        updateQuantityDisplay();
    }

    function updateQuantityDisplay() {
        if (elements.productQuantity) {
            elements.productQuantity.value = state.quantity;
        }
    }

    // Check wishlist status
    function checkWishlistStatus() {
        if (!state.product) return;
        
        const wishlist = JSON.parse(localStorage.getItem('smartfruit_wishlist') || '[]');
        state.isInWishlist = wishlist.includes(state.product.id);
        
        updateWishlistButton();
    }

    // Update wishlist button
    function updateWishlistButton() {
        if (!elements.wishlistBtn) return;
        
        if (state.isInWishlist) {
            elements.wishlistBtn.classList.add('active');
            elements.wishlistBtn.innerHTML = '<i class="fas fa-heart"></i>';
        } else {
            elements.wishlistBtn.classList.remove('active');
            elements.wishlistBtn.innerHTML = '<i class="far fa-heart"></i>';
        }
    }

    // Toggle wishlist - Still requires login
    function toggleWishlist() {
        if (!state.product) return;
        
        const currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
        if (!currentUser) {
            showNotification('Please login to use wishlist', 'info');
            setTimeout(() => {
                window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.href);
            }, 1500);
            return;
        }
        
        const wishlist = JSON.parse(localStorage.getItem('smartfruit_wishlist') || '[]');
        const index = wishlist.indexOf(state.product.id);
        
        if (index === -1) {
            wishlist.push(state.product.id);
            state.isInWishlist = true;
            showNotification('Added to wishlist!', 'success');
        } else {
            wishlist.splice(index, 1);
            state.isInWishlist = false;
            showNotification('Removed from wishlist', 'info');
        }
        
        localStorage.setItem('smartfruit_wishlist', JSON.stringify(wishlist));
        updateWishlistButton();
        
        if (typeof ProductsModule !== 'undefined' && ProductsModule.updateWishlistDisplay) {
            ProductsModule.updateWishlistDisplay();
        }
    }

    // Add to cart - UPDATED: No login required
    function addToCart() {
        if (!state.product) return;
        
        if (window.CartModule && window.CartModule.addItemToCart) {
            for (let i = 0; i < state.quantity; i++) {
                window.CartModule.addItemToCart(state.product.id);
            }
        } else {
            let cart = JSON.parse(localStorage.getItem('smartfruit_cart') || '[]');
            const existingItem = cart.find(item => item.id === state.product.id);
            
            if (existingItem) {
                existingItem.quantity += state.quantity;
            } else {
                cart.push({
                    id: state.product.id,
                    quantity: state.quantity
                });
            }
            
            localStorage.setItem('smartfruit_cart', JSON.stringify(cart));
            
            if (typeof SmartFruitApp !== 'undefined' && SmartFruitApp.updateBasketDisplay) {
                SmartFruitApp.updateBasketDisplay();
            }
        }
        
        showNotification(`${state.product.name} added to cart! (Quantity: ${state.quantity})`, 'success');
        
        const originalHTML = elements.addToCartBtn.innerHTML;
        elements.addToCartBtn.innerHTML = '<i class="fas fa-check"></i> Added!';
        elements.addToCartBtn.classList.add('added');
        
        setTimeout(() => {
            elements.addToCartBtn.innerHTML = originalHTML;
            elements.addToCartBtn.classList.remove('added');
        }, 1500);
    }

    // Add related product to cart - UPDATED: No login required
    function addRelatedToCart(fruitId) {
        if (window.CartModule && window.CartModule.addItemToCart) {
            window.CartModule.addItemToCart(fruitId);
            
            const fruit = getFruitById(fruitId);
            if (fruit) {
                showNotification(`${fruit.name} added to cart!`, 'success');
            }
        }
    }

    // Show notification
    function showNotification(message, type) {
        if (typeof SmartFruitApp !== 'undefined' && SmartFruitApp.showNotification) {
            SmartFruitApp.showNotification(message, type);
        } else {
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

// Initialize product details module
document.addEventListener('DOMContentLoaded', () => {
    ProductDetailsModule.init();
});
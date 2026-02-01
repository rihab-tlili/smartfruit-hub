// Products Module - Updated
const ProductsModule = (() => {
    // State
    const state = {
        currentPage: 1,
        itemsPerPage: 8,
        currentCategory: 'all',
        searchQuery: '',
        minPrice: 0,
        maxPrice: 100,
        sortBy: 'default',
        wishlist: JSON.parse(localStorage.getItem('smartfruit_wishlist') || '[]')
    };

    // DOM Elements
    let elements = {};

    // Initialize
    function init() {
        cacheElements();
        renderProducts();
        setupEventListeners();
        updateWishlistDisplay();
        updateNavigation();
    }

    // Cache DOM Elements
    function cacheElements() {
        elements = {
            productsGrid: document.getElementById('productsGrid'),
            searchInput: document.getElementById('searchInput'),
            sortSelect: document.getElementById('sortSelect'),
            clearFiltersBtn: document.getElementById('clearFilters'),
            clearFilters2: document.getElementById('clearFilters2'),
            categoryTags: document.querySelectorAll('.category-tag'),
            priceRange: document.getElementById('priceRange'),
            priceValue: document.getElementById('priceValue'),
            loading: document.getElementById('loading'),
            emptyState: document.getElementById('emptyState'),
            productsCount: document.getElementById('productsCount'),
            pagination: document.getElementById('pagination'),
            wishlistCount: document.getElementById('wishlistCount'),
            headerWishlistCount: document.getElementById('headerWishlistCount'),
            mobileWishlistCount: document.getElementById('mobileWishlistCount')
        };
    }

    // Setup Event Listeners
    function setupEventListeners() {
        // Search
        if (elements.searchInput) {
            elements.searchInput.addEventListener('input', debounce(handleSearch, 300));
        }

        // Sort
        if (elements.sortSelect) {
            elements.sortSelect.addEventListener('change', handleSortChange);
        }

        // Clear Filters
        if (elements.clearFiltersBtn) {
            elements.clearFiltersBtn.addEventListener('click', clearFilters);
        }
        
        if (elements.clearFilters2) {
            elements.clearFilters2.addEventListener('click', clearFilters);
        }

        // Category Tags
        if (elements.categoryTags) {
            elements.categoryTags.forEach(tag => {
                tag.addEventListener('click', handleCategoryTagClick);
            });
        }

        // Price Range
        if (elements.priceRange) {
            elements.priceRange.addEventListener('input', handlePriceChange);
        }

        // Wishlist button in header
        const wishlistBtn = document.getElementById('wishlistBtn');
        if (wishlistBtn) {
            wishlistBtn.addEventListener('click', function(e) {
                e.preventDefault();
                // Check authentication for wishlist
                const currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
                if (!currentUser) {
                    showNotification('Please login to view wishlist', 'info');
                    setTimeout(() => {
                        window.location.href = 'login.html?redirect=wishlist';
                    }, 1500);
                    return;
                }
                window.location.href = 'wishlist.html';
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

    // Debounce function for search
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Handle Search
    function handleSearch(e) {
        state.searchQuery = e.target.value.toLowerCase();
        state.currentPage = 1;
        renderProducts();
    }

    // Handle Category Tag Click
    function handleCategoryTagClick(e) {
        const category = e.target.dataset.category;
        state.currentCategory = category;
        state.currentPage = 1;
        
        // Update active tag
        elements.categoryTags.forEach(tag => {
            tag.classList.remove('active');
            if (tag.dataset.category === category) {
                tag.classList.add('active');
            }
        });
        
        renderProducts();
    }

    // Handle Price Change
    function handlePriceChange(e) {
        state.maxPrice = parseInt(e.target.value);
        if (elements.priceValue) {
            elements.priceValue.textContent = state.maxPrice;
        }
        state.currentPage = 1;
        renderProducts();
    }

    // Handle Sort Change
    function handleSortChange(e) {
        state.sortBy = e.target.value;
        state.currentPage = 1;
        renderProducts();
    }

    // Clear All Filters
    function clearFilters() {
        state.searchQuery = '';
        state.currentCategory = 'all';
        state.maxPrice = 100;
        state.sortBy = 'default';
        state.currentPage = 1;
        
        // Reset UI
        if (elements.searchInput) elements.searchInput.value = '';
        if (elements.priceRange) elements.priceRange.value = 100;
        if (elements.priceValue) elements.priceValue.textContent = '100';
        if (elements.sortSelect) elements.sortSelect.value = 'default';
        
        // Reset category tags
        elements.categoryTags.forEach(tag => {
            tag.classList.remove('active');
            if (tag.dataset.category === 'all') {
                tag.classList.add('active');
            }
        });
        
        renderProducts();
    }

    // Filter and Sort Products
    function getFilteredProducts() {
        let filtered = [...fruits];
        
        // Filter by search query
        if (state.searchQuery) {
            filtered = filtered.filter(fruit => 
                fruit.name.toLowerCase().includes(state.searchQuery) ||
                fruit.description.toLowerCase().includes(state.searchQuery) ||
                fruit.category.toLowerCase().includes(state.searchQuery)
            );
        }
        
        // Filter by category
        if (state.currentCategory !== 'all') {
            filtered = filtered.filter(fruit => 
                fruit.category === state.currentCategory
            );
        }
        
        // Filter by price (remove $ and convert to number)
        filtered = filtered.filter(fruit => {
            const price = parseFloat(fruit.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
            return price <= state.maxPrice;
        });
        
        // Sort products
        filtered.sort((a, b) => {
            switch(state.sortBy) {
                case 'price-low':
                    const priceA = parseFloat(a.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
                    const priceB = parseFloat(b.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
                    return priceA - priceB;
                
                case 'price-high':
                    const priceA2 = parseFloat(a.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
                    const priceB2 = parseFloat(b.price.replace('$', '').replace('/kg', '').replace('/unit', ''));
                    return priceB2 - priceA2;
                
                case 'name-asc':
                    return a.name.localeCompare(b.name);
                
                case 'name-desc':
                    return b.name.localeCompare(a.name);
                
                default:
                    return 0;
            }
        });
        
        return filtered;
    }

    // Render Products
    function renderProducts() {
        const filteredProducts = getFilteredProducts();
        const startIndex = (state.currentPage - 1) * state.itemsPerPage;
        const endIndex = startIndex + state.itemsPerPage;
        const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
        
        // Update products count
        if (elements.productsCount) {
            elements.productsCount.textContent = filteredProducts.length;
        }
        
        // Show/hide loading and empty states
        if (elements.loading) {
            elements.loading.style.display = 'none';
        }
        
        if (elements.emptyState) {
            elements.emptyState.style.display = filteredProducts.length === 0 ? 'block' : 'none';
        }
        
        // Clear grid
        if (elements.productsGrid) {
            elements.productsGrid.innerHTML = '';
            
            // Render products
            paginatedProducts.forEach(product => {
                const productCard = createProductCard(product);
                elements.productsGrid.appendChild(productCard);
            });
        }
        
        // Render pagination
        renderPagination(filteredProducts.length);
        
        // Attach event listeners to newly created elements
        attachProductEventListeners();
    }

    // Create Product Card
    function createProductCard(product) {
        const isInWishlist = state.wishlist.includes(product.id);
        const wishlistClass = isInWishlist ? 'active' : '';
        const wishlistIcon = isInWishlist ? 'fas fa-heart' : 'far fa-heart';
        
        const card = document.createElement('div');
        card.className = 'product-card';
        card.dataset.id = product.id;
        
        card.innerHTML = `
            <div class="product-badge">Fresh</div>
            <button class="product-wishlist-btn ${wishlistClass}" data-id="${product.id}">
                <i class="${wishlistIcon}"></i>
            </button>
            <img src="${product.img}" alt="${product.name}" class="product-img" loading="lazy">
            <div class="product-info">
                <h3>${product.name}</h3>
                <div class="product-price">${product.price}</div>
                <div class="brown-box-tag">${product.box}</div>
                <p class="product-description">${product.description}</p>
                <div class="product-actions">
                    <button class="add-to-cart-btn" data-id="${product.id}">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        `;
        
        return card;
    }

    // Attach Event Listeners to Products
    function attachProductEventListeners() {
        // Add to Cart buttons - UPDATED: No login required
        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            button.addEventListener('click', function(e) {
                e.stopPropagation();
                const productId = parseInt(this.dataset.id);
                addToCart(productId, this);
            });
        });
        
        // Wishlist buttons - Still requires login
        document.querySelectorAll('.product-wishlist-btn').forEach(button => {
            button.addEventListener('click', function(e) {
                e.stopPropagation();
                const productId = parseInt(this.dataset.id);
                toggleWishlist(productId, this);
            });
        });
        
        // Product card click (for details)
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', function(e) {
                if (!e.target.closest('.add-to-cart-btn') && 
                    !e.target.closest('.product-wishlist-btn')) {
                    const productId = parseInt(this.dataset.id);
                    viewProductDetails(productId);
                }
            });
        });
    }

    // Add to Cart - UPDATED: No login required
    function addToCart(productId, button) {
        const product = fruits.find(p => p.id === productId);
        if (!product) return;
        
        // Add to cart using CartModule - NO LOGIN REQUIRED
        if (window.CartModule && window.CartModule.addItemToCart) {
            const added = window.CartModule.addItemToCart(productId);
            
            if (added) {
                // Animate button
                if (button) {
                    const originalHTML = button.innerHTML;
                    button.innerHTML = '<i class="fas fa-check"></i> Added!';
                    button.style.backgroundColor = '#2ED573';
                    button.style.color = '#2C3A47';
                    button.disabled = true;
                    
                    setTimeout(() => {
                        button.innerHTML = originalHTML;
                        button.style.backgroundColor = '';
                        button.style.color = '';
                        button.disabled = false;
                    }, 1500);
                }
                
                showNotification(`${product.name} added to cart!`, 'success');
            }
        } else {
            // Fallback if CartModule is not available
            let cart = JSON.parse(localStorage.getItem('smartfruit_cart') || '[]');
            const existingItem = cart.find(item => item.id === productId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: productId,
                    quantity: 1
                });
            }
            
            localStorage.setItem('smartfruit_cart', JSON.stringify(cart));
            
            // Update cart display
            if (typeof SmartFruitApp !== 'undefined' && SmartFruitApp.updateBasketDisplay) {
                SmartFruitApp.updateBasketDisplay();
            }
            
            // Animate button
            if (button) {
                const originalHTML = button.innerHTML;
                button.innerHTML = '<i class="fas fa-check"></i> Added!';
                button.style.backgroundColor = '#2ED573';
                button.style.color = '#2C3A47';
                button.disabled = true;
                
                setTimeout(() => {
                    button.innerHTML = originalHTML;
                    button.style.backgroundColor = '';
                    button.style.color = '';
                    button.disabled = false;
                }, 1500);
            }
            
            showNotification(`${product.name} added to cart!`, 'success');
        }
    }

    // Toggle Wishlist - Still requires login
    function toggleWishlist(productId, button) {
        const product = fruits.find(p => p.id === productId);
        if (!product) return;
        
        // Check authentication for wishlist
        const currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
        if (!currentUser) {
            showNotification('Please login to use wishlist', 'info');
            setTimeout(() => {
                window.location.href = 'login.html?redirect=products';
            }, 1500);
            return;
        }
        
        const index = state.wishlist.indexOf(productId);
        
        if (index === -1) {
            // Add to wishlist
            state.wishlist.push(productId);
            localStorage.setItem('smartfruit_wishlist', JSON.stringify(state.wishlist));
            
            if (button) {
                button.classList.add('active');
                button.innerHTML = '<i class="fas fa-heart"></i>';
            }
            
            showNotification(`${product.name} added to wishlist!`, 'success');
        } else {
            // Remove from wishlist
            state.wishlist.splice(index, 1);
            localStorage.setItem('smartfruit_wishlist', JSON.stringify(state.wishlist));
            
            if (button) {
                button.classList.remove('active');
                button.innerHTML = '<i class="far fa-heart"></i>';
            }
            
            showNotification(`${product.name} removed from wishlist`, 'info');
        }
        
        updateWishlistDisplay();
    }

    // Update Wishlist Display
    function updateWishlistDisplay() {
        if (elements.wishlistCount) {
            elements.wishlistCount.textContent = state.wishlist.length;
        }
        
        if (elements.headerWishlistCount) {
            elements.headerWishlistCount.textContent = state.wishlist.length;
        }
        
        if (elements.mobileWishlistCount) {
            elements.mobileWishlistCount.textContent = state.wishlist.length;
        }
    }

    // View Product Details
    function viewProductDetails(productId) {
        window.location.href = `product-details.html?id=${productId}`;
    }

    // Render Pagination
    function renderPagination(totalItems) {
        if (!elements.pagination) return;
        
        const totalPages = Math.ceil(totalItems / state.itemsPerPage);
        
        if (totalPages <= 1) {
            elements.pagination.innerHTML = '';
            return;
        }
        
        let paginationHTML = '';
        
        // Previous button
        paginationHTML += `
            <button class="page-btn ${state.currentPage === 1 ? 'disabled' : ''}" 
                    ${state.currentPage === 1 ? 'disabled' : ''}
                    onclick="ProductsModule.previousPage()">
                <i class="fas fa-chevron-left"></i>
            </button>
        `;
        
        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= state.currentPage - 1 && i <= state.currentPage + 1)) {
                paginationHTML += `
                    <button class="page-btn ${state.currentPage === i ? 'active' : ''}" 
                            onclick="ProductsModule.goToPage(${i})">
                        ${i}
                    </button>
                `;
            } else if (i === state.currentPage - 2 || i === state.currentPage + 2) {
                paginationHTML += `<span class="page-dots">...</span>`;
            }
        }
        
        // Next button
        paginationHTML += `
            <button class="page-btn ${state.currentPage === totalPages ? 'disabled' : ''}" 
                    ${state.currentPage === totalPages ? 'disabled' : ''}
                    onclick="ProductsModule.nextPage()">
                <i class="fas fa-chevron-right"></i>
            </button>
        `;
        
        elements.pagination.innerHTML = paginationHTML;
    }

    // Pagination Methods
    function goToPage(page) {
        state.currentPage = page;
        renderProducts();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function nextPage() {
        if (state.currentPage < Math.ceil(getFilteredProducts().length / state.itemsPerPage)) {
            state.currentPage++;
            renderProducts();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    function previousPage() {
        if (state.currentPage > 1) {
            state.currentPage--;
            renderProducts();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    // Show Notification
    function showNotification(message, type) {
        if (typeof SmartFruitApp !== 'undefined' && SmartFruitApp.showNotification) {
            SmartFruitApp.showNotification(message, type);
        } else {
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 100px;
                right: 20px;
                background-color: ${type === 'success' ? '#2ED573' : '#FFD700'};
                color: #2C3A47;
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
        init,
        goToPage,
        nextPage,
        previousPage,
        getFilteredProducts,
        updateWishlistDisplay,
        clearFilters,
        addToCart: addToCart,
        updateNavigation
    };
})();

// Initialize products module
document.addEventListener('DOMContentLoaded', () => {
    ProductsModule.init();
});

// Make available globally
window.ProductsModule = ProductsModule;
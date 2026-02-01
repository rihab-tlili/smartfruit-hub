// Main application module - Updated
const SmartFruitApp = (() => {
    // DOM elements cache
    const elements = {
        mobileMenuBtn: null,
        mobileNav: null,
        smartBasket: null,
        basketCount: null,
        mobileBasketCount: null,
        fruitGallery: null,
        getRecommendationBtn: null,
        recommendationResult: null,
        recommendedFruit: null,
        fruitIcon: null,
        fruitName: null,
        fruitDescription: null,
        fruitNutrition: null,
        filterButtons: null,
        navbar: null
    };

    // Application state
    const state = {
        basketItems: 0,
        isMobileMenuOpen: false
    };

    // Constants
    const NOTIFICATION_TYPES = {
        SUCCESS: 'success',
        INFO: 'info',
        ERROR: 'error'
    };

    // Nutrition information mapping
    const NUTRITION_MAP = {
        "Tropical Mango": "High in Vitamin A, Vitamin C, and fiber",
        "Fresh Strawberries": "Rich in Vitamin C, manganese, and antioxidants",
        "Juicy Oranges": "Excellent source of Vitamin C and folate",
        "Sweet Pineapple": "Contains bromelain enzyme, Vitamin C, and manganese",
        "Blueberry Pack": "High in antioxidants, Vitamin K, and fiber",
        "Seasonal Watermelon": "Over 90% water, rich in lycopene and Vitamin A",
        "Green Apples": "High in fiber, Vitamin C, and antioxidants",
        "Golden Bananas": "Rich in potassium, Vitamin B6, and fiber"
    };

    // AI suggestion messages
    const AI_SUGGESTIONS = [
        "Perfect for morning smoothies!",
        "Great source of antioxidants.",
        "Best eaten when fully ripe.",
        "Pairs well with yogurt.",
        "High in Vitamin C content.",
        "Ideal for weight loss diets.",
        "Excellent for hydration.",
        "Good for digestive health."
    ];

    // Initialize the application
    function init() {
        cacheDOMElements();
        setupEventListeners();
        
        // Only initialize gallery features on homepage
        if (document.getElementById('fruitGallery')) {
            generateFruitGallery();
        }
        
        // Only initialize scroll effects on homepage
        if (document.querySelector('.navbar')) {
            setupScrollEffects();
        }
        
        // Update basket display
        updateBasketDisplay();
        
        // Update navigation based on login status
        updateNavigation();
    }

    // Cache DOM elements for better performance
    function cacheDOMElements() {
        elements.mobileMenuBtn = document.getElementById('mobileMenuBtn');
        elements.mobileNav = document.getElementById('mobileNav');
        elements.smartBasket = document.getElementById('smartBasket');
        elements.basketCount = document.getElementById('basketCount');
        elements.mobileBasketCount = document.getElementById('mobileBasketCount');
        elements.fruitGallery = document.getElementById('fruitGallery');
        elements.getRecommendationBtn = document.getElementById('getRecommendation');
        elements.recommendationResult = document.getElementById('recommendationResult');
        elements.recommendedFruit = document.getElementById('recommendedFruit');
        elements.fruitIcon = document.getElementById('fruitIcon');
        elements.fruitName = document.getElementById('fruitName');
        elements.fruitDescription = document.getElementById('fruitDescription');
        elements.fruitNutrition = document.getElementById('fruitNutrition');
        elements.filterButtons = document.querySelectorAll('.filter-btn');
        elements.navbar = document.querySelector('.navbar');
    }

    // Setup all event listeners
    function setupEventListeners() {
        // Mobile menu toggle - only if elements exist
        if (elements.mobileMenuBtn && elements.mobileNav) {
            elements.mobileMenuBtn.addEventListener('click', toggleMobileMenu);
            
            // Close mobile menu when clicking outside
            document.addEventListener('click', handleOutsideClick);
            
            // Close mobile menu on escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && state.isMobileMenuOpen) {
                    closeMobileMenu();
                }
            });
        }

        // Filter buttons - only on homepage
        if (elements.filterButtons.length > 0) {
            elements.filterButtons.forEach(button => {
                button.addEventListener('click', handleFilterClick);
            });
        }

        // Get AI recommendation - only on homepage
        if (elements.getRecommendationBtn) {
            elements.getRecommendationBtn.addEventListener('click', getAIRecommendation);
        }

        // Shopping basket click - if exists
        if (elements.smartBasket) {
            elements.smartBasket.addEventListener('click', showBasketNotification);
        }

        // Mobile basket click - if exists
        const mobileBasket = document.querySelector('.mobile-basket');
        if (mobileBasket) {
            mobileBasket.addEventListener('click', showBasketNotification);
        }
    }

    // Setup scroll effects for navbar - only on homepage
    function setupScrollEffects() {
        if (!elements.navbar) return;

        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                elements.navbar.style.padding = '12px 0';
                elements.navbar.style.boxShadow = '0 8px 25px rgba(255, 71, 87, 0.25)';
            } else {
                elements.navbar.style.padding = '18px 0';
                elements.navbar.style.boxShadow = '0 5px 20px rgba(255, 71, 87, 0.2)';
            }
        });
    }

    // Update navigation based on login status
    function updateNavigation() {
        const currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
        
        // Update all profile links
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
        
        // Update login/logout text
        const loginLinks = document.querySelectorAll('a[href="login.html"]');
        const logoutLinks = document.querySelectorAll('a[href="#"]');
        
        if (loginLinks.length > 0) {
            loginLinks.forEach(link => {
                if (currentUser) {
                    link.textContent = 'Logout';
                    link.href = '#';
                    link.addEventListener('click', (e) => {
                        e.preventDefault();
                        if (window.AuthModule && window.AuthModule.logout) {
                            window.AuthModule.logout();
                        }
                    });
                } else {
                    link.textContent = 'Login';
                    link.href = 'login.html';
                }
            });
        }
    }

    // Generate fruit gallery with optimized DOM manipulation
    function generateFruitGallery() {
        if (!elements.fruitGallery) return;

        const fragment = document.createDocumentFragment();
        
        fruits.forEach(fruit => {
            const fruitCard = createFruitCard(fruit);
            fragment.appendChild(fruitCard);
        });
        
        elements.fruitGallery.innerHTML = '';
        elements.fruitGallery.appendChild(fragment);
        
        attachFruitCardEventListeners();
    }

    // Create individual fruit card element
    function createFruitCard(fruit) {
        const fruitCard = document.createElement('div');
        fruitCard.className = 'fruit-card';
        fruitCard.setAttribute('data-category', fruit.category);
        fruitCard.setAttribute('data-id', fruit.id);
        
        fruitCard.innerHTML = `
            <img src="${fruit.img}" alt="${fruit.name}" class="fruit-img" loading="lazy">
            <div class="fruit-info">
                <h3>${fruit.name}</h3>
                <div class="fruit-price">${fruit.price}</div>
                <div class="brown-box-tag">${fruit.box}</div>
                <p>${fruit.description}</p>
                <div class="fruit-actions">
                    <button class="add-to-basket" data-id="${fruit.id}">
                        <i class="fas fa-cart-plus"></i> Add to Basket
                    </button>
                </div>
            </div>
        `;
        
        return fruitCard;
    }

    // Attach event listeners to fruit cards
    function attachFruitCardEventListeners() {
        document.querySelectorAll('.add-to-basket').forEach(button => {
            button.addEventListener('click', handleAddToBasket);
        });
    }

    // Mobile menu handlers
    function toggleMobileMenu() {
        if (!elements.mobileNav || !elements.mobileMenuBtn) return;
        
        state.isMobileMenuOpen = !state.isMobileMenuOpen;
        elements.mobileNav.classList.toggle('active');
        updateMobileMenuButton();
    }

    function closeMobileMenu() {
        if (!elements.mobileNav || !elements.mobileMenuBtn) return;
        
        state.isMobileMenuOpen = false;
        elements.mobileNav.classList.remove('active');
        updateMobileMenuButton();
    }

    function updateMobileMenuButton() {
        if (elements.mobileMenuBtn) {
            const icon = elements.mobileMenuBtn.querySelector('i');
            if (icon) {
                icon.className = state.isMobileMenuOpen ? 'fas fa-times' : 'fas fa-bars';
            }
        }
    }

    function handleOutsideClick(e) {
        if (!elements.mobileNav || !elements.mobileMenuBtn) return;
        
        if (state.isMobileMenuOpen && 
            !elements.mobileNav.contains(e.target) && 
            !elements.mobileMenuBtn.contains(e.target)) {
            closeMobileMenu();
        }
    }

    // Filter fruits by category
    function handleFilterClick(e) {
        const button = e.currentTarget;
        const filter = button.getAttribute('data-filter');
        
        // Update active button
        elements.filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Update state and filter fruits
        state.currentFilter = filter;
        filterFruits(filter);
    }

    function filterFruits(category) {
        const allFruitCards = document.querySelectorAll('.fruit-card');
        
        allFruitCards.forEach(card => {
            const shouldShow = category === 'all' || card.getAttribute('data-category') === category;
            
            if (shouldShow) {
                card.style.display = 'block';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 10);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    }

    // Basket functionality - UPDATED: No login required
    function handleAddToBasket(e) {
        const button = e.currentTarget;
        const fruitId = parseInt(button.getAttribute('data-id'));
        addToBasket(fruitId, button);
    }

    function addToBasket(fruitId, button) {
        const fruit = fruits.find(f => f.id === fruitId);
        if (!fruit) return;

        // Add to cart using CartModule - NO LOGIN REQUIRED
        if (window.CartModule && window.CartModule.addItemToCart) {
            window.CartModule.addItemToCart(fruitId);
        } else {
            // Fallback to localStorage
            let cart = JSON.parse(localStorage.getItem('smartfruit_cart') || '[]');
            const existingItem = cart.find(item => item.id === fruitId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: fruitId,
                    quantity: 1
                });
            }
            
            localStorage.setItem('smartfruit_cart', JSON.stringify(cart));
        }
        
        // Update display
        updateBasketDisplay();
        animateBasketIcon();
        showNotification(`${fruit.name} added to basket!`, NOTIFICATION_TYPES.SUCCESS);
        
        // Animate the button
        if (button) {
            animateAddToBasketButton(button);
        }
    }

    // Update basket display
    function updateBasketDisplay() {
        let basketItems = 0;
        
        // Get current basket from CartModule or localStorage
        if (window.CartModule && window.CartModule.getCartCount) {
            basketItems = window.CartModule.getCartCount();
        } else {
            try {
                const cart = JSON.parse(localStorage.getItem('smartfruit_cart') || '[]');
                basketItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            } catch (e) {
                console.error('Error reading cart:', e);
                basketItems = 0;
            }
        }
        
        state.basketItems = basketItems;
        
        // Update basket count displays
        if (elements.basketCount) {
            elements.basketCount.textContent = basketItems;
            elements.basketCount.setAttribute('aria-label', `${basketItems} items in basket`);
        }
        
        if (elements.mobileBasketCount) {
            elements.mobileBasketCount.textContent = basketItems;
        }
        
        return basketItems;
    }

    function animateBasketIcon() {
        if (elements.smartBasket) {
            elements.smartBasket.style.transform = 'scale(1.2)';
            setTimeout(() => {
                elements.smartBasket.style.transform = 'scale(1)';
            }, 300);
        }
    }

    function animateAddToBasketButton(button) {
        const originalHTML = button.innerHTML;
        const originalBgColor = button.style.backgroundColor;
        const originalColor = button.style.color;
        
        button.innerHTML = '<i class="fas fa-check"></i> Added!';
        button.style.backgroundColor = '#2ED573';
        button.style.color = '#2C3A47';
        button.disabled = true;
        
        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.style.backgroundColor = originalBgColor;
            button.style.color = originalColor;
            button.disabled = false;
        }, 1500);
    }

    function showBasketNotification() {
        if (state.basketItems === 0) {
            showNotification("Your basket is empty. Add some fruits!", NOTIFICATION_TYPES.INFO);
            return;
        }
        
        showNotification(`You have ${state.basketItems} item${state.basketItems !== 1 ? 's' : ''} in your cart`, NOTIFICATION_TYPES.SUCCESS);
    }

    // AI recommendation functionality
    function getAIRecommendation() {
        try {
            const sweetness = parseInt(document.getElementById('sweetness').value);
            const acidity = parseInt(document.getElementById('acidity').value);
            const texture = parseInt(document.getElementById('texture').value);
            
            if (isNaN(sweetness) || isNaN(acidity) || isNaN(texture)) {
                throw new Error('Invalid input values');
            }
            
            const bestMatch = calculateBestMatch(sweetness, acidity, texture);
            
            if (bestMatch) {
                displayRecommendation(bestMatch.fruit, bestMatch.score);
                animateRecommendationResult();
                showNotification(`AI Recommendation: ${bestMatch.fruit.name} (${Math.round(bestMatch.score)}% match)`, NOTIFICATION_TYPES.SUCCESS);
            }
        } catch (error) {
            console.error('Error getting AI recommendation:', error);
            showNotification('Unable to generate recommendation. Please try again.', NOTIFICATION_TYPES.ERROR);
        }
    }

    function calculateBestMatch(sweetness, acidity, texture) {
        let bestMatch = null;
        let bestScore = -1;
        
        fruits.forEach(fruit => {
            const sweetnessDiff = Math.abs(fruit.sweetness - sweetness);
            const acidityDiff = Math.abs(fruit.acidity - acidity);
            const textureDiff = Math.abs(fruit.texture - texture);
            
            const totalDiff = sweetnessDiff + acidityDiff + textureDiff;
            const similarityScore = 100 - (totalDiff / 30 * 100);
            
            if (similarityScore > bestScore) {
                bestScore = similarityScore;
                bestMatch = fruit;
            }
        });
        
        return bestMatch ? { fruit: bestMatch, score: bestScore } : null;
    }

    function displayRecommendation(fruit, score) {
        if (!elements.recommendedFruit || !elements.fruitIcon || 
            !elements.fruitName || !elements.fruitDescription || !elements.fruitNutrition) {
            return;
        }
        
        elements.recommendedFruit.style.display = 'flex';
        elements.fruitIcon.innerHTML = `<i class="${fruit.icon}"></i>`;
        elements.fruitIcon.style.backgroundColor = fruit.color;
        elements.fruitName.textContent = fruit.name;
        elements.fruitDescription.textContent = `Based on your preferences, this fruit matches your taste profile with ${Math.round(score)}% accuracy.`;
        elements.fruitNutrition.innerHTML = `<strong>Nutrition:</strong> ${getNutritionInfo(fruit.name)}`;
    }

    function animateRecommendationResult() {
        if (elements.recommendationResult) {
            elements.recommendationResult.style.animation = 'pulse 1s';
            setTimeout(() => {
                elements.recommendationResult.style.animation = '';
            }, 1000);
        }
    }

    function getNutritionInfo(fruitName) {
        return NUTRITION_MAP[fruitName] || "Rich in essential vitamins and minerals";
    }

    // Notification system
    function showNotification(message, type = NOTIFICATION_TYPES.INFO) {
        const colors = {
            [NOTIFICATION_TYPES.SUCCESS]: { bg: '#2ED573', text: '#2C3A47', border: '#1E8449' },
            [NOTIFICATION_TYPES.INFO]: { bg: '#FFD700', text: '#2C3A47', border: '#FFC107' },
            [NOTIFICATION_TYPES.ERROR]: { bg: '#FF4757', text: 'white', border: '#FF3838' }
        };

        const icons = {
            [NOTIFICATION_TYPES.SUCCESS]: 'fas fa-check-circle',
            [NOTIFICATION_TYPES.INFO]: 'fas fa-info-circle',
            [NOTIFICATION_TYPES.ERROR]: 'fas fa-exclamation-circle'
        };

        const color = colors[type] || colors[NOTIFICATION_TYPES.INFO];
        const icon = icons[type] || icons[NOTIFICATION_TYPES.INFO];

        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'smartfruit-notification';
        notification.setAttribute('role', 'alert');
        notification.setAttribute('aria-live', 'polite');
        
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background-color: ${color.bg};
            color: ${color.text};
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            animation: slideInRight 0.3s ease, fadeOut 0.3s ease 2.7s forwards;
            font-weight: 600;
            max-width: 350px;
            border-left: 5px solid ${color.border};
            display: flex;
            align-items: center;
        `;

        notification.innerHTML = `
            <i class="${icon}" style="margin-right: 10px; font-size: 20px;"></i>
            <span>${message}</span>
        `;

        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    // Utility function for scrolling
    function scrollToRecommender() {
        const recommender = document.getElementById('recommender');
        if (recommender) {
            recommender.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    // Public API
    return {
        init,
        scrollToRecommender,
        showNotification,
        addToBasket: (fruitId) => {
            addToBasket(fruitId);
        },
        updateBasketDisplay: () => {
            return updateBasketDisplay();
        },
        updateNavigation: () => {
            updateNavigation();
        }
    };
})();

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    SmartFruitApp.init();
});

// Make utility functions available globally if needed
window.scrollToRecommender = SmartFruitApp.scrollToRecommender;
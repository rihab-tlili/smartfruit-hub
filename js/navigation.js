// Navigation Manager
const NavigationManager = (() => {
    // Initialize navigation
    function init() {
        highlightActivePage();
        setupMobileMenu();
        updateCartNavigation();
    }

    // Highlight active page in navigation
    function highlightActivePage() {
        const currentPage = window.location.pathname.split('/').pop();
        
        // Remove active class from all nav links
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.classList.remove('active');
        });
        
        // Add active class to current page link
        let activeLink = null;
        
        if (currentPage === 'index.html' || currentPage === '') {
            activeLink = document.querySelector('.nav-home');
        } else if (currentPage === 'contact.html') {
            activeLink = document.querySelector('.nav-contact');
        }
        
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }

    // Setup mobile menu functionality
    function setupMobileMenu() {
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const mobileNav = document.getElementById('mobileNav');
        
        if (mobileMenuBtn && mobileNav) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileNav.classList.toggle('active');
                updateMobileMenuIcon();
            });
            
            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!mobileNav.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                    mobileNav.classList.remove('active');
                    updateMobileMenuIcon();
                }
            });
        }
    }

    // Update mobile menu icon
    function updateMobileMenuIcon() {
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const mobileNav = document.getElementById('mobileNav');
        
        if (mobileMenuBtn && mobileNav) {
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                icon.className = mobileNav.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
            }
        }
    }

    // Update cart count in navigation
    function updateCartNavigation() {
        const basketCount = document.getElementById('basketCount');
        const mobileBasketCount = document.getElementById('mobileBasketCount');
        
        // Get cart count from localStorage or default to 0
        const cart = JSON.parse(localStorage.getItem('smartfruit_cart') || '[]');
        const cartCount = cart.length;
        
        if (basketCount) {
            basketCount.textContent = cartCount;
            basketCount.style.display = cartCount > 0 ? 'block' : 'none';
        }
        
        if (mobileBasketCount) {
            mobileBasketCount.textContent = cartCount;
        }
    }

    // Public API
    return {
        init,
        updateCartNavigation
    };
})();

// Initialize navigation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    NavigationManager.init();
});
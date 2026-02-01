// Authentication Module - Updated with Admin Redirect
const AuthModule = (() => {
    // Demo user accounts (admin and user)
    const demoUsers = [
        {
            id: 1,
            email: 'user@demo.com',
            password: 'demo123',
            firstName: 'Demo',
            lastName: 'User',
            role: 'user',
            phone: '555-1234'
        },
        {
            id: 2,
            email: 'admin@demo.com',
            password: 'admin123',
            firstName: 'Admin',
            lastName: 'User',
            role: 'admin',
            phone: '555-5678'
        }
    ];

    // Initialize authentication module
    function init() {
        const currentUser = getCurrentUser();
        
        // Update UI based on login status
        updateAuthUI();
        
        // Setup auth forms if they exist
        setupAuthForms();
        setupPasswordToggles();
        setupPasswordStrength();
        setupSocialLogin();
        
        // Check if current page requires admin access
        checkAdminAccess();
    }

    // Update authentication UI
    function updateAuthUI() {
        const currentUser = getCurrentUser();
        
        // Desktop auth section
        const authButtons = document.getElementById('authButtons');
        const userProfile = document.getElementById('userProfile');
        const userName = document.getElementById('userName');
        
        // Mobile auth section
        const mobileAuthButtons = document.getElementById('mobileAuthButtons');
        const mobileUserProfile = document.getElementById('mobileUserProfile');
        
        if (currentUser) {
            // User is logged in
            if (authButtons) authButtons.style.display = 'none';
            if (userProfile) {
                userProfile.style.display = 'block';
                if (userName) userName.textContent = currentUser.firstName || 'User';
            }
            
            if (mobileAuthButtons) mobileAuthButtons.style.display = 'none';
            if (mobileUserProfile) mobileUserProfile.style.display = 'block';
            
            // Setup logout buttons
            setupLogoutButtons();
            
            // Update navigation based on user role
            updateNavigation(currentUser.role);
        } else {
            // User is not logged in
            if (authButtons) authButtons.style.display = 'flex';
            if (userProfile) userProfile.style.display = 'none';
            
            if (mobileAuthButtons) mobileAuthButtons.style.display = 'block';
            if (mobileUserProfile) mobileUserProfile.style.display = 'none';
            
            // Reset navigation for guests
            updateNavigation('guest');
        }
        
        // Update all navigation on all pages
        updateAllNavigation();
    }

    // Update navigation based on user role
    function updateNavigation(role) {
        // Update profile links
        const profileLinks = document.querySelectorAll('a[href="profile.html"]');
        const mobileProfileLinks = document.querySelectorAll('.mobile-nav-links a[href="profile.html"]');
        
        if (profileLinks.length > 0) {
            profileLinks.forEach(link => {
                if (role !== 'guest') {
                    link.style.display = 'block';
                } else {
                    link.style.display = 'none';
                }
            });
        }
        
        if (mobileProfileLinks.length > 0) {
            mobileProfileLinks.forEach(link => {
                if (role !== 'guest') {
                    link.style.display = 'block';
                } else {
                    link.style.display = 'none';
                }
            });
        }
        
        // Update logout buttons
        const logoutBtns = document.querySelectorAll('a[href="#logout"], #mobileLogoutBtn, #profileLogoutBtn');
        if (logoutBtns.length > 0) {
            logoutBtns.forEach(btn => {
                if (role !== 'guest') {
                    btn.style.display = 'block';
                } else {
                    btn.style.display = 'none';
                }
            });
        }
        
        // Special handling for admin pages
        if (role === 'admin') {
            // On regular pages, show admin link
            const adminLinks = document.querySelectorAll('a[href="dashboard.html"]');
            if (adminLinks.length > 0) {
                adminLinks.forEach(link => {
                    link.style.display = 'block';
                });
            }
        } else {
            // Hide admin links for non-admins
            const adminLinks = document.querySelectorAll('a[href="dashboard.html"], a[href="admin-products.html"], a[href="admin-orders.html"], a[href="admin-users.html"]');
            if (adminLinks.length > 0) {
                adminLinks.forEach(link => {
                    link.style.display = 'none';
                });
            }
        }
    }

    // Update all navigation across the site
    function updateAllNavigation() {
        const currentUser = getCurrentUser();
        const role = currentUser ? currentUser.role : 'guest';
        
        // Call updateNavigation for all pages
        updateNavigation(role);
        
        // If SmartFruitApp has updateNavigation, call it
        if (typeof SmartFruitApp !== 'undefined' && SmartFruitApp.updateNavigation) {
            SmartFruitApp.updateNavigation();
        }
        
        // If ProductsModule has updateNavigation, call it
        if (typeof ProductsModule !== 'undefined' && ProductsModule.updateNavigation) {
            ProductsModule.updateNavigation();
        }
    }

    // Setup logout buttons
    function setupLogoutButtons() {
        // Desktop logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                logout();
            });
        }
        
        // Mobile logout
        const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
        if (mobileLogoutBtn) {
            mobileLogoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                logout();
            });
        }
        
        // Profile page logout
        const profileLogoutBtn = document.getElementById('profileLogoutBtn');
        if (profileLogoutBtn) {
            profileLogoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                logout();
            });
        }
        
        // Admin logout
        const adminLogoutBtn = document.getElementById('adminLogoutBtn');
        if (adminLogoutBtn) {
            adminLogoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                logout();
            });
        }
    }

    // Check if current page requires admin access
    function checkAdminAccess() {
        const currentPage = window.location.pathname;
        const adminPages = ['dashboard.html', 'admin-products.html', 'admin-orders.html', 'admin-users.html'];
        
        if (adminPages.some(page => currentPage.includes(page))) {
            const currentUser = getCurrentUser();
            if (!currentUser || currentUser.role !== 'admin') {
                showNotification('Access denied. Admin privileges required.', 'error');
                setTimeout(() => {
                    window.location.href = 'login.html?redirect=dashboard';
                }, 1500);
                return false;
            }
        }
        return true;
    }

    // Setup all authentication forms
    function setupAuthForms() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        if (loginForm) {
            loginForm.addEventListener('submit', handleLogin);
            setupRealTimeValidation(loginForm);
        }

        if (registerForm) {
            registerForm.addEventListener('submit', handleRegistration);
            setupRealTimeValidation(registerForm);
            setupPasswordValidation();
        }
    }

    // Handle login form submission
    function handleLogin(e) {
        e.preventDefault();
        
        const form = e.target;
        const email = form.email.value.trim();
        const password = form.password.value;
        const remember = form.remember?.checked || false;

        if (!validateLoginForm(form)) {
            return;
        }

        const submitBtn = form.querySelector('.auth-submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
        submitBtn.disabled = true;

        setTimeout(() => {
            const user = authenticateUser(email, password);
            
            if (user) {
                saveUserSession(user, remember);
                showNotification('Login successful! Redirecting...', 'success');
                
                // Redirect based on URL parameter or user role
                const urlParams = new URLSearchParams(window.location.search);
                const redirect = urlParams.get('redirect');
                
                setTimeout(() => {
                    if (redirect) {
                        window.location.href = redirect + '.html';
                    } else if (user.role === 'admin') {
                        window.location.href = 'dashboard.html';
                    } else {
                        window.location.href = 'profile.html';
                    }
                }, 1500);
            } else {
                showNotification('Invalid email or password', 'error');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        }, 1000);
    }

    // Handle registration form submission
    function handleRegistration(e) {
        e.preventDefault();
        
        const form = e.target;
        
        if (!validateRegistrationForm(form)) {
            return;
        }

        const submitBtn = form.querySelector('.auth-submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
        submitBtn.disabled = true;

        setTimeout(() => {
            const userData = {
                id: Date.now(),
                email: form.email.value.trim(),
                password: form.password.value,
                firstName: form.firstName.value.trim(),
                lastName: form.lastName.value.trim(),
                phone: form.phone?.value.trim() || '',
                role: 'user',
                joined: new Date().toISOString().split('T')[0],
                preferences: {
                    newsletter: form.newsletter?.checked || false
                }
            };

            const saved = saveUser(userData);
            
            if (saved) {
                saveUserSession(userData, true);
                showNotification('Account created successfully! Welcome to SmartFruit Hub!', 'success');
                
                setTimeout(() => {
                    window.location.href = 'profile.html';
                }, 2000);
            } else {
                showNotification('Email already registered', 'error');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        }, 1500);
    }

    // Authenticate user
    function authenticateUser(email, password) {
        // Check demo users first
        const demoUser = demoUsers.find(user => 
            user.email === email && user.password === password
        );
        
        if (demoUser) {
            return {
                id: demoUser.id,
                email: demoUser.email,
                firstName: demoUser.firstName,
                lastName: demoUser.lastName,
                role: demoUser.role,
                phone: demoUser.phone,
                joined: new Date().toISOString().split('T')[0]
            };
        }

        // Check registered users
        const users = JSON.parse(localStorage.getItem('smartfruit_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        return user || null;
    }

    // Save user to localStorage
    function saveUser(userData) {
        const users = JSON.parse(localStorage.getItem('smartfruit_users') || '[]');
        
        const existingUser = users.find(u => u.email === userData.email);
        if (!existingUser) {
            users.push(userData);
            localStorage.setItem('smartfruit_users', JSON.stringify(users));
            return true;
        }
        return false;
    }

    // Save user session
    function saveUserSession(user, remember) {
        const sessionData = {
            id: user.id,
            email: user.email,
            firstName: user.firstName || 'User',
            lastName: user.lastName || '',
            role: user.role || 'user',
            phone: user.phone || '',
            joined: user.joined || new Date().toISOString().split('T')[0],
            preferences: user.preferences || {},
            loggedIn: true,
            timestamp: Date.now()
        };

        if (remember) {
            localStorage.setItem('smartfruit_session', JSON.stringify(sessionData));
        } else {
            sessionStorage.setItem('smartfruit_session', JSON.stringify(sessionData));
        }
        
        // Update UI
        updateAuthUI();
        
        // Update cart display if CartModule exists
        if (typeof CartModule !== 'undefined' && CartModule.updateCartCounts) {
            CartModule.updateCartCounts();
        }
    }

    // Get current user from session
    function getCurrentUser() {
        let session = localStorage.getItem('smartfruit_session') || 
                      sessionStorage.getItem('smartfruit_session');
        
        if (session) {
            try {
                const sessionData = JSON.parse(session);
                const hoursSinceLogin = (Date.now() - sessionData.timestamp) / (1000 * 60 * 60);
                
                // Check if session is expired (24 hours)
                if (hoursSinceLogin < 24) {
                    return sessionData;
                } else {
                    logout();
                }
            } catch (e) {
                console.error('Error parsing session:', e);
                return null;
            }
        }
        return null;
    }

    // Logout function
    function logout() {
        localStorage.removeItem('smartfruit_session');
        sessionStorage.removeItem('smartfruit_session');
        
        showNotification('Logged out successfully!', 'success');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    // Check if user is logged in (for protected pages)
    function requireLogin(redirectUrl = 'index.html') {
        const currentUser = getCurrentUser();
        if (!currentUser) {
            showNotification('Please login to access this page', 'info');
            setTimeout(() => {
                window.location.href = `login.html?redirect=${encodeURIComponent(redirectUrl)}`;
            }, 1500);
            return false;
        }
        return true;
    }

    // Check if user is admin (for admin pages)
    function requireAdmin(redirectUrl = 'index.html') {
        const currentUser = getCurrentUser();
        if (!currentUser) {
            showNotification('Please login to access this page', 'info');
            setTimeout(() => {
                window.location.href = `login.html?redirect=${encodeURIComponent(redirectUrl)}`;
            }, 1500);
            return false;
        }
        
        if (currentUser.role !== 'admin') {
            showNotification('Access denied. Admin privileges required.', 'error');
            setTimeout(() => {
                window.location.href = redirectUrl;
            }, 1500);
            return false;
        }
        
        return true;
    }

    // Setup password visibility toggles
    function setupPasswordToggles() {
        document.querySelectorAll('.toggle-password').forEach(button => {
            button.addEventListener('click', function() {
                const input = this.parentElement.querySelector('input');
                const icon = this.querySelector('i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.className = 'fas fa-eye-slash';
                } else {
                    input.type = 'password';
                    icon.className = 'fas fa-eye';
                }
            });
        });
    }

    // Setup password strength indicator
    function setupPasswordStrength() {
        const passwordInput = document.getElementById('password');
        if (!passwordInput) return;

        passwordInput.addEventListener('input', function() {
            const password = this.value;
            const strengthBar = document.getElementById('strengthBar');
            const strengthText = document.getElementById('strengthText');
            
            if (!strengthBar || !strengthText) return;

            const strength = calculatePasswordStrength(password);
            
            strengthBar.style.width = strength.percentage + '%';
            strengthBar.style.backgroundColor = strength.color;
            strengthText.textContent = strength.text;
            strengthText.style.color = strength.color;
        });
    }

    // Calculate password strength
    function calculatePasswordStrength(password) {
        let score = 0;
        
        if (password.length >= 8) score += 25;
        if (password.length >= 12) score += 10;
        
        if (/[A-Z]/.test(password)) score += 20;
        if (/[a-z]/.test(password)) score += 20;
        if (/[0-9]/.test(password)) score += 20;
        if (/[^A-Za-z0-9]/.test(password)) score += 25;
        
        score = Math.min(score, 100);
        
        if (score < 40) {
            return { percentage: score, color: '#FF4757', text: 'Weak' };
        } else if (score < 70) {
            return { percentage: score, color: '#FFA502', text: 'Fair' };
        } else if (score < 90) {
            return { percentage: score, color: '#2ED573', text: 'Good' };
        } else {
            return { percentage: score, color: '#2ED573', text: 'Strong' };
        }
    }

    // Setup real-time form validation
    function setupRealTimeValidation(form) {
        const inputs = form.querySelectorAll('input[required]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => validateField(input));
            input.addEventListener('focus', () => clearFieldError(input));
        });
    }

    // Setup password validation
    function setupPasswordValidation() {
        const passwordInput = document.getElementById('password');
        const confirmInput = document.getElementById('confirmPassword');
        
        if (passwordInput && confirmInput) {
            confirmInput.addEventListener('input', () => {
                if (passwordInput.value !== confirmInput.value) {
                    showFieldError(confirmInput, 'Passwords do not match');
                } else {
                    clearFieldError(confirmInput);
                }
            });
        }
    }

    // Validate login form
    function validateLoginForm(form) {
        let isValid = true;
        
        const email = form.email.value.trim();
        if (!email) {
            showFieldError(form.email, 'Email is required');
            isValid = false;
        } else if (!validateEmail(email)) {
            showFieldError(form.email, 'Please enter a valid email');
            isValid = false;
        }
        
        if (!form.password.value.trim()) {
            showFieldError(form.password, 'Password is required');
            isValid = false;
        }
        
        return isValid;
    }

    // Validate registration form
    function validateRegistrationForm(form) {
        let isValid = true;
        
        const requiredFields = ['firstName', 'lastName', 'email', 'password', 'confirmPassword'];
        requiredFields.forEach(fieldName => {
            const field = form[fieldName];
            if (field && !field.value.trim()) {
                showFieldError(field, 'This field is required');
                isValid = false;
            }
        });
        
        const email = form.email.value.trim();
        if (email && !validateEmail(email)) {
            showFieldError(form.email, 'Please enter a valid email');
            isValid = false;
        }
        
        const password = form.password.value;
        if (password && password.length < 8) {
            showFieldError(form.password, 'Password must be at least 8 characters');
            isValid = false;
        }
        
        if (form.password.value !== form.confirmPassword.value) {
            showFieldError(form.confirmPassword, 'Passwords do not match');
            isValid = false;
        }
        
        if (form.terms && !form.terms.checked) {
            showNotification('You must agree to the terms and conditions', 'error');
            isValid = false;
        }
        
        return isValid;
    }

    // Validate email format
    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Validate field
    function validateField(field) {
        const value = field.value.trim();
        
        if (!value) {
            showFieldError(field, 'This field is required');
            return false;
        }
        
        if (field.type === 'email' && !validateEmail(value)) {
            showFieldError(field, 'Please enter a valid email');
            return false;
        }
        
        clearFieldError(field);
        return true;
    }

    // Show field error
    function showFieldError(field, message) {
        const errorElement = document.getElementById(field.id + 'Error');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
            field.classList.add('error');
        }
    }

    // Clear field error
    function clearFieldError(field) {
        const errorElement = document.getElementById(field.id + 'Error');
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.classList.remove('show');
            field.classList.remove('error');
        }
    }

    // Setup social login buttons
    function setupSocialLogin() {
        document.querySelectorAll('.social-btn').forEach(button => {
            button.addEventListener('click', function() {
                showNotification('Social login is a demo feature. In a real app, this would connect to Google/Facebook.', 'info');
            });
        });
    }

    // Show notification
    function showNotification(message, type) {
        // Use existing notification system if available
        if (typeof SmartFruitApp !== 'undefined' && SmartFruitApp.showNotification) {
            SmartFruitApp.showNotification(message, type);
            return;
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'smartfruit-notification';
        
        const bgColor = type === 'success' ? '#2ED573' : 
                       type === 'info' ? '#FFD700' : '#FF4757';
        const textColor = type === 'success' || type === 'info' ? '#2C3A47' : 'white';
        const icon = type === 'success' ? 'fas fa-check-circle' : 
                    type === 'info' ? 'fas fa-info-circle' : 'fas fa-exclamation-circle';
        
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background-color: ${bgColor};
            color: ${textColor};
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            font-weight: 600;
            max-width: 350px;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideInRight 0.3s ease;
        `;
        
        notification.innerHTML = `<i class="${icon}"></i> ${message}`;
        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Public API
    return {
        init,
        getCurrentUser,
        logout,
        requireLogin,
        requireAdmin,
        updateAuthUI,
        updateAllNavigation
    };
})();

// Initialize auth module
document.addEventListener('DOMContentLoaded', () => {
    AuthModule.init();
});

// Make auth module available globally
window.AuthModule = AuthModule;
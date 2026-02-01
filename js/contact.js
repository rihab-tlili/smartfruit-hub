// DOM elements
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
const sendAnotherBtn = document.getElementById('sendAnother');
const submitBtn = document.getElementById('submitBtn');
const faqItems = document.querySelectorAll('.faq-item');

// Initialize the contact page
window.addEventListener('DOMContentLoaded', () => {
    setupContactEventListeners();
    
    // Add scroll effect to navbar
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.padding = '12px 0';
            navbar.style.boxShadow = '0 8px 25px rgba(255, 71, 87, 0.25)';
        } else {
            navbar.style.padding = '18px 0';
            navbar.style.boxShadow = '0 5px 20px rgba(255, 71, 87, 0.2)';
        }
    });
    
    // Initialize mobile menu functionality
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    
    if (mobileMenuBtn && mobileNav) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileNav.classList.toggle('active');
            mobileMenuBtn.innerHTML = mobileNav.classList.contains('active') 
                ? '<i class="fas fa-times"></i>' 
                : '<i class="fas fa-bars"></i>';
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!mobileNav.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                mobileNav.classList.remove('active');
                mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
            }
        });
        
        // Close mobile menu when clicking a link
        mobileNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileNav.classList.remove('active');
                mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
            });
        });
    }
});

// Setup event listeners for contact page
function setupContactEventListeners() {
    // Form submission
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Send another message button
    if (sendAnotherBtn) {
        sendAnotherBtn.addEventListener('click', () => {
            formSuccess.classList.remove('show');
            contactForm.reset();
            contactForm.style.display = 'block';
            
            // Clear all error messages
            document.querySelectorAll('.error-message').forEach(error => {
                error.classList.remove('show');
                error.textContent = '';
            });
            
            // Reset form styling
            contactForm.querySelectorAll('input, select, textarea').forEach(field => {
                field.style.borderColor = '';
                field.style.boxShadow = '';
            });
            
            // Scroll to form
            contactForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            
            // Show notification
            showNotification('Form has been reset. You can now send another message.', 'info');
        });
    }
    
    // FAQ toggle
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            // Close all other FAQ items
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle current item
            item.classList.toggle('active');
        });
    });
    
    // Real-time form validation
    setupRealTimeValidation();
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    // Validate form
    if (validateForm()) {
        // Show loading state
        const originalContent = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        // Simulate form submission with delay
        setTimeout(() => {
            // Hide form and show success message
            contactForm.style.display = 'none';
            formSuccess.classList.add('show');
            
            // Show success notification
            showNotification('Your message has been sent successfully! We will respond within 2 hours.', 'success');
            
            // Reset button state
            submitBtn.innerHTML = originalContent;
            submitBtn.disabled = false;
            
            // Scroll to success message
            formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            
            // Log form data (in a real app, you would send this to a server)
            const formData = new FormData(contactForm);
            const formObject = Object.fromEntries(formData);
            console.log('Contact form submitted:', formObject);
            
        }, 1500);
    } else {
        // Scroll to first error
        const firstError = document.querySelector('.error-message.show');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
}

// Real-time form validation
function setupRealTimeValidation() {
    if (!contactForm) return;
    
    const inputs = contactForm.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        // Validate on blur
        input.addEventListener('blur', () => {
            validateField(input);
        });
        
        // Clear error on focus
        input.addEventListener('focus', () => {
            clearFieldError(input);
        });
        
        // Real-time validation for email
        if (input.type === 'email') {
            input.addEventListener('input', () => {
                validateEmail(input);
            });
        }
        
        // Real-time validation for phone
        if (input.type === 'tel' && input.value) {
            input.addEventListener('input', () => {
                validatePhone(input);
            });
        }
    });
}

// Validate entire form
function validateForm() {
    let isValid = true;
    if (!contactForm) return false;
    
    const requiredFields = contactForm.querySelectorAll('[required]');
    
    // Validate required fields
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    // Validate email if present
    const emailField = document.getElementById('email');
    if (emailField && !validateEmail(emailField)) {
        isValid = false;
    }
    
    // Validate phone if provided
    const phoneField = document.getElementById('phone');
    if (phoneField && phoneField.value && !validatePhone(phoneField)) {
        isValid = false;
    }
    
    return isValid;
}

// Validate individual field
function validateField(field) {
    if (!field) return true;
    
    // Clear previous error
    clearFieldError(field);
    
    // Check if required field is empty
    if (field.hasAttribute('required') && !field.value.trim()) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    // Field-specific validations
    switch (field.type) {
        case 'email':
            return validateEmail(field);
        case 'tel':
            if (field.value.trim()) {
                return validatePhone(field);
            }
            break;
    }
    
    // For select elements
    if (field.tagName === 'SELECT' && field.hasAttribute('required') && !field.value) {
        showFieldError(field, 'Please select an option');
        return false;
    }
    
    // For textarea
    if (field.tagName === 'TEXTAREA' && field.hasAttribute('required') && field.value.trim().length < 10) {
        showFieldError(field, 'Please enter at least 10 characters');
        return false;
    }
    
    return true;
}

// Validate email field
function validateEmail(emailField) {
    if (!emailField) return true;
    
    const email = emailField.value.trim();
    
    // Clear previous error
    clearFieldError(emailField);
    
    if (!email) {
        if (emailField.hasAttribute('required')) {
            showFieldError(emailField, 'Email address is required');
            return false;
        }
        return true;
    }
    
    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
        showFieldError(emailField, 'Please enter a valid email address');
        return false;
    }
    
    return true;
}

// Validate phone field
function validatePhone(phoneField) {
    if (!phoneField) return true;
    
    const phone = phoneField.value.trim();
    
    // Clear previous error
    clearFieldError(phoneField);
    
    if (!phone) return true; // Phone is optional
    
    // Remove spaces, dashes, and parentheses for validation
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    
    // Phone validation regex (supports international numbers starting with +)
    const phoneRegex = /^[\+]?[0-9]{8,15}$/;
    
    if (!phoneRegex.test(cleanPhone)) {
        showFieldError(phoneField, 'Please enter a valid phone number (8-15 digits)');
        return false;
    }
    
    return true;
}

// Show error for a field
function showFieldError(field, message) {
    if (!field) return;
    
    const errorElement = document.getElementById(`${field.id}Error`);
    
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
        
        // Add error styling to field
        field.classList.add('error-field');
        field.style.borderColor = 'var(--vibrant-red)';
        field.style.boxShadow = '0 0 0 3px rgba(255, 71, 87, 0.15)';
    }
}

// Clear error for a field
function clearFieldError(field) {
    if (!field) return;
    
    const errorElement = document.getElementById(`${field.id}Error`);
    
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.classList.remove('show');
        
        // Remove error styling from field
        field.classList.remove('error-field');
        field.style.borderColor = '';
        field.style.boxShadow = '';
    }
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    // Set notification content
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        info: 'fas fa-info-circle',
        warning: 'fas fa-exclamation-triangle'
    };
    
    notification.innerHTML = `
        <i class="${icons[type] || icons.info}"></i>
        <span>${message}</span>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? 'var(--fresh-green)' : 
                    type === 'error' ? 'var(--vibrant-red)' : 
                    type === 'warning' ? 'var(--primary-yellow)' : 'var(--light-gray)'};
        color: ${type === 'warning' ? 'var(--dark-gray)' : 'var(--white)'};
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 12px;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
        border-left: 4px solid ${type === 'success' ? 'var(--dark-green)' : 
                              type === 'error' ? 'var(--dark-red)' : 
                              type === 'warning' ? 'var(--dark-yellow)' : 'var(--dark-gray)'};
    `;
    
    // Add keyframes for animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        .notification-close {
            background: none;
            border: none;
            color: inherit;
            cursor: pointer;
            padding: 0;
            margin-left: auto;
            opacity: 0.7;
            transition: opacity 0.2s;
        }
        .notification-close:hover {
            opacity: 1;
        }
    `;
    document.head.appendChild(style);
    
    // Add to document
    document.body.appendChild(notification);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    });
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    }, 5000);
}

// Add utility functions to window object
window.validateEmail = validateEmail;
window.validatePhone = validatePhone;
window.showNotification = showNotification;
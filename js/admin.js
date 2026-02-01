// Admin Dashboard Module - Enhanced with Charts
const AdminModule = (() => {
    // State
    const state = {
        stats: {
            totalOrders: 0,
            totalProducts: 0,
            totalUsers: 0,
            totalRevenue: 0,
            pendingOrders: 0,
            completedOrders: 0
        },
        recentOrders: [],
        topProducts: [],
        recentActivity: [],
        charts: {
            revenue: null,
            category: null
        }
    };

    // Initialize
    function init() {
        // Check if user is admin
        if (!window.AuthModule) {
            window.location.href = 'login.html?redirect=dashboard';
            return;
        }
        
        if (!window.AuthModule.requireAdmin()) {
            return;
        }
        
        cacheElements();
        loadDashboardData();
        setupEventListeners();
        updateAdminUI();
        initializeCharts();
        setInterval(updateLiveData, 30000); // Update every 30 seconds
    }

    // Cache DOM Elements
    function cacheElements() {
        state.elements = {
            // Stats elements
            totalOrdersCount: document.getElementById('totalOrdersCount'),
            totalProductsCount: document.getElementById('totalProductsCount'),
            totalUsersCount: document.getElementById('totalUsersCount'),
            totalRevenue: document.getElementById('totalRevenue'),
            pendingOrdersCount: document.getElementById('pendingOrdersCount'),
            completedOrdersCount: document.getElementById('completedOrdersCount'),
            
            // Tables
            recentOrdersTable: document.getElementById('recentOrdersTable'),
            recentActivityList: document.getElementById('recentActivityList'),
            topProductsGrid: document.getElementById('topProductsGrid'),
            
            // Notifications
            notificationCount: document.getElementById('notificationCount'),
            messageCount: document.getElementById('messageCount'),
            
            // Charts
            revenueChart: document.getElementById('revenueChart'),
            categoryChart: document.getElementById('categoryChart')
        };
    }

    // Setup Event Listeners
    function setupEventListeners() {
        // Logout button
        const logoutBtn = document.getElementById('adminLogoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                if (window.AuthModule && window.AuthModule.logout) {
                    window.AuthModule.logout();
                }
            });
        }
        
        // Search functionality
        const searchInput = document.querySelector('.search-box input');
        if (searchInput) {
            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    performSearch(this.value);
                }
            });
        }
        
        // Mobile menu toggle
        setupMobileMenu();
    }

    // Setup mobile menu for responsive design
    function setupMobileMenu() {
        const mobileMenuBtn = document.createElement('button');
        mobileMenuBtn.className = 'mobile-menu-btn';
        mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
        mobileMenuBtn.style.cssText = `
            display: none;
            position: fixed;
            top: 20px;
            left: 20px;
            z-index: 1001;
            background: var(--fresh-green);
            color: white;
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 8px;
            font-size: 20px;
            cursor: pointer;
        `;
        
        document.querySelector('.admin-main').appendChild(mobileMenuBtn);
        
        mobileMenuBtn.addEventListener('click', function() {
            document.querySelector('.admin-sidebar').classList.toggle('mobile-open');
        });
        
        // Check screen size and show/hide mobile menu button
        function checkScreenSize() {
            if (window.innerWidth <= 768) {
                mobileMenuBtn.style.display = 'flex';
            } else {
                mobileMenuBtn.style.display = 'none';
                document.querySelector('.admin-sidebar').classList.remove('mobile-open');
            }
        }
        
        window.addEventListener('resize', checkScreenSize);
        checkScreenSize();
    }

    // Load dashboard data
    function loadDashboardData() {
        loadStats();
        loadRecentOrders();
        loadRecentActivity();
        loadTopProducts();
        updateDashboard();
        updateNotifications();
    }

    // Load statistics
    function loadStats() {
        // Load orders from localStorage
        const orders = JSON.parse(localStorage.getItem('smartfruit_orders') || '[]');
        state.stats.totalOrders = orders.length;
        
        // Calculate pending and completed orders
        state.stats.pendingOrders = orders.filter(order => 
            order.status === 'pending' || order.status === 'confirmed'
        ).length;
        
        state.stats.completedOrders = orders.filter(order => 
            order.status === 'delivered' || order.status === 'completed'
        ).length;
        
        // Calculate total revenue
        state.stats.totalRevenue = orders.reduce((total, order) => {
            return total + parseFloat(order.totals?.total || 0);
        }, 0);
        
        // Load products
        if (typeof fruits !== 'undefined') {
            state.stats.totalProducts = fruits.length;
        }
        
        // Load users
        const users = JSON.parse(localStorage.getItem('smartfruit_users') || '[]');
        const demoUsers = window.AuthModule ? 2 : 0; // Demo users from auth module
        state.stats.totalUsers = users.length + demoUsers;
    }

    // Load recent orders
    function loadRecentOrders() {
        const orders = JSON.parse(localStorage.getItem('smartfruit_orders') || '[]');
        
        // Sort by date (newest first) and take first 10
        state.recentOrders = orders
            .sort((a, b) => new Date(b.orderDate || b.date) - new Date(a.orderDate || a.date))
            .slice(0, 10);
    }

    // Load recent activity
    function loadRecentActivity() {
        const activities = [];
        const orders = JSON.parse(localStorage.getItem('smartfruit_orders') || '[]');
        const users = JSON.parse(localStorage.getItem('smartfruit_users') || []);
        
        // Add order activities
        orders.slice(0, 5).forEach(order => {
            activities.push({
                type: 'order',
                message: `New order #${order.id} from ${order.userName || 'Customer'}`,
                time: new Date(order.orderDate || order.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
                date: new Date(order.orderDate || order.date).toLocaleDateString()
            });
        });
        
        // Add user activities (if any)
        users.slice(0, 3).forEach(user => {
            activities.push({
                type: 'user',
                message: `New user registered: ${user.firstName} ${user.lastName}`,
                time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
                date: new Date().toLocaleDateString()
            });
        });
        
        // Sort by date
        state.recentActivity = activities.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time)).slice(0, 8);
    }

    // Load top products
    function loadTopProducts() {
        if (typeof fruits === 'undefined') return;
        
        // Get orders to calculate product popularity
        const orders = JSON.parse(localStorage.getItem('smartfruit_orders') || '[]');
        
        // Count product occurrences in orders
        const productCounts = {};
        orders.forEach(order => {
            if (order.items) {
                order.items.forEach(item => {
                    productCounts[item.id] = (productCounts[item.id] || 0) + item.quantity;
                });
            }
        });
        
        // Sort products by count and take top 6
        state.topProducts = fruits
            .map(fruit => ({
                ...fruit,
                soldCount: productCounts[fruit.id] || 0
            }))
            .sort((a, b) => b.soldCount - a.soldCount)
            .slice(0, 6);
    }

    // Update dashboard display
    function updateDashboard() {
        // Update stats
        if (state.elements.totalOrdersCount) {
            state.elements.totalOrdersCount.textContent = state.stats.totalOrders;
        }
        
        if (state.elements.totalProductsCount) {
            state.elements.totalProductsCount.textContent = state.stats.totalProducts;
        }
        
        if (state.elements.totalUsersCount) {
            state.elements.totalUsersCount.textContent = state.stats.totalUsers;
        }
        
        if (state.elements.totalRevenue) {
            state.elements.totalRevenue.textContent = `$${state.stats.totalRevenue.toFixed(2)}`;
        }
        
        if (state.elements.pendingOrdersCount) {
            state.elements.pendingOrdersCount.textContent = state.stats.pendingOrders;
        }
        
        if (state.elements.completedOrdersCount) {
            state.elements.completedOrdersCount.textContent = state.stats.completedOrders;
        }
        
        // Update recent orders table
        updateRecentOrdersTable();
        
        // Update recent activity
        updateRecentActivity();
        
        // Update top products
        updateTopProducts();
    }

    // Update recent orders table
    function updateRecentOrdersTable() {
        if (!state.elements.recentOrdersTable) return;
        
        const tbody = state.elements.recentOrdersTable.querySelector('tbody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        state.recentOrders.forEach(order => {
            const row = document.createElement('tr');
            
            const orderDate = order.orderDate || order.date;
            const formattedDate = orderDate ? new Date(orderDate).toLocaleDateString() : 'N/A';
            const amount = order.totals ? parseFloat(order.totals.total).toFixed(2) : '0.00';
            
            row.innerHTML = `
                <td>#${order.id || 'N/A'}</td>
                <td>${order.userName || order.userEmail || 'Customer'}</td>
                <td>${formattedDate}</td>
                <td>$${amount}</td>
                <td><span class="status-badge status-${order.status || 'pending'}">${order.status || 'pending'}</span></td>
                <td>
                    <button class="action-btn view" onclick="AdminModule.viewOrder(${order.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn edit" onclick="AdminModule.editOrder(${order.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            `;
            
            tbody.appendChild(row);
        });
        
        // If no orders, show message
        if (state.recentOrders.length === 0) {
            const emptyRow = document.createElement('tr');
            emptyRow.innerHTML = `
                <td colspan="6" style="text-align: center; padding: 40px; color: #888;">
                    <i class="fas fa-shopping-bag" style="font-size: 2rem; margin-bottom: 10px;"></i>
                    <p>No orders yet</p>
                </td>
            `;
            tbody.appendChild(emptyRow);
        }
    }

    // Update recent activity
    function updateRecentActivity() {
        if (!state.elements.recentActivityList) return;
        
        state.elements.recentActivityList.innerHTML = '';
        
        state.recentActivity.forEach(activity => {
            const item = document.createElement('div');
            item.className = 'activity-item';
            
            const iconClass = activity.type === 'order' ? 'fas fa-shopping-bag order' :
                            activity.type === 'user' ? 'fas fa-user user' :
                            activity.type === 'product' ? 'fas fa-box product' : 'fas fa-dollar-sign payment';
            
            item.innerHTML = `
                <div class="activity-icon ${activity.type}">
                    <i class="${iconClass}"></i>
                </div>
                <div class="activity-details">
                    <p>${activity.message}</p>
                    <span>${activity.time} • ${activity.date}</span>
                </div>
            `;
            
            state.elements.recentActivityList.appendChild(item);
        });
        
        // If no activity, show message
        if (state.recentActivity.length === 0) {
            const emptyItem = document.createElement('div');
            emptyItem.className = 'activity-item';
            emptyItem.innerHTML = `
                <div class="activity-details" style="text-align: center; width: 100%;">
                    <p style="color: #888;">No recent activity</p>
                </div>
            `;
            state.elements.recentActivityList.appendChild(emptyItem);
        }
    }

    // Update top products
    function updateTopProducts() {
        if (!state.elements.topProductsGrid) return;
        
        state.elements.topProductsGrid.innerHTML = '';
        
        state.topProducts.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card-admin';
            
            card.innerHTML = `
                <div class="product-image-admin">
                    <img src="${product.img}" alt="${product.name}">
                </div>
                <div class="product-info-admin">
                    <h4>${product.name}</h4>
                    <div class="product-price-admin">${product.price}</div>
                    <div class="product-stats">
                        <span>Sold: ${product.soldCount}</span>
                        <span>Category: ${product.category}</span>
                    </div>
                    <div class="product-actions-admin">
                        <button class="action-btn edit" onclick="AdminModule.editProduct(${product.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="action-btn view" onclick="AdminModule.viewProduct(${product.id})">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </div>
                </div>
            `;
            
            state.elements.topProductsGrid.appendChild(card);
        });
        
        // If no products, show message
        if (state.topProducts.length === 0) {
            const emptyCard = document.createElement('div');
            emptyCard.className = 'product-card-admin';
            emptyCard.style.textAlign = 'center';
            emptyCard.style.padding = '40px 20px';
            emptyCard.innerHTML = `
                <i class="fas fa-box-open" style="font-size: 3rem; color: #888; margin-bottom: 20px;"></i>
                <p style="color: #888;">No products data available</p>
            `;
            state.elements.topProductsGrid.appendChild(emptyCard);
        }
    }

    // Initialize charts
    function initializeCharts() {
        if (!state.elements.revenueChart || !state.elements.categoryChart) return;
        
        // Generate chart data based on actual orders
        const chartData = generateChartData();
        
        // Revenue Chart
        const revenueCtx = state.elements.revenueChart.getContext('2d');
        state.charts.revenue = new Chart(revenueCtx, {
            type: 'line',
            data: {
                labels: chartData.months,
                datasets: [{
                    label: 'Revenue ($)',
                    data: chartData.revenueData,
                    borderColor: '#2ED573',
                    backgroundColor: 'rgba(46, 213, 115, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Revenue: $${context.parsed.y}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            drawBorder: false
                        },
                        ticks: {
                            callback: function(value) {
                                return '$' + value;
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
        
        // Category Chart
        const categoryCtx = state.elements.categoryChart.getContext('2d');
        state.charts.category = new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: chartData.categories,
                datasets: [{
                    data: chartData.categoryData,
                    backgroundColor: [
                        '#FF6B6B',
                        '#4A6FFF',
                        '#2ED573',
                        '#FFD700',
                        '#9B59B6',
                        '#1ABC9C'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${percentage}% (${value} sales)`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Generate chart data from orders
    function generateChartData() {
        const orders = JSON.parse(localStorage.getItem('smartfruit_orders') || '[]');
        
        // Generate last 6 months
        const months = [];
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const now = new Date();
        
        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push(`${monthNames[date.getMonth()]} ${date.getFullYear()}`);
        }
        
        // Calculate revenue per month
        const revenueData = months.map(month => {
            return orders
                .filter(order => {
                    const orderDate = new Date(order.orderDate || order.date);
                    const orderMonth = `${monthNames[orderDate.getMonth()]} ${orderDate.getFullYear()}`;
                    return orderMonth === month;
                })
                .reduce((total, order) => total + parseFloat(order.totals?.total || 0), 0);
        });
        
        // Calculate sales by category
        const categoryMap = {};
        orders.forEach(order => {
            if (order.items) {
                order.items.forEach(item => {
                    const fruit = fruits?.find(f => f.id === item.id);
                    if (fruit) {
                        categoryMap[fruit.category] = (categoryMap[fruit.category] || 0) + item.quantity;
                    }
                });
            }
        });
        
        const categories = Object.keys(categoryMap);
        const categoryData = Object.values(categoryMap);
        
        // If no category data, use sample data
        if (categories.length === 0) {
            return {
                months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                revenueData: [1200, 1900, 1500, 2500, 2200, 3000],
                categories: ['Tropical', 'Berries', 'Citrus', 'Seasonal'],
                categoryData: [30, 25, 20, 25]
            };
        }
        
        return {
            months,
            revenueData,
            categories,
            categoryData
        };
    }

    // Update live data
    function updateLiveData() {
        loadStats();
        loadRecentOrders();
        loadRecentActivity();
        loadTopProducts();
        updateDashboard();
        updateNotifications();
        
        // Update charts if they exist
        if (state.charts.revenue || state.charts.category) {
            const chartData = generateChartData();
            
            if (state.charts.revenue) {
                state.charts.revenue.data.labels = chartData.months;
                state.charts.revenue.data.datasets[0].data = chartData.revenueData;
                state.charts.revenue.update();
            }
            
            if (state.charts.category) {
                state.charts.category.data.labels = chartData.categories;
                state.charts.category.data.datasets[0].data = chartData.categoryData;
                state.charts.category.update();
            }
        }
    }

    // Update notifications
    function updateNotifications() {
        const orders = JSON.parse(localStorage.getItem('smartfruit_orders') || '[]');
        const pendingOrders = orders.filter(order => 
            order.status === 'pending' || order.status === 'confirmed'
        ).length;
        
        if (state.elements.notificationCount) {
            state.elements.notificationCount.textContent = pendingOrders;
        }
        
        // For demo, set message count to random
        if (state.elements.messageCount) {
            state.elements.messageCount.textContent = Math.floor(Math.random() * 5);
        }
    }

    // Update admin UI
    function updateAdminUI() {
        const currentUser = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
        if (currentUser) {
            // Update avatar in sidebar (handled in HTML script)
        }
    }

    // Perform search
    function performSearch(query) {
        if (!query.trim()) return;
        
        // Redirect to search results page
        window.location.href = `admin-search.html?q=${encodeURIComponent(query)}`;
    }

    // Show notifications
    function showNotifications() {
        showNotification('Notifications feature coming soon!', 'info');
    }

    // Order actions
    function viewOrder(orderId) {
        window.location.href = `admin-order-details.html?id=${orderId}`;
    }

    function editOrder(orderId) {
        showNotification('Edit order feature coming soon!', 'info');
    }

    // Product actions
    function viewProduct(productId) {
        window.location.href = `product-details.html?id=${productId}`;
    }

    function editProduct(productId) {
        window.location.href = `admin-edit-product.html?id=${productId}`;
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
        init,
        loadDashboardData,
        viewOrder,
        editOrder,
        viewProduct,
        editProduct,
        showNotification
    };
})();

// Initialize admin module
document.addEventListener('DOMContentLoaded', () => {
    AdminModule.init();
});

// Make available globally
window.AdminModule = AdminModule;
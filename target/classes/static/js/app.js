/**
 * Main Application Entry Point
 * Initializes router, auth, and handles application lifecycle
 */

// Application state
const app = {
    initialized: false,
    currentUser: null
};

/**
 * Initialize the application
 */
async function initApp() {
    if (app.initialized) return;

    try {
        // Initialize auth manager
        await authManager.init();

        // Check authentication
        if (!authManager.isAuth()) {
            window.location.href = '/login';
            return;
        }

        // Get user info
        app.currentUser = authManager.getUser();
        
        // Update UI with user name
        const navUserName = document.getElementById('navUserName');
        if (navUserName) {
            navUserName.textContent = app.currentUser.name;
        }

        // Initialize router
        router.init('main-content');

        // Register routes
        registerRoutes();

        // Setup event listeners
        setupEventListeners();

        // Load initial route
        const initialRoute = window.location.pathname || '/dashboard';
        router.navigateTo(initialRoute, false);

        app.initialized = true;

    } catch (error) {
        console.error('App initialization error:', error);
        showError('Failed to initialize application');
    }
}

/**
 * Register all application routes
 */
function registerRoutes() {
    // Dashboard route
    router.addRoute('/dashboard', {
        template: '/templates/dashboard-content.html',
        handler: loadDashboardData
    });

    // Workouts route
    router.addRoute('/workouts', {
        template: '/templates/workouts-content.html',
        handler: loadWorkoutsData
    });

    // Goals route
    router.addRoute('/goals', {
        template: '/templates/goals-content.html',
        handler: loadGoalsData
    });

    // Profile route
    router.addRoute('/profile', {
        template: '/templates/profile-content.html',
        handler: loadProfileData
    });
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            await authManager.logout();
        });
    }
}

/**
 * Load dashboard data
 */
async function loadDashboardData() {
    const userId = authManager.getUserId();
    
    try {
        // Fetch activities
        const activitiesResponse = await fetch(`/activities/user/${userId}`);
        const activities = await activitiesResponse.json();
        
        // Calculate stats
        const totalActivities = activities.length;
        const totalCalories = activities.reduce((sum, act) => sum + (act.calories || 0), 0);
        const totalDuration = activities.reduce((sum, act) => sum + (act.duration || 0), 0);
        
        // Update UI
        updateElement('totalActivities', totalActivities);
        updateElement('totalCalories', Math.round(totalCalories));
        updateElement('totalDuration', totalDuration);
        
        // Fetch goals
        const goalsResponse = await fetch(`/goals/user/${userId}`);
        const goals = await goalsResponse.json();
        const activeGoalsCount = goals.filter(g => !g.achieved).length;
        
        updateElement('activeGoals', activeGoalsCount);
        
        // Display recent activities
        displayRecentActivities(activities.slice(0, 5));
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showError('Failed to load dashboard data');
    }
}

/**
 * Load workouts data
 */
async function loadWorkoutsData() {
    const userId = authManager.getUserId();
    
    try {
        const response = await fetch(`/activities/user/${userId}`);
        const activities = await response.json();
        
        displayActivitiesList(activities);
        
    } catch (error) {
        console.error('Error loading workouts:', error);
        showError('Failed to load workouts');
    }
}

/**
 * Load goals data
 */
async function loadGoalsData() {
    const userId = authManager.getUserId();
    
    try {
        const response = await fetch(`/goals/user/${userId}`);
        const goals = await response.json();
        
        displayGoalsList(goals);
        
    } catch (error) {
        console.error('Error loading goals:', error);
        showError('Failed to load goals');
    }
}

/**
 * Load profile data
 */
async function loadProfileData() {
    const userId = authManager.getUserId();
    
    try {
        const response = await fetch(`/users/${userId}`);
        const user = await response.json();
        
        displayUserProfile(user);
        
    } catch (error) {
        console.error('Error loading profile:', error);
        showError('Failed to load profile');
    }
}

/**
 * Display recent activities
 */
function displayRecentActivities(activities) {
    const container = document.getElementById('recentActivitiesContainer');
    if (!container) return;
    
    if (activities.length === 0) {
        container.innerHTML = '<p class="text-muted">No recent activities</p>';
        return;
    }
    
    const activityIcons = {
        'Running': { icon: 'bi-person-running', color: '#667eea' },
        'Cycling': { icon: 'bi-bicycle', color: '#28a745' },
        'Swimming': { icon: 'bi-water', color: '#17a2b8' },
        'Yoga': { icon: 'bi-heart', color: '#f093fb' },
        'Gym': { icon: 'bi-dumbbell', color: '#dc3545' },
        'Walking': { icon: 'bi-person-walking', color: '#ffc107' }
    };
    
    container.innerHTML = activities.map(activity => {
        const iconData = activityIcons[activity.type] || { icon: 'bi-activity', color: '#6c757d' };
        const date = new Date(activity.activityDate);
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        
        return `
            <div class="activity-item">
                <div class="activity-icon" style="background: ${iconData.color}20; color: ${iconData.color}">
                    <i class="bi ${iconData.icon}"></i>
                </div>
                <div class="activity-details">
                    <div class="activity-title">${activity.type}</div>
                    <div class="activity-meta">
                        ${activity.duration} min • ${Math.round(activity.calories)} cal • ${dateStr}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Display activities list
 */
function displayActivitiesList(activities) {
    const container = document.getElementById('activitiesListContainer');
    if (!container) return;
    
    // Implementation depends on your workouts template
    container.innerHTML = `<p>Total activities: ${activities.length}</p>`;
}

/**
 * Display goals list
 */
function displayGoalsList(goals) {
    const container = document.getElementById('goalsListContainer');
    if (!container) return;
    
    // Implementation depends on your goals template
    container.innerHTML = `<p>Total goals: ${goals.length}</p>`;
}

/**
 * Display user profile
 */
function displayUserProfile(user) {
    updateElement('profileName', user.name);
    updateElement('profileEmail', user.email);
    updateElement('profileAge', user.age || 'Not set');
    updateElement('profileWeight', user.weight ? `${user.weight} kg` : 'Not set');
    updateElement('profileHeight', user.height ? `${user.height} cm` : 'Not set');
}

/**
 * Update element text content
 */
function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

/**
 * Show error message
 */
function showError(message) {
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
        mainContent.innerHTML = `
            <div class="alert alert-danger" role="alert">
                <i class="bi bi-exclamation-triangle me-2"></i>${message}
            </div>
        `;
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

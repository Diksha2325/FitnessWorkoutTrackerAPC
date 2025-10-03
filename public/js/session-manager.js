/**
 * Session Manager - Handles backend session integration
 * Include this script in all authenticated pages
 */

class SessionManager {
    constructor() {
        this.baseUrl = '/api/auth';
        this.currentUser = null;
    }

    /**
     * Load user session from backend
     */
    async loadUserSession() {
        try {
            console.log('Loading user session from backend...');
            const response = await fetch(`${this.baseUrl}/user`, {
                method: 'GET',
                credentials: 'include' // Include session cookies
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success && data.user) {
                // Store in localStorage as backup
                localStorage.setItem('userId', data.user.id);
                localStorage.setItem('username', data.user.name);
                localStorage.setItem('email', data.user.email);
                
                this.currentUser = data.user;
                
                console.log('User session loaded successfully:', data.user);
                return data.user;
            } else {
                throw new Error('No active session');
            }
        } catch (error) {
            console.log('Backend session check failed, using localStorage fallback:', error.message);
            
            // Fallback to localStorage if backend fails
            const userId = localStorage.getItem('userId');
            const username = localStorage.getItem('username');
            const email = localStorage.getItem('email');
            
            if (!userId) {
                console.log('No localStorage data, redirecting to login');
                this.redirectToLogin();
                return null;
            } else {
                // Create user object from localStorage
                this.currentUser = {
                    id: userId,
                    name: username,
                    email: email
                };
                console.log('Using localStorage user data:', this.currentUser);
                return this.currentUser;
            }
        }
    }

    /**
     * Check if user is authenticated
     */
    async checkAuthentication() {
        try {
            const response = await fetch(`${this.baseUrl}/session`, {
                method: 'GET',
                credentials: 'include'
            });
            
            const data = await response.json();
            return data.authenticated;
        } catch (error) {
            console.error('Error checking authentication:', error);
            return false;
        }
    }

    /**
     * Logout user
     */
    async logout() {
        try {
            // Call backend logout
            const response = await fetch(`${this.baseUrl}/logout`, {
                method: 'POST',
                credentials: 'include'
            });
            
            // Clear localStorage regardless of backend response
            this.clearLocalStorage();
            
            // Redirect to login
            this.redirectToLogin();
        } catch (error) {
            console.error('Logout error:', error);
            // Still clear localStorage and redirect on error
            this.clearLocalStorage();
            this.redirectToLogin();
        }
    }

    /**
     * Update user info in UI elements
     */
    updateUserInfo(userData = null) {
        const user = userData || this.currentUser;
        if (!user) return;

        const userId = user.id;
        const username = user.name;
        const email = user.email;
        
        console.log('Updating user info:', { userId, username, email });
        
        try {
            // Common UI elements across pages
            const elements = {
                userName: document.getElementById('userName'),
                userEmail: document.getElementById('userEmail'),
                welcomeName: document.getElementById('welcomeName'),
                avatarInitial: document.getElementById('avatarInitial'),
                profileAvatar: document.getElementById('profileAvatar'),
                profileName: document.getElementById('profileName'),
                profileEmail: document.getElementById('profileEmail'),
                fullName: document.getElementById('fullName'),
                email: document.getElementById('email')
            };
            
            // Update elements if they exist
            if (elements.userName) elements.userName.textContent = username || 'User';
            if (elements.userEmail) elements.userEmail.textContent = email || 'user@example.com';
            if (elements.welcomeName) elements.welcomeName.textContent = username || 'User';
            if (elements.avatarInitial) elements.avatarInitial.textContent = username ? username[0].toUpperCase() : 'U';
            if (elements.profileAvatar) elements.profileAvatar.textContent = username ? username[0].toUpperCase() : 'U';
            if (elements.profileName) elements.profileName.textContent = username || 'User Name';
            if (elements.profileEmail) elements.profileEmail.textContent = email || 'user@example.com';
            if (elements.fullName) elements.fullName.value = username || '';
            if (elements.email) elements.email.value = email || '';
            
            console.log('User info updated successfully');
        } catch (error) {
            console.error('Error updating user info:', error);
        }
    }

    /**
     * Initialize session management for a page
     */
    async initializePage() {
        const user = await this.loadUserSession();
        if (user) {
            this.updateUserInfo(user);
            this.setupLogoutHandlers();
            
            // Trigger custom event for page-specific initialization
            const event = new CustomEvent('sessionReady', { detail: { user } });
            document.dispatchEvent(event);
        }
        return user;
    }

    /**
     * Setup logout button handlers
     */
    setupLogoutHandlers() {
        const logoutBtns = document.querySelectorAll('#logoutBtn, .logout-btn');
        logoutBtns.forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                await this.logout();
            });
        });
    }

    /**
     * Clear localStorage
     */
    clearLocalStorage() {
        localStorage.removeItem('userId');
        localStorage.removeItem('username');
        localStorage.removeItem('email');
        this.currentUser = null;
    }

    /**
     * Redirect to login page
     */
    redirectToLogin() {
        window.location.href = 'login.html';
    }

    /**
     * Get current user
     */
    getCurrentUser() {
        return this.currentUser;
    }
}

// Create global instance
window.sessionManager = new SessionManager();

// Auto-initialize on DOM ready for authenticated pages
document.addEventListener('DOMContentLoaded', function() {
    // Only auto-initialize if not on login/signup pages
    const currentPage = window.location.pathname;
    const publicPages = ['/login.html', '/signup.html', '/index.html'];
    const isPublicPage = publicPages.some(page => currentPage.includes(page));
    
    if (!isPublicPage) {
        window.sessionManager.initializePage();
    }
});

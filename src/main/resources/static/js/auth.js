/**
 * Authentication Module
 * Handles user authentication, session management, and authorization
 */

class AuthManager {
    constructor() {
        this.user = null;
        this.isAuthenticated = false;
    }

    /**
     * Initialize auth manager
     */
    async init() {
        await this.checkSession();
    }

    /**
     * Login user
     */
    async login(email, password, rememberMe = false) {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (data.success) {
                this.user = data.user;
                this.isAuthenticated = true;

                // Store in localStorage if remember me
                if (rememberMe) {
                    localStorage.setItem('userId', data.user.id);
                    localStorage.setItem('userName', data.user.name);
                    localStorage.setItem('userEmail', data.user.email);
                } else {
                    sessionStorage.setItem('userId', data.user.id);
                    sessionStorage.setItem('userName', data.user.name);
                    sessionStorage.setItem('userEmail', data.user.email);
                }

                return { success: true, redirectUrl: data.redirectUrl };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'An error occurred during login' };
        }
    }

    /**
     * Register user
     */
    async register(userData) {
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (data.success) {
                this.user = data.user;
                this.isAuthenticated = true;

                // Auto-login: store in sessionStorage
                sessionStorage.setItem('userId', data.user.id);
                sessionStorage.setItem('userName', data.user.name);
                sessionStorage.setItem('userEmail', data.user.email);

                return { success: true, redirectUrl: data.redirectUrl };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'An error occurred during registration' };
        }
    }

    /**
     * Logout user
     */
    async logout() {
        try {
            await fetch('/api/auth/logout', {
                method: 'POST'
            });

            this.user = null;
            this.isAuthenticated = false;

            // Clear storage
            localStorage.clear();
            sessionStorage.clear();

            window.location.href = '/login';
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    /**
     * Check if user has active session
     */
    async checkSession() {
        try {
            const response = await fetch('/api/auth/session');
            const data = await response.json();

            if (data.authenticated) {
                this.isAuthenticated = true;
                this.user = {
                    id: data.userId,
                    name: data.userName,
                    email: data.userEmail
                };

                // Sync with storage
                const storage = localStorage.getItem('userId') ? localStorage : sessionStorage;
                storage.setItem('userId', data.userId);
                storage.setItem('userName', data.userName);
                storage.setItem('userEmail', data.userEmail);

                return true;
            } else {
                this.isAuthenticated = false;
                this.user = null;
                return false;
            }
        } catch (error) {
            console.error('Session check error:', error);
            return false;
        }
    }

    /**
     * Get current user
     */
    getUser() {
        return this.user;
    }

    /**
     * Check if authenticated
     */
    isAuth() {
        return this.isAuthenticated;
    }

    /**
     * Require authentication (redirect to login if not authenticated)
     */
    requireAuth() {
        if (!this.isAuthenticated) {
            window.location.href = '/login';
            return false;
        }
        return true;
    }

    /**
     * Get user ID from storage (fallback)
     */
    getUserId() {
        if (this.user) {
            return this.user.id;
        }
        return localStorage.getItem('userId') || sessionStorage.getItem('userId');
    }

    /**
     * Get user name from storage (fallback)
     */
    getUserName() {
        if (this.user) {
            return this.user.name;
        }
        return localStorage.getItem('userName') || sessionStorage.getItem('userName');
    }
}

// Export auth manager instance
const authManager = new AuthManager();

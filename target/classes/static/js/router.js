/**
 * Client-Side Router for SPA Navigation
 * Handles navigation between sections without full page reload
 */

class Router {
    constructor() {
        this.routes = {};
        this.currentRoute = null;
        this.contentContainer = null;
    }

    /**
     * Initialize the router
     */
    init(contentContainerId = 'main-content') {
        this.contentContainer = document.getElementById(contentContainerId);
        
        // Handle browser back/forward buttons
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.route) {
                this.loadRoute(e.state.route, false);
            }
        });

        // Handle link clicks
        document.addEventListener('click', (e) => {
            const link = e.target.closest('[data-route]');
            if (link) {
                e.preventDefault();
                const route = link.getAttribute('data-route');
                this.navigateTo(route);
            }
        });
    }

    /**
     * Register a route
     */
    addRoute(path, config) {
        this.routes[path] = config;
    }

    /**
     * Navigate to a route
     */
    navigateTo(path, pushState = true) {
        if (pushState) {
            history.pushState({ route: path }, '', path);
        }
        this.loadRoute(path, pushState);
    }

    /**
     * Load route content
     */
    async loadRoute(path, pushState = true) {
        const route = this.routes[path];
        
        if (!route) {
            console.error(`Route not found: ${path}`);
            return;
        }

        this.currentRoute = path;

        // Show loading state
        if (this.contentContainer) {
            this.contentContainer.innerHTML = '<div class="loading-spinner"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div></div>';
        }

        try {
            // Load content
            if (route.template) {
                const content = await this.loadTemplate(route.template);
                if (this.contentContainer) {
                    this.contentContainer.innerHTML = content;
                }
            }

            // Execute route handler
            if (route.handler) {
                await route.handler();
            }

            // Update active nav link
            this.updateActiveNav(path);

        } catch (error) {
            console.error('Error loading route:', error);
            if (this.contentContainer) {
                this.contentContainer.innerHTML = '<div class="alert alert-danger">Error loading content</div>';
            }
        }
    }

    /**
     * Load HTML template
     */
    async loadTemplate(templatePath) {
        const response = await fetch(templatePath);
        if (!response.ok) {
            throw new Error(`Failed to load template: ${templatePath}`);
        }
        return await response.text();
    }

    /**
     * Update active navigation link
     */
    updateActiveNav(path) {
        // Remove active class from all nav links
        document.querySelectorAll('[data-route]').forEach(link => {
            link.classList.remove('active');
        });

        // Add active class to current route
        const activeLink = document.querySelector(`[data-route="${path}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }

    /**
     * Get current route
     */
    getCurrentRoute() {
        return this.currentRoute;
    }
}

// Export router instance
const router = new Router();

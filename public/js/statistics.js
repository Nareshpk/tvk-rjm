/* ======================================================
   STATISTICS API
   Handles statistics collection from PocketBase
====================================================== */

const StatisticsAPI = {
    /**
     * Get all statistics
     * @param {Object} options - Query options (filter, sort, page, perPage)
     * @returns {Promise<Object>} - Statistics data with items and pagination
     */
    async getAll(options = {}) {
        const defaultOptions = {
            sort: '+display_order',
            page: 1,
            perPage: 50,
            ...options
        };
        return await PocketBase.list('statistics', defaultOptions);
    },

    /**
     * Get a single statistic by ID
     * @param {string} id - Statistic record ID
     * @returns {Promise<Object>} - Statistic data
     */
    async getById(id) {
        return await PocketBase.getOne('statistics', id);
    },

    /**
     * Get statistics by category
     * @param {string} category - Statistic category (population, infrastructure, education, etc.)
     * @returns {Promise<Object>} - Filtered statistics data
     */
    async getByCategory(category) {
        return await PocketBase.list('statistics', {
            filter: `category = "${category}"`,
            sort: '+display_order'
        });
    },

    /**
     * Render statistics items to DOM
     * @param {string} containerId - Container element ID
     * @param {Array} stats - Array of statistic objects
     */
    /**
     * Map PocketBase icon names to Font Awesome classes
     * @param {string} iconName - Icon name from PocketBase
     * @returns {string} - Font Awesome icon class
     */
    mapIconToFontAwesome(iconName) {
        const iconMap = {
            'Users': 'fa-users',
            'Home': 'fa-home',
            'MapPin': 'fa-map-marker-alt',
            'Droplets': 'fa-tint',
            'School': 'fa-school',
            'BookOpen': 'fa-book-open',
            'Tractor': 'fa-tractor',
            'User': 'fa-user'
        };
        return iconMap[iconName] || 'fa-chart-bar';
    },

    renderStatistics(containerId, stats) {
        const container = document.getElementById(containerId);
        if (!container) return;

        if (!stats || stats.length === 0) {
            container.innerHTML = '<p class="text-muted">புள்ளிவிவரங்கள் இல்லை</p>';
            return;
        }

        container.innerHTML = stats.map((stat, index) => {
            const icon = this.mapIconToFontAwesome(stat.icon);
            const value = stat.value || 0;
            const label = stat.title || 'புள்ளி';
            const delay = (index + 1) * 100;
            
            return `
                <div class="col-6 col-md-4 col-lg-3">
                    <div class="stat-item" data-aos="fade-up" data-aos-delay="${delay}">
                        <div class="icon">
                            <i class="fas ${icon}"></i>
                        </div>
                        <span class="counter" data-target="${value}">0</span>
                        <span class="label">${label}</span>
                    </div>
                </div>
            `;
        }).join('');

        // Re-initialize AOS for new elements
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }

        // Re-initialize counter animation for new elements
        if (window.initCounters) {
            window.initCounters();
        }
    },

    /**
     * Load and display statistics
     * @param {string} containerId - Container element ID
     * @param {Object} options - Query options
     */
    async loadAndRender(containerId, options = {}) {
        try {
            const data = await this.getAll(options);
            // Only render if we have data from PocketBase
            if (data.items && data.items.length > 0) {
                this.renderStatistics(containerId, data.items);
                console.log('Statistics loaded from PocketBase:', data.totalItems, 'items');
            } else {
                console.log('No statistics data from PocketBase, using fallback content');
            }
            return data;
        } catch (error) {
            console.error('Error loading statistics from PocketBase, using fallback content:', error);
            // Don't clear the container - keep the fallback content
            return null;
        }
    },

    /**
     * Get statistics summary (total counts)
     * @returns {Promise<Object>} - Summary object with totals
     */
    async getSummary() {
        try {
            const data = await this.getAll();
            const summary = {
                total: data.totalItems,
                categories: {},
                totalValue: 0
            };

            data.items.forEach(stat => {
                // Group by category
                if (stat.category) {
                    if (!summary.categories[stat.category]) {
                        summary.categories[stat.category] = {
                            count: 0,
                            value: 0
                        };
                    }
                    summary.categories[stat.category].count++;
                    summary.categories[stat.category].value += (stat.value || stat.count || 0);
                }
                // Sum all values
                summary.totalValue += (stat.value || stat.count || 0);
            });

            return summary;
        } catch (error) {
            console.error('Error getting statistics summary:', error);
            throw error;
        }
    }
};

// Make available globally
window.StatisticsAPI = StatisticsAPI;

/* ======================================================
   GOVERNMENT SCHEMES API
   Handles government_schemes collection from PocketBase
====================================================== */

const GovernmentSchemesAPI = {
    /**
     * Get all government schemes
     * @param {Object} options - Query options (filter, sort, page, perPage)
     * @returns {Promise<Object>} - Schemes data with items and pagination
     */
    async getAll(options = {}) {
        const defaultOptions = {
            sort: '+display_order',
            page: 1,
            perPage: 50,
            ...options
        };
        return await PocketBase.list('government_schemes', defaultOptions);
    },

    /**
     * Get a single government scheme by ID
     * @param {string} id - Scheme record ID
     * @returns {Promise<Object>} - Scheme data
     */
    async getById(id) {
        return await PocketBase.getOne('government_schemes', id);
    },

    /**
     * Get schemes by category
     * @param {string} category - Scheme category (central, state, welfare, etc.)
     * @returns {Promise<Object>} - Filtered schemes data
     */
    async getByCategory(category) {
        return await PocketBase.list('government_schemes', {
            filter: `category = "${category}"`,
            sort: '+display_order'
        });
    },

    /**
     * Get active schemes only
     * @returns {Promise<Object>} - Active schemes data
     */
    async getActive() {
        return await PocketBase.list('government_schemes', {
            filter: 'is_active = true',
            sort: '+display_order'
        });
    },

    /**
     * Render government schemes cards to DOM
     * @param {string} containerId - Container element ID
     * @param {Array} schemes - Array of scheme objects
     */
    /**
     * Map PocketBase icon names to Font Awesome classes
     * @param {string} iconName - Icon name from PocketBase
     * @returns {string} - Font Awesome icon class
     */
    mapIconToFontAwesome(iconName) {
        const iconMap = {
            'Home': 'fa-home',
            'Droplets': 'fa-tint',
            'Utensils': 'fa-utensils',
            'HandHoldingHeart': 'fa-hand-holding-heart',
            'Users': 'fa-users',
            'School': 'fa-school',
            'Tractor': 'fa-tractor',
            'Heart': 'fa-heart',
            'Shield': 'fa-shield-alt'
        };
        return iconMap[iconName] || 'fa-hand-holding-heart';
    },

    renderSchemes(containerId, schemes) {
        const container = document.getElementById(containerId);
        if (!container) {
            console.error('Container not found:', containerId);
            return;
        }

        if (!schemes || schemes.length === 0) {
            console.log('No schemes to render, keeping fallback content');
            return;
        }

        try {
            console.log('Rendering schemes:', schemes);
            const html = schemes.map((scheme, index) => {
                const icon = this.mapIconToFontAwesome(scheme.icon);
                const delay = (index + 1) * 100;
                const title = scheme.title || scheme.name || 'திட்டம்';
                const description = scheme.description || scheme.details || '';
                
                console.log(`Rendering scheme ${index}:`, { title, icon, description });
                
                return `
                    <div class="col-md-6 col-lg-4">
                        <div class="card h-100" data-aos="fade-up" data-aos-delay="${delay}">
                            <div class="card-body">
                                <div class="d-flex align-items-center mb-3">
                                    <div class="icon-box bg-primary text-white rounded-circle p-3 me-3">
                                        <i class="fas ${icon}"></i>
                                    </div>
                                    <h5 class="card-title mb-0">${title}</h5>
                                </div>
                                <p class="card-text">${description}</p>
                                ${scheme.benefit ? `<p class="card-text small text-muted"><strong>நன்மை:</strong> ${scheme.benefit}</p>` : ''}
                                ${scheme.eligibility ? `<p class="card-text small text-muted"><strong>தகுதி:</strong> ${scheme.eligibility}</p>` : ''}
                                ${scheme.link ? `<a href="${scheme.link}" target="_blank" class="btn btn-outline-primary btn-sm">விவரம் அறிய</a>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

            if (html) {
                container.innerHTML = html;
                // Re-initialize AOS for new elements
                if (typeof AOS !== 'undefined') {
                    AOS.refresh();
                }
                console.log('Successfully rendered', schemes.length, 'government schemes');
            } else {
                console.error('Generated empty HTML, keeping fallback content');
            }
        } catch (error) {
            console.error('Error rendering government schemes:', error);
            console.error('Error details:', error.message, error.stack);
        }
    },

    /**
     * Load and display government schemes
     * @param {string} containerId - Container element ID
     * @param {Object} options - Query options
     */
    async loadAndRender(containerId, options = {}) {
        try {
            const data = await this.getAll(options);
            // Only render if we have data from PocketBase
            if (data.items && data.items.length > 0) {
                this.renderSchemes(containerId, data.items);
                console.log('Government schemes loaded from PocketBase:', data.totalItems, 'items');
            } else {
                console.log('No government schemes data from PocketBase, using fallback content');
            }
            return data;
        } catch (error) {
            console.error('Error loading government schemes from PocketBase, using fallback content:', error);
            // Don't clear the container - keep the fallback content
            return null;
        }
    }
};

// Make available globally
window.GovernmentSchemesAPI = GovernmentSchemesAPI;

// Convenience wrapper matching the site's load*() naming convention
// (loadNews/loadProjects/loadGallery), used by the realtime notification
// system to refresh this collection after a create/update/delete event.
// No-op if the current page has no matching container.
window.loadGovernmentSchemes = function (containerId = 'government-schemes-container') {
    if (document.getElementById(containerId)) {
        GovernmentSchemesAPI.loadAndRender(containerId);
    }
};

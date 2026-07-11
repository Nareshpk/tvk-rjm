/**
 * Global Components Loader
 * Dynamically loads top bar, navigation, and footer components
 */

document.addEventListener('DOMContentLoaded', function () {
    Promise.all([
        loadComponent('top-bar-placeholder', 'components/top-bar.html'),
        loadComponent('navigation-placeholder', 'components/navigation.html'),
        loadComponent('footer-placeholder', 'components/footer.html'),
    ]).then(() => {
        // Bootstrap's dropdown click handling is delegated on `document`, so it
        // already works for markup injected after page load. Explicit instances
        // are only needed if something calls the Dropdown API directly later.
        if (typeof bootstrap !== 'undefined') {
            document.querySelectorAll('.dropdown-toggle').forEach((el) => {
                bootstrap.Dropdown.getOrCreateInstance(el);
            });
        }

        // Tell main.js the global top bar / navigation / footer are now in the
        // DOM, so it's safe to run init code that queries inside them.
        document.dispatchEvent(new CustomEvent('components:loaded'));
    });
});

/**
 * Load HTML component into placeholder
 * @param {string} placeholderId - ID of the placeholder element
 * @param {string} componentPath - Path to the component HTML file
 * @returns {Promise<void>}
 */
function loadComponent(placeholderId, componentPath) {
    const placeholder = document.getElementById(placeholderId);
    if (!placeholder) return Promise.resolve();

    return fetch(componentPath)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to load ${componentPath}`);
            }
            return response.text();
        })
        .then(html => {
            placeholder.innerHTML = html;
        })
        .catch(error => {
            console.error('Error loading component:', error);
            placeholder.innerHTML = `<div class="alert alert-danger">Failed to load component: ${componentPath}</div>`;
        });
}

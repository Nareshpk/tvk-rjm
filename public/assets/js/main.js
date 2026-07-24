/**
 * TVK Rajendram Panchayat - Main JavaScript
 * Version: 1.0.0
 * Author: TVK IT Wing
 */

// Modules that only touch static, always-present markup (not the
// dynamically-fetched top bar / navigation / footer) can init on DOMContentLoaded.
document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initSmoothScroll();
    initGalleryFilter();
    initProjectFilter();
    initFormValidation();
    initGrievanceTracking();
});

// Initialize AOS and counter animation after all content is loaded
window.addEventListener('load', () => {
    initAOS();
    initCounterAnimation();
});

// Everything below reads elements that live inside top-bar.html /
// navigation.html / footer.html, which components-loader.js injects
// asynchronously (fetch()). They must wait for "components:loaded"
// (dispatched by components-loader.js once all three are in the DOM),
// not DOMContentLoaded — otherwise these querySelector calls find nothing.
document.addEventListener('components:loaded', () => {
    initNavbar();
    initThemeToggle();
    initLanguageSwitch();
    initBackToTop();
    initDateDisplay();
    initMobileBottomNav();
    markActiveNavLinks();
    setFooterYear();
    initNavbarScrollShadow();
    initMobileCollapseAutoClose();
    initNavDropdowns();
});

/** Highlights the nav link / bottom-bar icon matching the current page. */
function markActiveNavLinks() {
    const currentPage = getCurrentPageName();
    document.querySelectorAll('[data-page]').forEach((link) => {
        if (link.getAttribute('data-page') === currentPage) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });
}

function getCurrentPageName() {
    const file = window.location.pathname.split('/').pop() || 'index.html';
    return file.replace('.html', '') || 'index';
}

function setFooterYear() {
    const yearEl = document.querySelector('[data-current-year]');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/** Adds a stronger shadow to the navbar once the page has scrolled a bit. */
function initNavbarScrollShadow() {
    const navbar = document.getElementById('mainNavbar');
    if (!navbar) return;

    const toggleShadow = () => {
        navbar.classList.toggle('is-scrolled', window.scrollY > 12);
    };

    toggleShadow();
    window.addEventListener('scroll', toggleShadow, { passive: true });
}

/** Collapses the mobile navbar menu automatically after a link is tapped.
 *  Dropdown toggles (also `.nav-link`) are excluded -- otherwise tapping
 *  "வளர்ச்சி திட்டங்கள்" / "சேவைகள்" on mobile collapsed the whole navbar
 *  the instant Bootstrap started opening the dropdown, so the dropdown
 *  never appeared to open at all. */
function initMobileCollapseAutoClose() {
    const collapseEl = document.getElementById('navbarMain');
    if (!collapseEl || typeof bootstrap === 'undefined') return;

    const bsCollapse = bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false });

    collapseEl.querySelectorAll('a.nav-link:not(.dropdown-toggle), a.btn').forEach((link) => {
        link.addEventListener('click', () => {
            if (collapseEl.classList.contains('show')) bsCollapse.hide();
        });
    });
}

/** Mega menu + services (சேவைகள்) dropdowns: CSS handles hover-open on
 *  desktop and Bootstrap's data-bs-toggle handles click/tap accordion on
 *  mobile (data-bs-display="static" keeps Popper from fighting that CSS).
 *  This wires up the behaviour CSS alone can't: only one open at a time,
 *  syncing Bootstrap's state when the mouse leaves a hover-opened menu,
 *  closing them when the mobile hamburger menu itself closes, and
 *  auto-repositioning the services menu away from the right edge of the
 *  viewport (the mega menu is intentionally full-width, so it never
 *  needs this). */
function initNavDropdowns() {
    if (typeof bootstrap === 'undefined') return;

    const toggles = Array.from(document.querySelectorAll('#mainNavbar .dropdown-toggle'));
    if (!toggles.length) return;

    const DESKTOP_MIN_WIDTH = 1200; // matches navbar-expand-xl breakpoint
    const isDesktop = () => window.innerWidth >= DESKTOP_MIN_WIDTH;
    const servicesMenu = document.querySelector('.services-dropdown .dropdown-menu');

    const hideAll = (except) => {
        toggles.forEach((toggleEl) => {
            if (toggleEl === except) return;
            const instance = bootstrap.Dropdown.getInstance(toggleEl);
            if (instance) instance.hide();
        });
    };

    const repositionServicesMenu = () => {
        if (!servicesMenu) return;
        servicesMenu.classList.remove('dropdown-menu-edge');
        if (!isDesktop()) return;
        const rect = servicesMenu.getBoundingClientRect();
        if (rect.right > window.innerWidth) {
            servicesMenu.classList.add('dropdown-menu-edge');
        }
    };

    toggles.forEach((toggleEl) => {
        const dropdown = toggleEl.closest('.dropdown');
        if (!dropdown) return;

        let hideTimer;

        dropdown.addEventListener('mouseenter', () => {
            if (!isDesktop()) return;

            clearTimeout(hideTimer);

            hideAll(toggleEl);

            // let instance = bootstrap.Dropdown.getInstance(toggleEl);
            // if (!instance) {
            //     instance = new bootstrap.Dropdown(toggleEl);
            // }

            // instance.show();

            if (dropdown.classList.contains('services-dropdown')) {
                repositionServicesMenu();
            }
        });

        dropdown.addEventListener('mouseleave', () => {
            if (!isDesktop()) return;

            clearTimeout(hideTimer);

            hideTimer = setTimeout(() => {
                const instance = bootstrap.Dropdown.getInstance(toggleEl);
                if (instance) {
                    instance.hide();
                }
            }, 200); // Delay before closing
        });

        toggleEl.addEventListener('show.bs.dropdown', () => {
            hideAll(toggleEl);
        });

        if (dropdown.classList.contains('services-dropdown')) {
            toggleEl.addEventListener('shown.bs.dropdown', repositionServicesMenu);
        }
    });

    const collapseEl = document.getElementById('navbarMain');
    if (collapseEl) {
        collapseEl.addEventListener('hide.bs.collapse', () => hideAll());
    }

    // Force-close both dropdowns whenever the viewport crosses the desktop
    // breakpoint so a mobile accordion state can't get stranded mid-way
    // into the desktop hover layout (or vice versa) after a resize/rotate.
    let wasDesktop = isDesktop();
    window.addEventListener('resize', () => {
        const nowDesktop = isDesktop();
        if (nowDesktop !== wasDesktop) {
            hideAll();
            wasDesktop = nowDesktop;
        }
        repositionServicesMenu();
    });
}

/* ============================================================
   Page Loader
   ============================================================ */
function initLoader() {
    const loader = document.querySelector('.loader');
    if (loader) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                loader.classList.add('hidden');
            }, 500);
        });
    }
}

/* ============================================================
   Navbar Functions
   ============================================================ */
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        // Sticky navbar
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                navbar.classList.add('sticky');
            } else {
                navbar.classList.remove('sticky');
            }
        });
    }
}

/* ============================================================
   Counter Animation
   ============================================================ */
function initCounterAnimation() {
    const counters = document.querySelectorAll('.counter');
    const speed = 200;

    const animateCounter = (counter) => {
        const target = +counter.getAttribute('data-target');
        const count = +counter.innerText;
        const increment = target / speed;

        if (count < target) {
            counter.innerText = Math.ceil(count + increment);
            setTimeout(() => animateCounter(counter), 1);
        } else {
            counter.innerText = target;
        }
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    counters.forEach(counter => {
        // Check if element is already visible
        const rect = counter.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;

        if (isVisible) {
            // Start animation immediately if already visible
            setTimeout(() => animateCounter(counter), 100);
        } else {
            // Otherwise observe for scroll into view
            observer.observe(counter);
        }
    });
}

// Make globally accessible for dynamic content loading
window.initCounters = initCounterAnimation;

/* ============================================================
   AOS Animation Initialization
   ============================================================ */
function initAOS() {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-in-out',
            once: true,
            offset: 100
        });
    }
}

// Re-initialize AOS for dynamic content
window.refreshAOS = function () {
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
};

/* ============================================================
   Theme Toggle (Dark Mode)
   ============================================================ */
function initThemeToggle() {
    const themeToggle = document.querySelector('.theme-toggle');
    const html = document.documentElement;

    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        html.setAttribute('data-theme', savedTheme);
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);

            // Update icon
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            }
        });
    }
}

/* ============================================================
   Language Switch
   ============================================================ */
function initLanguageSwitch() {
    const langSwitch = document.querySelector('.language-switch');

    if (langSwitch) {
        langSwitch.addEventListener('click', () => {
            const body = document.body;
            const currentLang = body.getAttribute('tamil');
            const newLang = currentLang === 'true' ? 'false' : 'true';

            body.setAttribute('tamil', newLang);
            localStorage.setItem('language', newLang === 'true' ? 'tamil' : 'english');

            // Update button text
            langSwitch.textContent = newLang === 'true' ? 'ஆங்கிலம்' : 'தமிழ்';
        });
    }

    // Load saved language preference
    const savedLang = localStorage.getItem('language');
    if (savedLang === 'tamil') {
        document.body.setAttribute('tamil', 'true');
        if (langSwitch) langSwitch.textContent = 'ஆங்கிலம்';
    }
}

/* ============================================================
   Back to Top Button
   ============================================================ */
function initBackToTop() {
    const backToTop = document.querySelector('.back-to-top');

    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        });

        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

/* ============================================================
   Smooth Scroll
   ============================================================ */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
}

/* ============================================================
   Gallery Filter
   ============================================================ */
function initGalleryFilter() {
    const filterBtns = document.querySelectorAll('.gallery-filter button');
    const galleryItems = document.querySelectorAll('.gallery-item');

    if (filterBtns.length > 0 && galleryItems.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all buttons
                filterBtns.forEach(b => b.classList.remove('active'));
                // Add active class to clicked button
                btn.classList.add('active');

                const filter = btn.getAttribute('data-filter');

                galleryItems.forEach(item => {
                    if (filter === 'all' || item.getAttribute('data-category') === filter) {
                        item.style.display = 'block';
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'scale(1)';
                        }, 10);
                    } else {
                        item.style.opacity = '0';
                        item.style.transform = 'scale(0.8)';
                        setTimeout(() => {
                            item.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    }
}

/* ============================================================
   Project Filter
   ============================================================ */
function initProjectFilter() {
    const filterBtns = document.querySelectorAll('.project-filter button');
    const projectCards = document.querySelectorAll('.project-card');

    if (filterBtns.length > 0 && projectCards.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.getAttribute('data-filter');

                projectCards.forEach(card => {
                    if (filter === 'all' || card.getAttribute('data-category') === filter) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }
}

/* ============================================================
   Form Validation
   ============================================================ */
function initFormValidation() {
    const forms = document.querySelectorAll('form[data-validate]');

    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            let isValid = true;
            const requiredFields = form.querySelectorAll('[required]');

            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.classList.add('is-invalid');

                    // Remove error on input
                    field.addEventListener('input', () => {
                        field.classList.remove('is-invalid');
                    });
                }
            });

            // Email validation
            const emailFields = form.querySelectorAll('input[type="email"]');
            emailFields.forEach(field => {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (field.value && !emailRegex.test(field.value)) {
                    isValid = false;
                    field.classList.add('is-invalid');
                }
            });

            // Phone validation
            const phoneFields = form.querySelectorAll('input[type="tel"]');
            phoneFields.forEach(field => {
                const phoneRegex = /^[6-9]\d{9}$/;
                if (field.value && !phoneRegex.test(field.value)) {
                    isValid = false;
                    field.classList.add('is-invalid');
                }
            });

            if (isValid) {
                // Show success message
                showNotification('success', 'Form submitted successfully!');
                form.reset();
            } else {
                showNotification('error', 'Please fill all required fields correctly.');
            }
        });
    });
}

/* ============================================================
   Grievance Tracking
   ============================================================ */
function initGrievanceTracking() {
    const trackingForm = document.querySelector('#grievance-tracking-form');

    if (trackingForm) {
        trackingForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const trackingNumber = document.querySelector('#tracking-number').value;

            if (trackingNumber) {
                // Simulate tracking
                showNotification('info', 'Tracking your grievance...');

                setTimeout(() => {
                    // Show tracking result (in real app, this would be an API call)
                    const resultDiv = document.querySelector('#tracking-result');
                    if (resultDiv) {
                        resultDiv.style.display = 'block';
                        resultDiv.innerHTML = `
                            <div class="alert alert-success">
                                <h5>Grievance Status</h5>
                                <p><strong>Tracking Number:</strong> ${trackingNumber}</p>
                                <p><strong>Status:</strong> In Progress</p>
                                <p><strong>Last Updated:</strong> ${new Date().toLocaleDateString('ta-IN')}</p>
                            </div>
                        `;
                    }
                }, 1500);
            }
        });
    }
}

/* ============================================================
   Date Display
   ============================================================ */
function initDateDisplay() {
    const dateElements = document.querySelectorAll('[data-current-date]');

    dateElements.forEach(element => {
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        element.textContent = new Date().toLocaleDateString('ta-IN', options);
    });
}

/* ============================================================
   Mobile Bottom Navigation
   ============================================================ */
function initMobileBottomNav() {
    const navItems = document.querySelectorAll('.mobile-bottom-nav .nav-item');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });
}

/* ============================================================
   Notification System
   ============================================================ */
function showNotification(type, message) {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification alert alert-${type} position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px; animation: slideInRight 0.3s ease;';
    notification.innerHTML = `
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        ${message}
    `;

    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

/* ============================================================
   Print Function
   ============================================================ */
function printPage() {
    window.print();
}

/* ============================================================
   Share Function
   ============================================================ */
function sharePage(title, url) {
    if (navigator.share) {
        navigator.share({
            title: title,
            url: url
        }).catch(console.error);
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(url).then(() => {
            showNotification('success', 'Link copied to clipboard!');
        });
    }
}

/* ============================================================
   OTP Generation (for Grievance)
   ============================================================ */
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

/* ============================================================
   Grievance Number Generation
   ============================================================ */
function generateGrievanceNumber() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(1000 + Math.random() * 9000);
    return `TVK${year}${month}${random}`;
}

/* ============================================================
   Progress Bar Animation
   ============================================================ */
function animateProgressBars() {
    const progressBars = document.querySelectorAll('.progress-bar');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const width = entry.target.getAttribute('data-width');
                entry.target.style.width = width;
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    progressBars.forEach(bar => {
        const width = bar.style.width;
        bar.style.width = '0';
        bar.setAttribute('data-width', width);
        observer.observe(bar);
    });
}

// Initialize progress bars when DOM is ready
document.addEventListener('DOMContentLoaded', animateProgressBars);

/* ============================================================
   Lazy Loading Images
   ============================================================ */
function initLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// Initialize lazy loading
document.addEventListener('DOMContentLoaded', initLazyLoading);

/* ============================================================
   Search Function
   ============================================================ */
function initSearch() {
    const searchInput = document.querySelector('#search-input');
    const searchResults = document.querySelector('#search-results');

    if (searchInput && searchResults) {
        let searchTimeout;

        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            const query = e.target.value.trim();

            if (query.length < 3) {
                searchResults.style.display = 'none';
                return;
            }

            searchTimeout = setTimeout(() => {
                // Perform search (in real app, this would be an API call)
                performSearch(query);
            }, 300);
        });
    }
}

function performSearch(query) {
    // Mock search results
    const results = [
        { title: 'வளர்ச்சி திட்டங்கள்', url: 'development-projects.html' },
        { title: 'குறைகள் பதிவு', url: 'grievance.html' },
        { title: 'செய்திகள்', url: 'news.html' },
        { title: 'நிகழ்வுகள்', url: 'events.html' },
        { title: 'தொண்டர் பதிவு', url: 'volunteers.html' }
    ];

    const filteredResults = results.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase())
    );

    const searchResults = document.querySelector('#search-results');
    if (searchResults) {
        if (filteredResults.length > 0) {
            searchResults.innerHTML = filteredResults.map(result => `
                <a href="${result.url}" class="search-result-item">
                    ${result.title}
                </a>
            `).join('');
            searchResults.style.display = 'block';
        } else {
            searchResults.innerHTML = '<p class="no-results">முடிவுகள் இல்லை</p>';
            searchResults.style.display = 'block';
        }
    }
}

// Initialize search
document.addEventListener('DOMContentLoaded', initSearch);

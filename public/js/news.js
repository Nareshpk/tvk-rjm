/* ======================================================
   NEWS PAGE JAVASCRIPT
   NOTE: this file did not exist in the uploaded project and
   was not linked from news.html yet, even though the page's
   own instructions call for it - it has been created here
   since it's required for the PocketBase-driven news page
   to work, and news.html now links to it.

   Depends on:
   - js/pocketbase.js (must load first - provides the global
     `PocketBase` wrapper object, e.g. PocketBase.list() /
     PocketBase.fileUrl(), same one grievance.js and
     grievance-status.js already use. No new PocketBase
     connection is created here.)
====================================================== */

const NEWS_COLLECTION = 'news';

// In-memory state: the full dataset fetched once from PocketBase,
// plus the current search/category filters applied on top of it.
const NewsState = {
    allNews: [],
    currentCategory: 'all',
    currentSearchTerm: ''
};

// MODIFIED: no translation dictionary needed - PocketBase's "category"
// field already stores the display-ready Tamil label directly
// (confirmed from a live API response, e.g. category: "அறிவிப்பு"),
// so record.category is used as-is everywhere below.

/* ======================================================
   showLoading() / hideLoading()
====================================================== */
function showLoading() {
    const grid = document.getElementById('news-grid');
    if (!grid) return;

    // MODIFIED: skeleton shimmer cards instead of a bare spinner - column
    // classes match the real cards rendered by renderNews() below.
    const skeletonCard = `
        <div class="col-12 col-sm-6 col-xl-4">
            <div class="news-skeleton-card">
                <div class="news-skeleton-img skeleton-shimmer"></div>
                <div class="news-skeleton-body">
                    <span class="news-skeleton-line skeleton-shimmer news-skeleton-badge"></span>
                    <span class="news-skeleton-line skeleton-shimmer" style="width:90%;height:1.1rem;"></span>
                    <span class="news-skeleton-line skeleton-shimmer" style="width:65%;height:1.1rem;"></span>
                    <span class="news-skeleton-line skeleton-shimmer" style="width:100%;"></span>
                    <span class="news-skeleton-line skeleton-shimmer" style="width:85%;"></span>
                    <span class="news-skeleton-line skeleton-shimmer" style="width:40%;margin-top:.5rem;"></span>
                </div>
            </div>
        </div>
    `;

    grid.innerHTML = `
        <div class="visually-hidden news-loading-state" role="status" aria-live="polite">செய்திகள் ஏற்றப்படுகிறது...</div>
    ` + skeletonCard.repeat(6);
}

function hideLoading() {
    // Nothing to explicitly tear down - renderNews()/showError() replace
    // the loading markup wholesale. Kept as its own function so it can
    // be called symmetrically with showLoading() per the required API.
}

/* ======================================================
   showError(message)
====================================================== */
function showError(message) {
    const grid = document.getElementById('news-grid');
    if (!grid) return;
    grid.innerHTML = `
        <div class="col-12 news-error-state">
            <i class="fas fa-triangle-exclamation"></i>
            <p>${message}</p>
            <button type="button" class="btn btn-outline-primary btn-sm" onclick="loadNews()">
                <i class="fas fa-rotate me-1"></i>மீண்டும் முயற்சிக்கவும்
            </button>
        </div>
    `;
}

/* ======================================================
   MODIFIED: getNewsImageUrl(record)
   PocketBase stores the image in "featured_image", a file
   array field (confirmed from a live API response) - not a
   single "image" field. Uses the first item in that array.
   Returns '' if there is none - callers fall back to a placeholder.
====================================================== */
function getNewsImageUrl(record) {
    const filename = Array.isArray(record.featured_image) && record.featured_image.length > 0
        ? record.featured_image[0]
        : '';
    if (!filename) return '';
    try {
        return PocketBase.fileUrl(record, filename);
    } catch (err) {
        console.error('Failed to build news image URL:', err);
        return '';
    }
}

/* ======================================================
   NEW: isFeatured(record)
   PocketBase returned "featured" as the string "true" in the
   sample response (not a real boolean), so this checks both.
====================================================== */
function isFeatured(record) {
    return record.featured === true || record.featured === 'true';
}

/* ======================================================
   MODIFIED: formatNewsDate(record)
   Uses PocketBase's "publish_date" field (confirmed from a live
   API response, format "YYYY-MM-DD") in preference to the
   built-in "created" timestamp.
====================================================== */
function formatNewsDate(record) {
    const raw = record.publish_date || record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

/* ======================================================
   truncateText(text, maxLength)
====================================================== */
function truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength).trim() + '…';
}

/* ======================================================
   renderNews(newsArray)
   Renders the given array of news records into #news-grid.
   Shows the "No News Available" empty state when the array
   (after search/category filtering) is empty.
====================================================== */
function renderNews(newsArray) {
    const grid = document.getElementById('news-grid');
    if (!grid) return;

    if (!newsArray || newsArray.length === 0) {
        grid.innerHTML = `
            <div class="col-12 news-empty-state" data-aos="zoom-in">
                <div class="news-empty-illustration"><i class="fas fa-newspaper"></i></div>
                <h5 class="mb-2">No News Available</h5>
                <p class="mb-0">தற்போது இந்த வகையில் செய்திகள் இல்லை. வேறு வகையைத் தேர்ந்தெடுக்கவும்.</p>
            </div>
        `;
        if (typeof AOS !== 'undefined') AOS.refresh();
        return;
    }

    // MODIFIED: col-12/col-sm-6/col-xl-4 (nested inside the col-lg-8 main
    // column) gives 1 card on mobile, 2 on tablet, 3 on desktop - was col-md-6
    // (fixed 2-up) before. data-aos-delay staggers the reveal animation.
    grid.innerHTML = newsArray.map((record, index) => {
        const imageUrl = getNewsImageUrl(record);
        const categoryLabel = record.category || '—';
        const dateLabel = formatNewsDate(record);
        const dateSource = record.publish_date || record.created;
        const day = dateSource ? new Date(dateSource).getDate() : '';
        const month = dateSource
            ? new Date(dateSource).toLocaleDateString('ta-IN', { month: 'short' })
            : '';
        // NEW: optional view-count field - not confirmed present in the
        // PocketBase schema, so this renders only if the record has it.
        const viewCount = record.view_count ?? record.views;

        return `
            <div class="col-12 col-sm-6 col-xl-4">
                <article class="news-card" data-aos="fade-up" data-aos-delay="${(index % 6) * 90}" data-category="${escapeHtml(record.category || '')}">
                    <div class="news-image ${imageUrl ? '' : 'img-fallback'}">
                        ${imageUrl ? `
                        <img src="${imageUrl}" alt="${escapeHtml(record.title || '')}" loading="lazy" decoding="async"
                             onerror="this.closest('.news-image').classList.add('img-fallback')">
                        ` : ''}
                        <div class="news-image-placeholder">
                            <i class="fas fa-newspaper"></i>
                        </div>
                        <div class="news-image-overlay"></div>
                        ${day ? `
                        <div class="news-date">
                            <span class="day">${day}</span>
                            <span class="month">${month}</span>
                        </div>` : ''}
                        ${isFeatured(record) ? '<div class="news-featured-badge"><i class="fas fa-star"></i> சிறப்பு</div>' : ''}
                    </div>
                    <div class="news-content">
                        <div class="news-category">${escapeHtml(categoryLabel)}</div>
                        <h5>${escapeHtml(record.title || '')}</h5>
                        <p>${escapeHtml(truncateText(record.summary || '', 140))}</p>
                        <div class="news-meta-row">
                            <span><i class="far fa-clock"></i> ${dateLabel}${record.reading_time ? ` · ${record.reading_time} நிமிடம்` : ''}</span>
                            ${record.author ? `<span><i class="far fa-user"></i> ${escapeHtml(record.author)}</span>` : ''}
                            ${viewCount ? `<span><i class="far fa-eye"></i> ${escapeHtml(String(viewCount))}</span>` : ''}
                        </div>
                        <div class="news-footer">
                            <a href="#" class="read-more" onclick="event.preventDefault(); openNewsModal('${record.id}')" aria-label="${escapeHtml(record.title || '')} - மேலும் படிக்க">
                                மேலும் <i class="fas fa-arrow-right"></i>
                            </a>
                        </div>
                    </div>
                </article>
            </div>
        `;
    }).join('');

    // NEW: cards are injected after AOS's initial scan, so they need an
    // explicit refresh to pick up their data-aos attributes (the home page
    // preview in NewsHomeAPI.renderNews() already does this - the main
    // grid never did, so cards previously rendered without animating).
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}

/* ======================================================
   escapeHtml(str) - basic XSS-safety for interpolated text
====================================================== */
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/* ======================================================
   applyFilters()
   Combines the current category + search term and re-renders.
   Both filterNews() and searchNews() funnel through here so
   the two filters compose instead of overriding each other.
====================================================== */
function applyFilters() {
    let filtered = NewsState.allNews;

    if (NewsState.currentCategory !== 'all') {
        filtered = filtered.filter(record => record.category === NewsState.currentCategory);
    }

    if (NewsState.currentSearchTerm) {
        const term = NewsState.currentSearchTerm.toLowerCase();
        filtered = filtered.filter(record => {
            const title = (record.title || '').toLowerCase();
            const category = (record.category || '').toLowerCase();
            // MODIFIED: search both the card summary and the full content
            const summary = (record.summary || '').toLowerCase();
            const content = (record.content || '').toLowerCase();
            return title.includes(term) || category.includes(term) || summary.includes(term) || content.includes(term);
        });
    }

    renderNews(filtered);
}

/* ======================================================
   filterNews(category)
   Wired to the .category-filter buttons (same markup/values
   that already existed in news.html).
====================================================== */
function filterNews(category) {
    NewsState.currentCategory = category;
    applyFilters();
}

/* ======================================================
   searchNews(query)
   Wired to the sidebar search input/button. Searches title,
   category, and description, and filters cards instantly.
====================================================== */
function searchNews(query) {
    NewsState.currentSearchTerm = (query || '').trim();
    applyFilters();
}

/* ======================================================
   openNewsModal(newsId) / closeNewsModal()
====================================================== */
function openNewsModal(newsId) {
    const record = NewsState.allNews.find(item => item.id === newsId);
    if (!record) return;

    const imageUrl = getNewsImageUrl(record);
    const imageWrapper = document.getElementById('newsModalImageWrapper');
    const imageEl = document.getElementById('newsModalImage');

    if (imageUrl) {
        imageEl.src = imageUrl;
        imageEl.alt = record.title || '';
        imageEl.style.display = 'block';
        imageEl.onerror = function () {
            imageWrapper.style.display = 'none';
        };
        imageWrapper.style.display = 'block';
    } else {
        imageWrapper.style.display = 'none';
    }

    document.getElementById('newsModalCategory').textContent = record.category || '';
    document.getElementById('newsModalTitle').textContent = record.title || '';
    // MODIFIED: "content" is the full article body (returned by PocketBase);
    // "summary" (shown on the card) is intentionally shorter.
    document.getElementById('newsModalDescription').textContent = record.content || record.summary || '';

    const dateEl = document.getElementById('newsModalDate');
    dateEl.innerHTML = `<i class="far fa-calendar me-1"></i>${formatNewsDate(record)}` +
        (record.reading_time ? ` &nbsp;·&nbsp; ${record.reading_time} நிமிட வாசிப்பு` : '');

    const authorEl = document.getElementById('newsModalAuthor');
    if (record.author) {
        authorEl.innerHTML = `<i class="far fa-user me-1"></i>${escapeHtml(record.author)}`;
        authorEl.style.display = 'inline';
    } else {
        authorEl.style.display = 'none';
    }

    const modalEl = document.getElementById('newsModal');
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
}

function closeNewsModal() {
    const modalEl = document.getElementById('newsModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
}

/* ======================================================
   renderRecentNewsSidebar(newsArray)
   Small bonus: keeps the existing "Recent News" sidebar card
   (already in news.html) in sync with real data instead of
   showing stale hardcoded entries, using the same fetched list.
====================================================== */
function renderRecentNewsSidebar(newsArray) {
    const container = document.querySelector('.recent-news-item')?.closest('.card-body');
    if (!container) return;

    const recent = newsArray.slice(0, 3);
    if (recent.length === 0) return;

    container.innerHTML = recent.map((record, index) => `
        ${index > 0 ? '<hr>' : ''}
        <div class="recent-news-item">
            <div class="recent-news-date">${formatNewsDate(record)}</div>
            <h6><a href="#" onclick="event.preventDefault(); openNewsModal('${record.id}')">${escapeHtml(record.title || '')}</a></h6>
        </div>
    `).join('');
}

/* ======================================================
   NEW: updateNewsHeroStats(newsArray, totalCount)
   Fills the hero's "total news" / "latest update" stats.
   Reflects the whole fetched dataset, not the active filter,
   so it's called once from loadNews() rather than applyFilters().
====================================================== */
function updateNewsHeroStats(newsArray, totalCount) {
    const countEl = document.getElementById('news-total-count');
    const updateEl = document.getElementById('news-latest-update');
    if (countEl) countEl.textContent = totalCount != null ? totalCount : newsArray.length;
    if (updateEl) updateEl.textContent = newsArray.length ? formatNewsDate(newsArray[0]) : '—';
}

/* ======================================================
   NEW: renderPopularNewsSidebar(newsArray)
   "Popular" = records marked featured in PocketBase; falls back
   to the next batch of recent records when nothing is featured
   (there's no view-count field to rank by).
====================================================== */
function renderPopularNewsSidebar(newsArray) {
    const container = document.getElementById('news-popular-list');
    if (!container) return;

    let popular = newsArray.filter(isFeatured).slice(0, 5);
    if (popular.length === 0) popular = newsArray.slice(0, 5);

    if (popular.length === 0) {
        container.innerHTML = `<p class="text-muted small mb-0">தற்போது இல்லை.</p>`;
        return;
    }

    container.innerHTML = popular.map((record, index) => `
        <a href="#" class="news-popular-item" onclick="event.preventDefault(); openNewsModal('${record.id}')">
            <span class="news-popular-rank">${index + 1}</span>
            <span class="news-popular-info">
                <span class="news-popular-title">${escapeHtml(record.title || '')}</span>
                <span class="news-popular-date">${formatNewsDate(record)}</span>
            </span>
        </a>
    `).join('');
}

/* ======================================================
   NEW: renderCategoryCounts(newsArray)
   Reads the category list straight off the existing
   .category-filter buttons (single source of truth) so the
   sidebar counts never drift out of sync with the filter itself.
====================================================== */
function renderCategoryCounts(newsArray) {
    const container = document.getElementById('news-category-list');
    if (!container) return;

    const buttons = Array.from(document.querySelectorAll('.category-filter button[data-category]'))
        .filter(btn => btn.getAttribute('data-category') !== 'all');
    const badgeClasses = ['bg-primary', 'bg-success', 'bg-warning', 'bg-info', 'bg-danger'];

    container.innerHTML = buttons.map((btn, index) => {
        const category = btn.getAttribute('data-category');
        const count = newsArray.filter(record => record.category === category).length;
        return `
            <li>
                <a href="#" class="d-flex justify-content-between align-items-center" data-category="${escapeHtml(category)}">
                    <span>${escapeHtml(category)}</span>
                    <span class="badge ${badgeClasses[index % badgeClasses.length]} rounded-pill">${count}</span>
                </a>
            </li>
        `;
    }).join('');

    // Wired to the same filterNews()/setActiveCategory() path as the hero chips.
    container.querySelectorAll('a[data-category]').forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            setActiveCategory(this.getAttribute('data-category'));
            document.getElementById('news-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}

/* ======================================================
   NEW: renderArchiveSidebar(newsArray)
   Groups the fetched news by publish month (real counts -
   replaces the old hardcoded fake archive numbers). Informational
   only, not wired to any filter since month-based filtering
   doesn't exist elsewhere in the app.
====================================================== */
function renderArchiveSidebar(newsArray) {
    const container = document.getElementById('news-archive-list');
    if (!container) return;

    const groups = [];
    const seen = new Map();

    newsArray.forEach(record => {
        const raw = record.publish_date || record.created;
        if (!raw) return;
        const date = new Date(raw);
        const key = `${date.getFullYear()}-${date.getMonth()}`;
        if (!seen.has(key)) {
            const entry = { label: date.toLocaleDateString('ta-IN', { month: 'long', year: 'numeric' }), count: 0 };
            seen.set(key, entry);
            groups.push(entry);
        }
        seen.get(key).count++;
    });

    if (groups.length === 0) {
        container.innerHTML = `<li><span class="text-muted">தற்போது இல்லை.</span></li>`;
        return;
    }

    container.innerHTML = groups.slice(0, 6).map(entry => `
        <li><span>${escapeHtml(entry.label)} (${entry.count})</span></li>
    `).join('');
}

/* ======================================================
   MODIFIED: setActiveCategory(category)
   Shared by the hero's .category-filter buttons and the new
   sidebar category list, both funneling into the existing
   filterNews() so there's a single place that owns "active
   category" state.
====================================================== */
function setActiveCategory(category) {
    document.querySelectorAll('.category-filter button').forEach(btn => {
        const isActive = btn.getAttribute('data-category') === category;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
    });
    filterNews(category);
}

/* ======================================================
   NEW: attachRippleEffect(selector)
   Purely visual click-position ripple for premium buttons -
   does not intercept or alter existing click handling.
====================================================== */
function attachRippleEffect(selector) {
    document.querySelectorAll(selector).forEach(el => {
        el.classList.add('has-ripple');
        el.addEventListener('click', function (e) {
            const rect = this.getBoundingClientRect();
            const ripple = document.createElement('span');
            ripple.className = 'ripple-effect';
            ripple.style.left = `${e.clientX - rect.left}px`;
            ripple.style.top = `${e.clientY - rect.top}px`;
            this.appendChild(ripple);
            ripple.addEventListener('animationend', () => ripple.remove());
        });
    });
}

/* ======================================================
   loadNews()
   Fetches all news from PocketBase's "news" collection, sorted
   newest-first, via the site's existing `PocketBase` wrapper
   (PocketBase.list) - same one grievance.js / grievance-status.js
   already use. A generous perPage is passed since search and
   category filtering both happen client-side against the full
   dataset (matches the "filter instantly" requirement).
====================================================== */
async function loadNews() {
    showLoading();

    try {
        // MODIFIED: sort by "publish_date" (the real field, confirmed from a
        // live API response) instead of "created". Also filters out inactive
        // records and drafts server-side:
        //   - is_active = true   (explicit active/inactive flag on the record)
        //   - status != "வரைவு" (excludes drafts; "வரைவு" = Draft was seen in
        //     the sample data). Other status values are left untouched since
        //     the full set of valid statuses isn't known - if there's a
        //     specific "published" status you want enforced instead, replace
        //     this line with status = "<your published value>".
        const result = await PocketBase.list(NEWS_COLLECTION, {
            sort: '-publish_date',
            perPage: 200,
            filter: 'is_active = true && status != "வரைவு"'
        });

        hideLoading();

        NewsState.allNews = (result && result.items) ? result.items : [];

        updateNewsHeroStats(NewsState.allNews, result && result.totalItems);
        renderRecentNewsSidebar(NewsState.allNews);
        renderPopularNewsSidebar(NewsState.allNews);
        renderCategoryCounts(NewsState.allNews);
        renderArchiveSidebar(NewsState.allNews);
        applyFilters();
    } catch (error) {
        hideLoading();
        console.error('Failed to load news from PocketBase:', error);

        if (typeof navigator.onLine === 'boolean' && !navigator.onLine) {
            showError('இணையம் இணைப்பு இல்லை. இணையத்தை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.');
        } else {
            showError('செய்திகளை ஏற்ற முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.');
        }
    }
}

/* ======================================================
   Initialization
====================================================== */
function initNewsPage() {
    // Category filter buttons (existing markup in news.html, unchanged -
    // just rewired through setActiveCategory(), which still calls the same
    // filterNews()). aria-pressed kept in sync for screen readers.
    document.querySelectorAll('.category-filter button').forEach(button => {
        button.setAttribute('aria-pressed', button.classList.contains('active') ? 'true' : 'false');
        button.addEventListener('click', function () {
            setActiveCategory(this.getAttribute('data-category'));
        });
    });

    // Search box (existing markup in news.html, now with IDs)
    const searchInput = document.getElementById('news-search-input');
    const searchBtn = document.getElementById('news-search-btn');

    if (searchInput) {
        searchInput.addEventListener('input', function () {
            searchNews(this.value);
        });
        searchInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchNews(this.value);
            }
        });
    }
    if (searchBtn) {
        searchBtn.addEventListener('click', function () {
            searchNews(searchInput ? searchInput.value : '');
        });
    }

    // NEW: purely cosmetic ripple feedback on the premium buttons
    attachRippleEffect('.category-filter button, .btn-hero-search, .news-pagination .page-link');

    loadNews();
}

/* ======================================================
   HOME PAGE NEWS PREVIEW
====================================================== */
const HOME_NEWS_PREVIEW_LIMIT = 4;

const NewsHomeAPI = {
    getSection() {
        return document.getElementById('home-news-section');
    },

    showSection() {
        this.getSection()?.classList.remove('d-none');
    },

    hideSection() {
        this.getSection()?.classList.add('d-none');
        const container = document.getElementById('home-news-container');
        if (container) container.innerHTML = '';
        this.toggleViewAll(false);
    },

    toggleViewAll(show) {
        const el = document.getElementById('home-news-view-all');
        if (el) el.classList.toggle('d-none', !show);
    },

    renderNews(containerId, newsItems) {
        const container = document.getElementById(containerId);
        if (!container) return;

        if (!newsItems || newsItems.length === 0) {
            this.hideSection();
            return;
        }

        const preview = newsItems.slice(0, HOME_NEWS_PREVIEW_LIMIT);

        container.innerHTML = preview.map((record, index) => {
            const imageUrl = getNewsImageUrl(record);
            const categoryLabel = record.category || '—';
            const dateSource = record.publish_date || record.created;
            const day = dateSource ? new Date(dateSource).getDate() : '';
            const month = dateSource
                ? new Date(dateSource).toLocaleDateString('ta-IN', { month: 'short' })
                : '';
            const dateLabel = formatNewsDate(record);

            return `
                <div class="col-md-6 col-lg-4">
                    <div class="news-card" data-aos="fade-up" data-aos-delay="${(index + 1) * 100}">
                        <div class="news-image${imageUrl ? '' : ' img-fallback'}">
                            ${imageUrl ? `<img src="${imageUrl}" alt="${escapeHtml(record.title || '')}" onerror="this.closest('.news-image').classList.add('img-fallback')">` : ''}
                            ${day ? `
                            <div class="news-date">
                                <span class="day">${day}</span>
                                <span class="month">${month}</span>
                            </div>` : ''}
                        </div>
                        <div class="news-content">
                            <div class="news-category">${escapeHtml(categoryLabel)}</div>
                            <h5>${escapeHtml(record.title || '')}</h5>
                            <p>${escapeHtml(truncateText(record.summary || '', 120))}</p>
                            <div class="news-footer">
                                <span><i class="far fa-clock"></i> ${dateLabel}</span>
                                <a href="news.html">மேலும் <i class="fas fa-arrow-right"></i></a>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }

        this.showSection();
    },

    async loadAndRender(containerId, options = {}) {
        const limit = options.limit || HOME_NEWS_PREVIEW_LIMIT;

        try {
            const result = await PocketBase.list(NEWS_COLLECTION, {
                sort: '-publish_date',
                perPage: limit,
                filter: 'is_active = true && status != "வரைவு"'
            });

            if (result.items && result.items.length > 0) {
                this.renderNews(containerId, result.items);
                this.toggleViewAll((result.totalItems || result.items.length) > limit);
                console.log('Home news loaded from PocketBase:', result.items.length, 'items');
            } else {
                this.hideSection();
                console.log('No news data from PocketBase, hiding home news section');
            }

            return result;
        } catch (error) {
            this.hideSection();
            console.error('Error loading home news from PocketBase, hiding section:', error);
            return null;
        }
    }
};

window.NewsHomeAPI = NewsHomeAPI;

document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('news-grid')) {
        initNewsPage();
    }
});


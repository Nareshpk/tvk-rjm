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
    grid.innerHTML = `
        <div class="col-12 news-loading-state">
            <div class="text-center py-5">
                <div class="spinner-border text-primary" role="status" style="width:3rem;height:3rem;">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-3 text-muted">செய்திகள் ஏற்றப்படுகிறது...</p>
            </div>
        </div>
    `;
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
            <div class="col-12 news-empty-state">
                <i class="fas fa-newspaper"></i>
                <p class="mb-0">No News Available</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = newsArray.map(record => {
        const imageUrl = getNewsImageUrl(record);
        const categoryLabel = record.category || '—';
        const dateLabel = formatNewsDate(record);
        const dateSource = record.publish_date || record.created;
        const day = dateSource ? new Date(dateSource).getDate() : '';
        const month = dateSource
            ? new Date(dateSource).toLocaleDateString('ta-IN', { month: 'short' })
            : '';

        return `
            <div class="col-md-6">
                <div class="news-card" data-aos="fade-up" data-category="${escapeHtml(record.category || '')}">
                    <div class="news-image ${imageUrl ? '' : 'img-fallback'}">
                        ${imageUrl ? `
                        <img src="${imageUrl}" alt="${escapeHtml(record.title || '')}"
                             onerror="this.closest('.news-image').classList.add('img-fallback')">
                        ` : ''}
                        <div class="news-image-placeholder">
                            <i class="fas fa-newspaper"></i>
                        </div>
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
                        <div class="news-footer">
                            <span><i class="far fa-clock"></i> ${dateLabel}${record.reading_time ? ` · ${record.reading_time} நிமிடம்` : ''}</span>
                            <a href="#" class="read-more" onclick="event.preventDefault(); openNewsModal('${record.id}')">
                                மேலும் <i class="fas fa-arrow-right"></i>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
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

        renderRecentNewsSidebar(NewsState.allNews);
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
    // just rewired to operate on PocketBase-loaded data via filterNews())
    document.querySelectorAll('.category-filter button').forEach(button => {
        button.addEventListener('click', function () {
            document.querySelectorAll('.category-filter button').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            filterNews(this.getAttribute('data-category'));
        });
    });

    // Sidebar search box (existing markup in news.html, now with IDs)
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
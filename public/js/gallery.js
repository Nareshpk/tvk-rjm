/* ======================================================
   GALLERY SECTION JAVASCRIPT
   MODIFIED: rewritten to load from PocketBase's "gallery"
   collection instead of the hardcoded cards that used to be
   in gallery.html. The original file's overall shape (filter
   buttons + click-to-open lightbox + backdrop-click-to-close)
   is kept, but rebuilt against the real DOM (gallery.html
   uses .gallery-filter/.gallery-item, not .filter-btn) and
   extended with search, category data driven from the actual
   collection, a richer lightbox (title/description/category/
   date/location + prev/next), and keyboard navigation.

   Depends on:
   - js/pocketbase.js (must load first - provides the global
     `PocketBase` wrapper object, e.g. PocketBase.list() /
     PocketBase.fileUrl(), same one grievance.js, news.js, and
     grievance-status.js already use. No new PocketBase
     connection is created here.)
====================================================== */

const GALLERY_COLLECTION = 'gallery';

// In-memory state: the full dataset fetched once from PocketBase,
// the current search/category filters, the resulting filtered
// list (also what the lightbox prev/next navigates through), and
// the index of whichever item is currently open in the lightbox.
const GalleryState = {
    allItems: [],
    currentCategory: 'all',
    currentSearchTerm: '',
    filteredItems: [],
    currentIndex: -1
};

/* ======================================================
   showLoading() / hideLoading()
====================================================== */
function showLoading() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    grid.innerHTML = `
        <div class="col-12 gallery-loading-state">
            <div class="text-center py-5">
                <div class="spinner-border text-primary" role="status" style="width:3rem;height:3rem;">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-3 text-muted">படக்கூடம் ஏற்றப்படுகிறது...</p>
            </div>
        </div>
    `;
}

function hideLoading() {
    // Nothing to explicitly tear down - renderGallery()/showError() replace
    // the loading markup wholesale. Kept as its own function so it can be
    // called symmetrically with showLoading() per the required API.
}

/* ======================================================
   showError(message)
====================================================== */
function showError(message) {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    grid.innerHTML = `
        <div class="col-12 gallery-error-state">
            <i class="fas fa-triangle-exclamation"></i>
            <p>${message}</p>
            <button type="button" class="btn btn-outline-primary btn-sm" onclick="loadGallery()">
                <i class="fas fa-rotate me-1"></i>மீண்டும் முயற்சிக்கவும்
            </button>
        </div>
    `;
}

/* ======================================================
   escapeHtml(str) - basic XSS-safety for interpolated text
====================================================== */
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : str;
    return div.innerHTML;
}

/* ======================================================
   getGalleryImageUrl(record)
   Uses the site's existing `PocketBase` wrapper (PocketBase.fileUrl),
   same one grievance.js / news.js already use. The "image" field
   is documented as a single file, but this defensively handles it
   coming back as an array too.
====================================================== */
function getGalleryImageUrl(record) {
    const filename = Array.isArray(record.image) ? record.image[0] : record.image;
    if (!filename) return '';
    try {
        return PocketBase.fileUrl(record, filename);
    } catch (err) {
        console.error('Failed to build gallery image URL:', err);
        return '';
    }
}

/* ======================================================
   NEW: isFeatured(record)
   Real "featured" field, confirmed boolean in a live API
   response - but checked loosely in case it ever comes back
   as the string "true" (seen with other collections on this site).
====================================================== */
function isFeatured(record) {
    return record.featured === true || record.featured === 'true';
}

/* ======================================================
   NEW: getAllGalleryImageUrls(record)
   PocketBase has TWO image fields on this collection (confirmed
   from a live API response): "image" (single cover file, used
   on the card) and "gallery_images" (an array of additional
   photos for the same event). This combines both into one
   ordered list of URLs for the lightbox's thumbnail strip,
   with the cover image first and de-duplicated.
====================================================== */
function getAllGalleryImageUrls(record) {
    const filenames = [];
    
    // Add cover image(s) from "image" field (array in actual API)
    if (Array.isArray(record.image)) {
        record.image.forEach(name => {
            if (name && !filenames.includes(name)) filenames.push(name);
        });
    } else if (record.image && typeof record.image === 'string') {
        if (!filenames.includes(record.image)) filenames.push(record.image);
    }
    
    // Add additional images from "gallery_images" field
    if (Array.isArray(record.gallery_images)) {
        record.gallery_images.forEach(name => {
            if (name && !filenames.includes(name)) filenames.push(name);
        });
    } else if (record.gallery_images && typeof record.gallery_images === 'string') {
        if (!filenames.includes(record.gallery_images)) filenames.push(record.gallery_images);
    }

    return filenames
        .map(name => {
            try {
                return PocketBase.fileUrl(record, name);
            } catch (err) {
                console.error('Failed to build gallery image URL:', err);
                return '';
            }
        })
        .filter(Boolean);
}

/* ======================================================
   MODIFIED: formatEventDate(record)
   PocketBase stores this as "event_date" (confirmed from a
   live API response, format "YYYY-MM-DD"), not "eventDate".
   Falls back to the built-in "created" timestamp if missing.
====================================================== */
function formatEventDate(record) {
    const raw = record.event_date || record.created;
    if (!raw) return '';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '';
    }
}

/* ======================================================
   renderGalleryFilters(items)
   Builds the category filter buttons from whichever category
   values actually appear in the loaded data (the real taxonomy
   wasn't known ahead of time), always keeping "அனைத்தும்" (All)
   as the first button.
====================================================== */
function renderGalleryFilters(items) {
    const container = document.getElementById('gallery-filter');
    if (!container) return;

    const categories = [...new Set(items.map(item => item.category).filter(Boolean))].sort();

    container.innerHTML = `<button class="active" data-filter="all">அனைத்தும்</button>` +
        categories.map(cat => `<button data-filter="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`).join('');

    container.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', function () {
            container.querySelectorAll('button').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            filterGallery(this.getAttribute('data-filter'));
        });
    });
}

/* ======================================================
   renderGallery(items)
   Renders the given array of gallery records into #gallery-grid.
   Shows "No Gallery Images Available" when the array (after
   search/category filtering) is empty. Also updates the list
   the lightbox's prev/next buttons navigate through.
====================================================== */
function renderGallery(items) {
    const grid = document.getElementById("gallery-grid");
    if (!grid) return;

    GalleryState.filteredItems = items || [];

    if (!items || items.length === 0) {
        grid.innerHTML = `
            <div class="col-12 gallery-empty-state">
                <i class="fas fa-images"></i>
                <p class="mb-0">No Gallery Images Available</p>
            </div>
        `;
        return;
    }

    const html = items.map((record, index) => {
        const imageUrl = getGalleryImageUrl(record);
        const dateLabel = formatEventDate(record);

        return `
            <div class="col-md-6 col-lg-4">
                <div class="gallery-item ${imageUrl ? "" : "img-fallback"}"
                     data-aos="zoom-in"
                     data-category="${escapeHtml(record.category || "")}"
                     data-index="${index}"
                     onclick="openLightbox('${record.id}')">

                    ${
                        imageUrl
                            ? `<img src="${imageUrl}"
                                    alt="${escapeHtml(record.title || "")}"
                                    loading="lazy"
                                    onerror="this.style.display='none'; this.parentElement.classList.add('img-fallback');">`
                            : ""
                    }

                    <div class="gallery-image-placeholder">
                        <i class="fas fa-image"></i>
                    </div>

                    ${
                        isFeatured(record)
                            ? `<div class="gallery-featured-badge">
                                   <i class="fas fa-star"></i> சிறப்பு
                               </div>`
                            : ""
                    }

                    <div class="gallery-overlay">
                        ${
                            record.category
                                ? `<div class="gallery-overlay-category">
                                        ${escapeHtml(record.category)}
                                   </div>`
                                : ""
                        }

                        <h6>${escapeHtml(record.title || "")}</h6>

                        <div class="gallery-overlay-meta">
                            ${
                                dateLabel
                                    ? `<span>
                                           <i class="far fa-calendar me-1"></i>${dateLabel}
                                       </span>`
                                    : ""
                            }

                            ${
                                record.location
                                    ? `<span>
                                           <i class="fas fa-location-dot me-1"></i>${escapeHtml(record.location)}
                                       </span>`
                                    : ""
                            }
                        </div>

                        <button
                            type="button"
                            class="btn btn-light btn-sm expand-btn"
                            onclick="event.stopPropagation();openLightbox('${record.id}')">
                            <i class="fas fa-expand"></i>
                        </button>

                    </div>
                </div>
            </div>
        `;
    }).join("");

    grid.innerHTML = html;

    // Dynamic AOS refresh
    if (window.AOS) {
        AOS.refreshHard();
    }
}
/* ======================================================
   applyFilters()
   Combines the current category + search term and re-renders.
   Both filterGallery() and searchGallery() funnel through here
   so the two filters compose instead of overriding each other.
====================================================== */
function applyFilters() {
    let filtered = GalleryState.allItems;

    if (GalleryState.currentCategory !== 'all') {
        filtered = filtered.filter(record => record.category === GalleryState.currentCategory);
    }

    if (GalleryState.currentSearchTerm) {
        const term = GalleryState.currentSearchTerm.toLowerCase();
        filtered = filtered.filter(record => {
            const title = (record.title || '').toLowerCase();
            const description = (record.description || '').toLowerCase();
            const category = (record.category || '').toLowerCase();
            const location = (record.location || '').toLowerCase();
            // MODIFIED: also search the "tags" field (confirmed present in the real schema)
            const tags = (record.tags || '').toLowerCase();
            return title.includes(term) || description.includes(term) || category.includes(term) ||
                location.includes(term) || tags.includes(term);
        });
    }

    renderGallery(filtered);
}

/* ======================================================
   filterGallery(category)
   Wired to the .gallery-filter buttons.
====================================================== */
function filterGallery(category) {
    GalleryState.currentCategory = category;
    applyFilters();
}

/* ======================================================
   searchGallery(query)
   Wired to the live search box. Searches title, description,
   category, and location, filtering cards instantly.
====================================================== */
function searchGallery(query) {
    GalleryState.currentSearchTerm = (query || '').trim();
    applyFilters();
}

/* ======================================================
   MODIFIED: renderLightboxContent(record)
   Now also shows "event_name" (when different from the title),
   photo credit via "photographer", and a thumbnail strip built
   from the cover image + "gallery_images" (all confirmed fields
   from a live API response).
====================================================== */
function renderLightboxContent(record) {
    const allImageUrls = getAllGalleryImageUrls(record);
    const mainImageUrl = allImageUrls[0] || '';

    setLightboxMainImage(mainImageUrl, record.title || '');
    renderLightboxThumbnails(allImageUrls, mainImageUrl);

    document.getElementById('lightboxCategory').textContent = record.category || '';
    document.getElementById('lightboxCategory').style.display = record.category ? 'inline-block' : 'none';
    document.getElementById('lightboxTitle').textContent = record.title || '';

    // event_name is a separate field from title - only show it if it
    // actually adds information (i.e. differs from the title)
    const eventNameEl = document.getElementById('lightboxEventName');
    if (record.event_name && record.event_name !== record.title) {
        eventNameEl.textContent = record.event_name;
        eventNameEl.style.display = 'block';
    } else {
        eventNameEl.style.display = 'none';
    }

    document.getElementById('lightboxDescription').textContent = record.description || '';
    document.getElementById('lightboxDescription').style.display = record.description ? 'block' : 'none';

    const dateLabel = formatEventDate(record);
    const dateEl = document.getElementById('lightboxEventDate');
    if (dateLabel) {
        dateEl.innerHTML = `<i class="far fa-calendar me-1"></i>${dateLabel}`;
        dateEl.style.display = 'inline-flex';
    } else {
        dateEl.style.display = 'none';
    }

    const locationEl = document.getElementById('lightboxLocation');
    if (record.location) {
        locationEl.innerHTML = `<i class="fas fa-location-dot me-1"></i>${escapeHtml(record.location)}`;
        locationEl.style.display = 'inline-flex';
    } else {
        locationEl.style.display = 'none';
    }

    const photographerEl = document.getElementById('lightboxPhotographer');
    if (record.photographer) {
        photographerEl.innerHTML = `<i class="fas fa-camera me-1"></i>${escapeHtml(record.photographer)}`;
        photographerEl.style.display = 'inline-flex';
    } else {
        photographerEl.style.display = 'none';
    }
}

/* ======================================================
   NEW: setLightboxMainImage(url, altText)
====================================================== */
function setLightboxMainImage(url, altText) {
    const lightboxImg = document.getElementById('lightboxImg');
    lightboxImg.src = url;
    lightboxImg.alt = altText;
}

/* ======================================================
   NEW: renderLightboxThumbnails(imageUrls, activeUrl)
   Populates the thumbnail strip from the record's cover image
   + gallery_images. Clicking a thumbnail swaps the main lightbox
   image without navigating to a different record. Hidden
   entirely when there's only one (or zero) images.
====================================================== */
function renderLightboxThumbnails(imageUrls, activeUrl) {
    const container = document.getElementById('lightboxThumbnails');
    if (!container) return;

    if (!imageUrls || imageUrls.length <= 1) {
        container.innerHTML = '';
        container.style.display = 'none';
        return;
    }

    container.style.display = 'flex';
    container.innerHTML = imageUrls
        .map((url, i) => `<img src="${escapeHtml(url)}" class="lightbox-thumb${url === activeUrl ? ' active' : ''}" data-index="${i}">`)
        .join('');

    container.querySelectorAll('.lightbox-thumb').forEach((thumb, i) => {
        thumb.addEventListener('click', function (e) {
            e.stopPropagation();
            setLightboxMainImage(imageUrls[i], '');
            container.querySelectorAll('.lightbox-thumb').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

/* ======================================================
   openLightbox(id)
   Finds the record within the currently filtered/visible set
   (so prev/next navigates through what's actually on screen)
   and opens the lightbox on it.
====================================================== */
function openLightbox(id) {
    const index = GalleryState.filteredItems.findIndex(item => item.id === id);
    if (index === -1) return;

    GalleryState.currentIndex = index;
    renderLightboxContent(GalleryState.filteredItems[index]);

    const lightbox = document.getElementById('customLightbox');
    lightbox.classList.remove('d-none');
    document.body.style.overflow = 'hidden';
}

/* ======================================================
   closeLightbox()
====================================================== */
function closeLightbox() {
    const lightbox = document.getElementById('customLightbox');
    lightbox.classList.add('d-none');
    document.body.style.overflow = '';
    GalleryState.currentIndex = -1;
}

/* ======================================================
   nextImage() / previousImage()
   Cycle through GalleryState.filteredItems (wraps around at
   the ends for smoother browsing).
====================================================== */
function nextImage() {
    if (GalleryState.currentIndex === -1 || GalleryState.filteredItems.length === 0) return;
    GalleryState.currentIndex = (GalleryState.currentIndex + 1) % GalleryState.filteredItems.length;
    renderLightboxContent(GalleryState.filteredItems[GalleryState.currentIndex]);
}

function previousImage() {
    if (GalleryState.currentIndex === -1 || GalleryState.filteredItems.length === 0) return;
    GalleryState.currentIndex = (GalleryState.currentIndex - 1 + GalleryState.filteredItems.length) % GalleryState.filteredItems.length;
    renderLightboxContent(GalleryState.filteredItems[GalleryState.currentIndex]);
}

/* ======================================================
   loadGallery()
   Fetches all gallery items from PocketBase's "gallery"
   collection, sorted newest-first (-created, as specified),
   via the site's existing `PocketBase` wrapper (PocketBase.list)
   - same one grievance.js / news.js already use. A generous
   perPage is passed since search and category filtering both
   happen client-side against the full dataset (matches the
   "filter instantly" requirement).
====================================================== */
async function loadGallery() {
    showLoading();

    try {
        // MODIFIED: filters to only actually-visible items, using the real
        // fields confirmed from a live API response:
        //   - is_active = true              (explicit active/inactive flag)
        //   - status = "வெளியிடப்பட்டது"   (the confirmed "Published" value)
        const result = await PocketBase.list(GALLERY_COLLECTION, {
            sort: '-created',
            perPage: 200,
            filter: 'is_active = true && status = "வெளியிடப்பட்டது"'
        });

        hideLoading();

        GalleryState.allItems = (result && result.items) ? result.items : [];

        renderGalleryFilters(GalleryState.allItems);
        GalleryState.currentCategory = 'all';
        GalleryState.currentSearchTerm = '';
        applyFilters();
    } catch (error) {
        hideLoading();
        console.error('Failed to load gallery from PocketBase:', error);

        if (typeof navigator.onLine === 'boolean' && !navigator.onLine) {
            showError('இணையம் இணைப்பு இல்லை. இணையத்தை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.');
        } else {
            showError('படக்கூடத்தை ஏற்ற முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.');
        }
    }
}

/* ======================================================
   Initialization
====================================================== */
function initGalleryPage() {
    // Search box (live/instant)
    const searchInput = document.getElementById('gallery-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', function () {
            searchGallery(this.value);
        });
    }

    // Lightbox controls
    const lightbox = document.getElementById('customLightbox');
    const closeBtn = document.getElementById('closeLightbox');
    const prevBtn = document.getElementById('lightboxPrevBtn');
    const nextBtn = document.getElementById('lightboxNextBtn');

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', previousImage);
    if (nextBtn) nextBtn.addEventListener('click', nextImage);

    // Click outside the content area (on the backdrop) closes the lightbox
    if (lightbox) {
        lightbox.addEventListener('click', function (e) {
            if (e.target === lightbox) closeLightbox();
        });
    }

    // Keyboard navigation - only acts while the lightbox is open
    document.addEventListener('keydown', function (e) {
        if (!lightbox || lightbox.classList.contains('d-none')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') previousImage();
        if (e.key === 'ArrowRight') nextImage();
    });

    loadGallery();
}

/* ======================================================
   HOME PAGE GALLERY PREVIEW
====================================================== */
const HOME_GALLERY_PREVIEW_LIMIT = 4;

const GalleryHomeAPI = {
    toggleViewAll(show) {
        const el = document.getElementById('home-gallery-view-all');
        if (el) el.classList.toggle('d-none', !show);
    },

    renderFilters(filterContainerId, items) {
        const container = document.getElementById(filterContainerId);
        if (!container) return;

        const categories = [...new Set(items.map(item => item.category).filter(Boolean))].sort();
        if (categories.length === 0) return;

        container.innerHTML = `<button class="active" data-filter="all">அனைத்தும்</button>` +
            categories.map(cat => `<button data-filter="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`).join('');

        this.wireGalleryFilter(filterContainerId);
    },

    renderGallery(containerId, items) {
        const container = document.getElementById(containerId);
        if (!container) return;

        if (!items || items.length === 0) {
            console.log('No gallery items to render on home page, keeping fallback content');
            return;
        }

        const preview = items.slice(0, HOME_GALLERY_PREVIEW_LIMIT);

        container.innerHTML = preview.map((record, index) => {
            const imageUrl = getGalleryImageUrl(record);

            return `
                <div class="col-md-6 col-lg-4">
                    <div class="gallery-item" data-aos="zoom-in" data-aos-delay="${(index + 1) * 100}" data-category="${escapeHtml(record.category || '')}">
                        <img src="${imageUrl || 'https://via.placeholder.com/400x300?text=No+Image'}"
                            alt="${escapeHtml(record.title || '')}"
                            loading="lazy"
                            onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'">
                        <div class="gallery-overlay">
                            <h6>${escapeHtml(record.title || '')}</h6>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    },

    wireGalleryFilter(filterContainerId) {
        const filterBtns = document.querySelectorAll(`#${filterContainerId} button`);
        const galleryItems = document.querySelectorAll('#home-gallery-container .gallery-item');

        if (filterBtns.length === 0 || galleryItems.length === 0) return;

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.getAttribute('data-filter');

                galleryItems.forEach(item => {
                    const col = item.closest('.col-md-6');
                    const show = filter === 'all' || item.getAttribute('data-category') === filter;
                    if (col) {
                        col.style.display = show ? '' : 'none';
                    } else {
                        item.style.display = show ? 'block' : 'none';
                    }
                });
            });
        });
    },

    async loadAndRender(containerId, filterContainerId, options = {}) {
        const limit = options.limit || HOME_GALLERY_PREVIEW_LIMIT;

        try {
            const result = await PocketBase.list(GALLERY_COLLECTION, {
                sort: '-created',
                perPage: limit,
                filter: 'is_active = true && status = "வெளியிடப்பட்டது"'
            });

            if (result.items && result.items.length > 0) {
                this.renderGallery(containerId, result.items);
                if (filterContainerId) {
                    this.renderFilters(filterContainerId, result.items);
                }
                this.toggleViewAll((result.totalItems || result.items.length) > limit);
                console.log('Home gallery loaded from PocketBase:', result.items.length, 'items');
            } else {
                console.log('No gallery data from PocketBase, using fallback content');
            }

            return result;
        } catch (error) {
            console.error('Error loading home gallery from PocketBase, using fallback content:', error);
            return null;
        }
    }
};

window.GalleryHomeAPI = GalleryHomeAPI;

document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('gallery-grid')) {
        initGalleryPage();
    }
});
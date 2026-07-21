/* ======================================================
   GRIEVANCE STATUS PAGE JAVASCRIPT
   Extracted from the inline <script> in grievance-status.html
   into its own file (js/grievance-status.js).

   Depends on:
   - js/pocketbase.js (must be loaded first - provides the
     global `PocketBase` wrapper object used throughout this
     file, e.g. PocketBase.list() / PocketBase.fileUrl())
====================================================== */

const STATUS_LABELS = {
    'Pending': 'நிலுவையில்',
    'In Progress': 'நடவடிக்கையில்',
    'Resolved': 'முடிவடைந்தது',
    'Rejected': 'நிராகரிக்கப்பட்டது'
};

const STATUS_BADGE_CLASSES = {
    'Pending': 'grievance-badge-pending',
    'In Progress': 'grievance-badge-progress',
    'Resolved': 'grievance-badge-resolved',
    'Rejected': 'grievance-badge-rejected'
};

const SUBMISSION_TYPE_LABELS = {
    'manu': 'எழுத்துப்பூர்வ மனு',
    'voice': 'குரல் பதிவு',
    'video': 'வீடியோ பதிவு'
};

const trackingForm = document.getElementById('tracking-form');
const trackingInput = document.getElementById('tracking-number');
const resultDiv = document.getElementById('tracking-result');
const searchBtn = document.getElementById('search-btn');

/* ======================================================
   NEW: showLoading() / hideLoading()
====================================================== */
function showLoading() {
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `
        <div class="grievance-loading">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p>மனு விவரங்கள் தேடப்படுகிறது...</p>
        </div>
    `;
    if (searchBtn) searchBtn.disabled = true;
}

function hideLoading() {
    if (searchBtn) searchBtn.disabled = false;
}

/* ======================================================
   NEW: showError(message)
====================================================== */
function showError(message) {
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `
        <div class="alert alert-danger d-flex align-items-center" data-aos="fade-up">
            <i class="fas fa-times-circle me-2"></i>
            <span>${message}</span>
        </div>
    `;
}

/* ======================================================
   NEW: showNotFound() - "No grievance found."
====================================================== */
function showNotFound() {
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `
        <div class="alert alert-warning d-flex align-items-center" data-aos="fade-up">
            <i class="fas fa-exclamation-triangle me-2"></i>
            <span>No grievance found.</span>
        </div>
    `;
}

/* ======================================================
   MODIFIED: getPbFileUrl() - uses the site's existing
   `PocketBase` wrapper object (PocketBase.fileUrl), the same
   one grievance.js already relies on - not a raw `pb` SDK
   instance, which js/pocketbase.js does not expose globally.
====================================================== */
function getPbFileUrl(record, filename) {
    if (!filename) return '';
    try {
        return pb.getFileUrl(record, filename);
    } catch (err) {
        console.error('Failed to build file URL:', err);
        return '';
    }
}

/* ======================================================
   NEW: renderStatusBadge(status)
====================================================== */
function renderStatusBadge(status) {
    const badgeClass = STATUS_BADGE_CLASSES[status] || 'grievance-badge-unknown';
    const label = STATUS_LABELS[status] || status || 'தெரியவில்லை';
    return `<span class="grievance-badge ${badgeClass}">${label}</span>`;
}

/* ======================================================
   NEW: renderTimeline(status)
   Registered -> Under Review -> Officer Assigned -> Resolved
   Rejected is shown as a distinct end-state banner instead
   of a linear step, since it doesn't fit the happy path.
====================================================== */
function renderTimeline(status) {
    if (status === 'Rejected') {
        return `
            <div class="grievance-timeline-rejected">
                <i class="fas fa-times-circle me-2"></i>இந்த மனு நிராகரிக்கப்பட்டது
            </div>
        `;
    }

    const steps = [
        { key: 'registered', label: 'மனு பதிவு', icon: 'fa-inbox' },
        { key: 'review', label: 'பரிசீலனையில்', icon: 'fa-magnifying-glass' },
        { key: 'assigned', label: 'அதிகாரி நியமனம்', icon: 'fa-user-tie' },
        { key: 'resolved', label: 'தீர்வு', icon: 'fa-check-circle' }
    ];

    // Map the real status field onto the 4 illustrative steps
    let doneCount = 1; // "Registered" is always done once a record exists
    if (status === 'In Progress') doneCount = 3;
    if (status === 'Resolved') doneCount = 4;

    const stepsHtml = steps.map((step, index) => {
        const stepNumber = index + 1;
        let stateClass = '';
        if (stepNumber < doneCount || (stepNumber === doneCount && status === 'Resolved')) {
            stateClass = 'is-done';
        } else if (stepNumber === doneCount) {
            stateClass = 'is-current';
        }
        const icon = stateClass ? 'fa-check' : step.icon;
        return `
            <li class="grievance-timeline-step ${stateClass}">
                <div class="grievance-timeline-dot"><i class="fas ${stateClass === 'is-done' ? 'fa-check' : step.icon}"></i></div>
                <div class="grievance-timeline-label">${step.label}</div>
            </li>
        `;
    }).join('');

    return `<ul class="grievance-timeline">${stepsHtml}</ul>`;
}

/* ======================================================
   NEW: renderGrievance(record)
   Builds the full detail card: fields, status, timeline,
   and file previews (photo / voice / video).
====================================================== */
function renderGrievance(record) {
    const createdDate = record.created
        ? new Date(record.created).toLocaleString('ta-IN', { dateStyle: 'medium', timeStyle: 'short' })
        : '—';

    const photoUrl = record.photo ? getPbFileUrl(record, record.photo) : '';
    const voiceUrl = record.voiceFile ? getPbFileUrl(record, record.voiceFile) : '';
    const videoUrl = record.videoFile ? getPbFileUrl(record, record.videoFile) : '';

    const mapsLink = record.location
        ? record.location
        : (record.latitude && record.longitude
            ? `https://www.google.com/maps?q=${record.latitude},${record.longitude}`
            : '');

    const detailRow = (label, value) => `
        <div class="grievance-detail-row">
            <div class="grievance-detail-label">${label}</div>
            <div class="grievance-detail-value">${value || '—'}</div>
        </div>
    `;

    resultDiv.innerHTML = `
        <div class="card grievance-result-card" data-aos="fade-up">
            <div class="card-header bg-primary text-white d-flex justify-content-between align-items-center flex-wrap gap-2">
                <h5 class="mb-0"><i class="fas fa-file-alt me-2"></i>மனு விவரங்கள்</h5>
                ${renderStatusBadge(record.status)}
            </div>
            <div class="card-body">
                ${renderTimeline(record.status)}
                <hr class="my-4">
                ${detailRow('மனு எண்', `<span class="badge bg-primary">${record.trackingId || '—'}</span>`)}
                ${detailRow('சமர்ப்பிக்கும் முறை', SUBMISSION_TYPE_LABELS[record.submissionType] || record.submissionType)}
                ${detailRow('முழு பெயர்', record.fullName)}
                ${detailRow('மொபைல் எண்', record.mobile)}
                ${detailRow('கிராமம்', record.village)}
                ${detailRow('வார்டு எண்', record.wardNumber)}
                ${detailRow('மனு தலைப்பு', record.complaintTitle)}
                ${detailRow('குறை விவரம்', record.description)}
                ${detailRow('முன்னுரிமை', record.priority)}
                ${detailRow('பதிவு தேதி', createdDate)}
                ${detailRow('இருப்பிடம்', mapsLink
                    ? `<a href="${mapsLink}" target="_blank" rel="noopener">Google Maps இல் காண்க</a>`
                    : '—')}
                ${detailRow('Latitude', record.latitude)}
                ${detailRow('Longitude', record.longitude)}

                ${photoUrl ? `
                <div class="grievance-media-block">
                    <strong>புகைப்படம்:</strong><br>
                    <a href="${photoUrl}" target="_blank" rel="noopener">
                        <img src="${photoUrl}" class="grievance-photo-preview mt-2" alt="Grievance photo">
                    </a>
                </div>` : ''}

                ${voiceUrl ? `
                <div class="grievance-media-block">
                    <strong>குரல் பதிவு:</strong><br>
                    <audio class="grievance-audio-preview" controls src="${voiceUrl}"></audio>
                </div>` : ''}

                ${videoUrl ? `
                <div class="grievance-media-block">
                    <strong>வீடியோ பதிவு:</strong><br>
                    <video class="grievance-video-preview" controls src="${videoUrl}"></video>
                </div>` : ''}
            </div>
        </div>
    `;
}

/* ======================================================
   MODIFIED: loadGrievance(searchBy, value)
   Fetches a single matching record from PocketBase using the
   site's existing `PocketBase` wrapper object (PocketBase.list),
   filtering by either collectionId or mobile. This matches the
   same pattern grievance.js already uses (PocketBase.create,
   PocketBase.list, etc.) - there is no separate `pb` global.
====================================================== */
async function loadGrievance(searchBy, value) {
    showLoading();

    try {
        const field = searchBy === 'mobile' ? 'mobile' : 'trackingId';
        const safeValue = String(value).replace(/"/g, '\\"');
        const filter = `${field} = "${safeValue}"`;

        // perPage: 1 is more appropriate here since we only need
        // a single matching record, not the whole collection.
        const result = await pb.collection('grievances').getList(1, 1, { filter, sort: '-created' });

        hideLoading();

        if (!result.items || result.items.length === 0) {
            showNotFound();
            return;
        }

        renderGrievance(result.items[0]);
    } catch (error) {
        hideLoading();
        console.error('Failed to load grievance from PocketBase:', error);

        // Distinguish "server unreachable / offline" from other errors
        if (typeof navigator.onLine === 'boolean' && !navigator.onLine) {
            showError('இணையம் இணைப்பு இல்லை. இணையத்தை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.');
        } else if (error?.status === 0 || error?.name === 'TypeError') {
            showError('சேவையகத்துடன் இணைக்க முடியவில்லை. தயவுசெய்து பின்னர் முயற்சிக்கவும்.');
        } else {
            showError('மனு விவரங்களை ஏற்ற முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.');
        }
    }
}

/* ======================================================
   NEW: searchGrievance(e) - form submit handler
====================================================== */
function searchGrievance(e) {
    if (e) e.preventDefault();

    const value = trackingInput.value.trim();
    const searchBy = document.querySelector('input[name="searchBy"]:checked')?.value || 'collectionId';

    if (!value) {
        showError('தேடுவதற்கு மனு குறிப்பெண் அல்லது மொபைல் எண்ணை உள்ளிடவும்.');
        return;
    }

    if (searchBy === 'mobile' && !/^[0-9]{10}$/.test(value)) {
        showError('சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.');
        return;
    }

    loadGrievance(searchBy, value);
}

// Update the input placeholder based on the selected search type
document.querySelectorAll('input[name="searchBy"]').forEach(radio => {
    radio.addEventListener('change', function () {
        trackingInput.value = '';
        if (this.value === 'mobile') {
            trackingInput.placeholder = '10 இலக்க மொபைல் எண்ணை உள்ளிடவும்';
            trackingInput.setAttribute('maxlength', '10');
        } else {
            trackingInput.placeholder = 'மனு குறிப்பெண்ணை உள்ளிடவும் (எ.கா: TVK-2026-XXXXXXXX)';
            trackingInput.removeAttribute('maxlength');
        }
    });
});

/* ======================================================
   NEW: renderRecentGrievancesRow(record) - one <tr> for
   the "Recent Grievances" table
====================================================== */
function renderRecentGrievancesRow(record) {
    const createdDate = record.created
        ? new Date(record.created).toLocaleDateString('ta-IN')
        : '—';
    const submissionTypeLabel = SUBMISSION_TYPE_LABELS[record.submissionType] || record.submissionType || '—';

    return `
        <tr>
            <td><span class="badge bg-primary">${record.trackingId || '—'}</span></td>
            <td>${submissionTypeLabel}</td>
            <td>${record.complaintTitle || '—'}</td>
            <td>${createdDate}</td>
            <td>${renderStatusBadge(record.status)}</td>
            <td>
                <button type="button" class="btn btn-sm btn-outline-primary" onclick="viewGrievance('${(record.trackingId || '').replace(/'/g, "\\'")}')">
                    விவரம்
                </button>
            </td>
        </tr>
    `;
}

/* ======================================================
   MODIFIED: loadRecentGrievances()
   Uses the GET API - PocketBase.list('grievances', ...) - to
   populate the "Recent Grievances" table with the 5 most
   recently created records (was previously hardcoded).
====================================================== */
async function loadRecentGrievances() {
    const tbody = document.getElementById('recent-grievances-tbody');
    if (!tbody) return;

    try {
        const result = await pb.collection('grievances').getList(1, 5, { sort: '-created' });

        if (!result.items || result.items.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-4">இதுவரை மனுக்கள் எதுவும் பதிவு செய்யப்படவில்லை.</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = result.items.map(renderRecentGrievancesRow).join('');
    } catch (error) {
        console.error('Failed to load recent grievances from PocketBase:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger py-4">
                    <i class="fas fa-times-circle me-2"></i>சமீபத்திய மனுக்களை ஏற்ற முடியவில்லை.
                </td>
            </tr>
        `;
    }
}

/* ======================================================
   NEW: viewGrievance(collectionId)
   Wired to each "விவரம்" button in the Recent Grievances
   table - runs the same search/render flow as the main
   search form.
====================================================== */
function viewGrievance(trackingId) {
    if (!trackingId) return;
    trackingInput.value = trackingId;
    document.getElementById('searchByTrackingId').checked = true;
    trackingInput.placeholder = 'மனு குறிப்பெண்ணை உள்ளிடவும் (எ.கா: TVK-2026-XXXXXXXX)';
    loadGrievance('trackingId', trackingId);
    document.getElementById('tracking-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Populate the Recent Grievances table on page load
loadRecentGrievances();

// Check if a tracking number was passed in the URL
// (supports both ?number= and ?collectionId= for backward compatibility)
const urlParams = new URLSearchParams(window.location.search);
const urlcollectionId = urlParams.get('collectionId') || urlParams.get('number');

if (urlcollectionId) {
    trackingInput.value = urlcollectionId;
    loadGrievance('collectionId', urlcollectionId);
}

// Tracking Form Submission
trackingForm.addEventListener('submit', searchGrievance);
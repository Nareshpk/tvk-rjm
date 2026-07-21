/* ======================================================
   GRIEVANCE SECTION JAVASCRIPT - POCKETBASE CRUD
   MODIFIED: Added support for 3 submission types
   (Written Petition / Voice Recording / Video Recording)
   with GPS location capture, MediaRecorder-based audio
   and video recording, tracking-ID generation, validation,
   and toast-based success/error feedback.
====================================================== */

// Grievance CRUD Operations using PocketBase
// (UNCHANGED - reused as-is from the existing implementation)
const GrievanceAPI = {
    collection: 'grievances',

    // CREATE - Add a new grievance
    async create(data) {
        const formData = new FormData();

        // Add all text fields
        Object.keys(data).forEach(key => {
            if (data[key] !== null && data[key] !== undefined && data[key] !== '') {
                formData.append(key, data[key]);
            }
        });

        return await PocketBase.create(this.collection, formData);
    },

    // READ - Get all grievances with optional filtering
    async getAll(options = {}) {
        return await PocketBase.list(this.collection, options);
    },

    // READ - Get one grievance by ID
    async getById(id) {
        return await PocketBase.getOne(this.collection, id);
    },

    // READ - Get grievance by tracking number
    async getByTrackingNumber(trackingNumber) {
        const result = await PocketBase.list(this.collection, {
            filter: `trackingId = "${trackingNumber}"`,
            perPage: 1
        });
        return result.items.length > 0 ? result.items[0] : null;
    },

    // UPDATE - Update grievance by ID
    async update(id, data) {
        const formData = new FormData();

        Object.keys(data).forEach(key => {
            if (data[key] !== null && data[key] !== undefined && data[key] !== '') {
                formData.append(key, data[key]);
            }
        });

        return await PocketBase.update(this.collection, id, formData);
    },

    // UPDATE - Update grievance status
    async updateStatus(id, status) {
        return await this.update(id, { status });
    },

    // DELETE - Delete grievance by ID
    async delete(id) {
        return await PocketBase.delete(this.collection, id);
    }
};

/* ======================================================
   NEW: Grievance State - holds in-memory recording/location
   data that gets attached to the form on submit
====================================================== */
const GrievanceState = {
    submissionType: 'manu',
    voiceBlob: null,
    videoBlob: null,
    location: null, // { latitude, longitude, mapsLink }
    mediaRecorder: null,
    recordedChunks: [],
    cameraStream: null,
    micStream: null,
    timerInterval: null,
    timerSeconds: 0
};

/* ======================================================
   NEW: Small toast helper (success / error banner above submit button)
====================================================== */
function showToast(message, type = 'success') {
    const toast = document.getElementById('grievanceToast');
    if (!toast) {
        // Fallback if the toast element isn't present for some reason
        alert(message);
        return;
    }
    toast.textContent = message;
    toast.className = `grievance-toast toast-${type}`;
    toast.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearToast() {
    const toast = document.getElementById('grievanceToast');
    if (toast) {
        toast.textContent = '';
        toast.className = 'grievance-toast';
    }
}

/* ======================================================
   NEW: generateTrackingId()
   Format: TVK-YYYY-XXXXXXXX
====================================================== */
function generateTrackingId() {
    const year = new Date().getFullYear();
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
    let random = '';
    for (let i = 0; i < 8; i++) {
        random += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `TVK-${year}-${random}`;
}

/* ======================================================
   NEW: toggleSubmissionType()
   Shows/hides the manu / voice / video sections based on
   the selected radio button, and (for voice/video) attaches
   a location card + kicks off automatic GPS capture.
====================================================== */
function toggleSubmissionType() {
    const selected = document.querySelector('input[name="submissionType"]:checked');
    if (!selected) return;

    GrievanceState.submissionType = selected.value;

    const manuSection = document.getElementById('manuSection');
    const voiceSection = document.getElementById('voiceSection');
    const videoSection = document.getElementById('videoSection');

    manuSection.style.display = 'none';
    voiceSection.style.display = 'none';
    videoSection.style.display = 'none';

    // Stop any active camera/mic streams when switching away from a section
    stopAllMediaStreams();

    // MODIFIED: all fields are optional now, so we no longer toggle any
    // "required" attributes when switching submission type - just show
    // the relevant section.
    if (GrievanceState.submissionType === 'manu') {
        manuSection.style.display = 'block';
    } else {
        if (GrievanceState.submissionType === 'voice') {
            voiceSection.style.display = 'block';
            attachLocationCard('voiceLocationWrapper');
        } else if (GrievanceState.submissionType === 'video') {
            videoSection.style.display = 'block';
            attachLocationCard('videoLocationWrapper');
        }

        // Automatically fetch GPS location as soon as voice/video is selected
        // (still attempted automatically, but it's optional - failure/denial
        // no longer blocks submission)
        getCurrentLocation();
    }
}

function stopAllMediaStreams() {
    if (GrievanceState.micStream) {
        GrievanceState.micStream.getTracks().forEach(t => t.stop());
        GrievanceState.micStream = null;
    }
    if (GrievanceState.cameraStream) {
        GrievanceState.cameraStream.getTracks().forEach(t => t.stop());
        GrievanceState.cameraStream = null;
    }
    if (GrievanceState.timerInterval) {
        clearInterval(GrievanceState.timerInterval);
        GrievanceState.timerInterval = null;
    }
}

/* ======================================================
   NEW: Location card - cloned from <template> into whichever
   section (voice/video) is currently active
====================================================== */
function attachLocationCard(wrapperId) {
    const wrapper = document.getElementById(wrapperId);
    const template = document.getElementById('locationCardTemplate');
    if (!wrapper || !template) return;

    // Avoid duplicating if already attached
    if (wrapper.querySelector('.location-card')) return;

    const clone = template.content.cloneNode(true);
    wrapper.appendChild(clone);

    const retryBtn = wrapper.querySelector('#retryLocationBtn');
    if (retryBtn) {
        retryBtn.addEventListener('click', getCurrentLocation);
    }
}

/* ======================================================
   NEW: getCurrentLocation()
   Uses navigator.geolocation to fetch lat/lng, builds a
   Google Maps link, and displays it in the active location card.
   Handles permission-denied / unavailable errors gracefully.
====================================================== */
function getCurrentLocation() {
    const statusEl = document.querySelector('#locationStatus');
    const detailsEl = document.querySelector('#locationDetails');

    if (statusEl) {
        statusEl.textContent = 'இருப்பிடம் பெறப்படுகிறது...';
        statusEl.classList.remove('location-error');
    }
    if (detailsEl) detailsEl.style.display = 'none';

    if (!('geolocation' in navigator)) {
        if (statusEl) {
            statusEl.textContent = 'இந்த சாதனத்தில் GPS இருப்பிடம் ஆதரிக்கப்படவில்லை.';
            statusEl.classList.add('location-error');
        }
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function (position) {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            const mapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;

            GrievanceState.location = { latitude, longitude, mapsLink };

            if (statusEl) statusEl.textContent = 'இருப்பிடம் கிடைத்தது';
            const latEl = document.querySelector('#latitudeValue');
            const lngEl = document.querySelector('#longitudeValue');
            const mapsEl = document.querySelector('#mapsLinkValue');
            if (latEl) latEl.textContent = latitude.toFixed(6);
            if (lngEl) lngEl.textContent = longitude.toFixed(6);
            if (mapsEl) mapsEl.href = mapsLink;
            if (detailsEl) detailsEl.style.display = 'block';
        },
        function (error) {
            GrievanceState.location = null;
            let message = 'இருப்பிடத்தைப் பெற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.';
            if (error.code === error.PERMISSION_DENIED) {
                message = 'இருப்பிட அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதி வழங்கவும்.';
            } else if (error.code === error.POSITION_UNAVAILABLE) {
                message = 'தற்போதைய இருப்பிடத்தைக் கண்டறிய முடியவில்லை.';
            } else if (error.code === error.TIMEOUT) {
                message = 'இருப்பிடம் பெறுவதற்கான நேரம் முடிந்தது. மீண்டும் முயற்சிக்கவும்.';
            }
            if (statusEl) {
                statusEl.textContent = message;
                statusEl.classList.add('location-error');
            }
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
}

/* ======================================================
   NEW: Voice Recording (MediaRecorder API)
====================================================== */
async function startVoiceRecording() {
    const statusEl = document.getElementById('voiceStatus');
    const timerEl = document.getElementById('voiceTimer');
    const startBtn = document.getElementById('startVoiceBtn');
    const stopBtn = document.getElementById('stopVoiceBtn');
    const deleteBtn = document.getElementById('deleteVoiceBtn');
    const playback = document.getElementById('voicePlayback');

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        GrievanceState.micStream = stream;
        GrievanceState.recordedChunks = [];

        const recorder = new MediaRecorder(stream);
        GrievanceState.mediaRecorder = recorder;

        recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) GrievanceState.recordedChunks.push(e.data);
        };

        recorder.onstop = () => {
            GrievanceState.voiceBlob = new Blob(GrievanceState.recordedChunks, { type: 'audio/webm' });
            playback.src = URL.createObjectURL(GrievanceState.voiceBlob);
            playback.style.display = 'block';
            if (GrievanceState.micStream) {
                GrievanceState.micStream.getTracks().forEach(t => t.stop());
                GrievanceState.micStream = null;
            }
        };

        recorder.start();

        statusEl.textContent = 'பதிவு செய்யப்படுகிறது...';
        startBtn.style.display = 'none';
        stopBtn.style.display = 'inline-block';
        stopBtn.classList.add('recording-active');
        deleteBtn.style.display = 'none';
        playback.style.display = 'none';

        startTimer(timerEl);
    } catch (error) {
        console.error('Microphone access failed:', error);
        statusEl.textContent = 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது அல்லது கிடைக்கவில்லை.';
        showToast('மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. அமைப்புகளில் அனுமதி வழங்கவும்.', 'error');
    }
}

function stopVoiceRecording() {
    const statusEl = document.getElementById('voiceStatus');
    const startBtn = document.getElementById('startVoiceBtn');
    const stopBtn = document.getElementById('stopVoiceBtn');
    const deleteBtn = document.getElementById('deleteVoiceBtn');

    if (GrievanceState.mediaRecorder && GrievanceState.mediaRecorder.state !== 'inactive') {
        GrievanceState.mediaRecorder.stop();
    }
    stopTimer();

    statusEl.textContent = 'பதிவு முடிந்தது';
    startBtn.style.display = 'none';
    stopBtn.style.display = 'none';
    stopBtn.classList.remove('recording-active');
    deleteBtn.style.display = 'inline-block';
}

function deleteVoice() {
    const statusEl = document.getElementById('voiceStatus');
    const timerEl = document.getElementById('voiceTimer');
    const startBtn = document.getElementById('startVoiceBtn');
    const stopBtn = document.getElementById('stopVoiceBtn');
    const deleteBtn = document.getElementById('deleteVoiceBtn');
    const playback = document.getElementById('voicePlayback');

    GrievanceState.voiceBlob = null;
    GrievanceState.recordedChunks = [];
    if (playback.src) {
        URL.revokeObjectURL(playback.src);
        playback.src = '';
    }
    playback.style.display = 'none';
    statusEl.textContent = 'பதிவு செய்யத் தயார்';
    timerEl.textContent = '00:00';
    startBtn.style.display = 'inline-block';
    stopBtn.style.display = 'none';
    deleteBtn.style.display = 'none';
}

/* ======================================================
   NEW: Video Recording (MediaRecorder API)
====================================================== */
async function startVideoCamera() {
    const statusEl = document.getElementById('videoStatus');
    const preview = document.getElementById('videoPreview');
    const startCameraBtn = document.getElementById('startCameraBtn');
    const startVideoBtn = document.getElementById('startVideoBtn');

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        GrievanceState.cameraStream = stream;
        preview.srcObject = stream;
        preview.style.display = 'block';
        document.getElementById('videoPlayback').style.display = 'none';

        statusEl.textContent = 'கேமரா தயார். பதிவு செய்யத் தொடங்கலாம்.';
        startCameraBtn.style.display = 'none';
        startVideoBtn.style.display = 'inline-block';
    } catch (error) {
        console.error('Camera access failed:', error);
        statusEl.textContent = 'கேமரா அனுமதி மறுக்கப்பட்டது அல்லது கிடைக்கவில்லை.';
        showToast('கேமரா அனுமதி மறுக்கப்பட்டது. அமைப்புகளில் அனுமதி வழங்கவும்.', 'error');
    }
}

function startVideoRecording() {
    const statusEl = document.getElementById('videoStatus');
    const timerEl = document.getElementById('videoTimer');
    const startVideoBtn = document.getElementById('startVideoBtn');
    const stopVideoBtn = document.getElementById('stopVideoBtn');
    const deleteBtn = document.getElementById('deleteVideoBtn');

    if (!GrievanceState.cameraStream) return;

    GrievanceState.recordedChunks = [];
    const recorder = new MediaRecorder(GrievanceState.cameraStream);
    GrievanceState.mediaRecorder = recorder;

    recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) GrievanceState.recordedChunks.push(e.data);
    };

    recorder.onstop = () => {
        GrievanceState.videoBlob = new Blob(GrievanceState.recordedChunks, { type: 'video/webm' });
        const playback = document.getElementById('videoPlayback');
        const preview = document.getElementById('videoPreview');
        playback.src = URL.createObjectURL(GrievanceState.videoBlob);
        playback.style.display = 'block';
        preview.style.display = 'none';

        if (GrievanceState.cameraStream) {
            GrievanceState.cameraStream.getTracks().forEach(t => t.stop());
            GrievanceState.cameraStream = null;
        }
    };

    recorder.start();

    statusEl.textContent = 'வீடியோ பதிவு செய்யப்படுகிறது...';
    startVideoBtn.style.display = 'none';
    stopVideoBtn.style.display = 'inline-block';
    stopVideoBtn.classList.add('recording-active');
    deleteBtn.style.display = 'none';

    startTimer(timerEl);
}

function stopVideoRecording() {
    const statusEl = document.getElementById('videoStatus');
    const stopVideoBtn = document.getElementById('stopVideoBtn');
    const deleteBtn = document.getElementById('deleteVideoBtn');

    if (GrievanceState.mediaRecorder && GrievanceState.mediaRecorder.state !== 'inactive') {
        GrievanceState.mediaRecorder.stop();
    }
    stopTimer();

    statusEl.textContent = 'வீடியோ பதிவு முடிந்தது';
    stopVideoBtn.style.display = 'none';
    stopVideoBtn.classList.remove('recording-active');
    deleteBtn.style.display = 'inline-block';
}

function deleteVideo() {
    const statusEl = document.getElementById('videoStatus');
    const timerEl = document.getElementById('videoTimer');
    const startCameraBtn = document.getElementById('startCameraBtn');
    const startVideoBtn = document.getElementById('startVideoBtn');
    const stopVideoBtn = document.getElementById('stopVideoBtn');
    const deleteBtn = document.getElementById('deleteVideoBtn');
    const playback = document.getElementById('videoPlayback');
    const preview = document.getElementById('videoPreview');

    GrievanceState.videoBlob = null;
    GrievanceState.recordedChunks = [];
    if (playback.src) {
        URL.revokeObjectURL(playback.src);
        playback.src = '';
    }
    playback.style.display = 'none';
    preview.style.display = 'none';
    stopAllMediaStreams();

    statusEl.textContent = 'கேமராவைத் தொடங்கவும்';
    timerEl.textContent = '00:00';
    startCameraBtn.style.display = 'inline-block';
    startVideoBtn.style.display = 'none';
    stopVideoBtn.style.display = 'none';
    deleteBtn.style.display = 'none';
}

/* ======================================================
   NEW: Shared recording timer helper
====================================================== */
function startTimer(timerEl) {
    GrievanceState.timerSeconds = 0;
    timerEl.textContent = '00:00';
    GrievanceState.timerInterval = setInterval(() => {
        GrievanceState.timerSeconds++;
        const mins = String(Math.floor(GrievanceState.timerSeconds / 60)).padStart(2, '0');
        const secs = String(GrievanceState.timerSeconds % 60).padStart(2, '0');
        timerEl.textContent = `${mins}:${secs}`;
    }, 1000);
}

function stopTimer() {
    if (GrievanceState.timerInterval) {
        clearInterval(GrievanceState.timerInterval);
        GrievanceState.timerInterval = null;
    }
}

/* ======================================================
   MODIFIED: All fields are OPTIONAL - this helper no longer
   blocks submission. It's kept only to read the current
   submissionType, since the payload-building logic still
   needs to know which mode is active.
====================================================== */

/* ======================================================
   NEW: helper to append a value to grievanceData only if it
   is non-empty (per "OPTIONAL FIELDS REQUIREMENT" - skip
   empty fields automatically instead of sending "" / null).
====================================================== */
function appendIfPresent(target, key, value) {
    if (value === null || value === undefined) return;
    if (typeof value === 'string' && value.trim() === '') return;
    target[key] = value;
}

/* ======================================================
   MODIFIED: submitGrievance() - main submit handler
   No required-field validation anymore. Builds the payload
   from whichever fields actually have values (for whichever
   submission type is active) and sends it to PocketBase via
   GrievanceAPI.create(), which itself already skips
   null/undefined/empty-string fields when building FormData.
   The Submit button is only ever disabled briefly while the
   upload is in flight, never to block on empty fields.
====================================================== */
async function submitGrievance(e) {
    e.preventDefault();
    clearToast();

    const submitBtn = document.getElementById('grievanceSubmitBtn');
    const originalBtnHtml = submitBtn.innerHTML;

    // MODIFIED: no required-field validation - submission is
    // allowed even if every field is empty. Only connectivity
    // is checked upfront, since that's a genuine upload blocker
    // rather than a "missing field".
    if (typeof navigator.onLine === 'boolean' && !navigator.onLine) {
        showToast('இணையம் இணைப்பு இல்லை. இணையத்தை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>சமர்ப்பிக்கிறது...';

    const trackingId = generateTrackingId();
    const type = GrievanceState.submissionType;

    // MODIFIED: only fields that actually contain a value get
    // added to the payload. Empty fields are skipped entirely
    // (GrievanceAPI.create already omits null/undefined/'' keys
    // when it builds FormData, so PocketBase never receives them).
    const grievanceData = {
        trackingId,
        submissionType: type,
        status: 'Pending'
    };

    appendIfPresent(grievanceData, 'fullName', document.getElementById('fullName').value.trim());
    appendIfPresent(grievanceData, 'mobile', document.getElementById('mobile').value.trim());
    appendIfPresent(grievanceData, 'village', document.getElementById('village').value.trim());
    appendIfPresent(grievanceData, 'complaintTitle', document.getElementById('subject').value.trim());

    if (type === 'manu') {
        appendIfPresent(grievanceData, 'wardNumber', document.getElementById('ward').value);
        appendIfPresent(grievanceData, 'address', document.getElementById('address').value.trim());
        appendIfPresent(grievanceData, 'description', document.getElementById('description').value.trim());
        appendIfPresent(grievanceData, 'priority', document.getElementById('priority').value);
        appendIfPresent(grievanceData, 'category', document.getElementById('category').value);
        appendIfPresent(grievanceData, 'location', document.getElementById('location').value.trim());

        const photoInput = document.getElementById('photo');
        if (photoInput && photoInput.files && photoInput.files[0]) {
            grievanceData.photo = photoInput.files[0];
        }
    } else if (type === 'voice') {
        if (GrievanceState.location) {
            grievanceData.latitude = GrievanceState.location.latitude;
            grievanceData.longitude = GrievanceState.location.longitude;
            grievanceData.location = GrievanceState.location.mapsLink;
        }
        if (GrievanceState.voiceBlob) {
            grievanceData.voiceFile = new File(
                [GrievanceState.voiceBlob],
                `voice-${trackingId}.webm`,
                { type: 'audio/webm' }
            );
        }
    } else if (type === 'video') {
        if (GrievanceState.location) {
            grievanceData.latitude = GrievanceState.location.latitude;
            grievanceData.longitude = GrievanceState.location.longitude;
            grievanceData.location = GrievanceState.location.mapsLink;
        }
        if (GrievanceState.videoBlob) {
            grievanceData.videoFile = new File(
                [GrievanceState.videoBlob],
                `video-${trackingId}.webm`,
                { type: 'video/webm' }
            );
        }
    }

    try {
        await GrievanceAPI.create(grievanceData);

        showToast(`மனு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது! மனு எண்: ${trackingId}`, 'success');
        alert(`மனு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது!\n\nஉங்கள் மனு எண்: ${trackingId}\n(இந்த எண்ணைக் கொண்டு தங்கள் மனுவின் நிலையை அறிந்து கொள்ளலாம்)`);

        const complaintIdInput = document.getElementById('complaintIdInput');
        if (complaintIdInput) {
            complaintIdInput.value = trackingId;
        }

        resetGrievanceForm();
    } catch (error) {
        // MODIFIED: this is now the ONLY case that shows an error -
        // a genuine PocketBase/upload/server failure, never a
        // missing-field validation error.
        console.error('Failed to save grievance to PocketBase:', error);
        const message = error?.message || '';
        showToast(
            `மனு சமர்ப்பிக்க முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.${message ? ' (' + message + ')' : ''}`,
            'error'
        );
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
    }
}

/* ======================================================
   NEW: resetGrievanceForm()
   Resets text fields plus all recording/location state
====================================================== */
function resetGrievanceForm() {
    const form = document.getElementById('grievance-form');
    if (form) form.reset();
    form?.classList.remove('was-validated');

    deleteVoice();
    deleteVideo();
    stopAllMediaStreams();

    GrievanceState.location = null;
    GrievanceState.voiceBlob = null;
    GrievanceState.videoBlob = null;

    ['voiceLocationWrapper', 'videoLocationWrapper'].forEach(id => {
        const wrapper = document.getElementById(id);
        if (wrapper) wrapper.innerHTML = '';
    });

    // Back to default: Written Petition (Manu)
    const manuRadio = document.getElementById('typeManu');
    if (manuRadio) manuRadio.checked = true;
    toggleSubmissionType();
}

/* ======================================================
   Initialization
====================================================== */
function initGrievanceForm() {
    const grievanceForm = document.getElementById('grievance-form');
    if (!grievanceForm) return;

    // Avoid double-binding if init runs more than once
    if (grievanceForm.dataset.grievanceBound === 'true') return;
    grievanceForm.dataset.grievanceBound = 'true';

    // Submission type toggle
    document.querySelectorAll('input[name="submissionType"]').forEach(radio => {
        radio.addEventListener('change', toggleSubmissionType);
    });
    toggleSubmissionType(); // set initial state (manu)

    // Voice recording controls
    document.getElementById('startVoiceBtn')?.addEventListener('click', startVoiceRecording);
    document.getElementById('stopVoiceBtn')?.addEventListener('click', stopVoiceRecording);
    document.getElementById('deleteVoiceBtn')?.addEventListener('click', deleteVoice);

    // Video recording controls
    document.getElementById('startCameraBtn')?.addEventListener('click', startVideoCamera);
    document.getElementById('startVideoBtn')?.addEventListener('click', startVideoRecording);
    document.getElementById('stopVideoBtn')?.addEventListener('click', stopVideoRecording);
    document.getElementById('deleteVideoBtn')?.addEventListener('click', deleteVideo);

    // Form submit
    grievanceForm.addEventListener('submit', submitGrievance);
}

// Support both a "componentsLoaded" event (if a component loader dispatches it)
// and a plain DOMContentLoaded, so this keeps working regardless of load order.
document.addEventListener('componentsLoaded', initGrievanceForm);
document.addEventListener('DOMContentLoaded', initGrievanceForm);

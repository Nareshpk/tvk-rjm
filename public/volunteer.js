/* ======================================================
   VOLUNTEER REGISTRATION MODULE (தன்னார்வலர் பதிவு)
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "volunteer_registrations"
   Fields: name, age, education, occupation, area_of_interest,
   availability, phone, village, ward, remarks
====================================================== */

const VOL_COLLECTION = 'volunteer_registrations';

/* ------------------------------------------------------
   Toast Notifications
------------------------------------------------------ */
function moduleShowToast(message, type = 'info') {
    const container = document.getElementById('moduleToastContainer');
    if (!container) return;

    const icons = { success: 'fa-circle-check', error: 'fa-circle-exclamation', info: 'fa-circle-info' };
    const toast = document.createElement('div');
    toast.className = `module-toast toast-${type}`;
    toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('hide');
        toast.addEventListener('animationend', () => toast.remove());
    }, 4000);
}

/* ------------------------------------------------------
   Form Alert (inline banner)
------------------------------------------------------ */
function volShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('volFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function volClearFormAlert() {
    const alertBox = document.getElementById('volFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function volSetSubmitLoading(isLoading) {
    const btn = document.getElementById('volSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function volClearFieldErrors() {
    document.querySelectorAll('#volunteerForm .form-control, #volunteerForm select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function volSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function volValidateForm(values) {
    volClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        volSetFieldError('volName', 'volNameError', 'முழு பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (!values.age || isNaN(age) || age < 16 || age > 80) {
        volSetFieldError('volAge', 'volAgeError', '16 முதல் 80 வரை சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.area_of_interest) {
        volSetFieldError('volAreaOfInterest', 'volAreaOfInterestError', 'ஆர்வமுள்ள துறையை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        volSetFieldError('volPhone', 'volPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        volSetFieldError('volVillage', 'volVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        volSetFieldError('volWard', 'volWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function volCollectFormValues() {
    return {
        name: document.getElementById('volName').value.trim(),
        age: document.getElementById('volAge').value.trim(),
        education: document.getElementById('volEducation').value,
        occupation: document.getElementById('volOccupation').value.trim(),
        area_of_interest: document.getElementById('volAreaOfInterest').value,
        availability: document.getElementById('volAvailability').value,
        phone: document.getElementById('volPhone').value.trim(),
        village: document.getElementById('volVillage').value.trim(),
        ward: document.getElementById('volWard').value,
        remarks: document.getElementById('volRemarks').value.trim()
    };
}

function volResetForm() {
    document.getElementById('volunteerForm').reset();
    document.getElementById('volRecordId').value = '';
    document.getElementById('volCancelEditBtn').classList.add('d-none');
    document.querySelector('#volSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    volClearFieldErrors();
    volClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function volHandleSubmit(e) {
    e.preventDefault();
    volClearFormAlert();

    const values = volCollectFormValues();

    if (!volValidateForm(values)) {
        volShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('volRecordId').value;

    volSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(VOL_COLLECTION, editingId, values);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            volShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            volResetForm();
        } else {
            record = await PocketBase.create(VOL_COLLECTION, values);
            document.getElementById('volSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('volSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            volResetForm();
        }
        volLoadRecords();
    } catch (error) {
        console.error('Volunteer registration save failed:', error);
        volShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        volSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function volEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function volFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function volRenderRecords(records) {
    const body = document.getElementById('volRecordsBody');
    if (!body) return;

    if (!records || records.length === 0) {
        body.innerHTML = `
            <tr class="module-empty-row">
                <td colspan="6"><i class="fas fa-inbox fa-2x mb-2 d-block"></i>இதுவரை பதிவுகள் இல்லை.</td>
            </tr>
        `;
        return;
    }

    body.innerHTML = records.map(record => `
        <tr data-id="${record.id}">
            <td>${volEscapeHtml(record.name)}</td>
            <td>${volEscapeHtml(record.area_of_interest || '—')}</td>
            <td>${volEscapeHtml(record.availability || '—')}</td>
            <td>${volEscapeHtml(record.village)} / வார்டு ${volEscapeHtml(record.ward)}</td>
            <td>${volFormatDate(record)}</td>
            <td>
                <button type="button" class="btn btn-outline-primary btn-edit-row" data-id="${record.id}">
                    <i class="fas fa-pen"></i>
                </button>
                <button type="button" class="btn btn-outline-danger btn-delete-row" data-id="${record.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    body.querySelectorAll('.btn-edit-row').forEach(btn => {
        btn.addEventListener('click', () => volEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => volDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('volStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let volRecordsCache = [];

async function volLoadRecords() {
    const body = document.getElementById('volRecordsBody');
    if (body) {
        body.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    <i class="fas fa-spinner fa-spin fa-2x text-primary"></i>
                    <p class="mt-2 mb-0">ஏற்றுகிறது...</p>
                </td>
            </tr>
        `;
    }

    try {
        const result = await PocketBase.list(VOL_COLLECTION, { sort: '-created', perPage: 50 });
        volRecordsCache = (result && result.items) ? result.items : [];
        volRenderRecords(volRecordsCache);
    } catch (error) {
        console.error('Failed to load volunteer registrations:', error);
        if (body) {
            body.innerHTML = `
                <tr class="module-error-row">
                    <td colspan="6"><i class="fas fa-triangle-exclamation fa-2x mb-2 d-block"></i>பதிவுகளை ஏற்ற முடியவில்லை.</td>
                </tr>
            `;
        }
    }
}

/* ------------------------------------------------------
   Edit / Delete Record
------------------------------------------------------ */
function volEditRecord(id) {
    const record = volRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('volRecordId').value = record.id;
    document.getElementById('volName').value = record.name || '';
    document.getElementById('volAge').value = record.age || '';
    document.getElementById('volEducation').value = record.education || '';
    document.getElementById('volOccupation').value = record.occupation || '';
    document.getElementById('volAreaOfInterest').value = record.area_of_interest || '';
    document.getElementById('volAvailability').value = record.availability || 'வார இறுதி நாட்கள்';
    document.getElementById('volPhone').value = record.phone || '';
    document.getElementById('volVillage').value = record.village || '';
    document.getElementById('volWard').value = record.ward || '';
    document.getElementById('volRemarks').value = record.remarks || '';

    document.getElementById('volCancelEditBtn').classList.remove('d-none');
    document.querySelector('#volSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('volForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function volDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(VOL_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        volLoadRecords();
    } catch (error) {
        console.error('Failed to delete volunteer registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function volInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(VOL_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`தன்னார்வலர் பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            volLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for volunteer_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('volunteerForm');
    if (!form) return;

    form.addEventListener('submit', volHandleSubmit);
    document.getElementById('volCancelEditBtn').addEventListener('click', volResetForm);
    document.getElementById('volPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });

    volLoadRecords();
    volInitRealtime();
});

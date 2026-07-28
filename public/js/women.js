/* ======================================================
   WOMEN WELFARE REGISTRATION MODULE (மகளிர் நல பதிவு)
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "women_welfare_registrations"
   Fields: name, age, education, occupation, self_help_group,
   business_interest, skills, phone, village, ward, remarks
====================================================== */

const WOM_COLLECTION = 'women_welfare_registrations';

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
function womShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('womFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function womClearFormAlert() {
    const alertBox = document.getElementById('womFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function womSetSubmitLoading(isLoading) {
    const btn = document.getElementById('womSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function womClearFieldErrors() {
    document.querySelectorAll('#womenForm .form-control, #womenForm select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function womSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function womValidateForm(values) {
    womClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        womSetFieldError('womName', 'womNameError', 'முழு பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (!values.age || isNaN(age) || age < 15 || age > 70) {
        womSetFieldError('womAge', 'womAgeError', '15 முதல் 70 வரை சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.education) {
        womSetFieldError('womEducation', 'womEducationError', 'கல்வி தகுதியை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        womSetFieldError('womPhone', 'womPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        womSetFieldError('womVillage', 'womVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        womSetFieldError('womWard', 'womWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function womCollectFormValues() {
    return {
        name: document.getElementById('womName').value.trim(),
        age: document.getElementById('womAge').value.trim(),
        education: document.getElementById('womEducation').value,
        occupation: document.getElementById('womOccupation').value.trim(),
        self_help_group: document.getElementById('womSHG').value.trim(),
        business_interest: document.getElementById('womBusinessInterest').value.trim(),
        skills: document.getElementById('womSkills').value.trim(),
        phone: document.getElementById('womPhone').value.trim(),
        village: document.getElementById('womVillage').value.trim(),
        ward: document.getElementById('womWard').value,
        remarks: document.getElementById('womRemarks').value.trim()
    };
}

function womResetForm() {
    document.getElementById('womenForm').reset();
    document.getElementById('womRecordId').value = '';
    document.getElementById('womCancelEditBtn').classList.add('d-none');
    document.querySelector('#womSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    womClearFieldErrors();
    womClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function womHandleSubmit(e) {
    e.preventDefault();
    womClearFormAlert();

    const values = womCollectFormValues();

    if (!womValidateForm(values)) {
        womShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('womRecordId').value;

    womSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(WOM_COLLECTION, editingId, values);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            womShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            womResetForm();
        } else {
            record = await PocketBase.create(WOM_COLLECTION, values);
            document.getElementById('womSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('womSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            womResetForm();
        }
        womLoadRecords();
    } catch (error) {
        console.error('Women welfare registration save failed:', error);
        womShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        womSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function womEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function womFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function womRenderRecords(records) {
    const body = document.getElementById('womRecordsBody');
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
            <td>${womEscapeHtml(record.name)}</td>
            <td>${womEscapeHtml(record.age)}</td>
            <td>${womEscapeHtml(record.business_interest || '—')}</td>
            <td>${womEscapeHtml(record.village)} / வார்டு ${womEscapeHtml(record.ward)}</td>
            <td>${womFormatDate(record)}</td>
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
        btn.addEventListener('click', () => womEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => womDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('womStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let womRecordsCache = [];

async function womLoadRecords() {
    const body = document.getElementById('womRecordsBody');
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
        const result = await PocketBase.list(WOM_COLLECTION, { sort: '-created', perPage: 50 });
        womRecordsCache = (result && result.items) ? result.items : [];
        womRenderRecords(womRecordsCache);
    } catch (error) {
        console.error('Failed to load women welfare registrations:', error);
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
function womEditRecord(id) {
    const record = womRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('womRecordId').value = record.id;
    document.getElementById('womName').value = record.name || '';
    document.getElementById('womAge').value = record.age || '';
    document.getElementById('womEducation').value = record.education || '';
    document.getElementById('womOccupation').value = record.occupation || '';
    document.getElementById('womSHG').value = record.self_help_group || '';
    document.getElementById('womBusinessInterest').value = record.business_interest || '';
    document.getElementById('womSkills').value = record.skills || '';
    document.getElementById('womPhone').value = record.phone || '';
    document.getElementById('womVillage').value = record.village || '';
    document.getElementById('womWard').value = record.ward || '';
    document.getElementById('womRemarks').value = record.remarks || '';

    document.getElementById('womCancelEditBtn').classList.remove('d-none');
    document.querySelector('#womSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('womForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function womDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(WOM_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        womLoadRecords();
    } catch (error) {
        console.error('Failed to delete women welfare registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function womInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(WOM_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`மகளிர் நல பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            womLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for women_welfare_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('womenForm');
    if (!form) return;

    form.addEventListener('submit', womHandleSubmit);
    document.getElementById('womCancelEditBtn').addEventListener('click', womResetForm);
    document.getElementById('womPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });

    womLoadRecords();
    womInitRealtime();
});

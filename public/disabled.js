/* ======================================================
   DISABLED (மாற்றுத்திறனாளிகள்) REGISTRATION MODULE
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "disabled_registrations"
   Fields: name, age, gender, disability_type, disability_percentage,
   udid_number, aids_required, certificate(file), phone, village,
   ward, remarks
====================================================== */

const DIS_COLLECTION = 'disabled_registrations';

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
function disShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('disFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function disClearFormAlert() {
    const alertBox = document.getElementById('disFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function disSetSubmitLoading(isLoading) {
    const btn = document.getElementById('disSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function disClearFieldErrors() {
    document.querySelectorAll('#disabledForm .form-control, #disabledForm select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function disSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function disValidateForm(values, certFile) {
    disClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        disSetFieldError('disName', 'disNameError', 'முழு பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (values.age === '' || isNaN(age) || age < 0 || age > 120) {
        disSetFieldError('disAge', 'disAgeError', 'சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.gender) {
        disSetFieldError('disGender', 'disGenderError', 'பாலினத்தை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!values.disability_type) {
        disSetFieldError('disType', 'disTypeError', 'மாற்றுத்திறன் வகையை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        disSetFieldError('disPhone', 'disPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        disSetFieldError('disVillage', 'disVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        disSetFieldError('disWard', 'disWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (certFile) {
        const maxSize = 5 * 1024 * 1024;
        if (certFile.size > maxSize) {
            disSetFieldError('disCertificate', 'disCertificateError', 'கோப்பு அளவு 5MB க்கு மேல் இருக்கக்கூடாது.');
            isValid = false;
        }
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function disCollectFormValues() {
    return {
        name: document.getElementById('disName').value.trim(),
        age: document.getElementById('disAge').value.trim(),
        gender: document.getElementById('disGender').value,
        disability_type: document.getElementById('disType').value,
        disability_percentage: document.getElementById('disPercentage').value.trim(),
        udid_number: document.getElementById('disUdid').value.trim(),
        aids_required: document.getElementById('disAidsRequired').value.trim(),
        phone: document.getElementById('disPhone').value.trim(),
        village: document.getElementById('disVillage').value.trim(),
        ward: document.getElementById('disWard').value,
        remarks: document.getElementById('disRemarks').value.trim()
    };
}

function disBuildPayload(values, certFile) {
    if (certFile) {
        const formData = new FormData();
        Object.keys(values).forEach(key => formData.append(key, values[key]));
        formData.append('certificate', certFile);
        return formData;
    }
    return values;
}

function disResetForm() {
    document.getElementById('disabledForm').reset();
    document.getElementById('disRecordId').value = '';
    document.getElementById('disCancelEditBtn').classList.add('d-none');
    document.querySelector('#disSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    disClearFieldErrors();
    disClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function disHandleSubmit(e) {
    e.preventDefault();
    disClearFormAlert();

    const values = disCollectFormValues();
    const certInput = document.getElementById('disCertificate');
    const certFile = certInput.files && certInput.files[0] ? certInput.files[0] : null;

    if (!disValidateForm(values, certFile)) {
        disShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('disRecordId').value;
    const payload = disBuildPayload(values, certFile);

    disSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(DIS_COLLECTION, editingId, payload);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            disShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            disResetForm();
        } else {
            record = await PocketBase.create(DIS_COLLECTION, payload);
            document.getElementById('disSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('disSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            disResetForm();
        }
        disLoadRecords();
    } catch (error) {
        console.error('Disabled registration save failed:', error);
        disShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        disSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function disEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function disFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function disRenderRecords(records) {
    const body = document.getElementById('disRecordsBody');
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
            <td>${disEscapeHtml(record.name)}</td>
            <td>${disEscapeHtml(record.age)}</td>
            <td>${disEscapeHtml(record.disability_type || '—')}</td>
            <td>${disEscapeHtml(record.village)} / வார்டு ${disEscapeHtml(record.ward)}</td>
            <td>${disFormatDate(record)}</td>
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
        btn.addEventListener('click', () => disEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => disDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('disStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let disRecordsCache = [];

async function disLoadRecords() {
    const body = document.getElementById('disRecordsBody');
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
        const result = await PocketBase.list(DIS_COLLECTION, { sort: '-created', perPage: 50 });
        disRecordsCache = (result && result.items) ? result.items : [];
        disRenderRecords(disRecordsCache);
    } catch (error) {
        console.error('Failed to load disabled registrations:', error);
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
function disEditRecord(id) {
    const record = disRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('disRecordId').value = record.id;
    document.getElementById('disName').value = record.name || '';
    document.getElementById('disAge').value = record.age || '';
    document.getElementById('disGender').value = record.gender || '';
    document.getElementById('disType').value = record.disability_type || '';
    document.getElementById('disPercentage').value = record.disability_percentage || '';
    document.getElementById('disUdid').value = record.udid_number || '';
    document.getElementById('disAidsRequired').value = record.aids_required || '';
    document.getElementById('disPhone').value = record.phone || '';
    document.getElementById('disVillage').value = record.village || '';
    document.getElementById('disWard').value = record.ward || '';
    document.getElementById('disRemarks').value = record.remarks || '';

    document.getElementById('disCancelEditBtn').classList.remove('d-none');
    document.querySelector('#disSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('disForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function disDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(DIS_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        disLoadRecords();
    } catch (error) {
        console.error('Failed to delete disabled registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function disInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(DIS_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`மாற்றுத்திறனாளிகள் பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            disLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for disabled_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('disabledForm');
    if (!form) return;

    form.addEventListener('submit', disHandleSubmit);
    document.getElementById('disCancelEditBtn').addEventListener('click', disResetForm);
    document.getElementById('disPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });

    disLoadRecords();
    disInitRealtime();
});

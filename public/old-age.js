/* ======================================================
   OLD AGE (OAP) REGISTRATION MODULE (முதியோர் பதிவு)
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "old_age_registrations"
   Fields: name, age, aadhaar, ration_card, pension_status,
   health_condition, document(file), phone, village, ward, remarks
====================================================== */

const OAP_COLLECTION = 'old_age_registrations';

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
function oapShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('oapFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function oapClearFormAlert() {
    const alertBox = document.getElementById('oapFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function oapSetSubmitLoading(isLoading) {
    const btn = document.getElementById('oapSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function oapClearFieldErrors() {
    document.querySelectorAll('#oapForm2 .form-control, #oapForm2 select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function oapSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function oapValidateForm(values, docFile) {
    oapClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        oapSetFieldError('oapName', 'oapNameError', 'முழு பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (!values.age || isNaN(age) || age < 55 || age > 120) {
        oapSetFieldError('oapAge', 'oapAgeError', '55 முதல் 120 வரை சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    if (!/^[0-9]{12}$/.test(values.aadhaar)) {
        oapSetFieldError('oapAadhaar', 'oapAadhaarError', '12 இலக்க சரியான ஆதார் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.pension_status) {
        oapSetFieldError('oapPensionStatus', 'oapPensionStatusError', 'பென்ஷன் நிலையை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        oapSetFieldError('oapPhone', 'oapPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        oapSetFieldError('oapVillage', 'oapVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        oapSetFieldError('oapWard', 'oapWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (docFile) {
        const maxSize = 5 * 1024 * 1024;
        if (docFile.size > maxSize) {
            oapSetFieldError('oapDocument', 'oapDocumentError', 'கோப்பு அளவு 5MB க்கு மேல் இருக்கக்கூடாது.');
            isValid = false;
        }
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function oapCollectFormValues() {
    return {
        name: document.getElementById('oapName').value.trim(),
        age: document.getElementById('oapAge').value.trim(),
        aadhaar: document.getElementById('oapAadhaar').value.trim(),
        ration_card: document.getElementById('oapRationCard').value.trim(),
        pension_status: document.getElementById('oapPensionStatus').value,
        health_condition: document.getElementById('oapHealthCondition').value.trim(),
        phone: document.getElementById('oapPhone').value.trim(),
        village: document.getElementById('oapVillage').value.trim(),
        ward: document.getElementById('oapWard').value,
        remarks: document.getElementById('oapRemarks').value.trim()
    };
}

function oapBuildPayload(values, docFile) {
    if (docFile) {
        const formData = new FormData();
        Object.keys(values).forEach(key => formData.append(key, values[key]));
        formData.append('document', docFile);
        return formData;
    }
    return values;
}

function oapResetForm() {
    document.getElementById('oapForm2').reset();
    document.getElementById('oapRecordId').value = '';
    document.getElementById('oapCancelEditBtn').classList.add('d-none');
    document.querySelector('#oapSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    oapClearFieldErrors();
    oapClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function oapHandleSubmit(e) {
    e.preventDefault();
    oapClearFormAlert();

    const values = oapCollectFormValues();
    const docInput = document.getElementById('oapDocument');
    const docFile = docInput.files && docInput.files[0] ? docInput.files[0] : null;

    if (!oapValidateForm(values, docFile)) {
        oapShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('oapRecordId').value;
    const payload = oapBuildPayload(values, docFile);

    oapSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(OAP_COLLECTION, editingId, payload);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            oapShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            oapResetForm();
        } else {
            record = await PocketBase.create(OAP_COLLECTION, payload);
            document.getElementById('oapSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('oapSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            oapResetForm();
        }
        oapLoadRecords();
    } catch (error) {
        console.error('Old age registration save failed:', error);
        oapShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        oapSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function oapEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function oapFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function oapRenderRecords(records) {
    const body = document.getElementById('oapRecordsBody');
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
            <td>${oapEscapeHtml(record.name)}</td>
            <td>${oapEscapeHtml(record.age)}</td>
            <td>${oapEscapeHtml(record.pension_status || '—')}</td>
            <td>${oapEscapeHtml(record.village)} / வார்டு ${oapEscapeHtml(record.ward)}</td>
            <td>${oapFormatDate(record)}</td>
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
        btn.addEventListener('click', () => oapEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => oapDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('oapStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let oapRecordsCache = [];

async function oapLoadRecords() {
    const body = document.getElementById('oapRecordsBody');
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
        const result = await PocketBase.list(OAP_COLLECTION, { sort: '-created', perPage: 50 });
        oapRecordsCache = (result && result.items) ? result.items : [];
        oapRenderRecords(oapRecordsCache);
    } catch (error) {
        console.error('Failed to load old age registrations:', error);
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
function oapEditRecord(id) {
    const record = oapRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('oapRecordId').value = record.id;
    document.getElementById('oapName').value = record.name || '';
    document.getElementById('oapAge').value = record.age || '';
    document.getElementById('oapAadhaar').value = record.aadhaar || '';
    document.getElementById('oapRationCard').value = record.ration_card || '';
    document.getElementById('oapPensionStatus').value = record.pension_status || '';
    document.getElementById('oapHealthCondition').value = record.health_condition || '';
    document.getElementById('oapPhone').value = record.phone || '';
    document.getElementById('oapVillage').value = record.village || '';
    document.getElementById('oapWard').value = record.ward || '';
    document.getElementById('oapRemarks').value = record.remarks || '';

    document.getElementById('oapCancelEditBtn').classList.remove('d-none');
    document.querySelector('#oapSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('oapForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function oapDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(OAP_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        oapLoadRecords();
    } catch (error) {
        console.error('Failed to delete old age registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function oapInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(OAP_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`முதியோர் பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            oapLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for old_age_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('oapForm2');
    if (!form) return;

    form.addEventListener('submit', oapHandleSubmit);
    document.getElementById('oapCancelEditBtn').addEventListener('click', oapResetForm);
    document.getElementById('oapPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });
    document.getElementById('oapAadhaar').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 12);
    });

    oapLoadRecords();
    oapInitRealtime();
});

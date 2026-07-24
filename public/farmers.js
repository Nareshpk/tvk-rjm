/* ======================================================
   FARMER REGISTRATION MODULE (விவசாயிகள் பதிவு)
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "farmer_registrations"
   Fields: name, age, land_area, land_type, patta_number,
   crops_grown, irrigation_source, land_document(file), phone,
   village, ward, remarks
====================================================== */

const FARM_COLLECTION = 'farmer_registrations';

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
function farmShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('farmFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function farmClearFormAlert() {
    const alertBox = document.getElementById('farmFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function farmSetSubmitLoading(isLoading) {
    const btn = document.getElementById('farmSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function farmClearFieldErrors() {
    document.querySelectorAll('#farmersForm .form-control, #farmersForm select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function farmSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function farmValidateForm(values, docFile) {
    farmClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        farmSetFieldError('farmName', 'farmNameError', 'முழு பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (!values.age || isNaN(age) || age < 18 || age > 100) {
        farmSetFieldError('farmAge', 'farmAgeError', '18 முதல் 100 வரை சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    const landArea = Number(values.land_area);
    if (!values.land_area || isNaN(landArea) || landArea <= 0) {
        farmSetFieldError('farmLandArea', 'farmLandAreaError', 'சரியான நிலப்பரப்பை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.land_type) {
        farmSetFieldError('farmLandType', 'farmLandTypeError', 'நில வகையை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        farmSetFieldError('farmPhone', 'farmPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        farmSetFieldError('farmVillage', 'farmVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        farmSetFieldError('farmWard', 'farmWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (docFile) {
        const maxSize = 5 * 1024 * 1024;
        if (docFile.size > maxSize) {
            farmSetFieldError('farmLandDocument', 'farmLandDocumentError', 'கோப்பு அளவு 5MB க்கு மேல் இருக்கக்கூடாது.');
            isValid = false;
        }
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function farmCollectFormValues() {
    return {
        name: document.getElementById('farmName').value.trim(),
        age: document.getElementById('farmAge').value.trim(),
        land_area: document.getElementById('farmLandArea').value.trim(),
        land_type: document.getElementById('farmLandType').value,
        patta_number: document.getElementById('farmPattaNumber').value.trim(),
        crops_grown: document.getElementById('farmCrops').value.trim(),
        irrigation_source: document.getElementById('farmIrrigation').value,
        phone: document.getElementById('farmPhone').value.trim(),
        village: document.getElementById('farmVillage').value.trim(),
        ward: document.getElementById('farmWard').value,
        remarks: document.getElementById('farmRemarks').value.trim()
    };
}

function farmBuildPayload(values, docFile) {
    if (docFile) {
        const formData = new FormData();
        Object.keys(values).forEach(key => formData.append(key, values[key]));
        formData.append('land_document', docFile);
        return formData;
    }
    return values;
}

function farmResetForm() {
    document.getElementById('farmersForm').reset();
    document.getElementById('farmRecordId').value = '';
    document.getElementById('farmCancelEditBtn').classList.add('d-none');
    document.querySelector('#farmSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    farmClearFieldErrors();
    farmClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function farmHandleSubmit(e) {
    e.preventDefault();
    farmClearFormAlert();

    const values = farmCollectFormValues();
    const docInput = document.getElementById('farmLandDocument');
    const docFile = docInput.files && docInput.files[0] ? docInput.files[0] : null;

    if (!farmValidateForm(values, docFile)) {
        farmShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('farmRecordId').value;
    const payload = farmBuildPayload(values, docFile);

    farmSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(FARM_COLLECTION, editingId, payload);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            farmShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            farmResetForm();
        } else {
            record = await PocketBase.create(FARM_COLLECTION, payload);
            document.getElementById('farmSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('farmSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            farmResetForm();
        }
        farmLoadRecords();
    } catch (error) {
        console.error('Farmer registration save failed:', error);
        farmShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        farmSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function farmEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function farmFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function farmRenderRecords(records) {
    const body = document.getElementById('farmRecordsBody');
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
            <td>${farmEscapeHtml(record.name)}</td>
            <td>${farmEscapeHtml(record.land_area)} ஏக்கர்</td>
            <td>${farmEscapeHtml(record.crops_grown || '—')}</td>
            <td>${farmEscapeHtml(record.village)} / வார்டு ${farmEscapeHtml(record.ward)}</td>
            <td>${farmFormatDate(record)}</td>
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
        btn.addEventListener('click', () => farmEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => farmDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('farmStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let farmRecordsCache = [];

async function farmLoadRecords() {
    const body = document.getElementById('farmRecordsBody');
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
        const result = await PocketBase.list(FARM_COLLECTION, { sort: '-created', perPage: 50 });
        farmRecordsCache = (result && result.items) ? result.items : [];
        farmRenderRecords(farmRecordsCache);
    } catch (error) {
        console.error('Failed to load farmer registrations:', error);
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
function farmEditRecord(id) {
    const record = farmRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('farmRecordId').value = record.id;
    document.getElementById('farmName').value = record.name || '';
    document.getElementById('farmAge').value = record.age || '';
    document.getElementById('farmLandArea').value = record.land_area || '';
    document.getElementById('farmLandType').value = record.land_type || '';
    document.getElementById('farmPattaNumber').value = record.patta_number || '';
    document.getElementById('farmCrops').value = record.crops_grown || '';
    document.getElementById('farmIrrigation').value = record.irrigation_source || '';
    document.getElementById('farmPhone').value = record.phone || '';
    document.getElementById('farmVillage').value = record.village || '';
    document.getElementById('farmWard').value = record.ward || '';
    document.getElementById('farmRemarks').value = record.remarks || '';

    document.getElementById('farmCancelEditBtn').classList.remove('d-none');
    document.querySelector('#farmSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('farmForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function farmDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(FARM_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        farmLoadRecords();
    } catch (error) {
        console.error('Failed to delete farmer registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function farmInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(FARM_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`விவசாயிகள் பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            farmLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for farmer_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('farmersForm');
    if (!form) return;

    form.addEventListener('submit', farmHandleSubmit);
    document.getElementById('farmCancelEditBtn').addEventListener('click', farmResetForm);
    document.getElementById('farmPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });

    farmLoadRecords();
    farmInitRealtime();
});

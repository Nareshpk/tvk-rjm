/* ======================================================
   MEDICAL ASSISTANCE REGISTRATION MODULE (மருத்துவ உதவி பதிவு)
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "medical_assistance_registrations"
   Fields: name, age, disease_type, hospital_name, treatment_cost,
   medical_reports(file), phone, village, ward, remarks
====================================================== */

const MED_COLLECTION = 'medical_assistance_registrations';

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
function medShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('medFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function medClearFormAlert() {
    const alertBox = document.getElementById('medFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function medSetSubmitLoading(isLoading) {
    const btn = document.getElementById('medSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function medClearFieldErrors() {
    document.querySelectorAll('#medicalForm .form-control, #medicalForm select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function medSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function medValidateForm(values, reportsFile) {
    medClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        medSetFieldError('medName', 'medNameError', 'நோயாளியின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (values.age === '' || isNaN(age) || age < 0 || age > 120) {
        medSetFieldError('medAge', 'medAgeError', 'சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.disease_type) {
        medSetFieldError('medDiseaseType', 'medDiseaseTypeError', 'நோய் வகையை உள்ளிடவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        medSetFieldError('medPhone', 'medPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        medSetFieldError('medVillage', 'medVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        medSetFieldError('medWard', 'medWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (reportsFile) {
        const maxSize = 5 * 1024 * 1024;
        if (reportsFile.size > maxSize) {
            medSetFieldError('medReports', 'medReportsError', 'கோப்பு அளவு 5MB க்கு மேல் இருக்கக்கூடாது.');
            isValid = false;
        }
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function medCollectFormValues() {
    return {
        name: document.getElementById('medName').value.trim(),
        age: document.getElementById('medAge').value.trim(),
        disease_type: document.getElementById('medDiseaseType').value.trim(),
        hospital_name: document.getElementById('medHospitalName').value.trim(),
        treatment_cost: document.getElementById('medTreatmentCost').value.trim(),
        phone: document.getElementById('medPhone').value.trim(),
        village: document.getElementById('medVillage').value.trim(),
        ward: document.getElementById('medWard').value,
        remarks: document.getElementById('medRemarks').value.trim()
    };
}

function medBuildPayload(values, reportsFile) {
    if (reportsFile) {
        const formData = new FormData();
        Object.keys(values).forEach(key => formData.append(key, values[key]));
        formData.append('medical_reports', reportsFile);
        return formData;
    }
    return values;
}

function medResetForm() {
    document.getElementById('medicalForm').reset();
    document.getElementById('medRecordId').value = '';
    document.getElementById('medCancelEditBtn').classList.add('d-none');
    document.querySelector('#medSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    medClearFieldErrors();
    medClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function medHandleSubmit(e) {
    e.preventDefault();
    medClearFormAlert();

    const values = medCollectFormValues();
    const reportsInput = document.getElementById('medReports');
    const reportsFile = reportsInput.files && reportsInput.files[0] ? reportsInput.files[0] : null;

    if (!medValidateForm(values, reportsFile)) {
        medShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('medRecordId').value;
    const payload = medBuildPayload(values, reportsFile);

    medSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(MED_COLLECTION, editingId, payload);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            medShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            medResetForm();
        } else {
            record = await PocketBase.create(MED_COLLECTION, payload);
            document.getElementById('medSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('medSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            medResetForm();
        }
        medLoadRecords();
    } catch (error) {
        console.error('Medical assistance registration save failed:', error);
        medShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        medSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function medEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function medFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function medRenderRecords(records) {
    const body = document.getElementById('medRecordsBody');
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
            <td>${medEscapeHtml(record.name)}</td>
            <td>${medEscapeHtml(record.disease_type)}</td>
            <td>${record.treatment_cost ? '₹' + medEscapeHtml(record.treatment_cost) : '—'}</td>
            <td>${medEscapeHtml(record.village)} / வார்டு ${medEscapeHtml(record.ward)}</td>
            <td>${medFormatDate(record)}</td>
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
        btn.addEventListener('click', () => medEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => medDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('medStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let medRecordsCache = [];

async function medLoadRecords() {
    const body = document.getElementById('medRecordsBody');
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
        const result = await PocketBase.list(MED_COLLECTION, { sort: '-created', perPage: 50 });
        medRecordsCache = (result && result.items) ? result.items : [];
        medRenderRecords(medRecordsCache);
    } catch (error) {
        console.error('Failed to load medical assistance registrations:', error);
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
function medEditRecord(id) {
    const record = medRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('medRecordId').value = record.id;
    document.getElementById('medName').value = record.name || '';
    document.getElementById('medAge').value = record.age || '';
    document.getElementById('medDiseaseType').value = record.disease_type || '';
    document.getElementById('medHospitalName').value = record.hospital_name || '';
    document.getElementById('medTreatmentCost').value = record.treatment_cost || '';
    document.getElementById('medPhone').value = record.phone || '';
    document.getElementById('medVillage').value = record.village || '';
    document.getElementById('medWard').value = record.ward || '';
    document.getElementById('medRemarks').value = record.remarks || '';

    document.getElementById('medCancelEditBtn').classList.remove('d-none');
    document.querySelector('#medSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('medForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function medDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(MED_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        medLoadRecords();
    } catch (error) {
        console.error('Failed to delete medical assistance registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function medInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(MED_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`மருத்துவ உதவி பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            medLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for medical_assistance_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('medicalForm');
    if (!form) return;

    form.addEventListener('submit', medHandleSubmit);
    document.getElementById('medCancelEditBtn').addEventListener('click', medResetForm);
    document.getElementById('medPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });

    medLoadRecords();
    medInitRealtime();
});

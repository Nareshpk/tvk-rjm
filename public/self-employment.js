/* ======================================================
   SELF EMPLOYMENT REGISTRATION MODULE (சுயதொழில் பதிவு)
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "self_employment_registrations"
   Fields: name, age, business_type, investment_needed,
   existing_business, business_plan(file), phone, village, ward, remarks
====================================================== */

const SELF_COLLECTION = 'self_employment_registrations';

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
function selfShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('selfFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function selfClearFormAlert() {
    const alertBox = document.getElementById('selfFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function selfSetSubmitLoading(isLoading) {
    const btn = document.getElementById('selfSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function selfClearFieldErrors() {
    document.querySelectorAll('#selfEmploymentForm .form-control, #selfEmploymentForm select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function selfSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function selfValidateForm(values, planFile) {
    selfClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        selfSetFieldError('selfName', 'selfNameError', 'முழு பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (!values.age || isNaN(age) || age < 18 || age > 70) {
        selfSetFieldError('selfAge', 'selfAgeError', '18 முதல் 70 வரை சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.business_type) {
        selfSetFieldError('selfBusinessType', 'selfBusinessTypeError', 'தொழில் வகையை உள்ளிடவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        selfSetFieldError('selfPhone', 'selfPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        selfSetFieldError('selfVillage', 'selfVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        selfSetFieldError('selfWard', 'selfWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (planFile) {
        const maxSize = 5 * 1024 * 1024;
        if (planFile.size > maxSize) {
            selfSetFieldError('selfBusinessPlan', 'selfBusinessPlanError', 'கோப்பு அளவு 5MB க்கு மேல் இருக்கக்கூடாது.');
            isValid = false;
        }
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function selfCollectFormValues() {
    return {
        name: document.getElementById('selfName').value.trim(),
        age: document.getElementById('selfAge').value.trim(),
        existing_business: document.getElementById('selfExistingBusiness').value,
        business_type: document.getElementById('selfBusinessType').value.trim(),
        investment_needed: document.getElementById('selfInvestmentNeeded').value.trim(),
        phone: document.getElementById('selfPhone').value.trim(),
        village: document.getElementById('selfVillage').value.trim(),
        ward: document.getElementById('selfWard').value,
        remarks: document.getElementById('selfRemarks').value.trim()
    };
}

function selfBuildPayload(values, planFile) {
    if (planFile) {
        const formData = new FormData();
        Object.keys(values).forEach(key => formData.append(key, values[key]));
        formData.append('business_plan', planFile);
        return formData;
    }
    return values;
}

function selfResetForm() {
    document.getElementById('selfEmploymentForm').reset();
    document.getElementById('selfRecordId').value = '';
    document.getElementById('selfCancelEditBtn').classList.add('d-none');
    document.querySelector('#selfSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    selfClearFieldErrors();
    selfClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function selfHandleSubmit(e) {
    e.preventDefault();
    selfClearFormAlert();

    const values = selfCollectFormValues();
    const planInput = document.getElementById('selfBusinessPlan');
    const planFile = planInput.files && planInput.files[0] ? planInput.files[0] : null;

    if (!selfValidateForm(values, planFile)) {
        selfShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('selfRecordId').value;
    const payload = selfBuildPayload(values, planFile);

    selfSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(SELF_COLLECTION, editingId, payload);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            selfShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            selfResetForm();
        } else {
            record = await PocketBase.create(SELF_COLLECTION, payload);
            document.getElementById('selfSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('selfSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            selfResetForm();
        }
        selfLoadRecords();
    } catch (error) {
        console.error('Self employment registration save failed:', error);
        selfShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        selfSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function selfEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function selfFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function selfRenderRecords(records) {
    const body = document.getElementById('selfRecordsBody');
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
            <td>${selfEscapeHtml(record.name)}</td>
            <td>${selfEscapeHtml(record.business_type)}</td>
            <td>${record.investment_needed ? '₹' + selfEscapeHtml(record.investment_needed) : '—'}</td>
            <td>${selfEscapeHtml(record.village)} / வார்டு ${selfEscapeHtml(record.ward)}</td>
            <td>${selfFormatDate(record)}</td>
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
        btn.addEventListener('click', () => selfEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => selfDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('selfStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let selfRecordsCache = [];

async function selfLoadRecords() {
    const body = document.getElementById('selfRecordsBody');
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
        const result = await PocketBase.list(SELF_COLLECTION, { sort: '-created', perPage: 50 });
        selfRecordsCache = (result && result.items) ? result.items : [];
        selfRenderRecords(selfRecordsCache);
    } catch (error) {
        console.error('Failed to load self employment registrations:', error);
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
function selfEditRecord(id) {
    const record = selfRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('selfRecordId').value = record.id;
    document.getElementById('selfName').value = record.name || '';
    document.getElementById('selfAge').value = record.age || '';
    document.getElementById('selfExistingBusiness').value = record.existing_business || 'இல்லை';
    document.getElementById('selfBusinessType').value = record.business_type || '';
    document.getElementById('selfInvestmentNeeded').value = record.investment_needed || '';
    document.getElementById('selfPhone').value = record.phone || '';
    document.getElementById('selfVillage').value = record.village || '';
    document.getElementById('selfWard').value = record.ward || '';
    document.getElementById('selfRemarks').value = record.remarks || '';

    document.getElementById('selfCancelEditBtn').classList.remove('d-none');
    document.querySelector('#selfSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('selfForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function selfDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(SELF_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        selfLoadRecords();
    } catch (error) {
        console.error('Failed to delete self employment registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function selfInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(SELF_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`சுயதொழில் பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            selfLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for self_employment_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('selfEmploymentForm');
    if (!form) return;

    form.addEventListener('submit', selfHandleSubmit);
    document.getElementById('selfCancelEditBtn').addEventListener('click', selfResetForm);
    document.getElementById('selfPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });

    selfLoadRecords();
    selfInitRealtime();
});

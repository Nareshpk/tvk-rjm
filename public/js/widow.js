/* ======================================================
   WIDOW WELFARE REGISTRATION MODULE (விதவை நல பதிவு)
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "widow_welfare_registrations"
   Fields: name, age, husband_name, children_count, income_source,
   death_certificate(file), phone, village, ward, remarks
====================================================== */

const WID_COLLECTION = 'widow_welfare_registrations';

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
function widShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('widFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function widClearFormAlert() {
    const alertBox = document.getElementById('widFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function widSetSubmitLoading(isLoading) {
    const btn = document.getElementById('widSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function widClearFieldErrors() {
    document.querySelectorAll('#widowForm .form-control, #widowForm select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function widSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function widValidateForm(values, certFile) {
    widClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        widSetFieldError('widName', 'widNameError', 'முழு பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (!values.age || isNaN(age) || age < 18 || age > 100) {
        widSetFieldError('widAge', 'widAgeError', '18 முதல் 100 வரை சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.husband_name) {
        widSetFieldError('widHusbandName', 'widHusbandNameError', 'கணவரின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        widSetFieldError('widPhone', 'widPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        widSetFieldError('widVillage', 'widVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        widSetFieldError('widWard', 'widWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (certFile) {
        const maxSize = 5 * 1024 * 1024;
        if (certFile.size > maxSize) {
            widSetFieldError('widDeathCertificate', 'widDeathCertificateError', 'கோப்பு அளவு 5MB க்கு மேல் இருக்கக்கூடாது.');
            isValid = false;
        }
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function widCollectFormValues() {
    return {
        name: document.getElementById('widName').value.trim(),
        age: document.getElementById('widAge').value.trim(),
        husband_name: document.getElementById('widHusbandName').value.trim(),
        children_count: document.getElementById('widChildrenCount').value.trim(),
        income_source: document.getElementById('widIncomeSource').value.trim(),
        phone: document.getElementById('widPhone').value.trim(),
        village: document.getElementById('widVillage').value.trim(),
        ward: document.getElementById('widWard').value,
        remarks: document.getElementById('widRemarks').value.trim()
    };
}

function widBuildPayload(values, certFile) {
    if (certFile) {
        const formData = new FormData();
        Object.keys(values).forEach(key => formData.append(key, values[key]));
        formData.append('death_certificate', certFile);
        return formData;
    }
    return values;
}

function widResetForm() {
    document.getElementById('widowForm').reset();
    document.getElementById('widRecordId').value = '';
    document.getElementById('widCancelEditBtn').classList.add('d-none');
    document.querySelector('#widSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    widClearFieldErrors();
    widClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function widHandleSubmit(e) {
    e.preventDefault();
    widClearFormAlert();

    const values = widCollectFormValues();
    const certInput = document.getElementById('widDeathCertificate');
    const certFile = certInput.files && certInput.files[0] ? certInput.files[0] : null;

    if (!widValidateForm(values, certFile)) {
        widShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('widRecordId').value;
    const payload = widBuildPayload(values, certFile);

    widSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(WID_COLLECTION, editingId, payload);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            widShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            widResetForm();
        } else {
            record = await PocketBase.create(WID_COLLECTION, payload);
            document.getElementById('widSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('widSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            widResetForm();
        }
        widLoadRecords();
    } catch (error) {
        console.error('Widow welfare registration save failed:', error);
        widShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        widSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function widEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function widFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function widRenderRecords(records) {
    const body = document.getElementById('widRecordsBody');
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
            <td>${widEscapeHtml(record.name)}</td>
            <td>${widEscapeHtml(record.age)}</td>
            <td>${widEscapeHtml(record.children_count || '0')}</td>
            <td>${widEscapeHtml(record.village)} / வார்டு ${widEscapeHtml(record.ward)}</td>
            <td>${widFormatDate(record)}</td>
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
        btn.addEventListener('click', () => widEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => widDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('widStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let widRecordsCache = [];

async function widLoadRecords() {
    const body = document.getElementById('widRecordsBody');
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
        const result = await PocketBase.list(WID_COLLECTION, { sort: '-created', perPage: 50 });
        widRecordsCache = (result && result.items) ? result.items : [];
        widRenderRecords(widRecordsCache);
    } catch (error) {
        console.error('Failed to load widow welfare registrations:', error);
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
function widEditRecord(id) {
    const record = widRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('widRecordId').value = record.id;
    document.getElementById('widName').value = record.name || '';
    document.getElementById('widAge').value = record.age || '';
    document.getElementById('widChildrenCount').value = record.children_count || '';
    document.getElementById('widHusbandName').value = record.husband_name || '';
    document.getElementById('widIncomeSource').value = record.income_source || '';
    document.getElementById('widPhone').value = record.phone || '';
    document.getElementById('widVillage').value = record.village || '';
    document.getElementById('widWard').value = record.ward || '';
    document.getElementById('widRemarks').value = record.remarks || '';

    document.getElementById('widCancelEditBtn').classList.remove('d-none');
    document.querySelector('#widSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('widForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function widDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(WID_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        widLoadRecords();
    } catch (error) {
        console.error('Failed to delete widow welfare registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function widInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(WID_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`விதவை நல பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            widLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for widow_welfare_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('widowForm');
    if (!form) return;

    form.addEventListener('submit', widHandleSubmit);
    document.getElementById('widCancelEditBtn').addEventListener('click', widResetForm);
    document.getElementById('widPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });

    widLoadRecords();
    widInitRealtime();
});

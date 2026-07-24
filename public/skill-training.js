/* ======================================================
   SKILL TRAINING REGISTRATION MODULE (திறன் மேம்பாட்டு பதிவு)
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "skill_training_registrations"
   Fields: name, age, education, interested_skill, preferred_timing,
   phone, village, ward, remarks
====================================================== */

const SKT_COLLECTION = 'skill_training_registrations';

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
function sktShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('sktFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function sktClearFormAlert() {
    const alertBox = document.getElementById('sktFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function sktSetSubmitLoading(isLoading) {
    const btn = document.getElementById('sktSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function sktClearFieldErrors() {
    document.querySelectorAll('#skillTrainingForm .form-control, #skillTrainingForm select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function sktSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function sktValidateForm(values) {
    sktClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        sktSetFieldError('sktName', 'sktNameError', 'முழு பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (!values.age || isNaN(age) || age < 15 || age > 60) {
        sktSetFieldError('sktAge', 'sktAgeError', '15 முதல் 60 வரை சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.education) {
        sktSetFieldError('sktEducation', 'sktEducationError', 'கல்வி தகுதியை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!values.interested_skill) {
        sktSetFieldError('sktInterestedSkill', 'sktInterestedSkillError', 'ஆர்வமுள்ள திறனை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        sktSetFieldError('sktPhone', 'sktPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        sktSetFieldError('sktVillage', 'sktVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        sktSetFieldError('sktWard', 'sktWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function sktCollectFormValues() {
    return {
        name: document.getElementById('sktName').value.trim(),
        age: document.getElementById('sktAge').value.trim(),
        education: document.getElementById('sktEducation').value,
        interested_skill: document.getElementById('sktInterestedSkill').value,
        preferred_timing: document.getElementById('sktPreferredTiming').value,
        phone: document.getElementById('sktPhone').value.trim(),
        village: document.getElementById('sktVillage').value.trim(),
        ward: document.getElementById('sktWard').value,
        remarks: document.getElementById('sktRemarks').value.trim()
    };
}

function sktResetForm() {
    document.getElementById('skillTrainingForm').reset();
    document.getElementById('sktRecordId').value = '';
    document.getElementById('sktCancelEditBtn').classList.add('d-none');
    document.querySelector('#sktSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    sktClearFieldErrors();
    sktClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function sktHandleSubmit(e) {
    e.preventDefault();
    sktClearFormAlert();

    const values = sktCollectFormValues();

    if (!sktValidateForm(values)) {
        sktShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('sktRecordId').value;

    sktSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(SKT_COLLECTION, editingId, values);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            sktShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            sktResetForm();
        } else {
            record = await PocketBase.create(SKT_COLLECTION, values);
            document.getElementById('sktSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('sktSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            sktResetForm();
        }
        sktLoadRecords();
    } catch (error) {
        console.error('Skill training registration save failed:', error);
        sktShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        sktSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function sktEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function sktFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function sktRenderRecords(records) {
    const body = document.getElementById('sktRecordsBody');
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
            <td>${sktEscapeHtml(record.name)}</td>
            <td>${sktEscapeHtml(record.interested_skill || '—')}</td>
            <td>${sktEscapeHtml(record.preferred_timing || '—')}</td>
            <td>${sktEscapeHtml(record.village)} / வார்டு ${sktEscapeHtml(record.ward)}</td>
            <td>${sktFormatDate(record)}</td>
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
        btn.addEventListener('click', () => sktEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => sktDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('sktStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let sktRecordsCache = [];

async function sktLoadRecords() {
    const body = document.getElementById('sktRecordsBody');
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
        const result = await PocketBase.list(SKT_COLLECTION, { sort: '-created', perPage: 50 });
        sktRecordsCache = (result && result.items) ? result.items : [];
        sktRenderRecords(sktRecordsCache);
    } catch (error) {
        console.error('Failed to load skill training registrations:', error);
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
function sktEditRecord(id) {
    const record = sktRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('sktRecordId').value = record.id;
    document.getElementById('sktName').value = record.name || '';
    document.getElementById('sktAge').value = record.age || '';
    document.getElementById('sktEducation').value = record.education || '';
    document.getElementById('sktInterestedSkill').value = record.interested_skill || '';
    document.getElementById('sktPreferredTiming').value = record.preferred_timing || 'காலை';
    document.getElementById('sktPhone').value = record.phone || '';
    document.getElementById('sktVillage').value = record.village || '';
    document.getElementById('sktWard').value = record.ward || '';
    document.getElementById('sktRemarks').value = record.remarks || '';

    document.getElementById('sktCancelEditBtn').classList.remove('d-none');
    document.querySelector('#sktSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('sktForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function sktDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(SKT_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        sktLoadRecords();
    } catch (error) {
        console.error('Failed to delete skill training registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function sktInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(SKT_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`திறன் மேம்பாட்டு பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            sktLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for skill_training_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('skillTrainingForm');
    if (!form) return;

    form.addEventListener('submit', sktHandleSubmit);
    document.getElementById('sktCancelEditBtn').addEventListener('click', sktResetForm);
    document.getElementById('sktPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });

    sktLoadRecords();
    sktInitRealtime();
});

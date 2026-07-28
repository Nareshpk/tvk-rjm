/* ======================================================
   EMPLOYMENT REGISTRATION MODULE (வேலைவாய்ப்பு பதிவு)
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "employment_registrations"
   Fields: name, age, gender, education, experience, skills,
   expected_job, expected_salary, resume(file), phone, village,
   ward, remarks
====================================================== */

const EMP_COLLECTION = 'employment_registration';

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
function empShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('empFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function empClearFormAlert() {
    const alertBox = document.getElementById('empFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function empSetSubmitLoading(isLoading) {
    const btn = document.getElementById('empSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function empClearFieldErrors() {
    document.querySelectorAll('#employmentForm .form-control, #employmentForm select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function empSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function empValidateForm(values, resumeFile) {
    empClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        empSetFieldError('empName', 'empNameError', 'முழு பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (!values.age || isNaN(age) || age < 15 || age > 65) {
        empSetFieldError('empAge', 'empAgeError', '15 முதல் 65 வரை சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.gender) {
        empSetFieldError('empGender', 'empGenderError', 'பாலினத்தை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!values.education) {
        empSetFieldError('empEducation', 'empEducationError', 'கல்வி தகுதியை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        empSetFieldError('empPhone', 'empPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        empSetFieldError('empVillage', 'empVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        empSetFieldError('empWard', 'empWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (resumeFile) {
        const maxSize = 5 * 1024 * 1024;
        if (resumeFile.size > maxSize) {
            empSetFieldError('empResume', 'empResumeError', 'கோப்பு அளவு 5MB க்கு மேல் இருக்கக்கூடாது.');
            isValid = false;
        }
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function empCollectFormValues() {
    return {
        name: document.getElementById('empName').value.trim(),
        age: document.getElementById('empAge').value.trim(),
        gender: document.getElementById('empGender').value,
        education: document.getElementById('empEducation').value,
        experience: document.getElementById('empExperience').value.trim(),
        skills: document.getElementById('empSkills').value.trim(),
        expected_job: document.getElementById('empExpectedJob').value.trim(),
        expected_salary: document.getElementById('empExpectedSalary').value.trim(),
        expected_current_job: document.getElementById('empCurrentJob').value.trim(),
        expected_current_salary: document.getElementById('empCurrentSalary').value.trim(),
        phone: document.getElementById('empPhone').value.trim(),
        village: document.getElementById('empVillage').value.trim(),
        ward: document.getElementById('empWard').value,
        remarks: document.getElementById('empRemarks').value.trim()
    };
}

function empBuildPayload(values, resumeFile) {
    if (resumeFile) {
        const formData = new FormData();
        Object.keys(values).forEach(key => formData.append(key, values[key]));
        formData.append('resume', resumeFile);
        return formData;
    }
    return values;
}

function empResetForm() {
    document.getElementById('employmentForm').reset();
    document.getElementById('empRecordId').value = '';
    document.getElementById('empCancelEditBtn').classList.add('d-none');
    document.querySelector('#empSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    empClearFieldErrors();
    empClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function empHandleSubmit(e) {
    e.preventDefault();
    empClearFormAlert();

    const values = empCollectFormValues();
    const resumeInput = document.getElementById('empResume');
    const resumeFile = resumeInput.files && resumeInput.files[0] ? resumeInput.files[0] : null;

    if (!empValidateForm(values, resumeFile)) {
        empShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('empRecordId').value;
    const payload = empBuildPayload(values, resumeFile);

    empSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(EMP_COLLECTION, editingId, payload);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            empShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            empResetForm();
        } else {
            record = await PocketBase.create(EMP_COLLECTION, payload);
            document.getElementById('empSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('empSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            empResetForm();
        }
        empLoadRecords();
    } catch (error) {
        console.error('Employment registration save failed:', error);
        empShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        empSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function empEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function empFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function empRenderRecords(records) {
    const body = document.getElementById('empRecordsBody');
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
            <td>${empEscapeHtml(record.name)}</td>
            <td>${empEscapeHtml(record.age)}</td>
            <td>${empEscapeHtml(record.expected_job || '—')}</td>
            <td>${empEscapeHtml(record.village)} / வார்டு ${empEscapeHtml(record.ward)}</td>
            <td>${empFormatDate(record)}</td>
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
        btn.addEventListener('click', () => empEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => empDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('empStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let empRecordsCache = [];

async function empLoadRecords() {
    const body = document.getElementById('empRecordsBody');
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
        const result = await PocketBase.list(EMP_COLLECTION, { perPage: 50 });
        empRecordsCache = (result && result.items) ? result.items : [];
        empRenderRecords(empRecordsCache);
    } catch (error) {
        console.error('Failed to load employment registrations:', error);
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
function empEditRecord(id) {
    const record = empRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('empRecordId').value = record.id;
    document.getElementById('empName').value = record.name || '';
    document.getElementById('empAge').value = record.age || '';
    document.getElementById('empGender').value = record.gender || '';
    document.getElementById('empEducation').value = record.education || '';
    document.getElementById('empExperience').value = record.experience || '';
    document.getElementById('empSkills').value = record.skills || '';
    document.getElementById('empCurrentJob').value = record.expected_current_job || '';
    document.getElementById('empCurrentSalary').value = record.expected_current_salary || '';
    document.getElementById('empExpectedJob').value = record.expected_job || '';
    document.getElementById('empExpectedSalary').value = record.expected_salary || '';
    document.getElementById('empPhone').value = record.phone || '';
    document.getElementById('empVillage').value = record.village || '';
    document.getElementById('empWard').value = record.ward || '';
    document.getElementById('empRemarks').value = record.remarks || '';

    document.getElementById('empCancelEditBtn').classList.remove('d-none');
    document.querySelector('#empSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('empForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function empDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(EMP_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        empLoadRecords();
    } catch (error) {
        console.error('Failed to delete employment registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function empInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(EMP_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`வேலைவாய்ப்பு பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            empLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for employment_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('employmentForm');
    if (!form) return;

    form.addEventListener('submit', empHandleSubmit);
    document.getElementById('empCancelEditBtn').addEventListener('click', empResetForm);
    document.getElementById('empPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });

    empLoadRecords();
    empInitRealtime();
});

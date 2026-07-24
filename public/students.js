/* ======================================================
   STUDENT REGISTRATION MODULE (மாணவர் பதிவு)
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "student_registrations"
   Fields: name, age, gender, school_college, class_course,
   scholarship_needed, family_income, marksheet(file), phone,
   village, ward, remarks
====================================================== */

const STD_COLLECTION = 'student_registrations';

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
function stdShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('stdFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function stdClearFormAlert() {
    const alertBox = document.getElementById('stdFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function stdSetSubmitLoading(isLoading) {
    const btn = document.getElementById('stdSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function stdClearFieldErrors() {
    document.querySelectorAll('#studentsForm .form-control, #studentsForm select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function stdSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function stdValidateForm(values, marksheetFile) {
    stdClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        stdSetFieldError('stdName', 'stdNameError', 'மாணவரின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (!values.age || isNaN(age) || age < 5 || age > 30) {
        stdSetFieldError('stdAge', 'stdAgeError', '5 முதல் 30 வரை சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.gender) {
        stdSetFieldError('stdGender', 'stdGenderError', 'பாலினத்தை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!values.school_college) {
        stdSetFieldError('stdSchool', 'stdSchoolError', 'பள்ளி / கல்லூரி பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.class_course) {
        stdSetFieldError('stdClass', 'stdClassError', 'வகுப்பு / படிப்பை உள்ளிடவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        stdSetFieldError('stdPhone', 'stdPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        stdSetFieldError('stdVillage', 'stdVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        stdSetFieldError('stdWard', 'stdWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (marksheetFile) {
        const maxSize = 5 * 1024 * 1024;
        if (marksheetFile.size > maxSize) {
            stdSetFieldError('stdMarksheet', 'stdMarksheetError', 'கோப்பு அளவு 5MB க்கு மேல் இருக்கக்கூடாது.');
            isValid = false;
        }
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function stdCollectFormValues() {
    return {
        name: document.getElementById('stdName').value.trim(),
        age: document.getElementById('stdAge').value.trim(),
        gender: document.getElementById('stdGender').value,
        school_college: document.getElementById('stdSchool').value.trim(),
        class_course: document.getElementById('stdClass').value.trim(),
        scholarship_needed: document.getElementById('stdScholarship').value,
        family_income: document.getElementById('stdFamilyIncome').value.trim(),
        phone: document.getElementById('stdPhone').value.trim(),
        village: document.getElementById('stdVillage').value.trim(),
        ward: document.getElementById('stdWard').value,
        remarks: document.getElementById('stdRemarks').value.trim()
    };
}

function stdBuildPayload(values, marksheetFile) {
    if (marksheetFile) {
        const formData = new FormData();
        Object.keys(values).forEach(key => formData.append(key, values[key]));
        formData.append('marksheet', marksheetFile);
        return formData;
    }
    return values;
}

function stdResetForm() {
    document.getElementById('studentsForm').reset();
    document.getElementById('stdRecordId').value = '';
    document.getElementById('stdCancelEditBtn').classList.add('d-none');
    document.querySelector('#stdSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    stdClearFieldErrors();
    stdClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function stdHandleSubmit(e) {
    e.preventDefault();
    stdClearFormAlert();

    const values = stdCollectFormValues();
    const marksheetInput = document.getElementById('stdMarksheet');
    const marksheetFile = marksheetInput.files && marksheetInput.files[0] ? marksheetInput.files[0] : null;

    if (!stdValidateForm(values, marksheetFile)) {
        stdShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('stdRecordId').value;
    const payload = stdBuildPayload(values, marksheetFile);

    stdSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(STD_COLLECTION, editingId, payload);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            stdShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            stdResetForm();
        } else {
            record = await PocketBase.create(STD_COLLECTION, payload);
            document.getElementById('stdSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('stdSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            stdResetForm();
        }
        stdLoadRecords();
    } catch (error) {
        console.error('Student registration save failed:', error);
        stdShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        stdSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function stdEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function stdFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function stdRenderRecords(records) {
    const body = document.getElementById('stdRecordsBody');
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
            <td>${stdEscapeHtml(record.name)}</td>
            <td>${stdEscapeHtml(record.class_course)}</td>
            <td>${stdEscapeHtml(record.school_college)}</td>
            <td>${stdEscapeHtml(record.village)} / வார்டு ${stdEscapeHtml(record.ward)}</td>
            <td>${stdFormatDate(record)}</td>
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
        btn.addEventListener('click', () => stdEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => stdDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('stdStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let stdRecordsCache = [];

async function stdLoadRecords() {
    const body = document.getElementById('stdRecordsBody');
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
        const result = await PocketBase.list(STD_COLLECTION, { sort: '-created', perPage: 50 });
        stdRecordsCache = (result && result.items) ? result.items : [];
        stdRenderRecords(stdRecordsCache);
    } catch (error) {
        console.error('Failed to load student registrations:', error);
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
function stdEditRecord(id) {
    const record = stdRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('stdRecordId').value = record.id;
    document.getElementById('stdName').value = record.name || '';
    document.getElementById('stdAge').value = record.age || '';
    document.getElementById('stdGender').value = record.gender || '';
    document.getElementById('stdSchool').value = record.school_college || '';
    document.getElementById('stdClass').value = record.class_course || '';
    document.getElementById('stdScholarship').value = record.scholarship_needed || 'ஆம்';
    document.getElementById('stdFamilyIncome').value = record.family_income || '';
    document.getElementById('stdPhone').value = record.phone || '';
    document.getElementById('stdVillage').value = record.village || '';
    document.getElementById('stdWard').value = record.ward || '';
    document.getElementById('stdRemarks').value = record.remarks || '';

    document.getElementById('stdCancelEditBtn').classList.remove('d-none');
    document.querySelector('#stdSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('stdForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function stdDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(STD_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        stdLoadRecords();
    } catch (error) {
        console.error('Failed to delete student registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function stdInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(STD_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`மாணவர் பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            stdLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for student_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('studentsForm');
    if (!form) return;

    form.addEventListener('submit', stdHandleSubmit);
    document.getElementById('stdCancelEditBtn').addEventListener('click', stdResetForm);
    document.getElementById('stdPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });

    stdLoadRecords();
    stdInitRealtime();
});

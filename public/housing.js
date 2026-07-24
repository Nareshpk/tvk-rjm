/* ======================================================
   HOUSING REGISTRATION MODULE (வீட்டு வசதி பதிவு)
   Depends on js/pocketbase.js loading first, which provides:
   - window.PocketBase.{list,getOne,create,update,delete,fileUrl}
   - a top-level `pb` (real PocketBase SDK instance) usable here
     for realtime .subscribe(), shared via classic-script scope.

   Expected PocketBase collection: "housing_registrations"
   Fields: name, age, house_type, land_ownership, family_members,
   monthly_income, house_photo(file), phone, village, ward, remarks
====================================================== */

const HOU_COLLECTION = 'housing_registrations';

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
function houShowFormAlert(message, type = 'success') {
    const alertBox = document.getElementById('houFormAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `module-form-alert show ${type === 'success' ? 'alert-success-style' : 'alert-error-style'}`;
}

function houClearFormAlert() {
    const alertBox = document.getElementById('houFormAlert');
    if (!alertBox) return;
    alertBox.className = 'module-form-alert';
    alertBox.textContent = '';
}

/* ------------------------------------------------------
   Loading Spinner (submit button)
------------------------------------------------------ */
function houSetSubmitLoading(isLoading) {
    const btn = document.getElementById('houSubmitBtn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
}

/* ------------------------------------------------------
   Validation
------------------------------------------------------ */
function houClearFieldErrors() {
    document.querySelectorAll('#housingForm .form-control, #housingForm select').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

function houSetFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (field) field.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
}

function houValidateForm(values, photoFile) {
    houClearFieldErrors();
    let isValid = true;

    if (!values.name) {
        houSetFieldError('houName', 'houNameError', 'முழு பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    const age = Number(values.age);
    if (!values.age || isNaN(age) || age < 18 || age > 100) {
        houSetFieldError('houAge', 'houAgeError', '18 முதல் 100 வரை சரியான வயதை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.house_type) {
        houSetFieldError('houHouseType', 'houHouseTypeError', 'வீட்டு வகையை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!values.land_ownership) {
        houSetFieldError('houLandOwnership', 'houLandOwnershipError', 'நில உரிமையை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (!/^[0-9]{10}$/.test(values.phone)) {
        houSetFieldError('houPhone', 'houPhoneError', '10 இலக்க சரியான மொபைல் எண்ணை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.village) {
        houSetFieldError('houVillage', 'houVillageError', 'கிராமத்தின் பெயரை உள்ளிடவும்.');
        isValid = false;
    }

    if (!values.ward) {
        houSetFieldError('houWard', 'houWardError', 'வார்டு எண்ணை தேர்வு செய்யவும்.');
        isValid = false;
    }

    if (photoFile) {
        const maxSize = 5 * 1024 * 1024;
        if (photoFile.size > maxSize) {
            houSetFieldError('houPhoto', 'houPhotoError', 'கோப்பு அளவு 5MB க்கு மேல் இருக்கக்கூடாது.');
            isValid = false;
        }
    }

    return isValid;
}

/* ------------------------------------------------------
   Collect Form Values
------------------------------------------------------ */
function houCollectFormValues() {
    return {
        name: document.getElementById('houName').value.trim(),
        age: document.getElementById('houAge').value.trim(),
        family_members: document.getElementById('houFamilyMembers').value.trim(),
        house_type: document.getElementById('houHouseType').value,
        land_ownership: document.getElementById('houLandOwnership').value,
        monthly_income: document.getElementById('houMonthlyIncome').value.trim(),
        phone: document.getElementById('houPhone').value.trim(),
        village: document.getElementById('houVillage').value.trim(),
        ward: document.getElementById('houWard').value,
        remarks: document.getElementById('houRemarks').value.trim()
    };
}

function houBuildPayload(values, photoFile) {
    if (photoFile) {
        const formData = new FormData();
        Object.keys(values).forEach(key => formData.append(key, values[key]));
        formData.append('house_photo', photoFile);
        return formData;
    }
    return values;
}

function houResetForm() {
    document.getElementById('housingForm').reset();
    document.getElementById('houRecordId').value = '';
    document.getElementById('houCancelEditBtn').classList.add('d-none');
    document.querySelector('#houSubmitBtn .btn-label').textContent = 'பதிவு செய்ய';
    houClearFieldErrors();
    houClearFormAlert();
}

/* ------------------------------------------------------
   Create / Update Record
------------------------------------------------------ */
async function houHandleSubmit(e) {
    e.preventDefault();
    houClearFormAlert();

    const values = houCollectFormValues();
    const photoInput = document.getElementById('houPhoto');
    const photoFile = photoInput.files && photoInput.files[0] ? photoInput.files[0] : null;

    if (!houValidateForm(values, photoFile)) {
        houShowFormAlert('தயவுசெய்து படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.', 'error');
        return;
    }

    const editingId = document.getElementById('houRecordId').value;
    const payload = houBuildPayload(values, photoFile);

    houSetSubmitLoading(true);
    try {
        let record;
        if (editingId) {
            record = await PocketBase.update(HOU_COLLECTION, editingId, payload);
            moduleShowToast('பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', 'success');
            houShowFormAlert('பதிவு புதுப்பிக்கப்பட்டது.', 'success');
            houResetForm();
        } else {
            record = await PocketBase.create(HOU_COLLECTION, payload);
            document.getElementById('houSuccessId').textContent = record && record.id ? record.id.slice(-8).toUpperCase() : '-';
            const modalEl = document.getElementById('houSuccessModal');
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
            moduleShowToast('பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது.', 'success');
            houResetForm();
        }
        houLoadRecords();
    } catch (error) {
        console.error('Housing registration save failed:', error);
        houShowFormAlert('பதிவு சேமிக்கப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', 'error');
        moduleShowToast('பிழை: பதிவு செய்ய முடியவில்லை.', 'error');
    } finally {
        houSetSubmitLoading(false);
    }
}

/* ------------------------------------------------------
   Get Records / Render List
------------------------------------------------------ */
function houEscapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function houFormatDate(record) {
    const raw = record.created;
    if (!raw) return '—';
    try {
        return new Date(raw).toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (err) {
        return '—';
    }
}

function houRenderRecords(records) {
    const body = document.getElementById('houRecordsBody');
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
            <td>${houEscapeHtml(record.name)}</td>
            <td>${houEscapeHtml(record.house_type || '—')}</td>
            <td>${houEscapeHtml(record.land_ownership || '—')}</td>
            <td>${houEscapeHtml(record.village)} / வார்டு ${houEscapeHtml(record.ward)}</td>
            <td>${houFormatDate(record)}</td>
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
        btn.addEventListener('click', () => houEditRecord(btn.getAttribute('data-id')));
    });
    body.querySelectorAll('.btn-delete-row').forEach(btn => {
        btn.addEventListener('click', () => houDeleteRecord(btn.getAttribute('data-id')));
    });

    const countEl = document.getElementById('houStatTotal');
    if (countEl) countEl.textContent = records.length;
}

let houRecordsCache = [];

async function houLoadRecords() {
    const body = document.getElementById('houRecordsBody');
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
        const result = await PocketBase.list(HOU_COLLECTION, { sort: '-created', perPage: 50 });
        houRecordsCache = (result && result.items) ? result.items : [];
        houRenderRecords(houRecordsCache);
    } catch (error) {
        console.error('Failed to load housing registrations:', error);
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
function houEditRecord(id) {
    const record = houRecordsCache.find(r => r.id === id);
    if (!record) return;

    document.getElementById('houRecordId').value = record.id;
    document.getElementById('houName').value = record.name || '';
    document.getElementById('houAge').value = record.age || '';
    document.getElementById('houFamilyMembers').value = record.family_members || '';
    document.getElementById('houHouseType').value = record.house_type || '';
    document.getElementById('houLandOwnership').value = record.land_ownership || '';
    document.getElementById('houMonthlyIncome').value = record.monthly_income || '';
    document.getElementById('houPhone').value = record.phone || '';
    document.getElementById('houVillage').value = record.village || '';
    document.getElementById('houWard').value = record.ward || '';
    document.getElementById('houRemarks').value = record.remarks || '';

    document.getElementById('houCancelEditBtn').classList.remove('d-none');
    document.querySelector('#houSubmitBtn .btn-label').textContent = 'பதிவை புதுப்பிக்க';
    document.getElementById('houForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function houDeleteRecord(id) {
    if (!confirm('இந்த பதிவை நீக்க விரும்புகிறீர்களா?')) return;

    try {
        await PocketBase.delete(HOU_COLLECTION, id);
        moduleShowToast('பதிவு நீக்கப்பட்டது.', 'success');
        houLoadRecords();
    } catch (error) {
        console.error('Failed to delete housing registration:', error);
        moduleShowToast('பதிவை நீக்க முடியவில்லை.', 'error');
    }
}

/* ------------------------------------------------------
   Realtime Subscription
------------------------------------------------------ */
function houInitRealtime() {
    if (typeof pb === 'undefined' || !pb.collection) return;

    try {
        pb.collection(HOU_COLLECTION).subscribe('*', (e) => {
            moduleShowToast(`வீட்டு வசதி பதிவு ${e.action === 'create' ? 'சேர்க்கப்பட்டது' : e.action === 'update' ? 'புதுப்பிக்கப்பட்டது' : 'நீக்கப்பட்டது'}.`, 'info');
            houLoadRecords();
        });
    } catch (error) {
        console.error('Realtime subscription failed for housing_registrations:', error);
    }
}

/* ------------------------------------------------------
   Init
------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('housingForm');
    if (!form) return;

    form.addEventListener('submit', houHandleSubmit);
    document.getElementById('houCancelEditBtn').addEventListener('click', houResetForm);
    document.getElementById('houPhone').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 10);
    });

    houLoadRecords();
    houInitRealtime();
});

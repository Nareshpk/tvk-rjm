/* ======================================================
   STATUS SECTION JAVASCRIPT
====================================================== */

import { db } from "./firebase.js";
import {
    collection,
    limit,
    onSnapshot,
    orderBy,
    query
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

function formatDate(value) {
    if (!value) return "—";
    if (value.toDate) {
        return value.toDate().toLocaleString("ta-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    }
    return value;
}

function getCategoryLabel(value) {
    const labels = {
        water: "குடிநீர்",
        light: "தெருவிளக்கு",
        road: "சாலை",
        drainage: "சாக்கடை",
        others: "இதர"
    };
    return labels[value] || value || "—";
}

function getPhotoCell(data) {
    if (data.photoUrl) {
        return `
            <div class="d-flex align-items-center gap-2">
                <a href="${data.photoUrl}" target="_blank" rel="noopener noreferrer">
                    <img src="${data.photoUrl}" alt="Complaint photo" class="rounded border" style="width: 72px; height: 72px; object-fit: cover;">
                </a>
                <small class="text-muted">பார்க்க</small>
            </div>
        `;
    }

    if (data.photoName) {
        return `<span class="text-muted small">${data.photoName}</span>`;
    }

    return `<span class="text-muted">—</span>`;
}

document.addEventListener("DOMContentLoaded", function () {
    const trackBtn = document.getElementById("trackBtn");
    const trackingBox = document.getElementById("trackingResultBox");
    const grievanceTableBody = document.getElementById("grievanceTableBody");

    if (trackBtn) {
        trackBtn.addEventListener("click", function () {
            const inputVal = document.getElementById("complaintIdInput").value.trim();
            if (!inputVal) {
                alert("தயவுசெய்து சரியான மனு எண்ணை உள்ளிடவும்!");
                return;
            }

            document.getElementById("resID").textContent = inputVal;
            document.getElementById("resName").textContent = "பொதுமக்கள் (குடிமகன்)";

            const step2 = document.getElementById("step2");
            const step2Icon = document.getElementById("step2Icon");
            const step3 = document.getElementById("step3");
            const step3Icon = document.getElementById("step3Icon");
            const step3Title = document.getElementById("step3Title");
            const step3Desc = document.getElementById("step3Desc");
            const statusBadge = document.getElementById("resStatusBadge");

            if (inputVal.toLowerCase().includes("comp")) {
                statusBadge.className = "badge bg-success text-white px-3 py-2 rounded-pill shadow-sm fs-8 fw-bold";
                statusBadge.textContent = "Completed";
                step2.className = "timeline-step finished d-flex align-items-start mb-4 position-relative";
                step2Icon.className = "step-icon shadow-sm rounded-circle d-flex align-items-center justify-content-center text-white bg-success";
                step2Icon.innerHTML = '<i class="fa-solid fa-check"></i>';
                step3.className = "timeline-step finished d-flex align-items-start position-relative";
                step3Icon.className = "step-icon shadow-sm rounded-circle d-flex align-items-center justify-content-center text-white bg-success";
                step3Icon.innerHTML = '<i class="fa-solid fa-check"></i>';
                step3Title.className = "fw-bold mb-0 text-dark";
                step3Desc.className = "fs-7 text-secondary mb-0";
            } else {
                statusBadge.className = "badge bg-warning text-dark px-3 py-2 rounded-pill shadow-sm fs-8 fw-bold";
                statusBadge.textContent = "In Progress";
                step2.className = "timeline-step finished d-flex align-items-start mb-4 position-relative";
                step2Icon.className = "step-icon shadow-sm rounded-circle d-flex align-items-center justify-content-center text-white bg-warning";
                step2Icon.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
                step3.className = "timeline-step pending d-flex align-items-start position-relative";
                step3Icon.className = "step-icon shadow-sm rounded-circle d-flex align-items-center justify-content-center text-secondary bg-light";
                step3Icon.innerHTML = '<i class="fa-solid fa-circle"></i>';
                step3Title.className = "fw-bold mb-0 text-muted";
                step3Desc.className = "fs-7 text-muted mb-0";
            }
            trackingBox.classList.remove("d-none");
            trackingBox.scrollIntoView({ behavior: "smooth", block: "center" });
        });
    }

    if (grievanceTableBody) {
        const grievancesQuery = query(
            collection(db, "grievances"),
            orderBy("createdAt", "desc"),
            limit(10)
        );

        onSnapshot(grievancesQuery, (snapshot) => {
            if (snapshot.empty) {
                grievanceTableBody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">எந்த மனுக்களும் இன்னும் பதிவாகவில்லை.</td></tr>';
                return;
            }

            grievanceTableBody.innerHTML = snapshot.docs.map((doc) => {
                const data = doc.data();
                return `
                    <tr>
                        <td><span class="fw-semibold text-danger">${data.complaintId || "—"}</span></td>
                        <td>${data.name || "—"}</td>
                        <td>${getCategoryLabel(data.category)}</td>
                        <td><span class="badge bg-light text-dark">${data.status || "Pending"}</span></td>
                        <td>${data.village || "—"}</td>
                        <td>${getPhotoCell(data)}</td>
                        <td>${formatDate(data.createdAt)}</td>
                    </tr>
                `;
            }).join("");
        }, (error) => {
            console.error("Failed to load grievances:", error);
            grievanceTableBody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">பட்டியலை ஏற்ற முடியவில்லை.</td></tr>';
        });
    }
});

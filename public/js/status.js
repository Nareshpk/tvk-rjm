/* ======================================================
   STATUS SECTION JAVASCRIPT
====================================================== */

document.addEventListener("DOMContentLoaded", function () {
    
    // Complaint Status Tracker Functionality
    const trackBtn = document.getElementById("trackBtn");
    const trackingBox = document.getElementById("trackingResultBox");
    
    if (trackBtn) {
        trackBtn.addEventListener("click", function () {
            const inputVal = document.getElementById("complaintIdInput").value.trim();
            if (!inputVal) {
                alert("தயவுசெய்து சரியான மனு எண்ணை உள்ளிடவும்!");
                return;
            }

            document.getElementById("resID").textContent = inputVal;
            document.getElementById("resName").textContent = "பொதுமக்கள் (குடிமகன்)";
            
            // Random visual data sequencing rules simulator
            const step2 = document.getElementById("step2");
            const step2Icon = document.getElementById("step2Icon");
            const step3 = document.getElementById("step3");
            const step3Icon = document.getElementById("step3Icon");
            const step3Title = document.getElementById("step3Title");
            const step3Desc = document.getElementById("step3Desc");
            const statusBadge = document.getElementById("resStatusBadge");

            if (inputVal.toLowerCase().includes("comp")) {
                // Completed Status Mock Profile Injection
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
                // Default Processing Pending Profile Injection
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
});

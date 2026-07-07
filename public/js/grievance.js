/* ======================================================
   GRIEVANCE SECTION JAVASCRIPT
====================================================== */

import { db } from "./firebase.js";
import {
    addDoc,
    collection,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", function () {
    const grievanceForm = document.getElementById("grievanceForm");

    if (grievanceForm) {
        grievanceForm.addEventListener("submit", async function (e) {
            e.preventDefault();

            if (!grievanceForm.checkValidity()) {
                e.stopPropagation();
                grievanceForm.classList.add("was-validated");
                return;
            }

            try {
                const complaintId = "TVK-" + Math.floor(10000 + Math.random() * 90000);
                const photoInput = document.getElementById("gPhoto");
                const photoName = photoInput && photoInput.files && photoInput.files[0] ? photoInput.files[0].name : "";

                await addDoc(collection(db, "grievances"), {
                    complaintId,
                    name: document.getElementById("gName").value.trim(),
                    mobile: document.getElementById("gMobile").value.trim(),
                    village: document.getElementById("gVillage").value,
                    wardNumber: document.getElementById("gWard").value,
                    category: document.getElementById("gCategory").value,
                    priority: document.querySelector('input[name="priority"]:checked').value,
                    description: document.getElementById("gDesc").value.trim(),
                    location: document.getElementById("gLocation").value.trim(),
                    photoName,
                    status: "Pending",
                    createdAt: serverTimestamp()
                });

                alert(`மனு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது!\n\nஉங்கள் மனு எண்: ${complaintId}\n(இந்த எண்ணைக் கொண்டு தங்கள் மனுவின் நிலையை அறிந்து கொள்ளலாம்)`);

                const complaintIdInput = document.getElementById("complaintIdInput");
                if (complaintIdInput) {
                    complaintIdInput.value = complaintId;
                }

                grievanceForm.reset();
                grievanceForm.classList.remove("was-validated");
            } catch (error) {
                console.error("Failed to save grievance to Firebase:", error);
                const message = error?.message || "";
                alert(`மனு சமர்ப்பிக்க முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.${message ? `\n\n${message}` : ""}`);
            }
        });
    }
});

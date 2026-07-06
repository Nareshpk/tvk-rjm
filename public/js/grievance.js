/* ======================================================
   GRIEVANCE SECTION JAVASCRIPT
====================================================== */

document.addEventListener("DOMContentLoaded", function () {
    
    // JavaScript Form Field Validation Engine (Bootstrap Driven)
    const grievanceForm = document.getElementById("grievanceForm");
    if (grievanceForm) {
        grievanceForm.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!grievanceForm.checkValidity()) {
                e.stopPropagation();
                grievanceForm.classList.add("was-validated");
            } else {
                // Generate arbitrary mock grievance identifier tracking codes
                const mockID = "TVK-" + Math.floor(10000 + Math.random() * 90000);
                alert(`மனு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது!\n\nஉங்கள் மனு எண்: ${mockID}\n(இந்த எண்ணைக் கொண்டு தங்கள் மனுவின் நிலையை அறிந்து கொள்ளலாம்)`);
                
                // Auto inject freshly generated mock data back into layout state space
                document.getElementById("complaintIdInput").value = mockID;
                grievanceForm.reset();
                grievanceForm.classList.remove("was-validated");
            }
        });
    }
});

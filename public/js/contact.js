/* ======================================================
   CONTACT SECTION JAVASCRIPT
====================================================== */

document.addEventListener("componentsLoaded", function () {
    
    // Contact Form Validation
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!contactForm.checkValidity()) {
                e.stopPropagation();
                contactForm.classList.add("was-validated");
            } else {
                alert("உங்கள் கருத்து வெற்றிகரமாக அனுப்பப்பட்டது! நாங்கள் விரைவில் தொடர்பு கொள்வோம்.");
                contactForm.reset();
                contactForm.classList.remove("was-validated");
            }
        });
    }
});

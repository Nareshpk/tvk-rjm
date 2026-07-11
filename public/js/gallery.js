/* ======================================================
   GALLERY SECTION JAVASCRIPT
====================================================== */

document.addEventListener("componentsLoaded", function () {
    
    // Lightbox Functional Controls & Card Category Filter System
    const filterButtons = document.querySelectorAll(".filter-btn");
    const galleryItems = document.querySelectorAll(".gallery-item");
    const lightbox = document.getElementById("customLightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const closeLightbox = document.getElementById("closeLightbox");

    if (filterButtons.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener("click", function () {
                filterButtons.forEach(b => b.classList.remove("active"));
                this.classList.add("active");
                const filterValue = this.getAttribute("data-filter");

                galleryItems.forEach(item => {
                    if (filterValue === "all" || item.getAttribute("data-category") === filterValue) {
                        item.classList.remove("d-none");
                    } else {
                        item.classList.add("d-none");
                    }
                });
            });
        });
    }

    if (galleryItems.length > 0) {
        galleryItems.forEach(item => {
            item.addEventListener("click", function () {
                const imgSrc = this.querySelector("img").getAttribute("src");
                lightboxImg.setAttribute("src", imgSrc);
                lightbox.classList.remove("d-none");
            });
        });
    }

    if(closeLightbox) {
        closeLightbox.addEventListener("click", () => lightbox.classList.add("d-none"));
        lightbox.addEventListener("click", function(e) { if(e.target === lightbox) lightbox.classList.add("d-none"); });
    }
});

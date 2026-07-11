/* ======================================================
   TESTIMONIALS SECTION JAVASCRIPT
====================================================== */

document.addEventListener("componentsLoaded", function () {
    
    // Testimonial Swiper Initialization
    if (typeof Swiper !== "undefined") {
        new Swiper(".testimonialSwiper", {
            slidesPerView: 1,
            spaceBetween: 20,
            autoplay: { delay: 3500, disableOnInteraction: false },
            pagination: { el: ".swiper-pagination", clickable: true },
            breakpoints: {
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 }
            }
        });
    }
});

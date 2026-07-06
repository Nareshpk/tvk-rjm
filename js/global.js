/* ======================================================
   GLOBAL JAVASCRIPT
====================================================== */

document.addEventListener("DOMContentLoaded", function () {
    
    // Preloader Close Sequence
    const preloader = document.getElementById("preloader");
    if (preloader) {
        window.addEventListener("load", function () {
            preloader.style.opacity = "0";
            setTimeout(() => preloader.style.display = "none", 500);
        });
        // Backup release trigger if window load state delays
        setTimeout(() => { if(preloader.style.display !== "none") preloader.style.display = "none"; }, 2500);
    }

    // Theme Toggle Manager (Dark / Light Engine)
    const themeToggleBtn = document.getElementById("themeToggle");
    const currentStoredTheme = localStorage.getItem("theme") || "light";
    document.documentElement.setAttribute("data-theme", currentStoredTheme);
    updateThemeIcon(currentStoredTheme);

    themeToggleBtn.addEventListener("click", function () {
        let activeTheme = document.documentElement.getAttribute("data-theme");
        let targetTheme = (activeTheme === "light") ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", targetTheme);
        localStorage.setItem("theme", targetTheme);
        updateThemeIcon(targetTheme);
    });

    function updateThemeIcon(theme) {
        const icon = themeToggleBtn.querySelector("i");
        if (theme === "dark") {
            icon.className = "fa-solid fa-sun text-warning";
        } else {
            icon.className = "fa-solid fa-moon text-dark";
        }
    }

    // Back To Top Operations
    const backToTopBtn = document.getElementById("backToTop");
    window.addEventListener("scroll", function () {
        if (window.scrollY > 500) {
            backToTopBtn.classList.replace("d-none", "d-flex");
        } else {
            backToTopBtn.classList.replace("d-flex", "d-none");
        }
    });
    backToTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    // Vendor Plugin Initializations (AOS)
    if (typeof AOS !== "undefined") {
        AOS.init({ duration: 800, once: true, offset: 100 });
    }
});

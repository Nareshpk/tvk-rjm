/* ======================================================
   GLOBAL JAVASCRIPT
====================================================== */

const translations = {
    ta: {
        "announcement.badge": "அறிவிப்பு",
        "announcement.text": "ஊராட்சிக்குட்பட்ட பகுதிகளில் புதிய குடிநீர் குழாய்கள் அமைக்கும் பணிகள் மற்றும் தெருவிளக்கு பராமரிப்பு பணிகள் தீவிரமாக நடைபெற்று வருகின்றன. பொதுமக்கள் தங்கள் குறைகளை குறை பதிவு படிவத்தில் சமர்ப்பிக்கலாம்.",
        "nav.home": "முகப்பு",
        "nav.about": "எங்களை பற்றி",
        "nav.projects": "திட்டங்கள்",
        "nav.grievance": "மக்கள் குறைகள்",
        "nav.status": "மனு நிலை அறிதல்",
        "nav.news": "செய்திகள்",
        "nav.gallery": "புகைப்படங்கள்",
        "nav.team": "குழு",
        "nav.contact": "தொடர்புக்கு",
        "nav.complaint": "குறை பதிவு",
        "nav.themeTitle": "கருப்பொருள் மாற்று",
        "hero.titleMain": "தமிழக வெற்றிக் கழகம்",
        "hero.titleSub": "இராஜேந்திரம் ஊராட்சி",
        "hero.ctaComplaint": "குறையை பதிவு செய்ய",
        "hero.ctaProjects": "வளர்ச்சி திட்டங்கள்",
        "hero.stats.resolve": "குறைகள் தீர்வு",
        "hero.stats.projects": "வளர்ச்சி திட்டங்கள்",
        "hero.stats.population": "மக்கள் தொகை",
        "hero.stats.villages": "கிராமங்கள்",
        "about.title": "எங்களை பற்றி",
        "about.description": "இராஜேந்திரம் ஊராட்சியின் நிலையான மற்றும் வெளிப்படையான மாற்று கட்டமைப்பு",
        "projects.title": "வளர்ச்சி திட்டங்கள்",
        "projects.description": "நமது ஊராட்சியில் மேற்கொள்ளப்பட்டு வரும் உள்கட்டமைப்பு மற்றும் மேம்பாட்டு பணிகள்",
        "grievance.title": "மக்கள் குறைகள் தீர்ப்பு படிவம்",
        "grievance.description": "தங்களின் குறைகளை இங்கு சமர்ப்பிக்கவும். 48 மணி நேரத்திற்குள் உரிய நடவடிக்கை எடுக்கப்படும்.",
        "grievance.submit": "மனு சமர்ப்பி",
        "status.title": "மனு நிலை அறிதல்",
        "status.description": "தங்களின் மனு எண்ணை கொண்டு தற்போதைய நிலையை நிகழ்நேரத்தில் கண்காணிக்கலாம்",
        "status.placeholder": "மனு எண் (எ.கா: TVK-84920)",
        "status.button": "தேடு",
        "news.title": "சமீபத்திய செய்திகள்",
        "news.description": "ஊராட்சி சார்ந்த முக்கிய அறிவிப்புகள் மற்றும் நிகழ்வுகளின் செய்தித் தொகுப்புகள்",
        "footer.quickLinks": "விரைவு இணைப்புகள்"
    },
    en: {
        "announcement.badge": "Announcement",
        "announcement.text": "New water pipeline works and streetlight maintenance activities are being carried out actively across the village areas. Citizens can submit their complaints through the grievance form.",
        "nav.home": "Home",
        "nav.about": "About Us",
        "nav.projects": "Projects",
        "nav.grievance": "Grievances",
        "nav.status": "Status",
        "nav.news": "News",
        "nav.gallery": "Gallery",
        "nav.team": "Team",
        "nav.contact": "Contact",
        "nav.complaint": "File Complaint",
        "nav.themeTitle": "Toggle Theme",
        "hero.titleMain": "TVK Rajendram",
        "hero.titleSub": "Village Panchayat",
        "hero.ctaComplaint": "File a Complaint",
        "hero.ctaProjects": "Development Projects",
        "hero.stats.resolve": "Complaints Resolved",
        "hero.stats.projects": "Development Projects",
        "hero.stats.population": "Population",
        "hero.stats.villages": "Villages",
        "about.title": "About Us",
        "about.description": "A sustainable and transparent governance model for Rajendram Panchayat",
        "projects.title": "Development Projects",
        "projects.description": "Infrastructure and development activities being carried out in our panchayat",
        "grievance.title": "Public Grievance Form",
        "grievance.description": "Submit your grievances here. Appropriate action will be taken within 48 hours.",
        "grievance.submit": "Submit Complaint",
        "status.title": "Complaint Status",
        "status.description": "Track the current status of your complaint using your complaint number",
        "status.placeholder": "Complaint number (e.g. TVK-84920)",
        "status.button": "Search",
        "news.title": "Latest News",
        "news.description": "Important announcements and updates from the panchayat",
        "footer.quickLinks": "Quick Links"
    }
};

function applyTranslations(lang = 'ta') {
    document.documentElement.lang = lang === 'en' ? 'en' : 'ta';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) {
            el.textContent = translations[lang][key];
        }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[lang] && translations[lang][key]) {
            el.setAttribute('placeholder', translations[lang][key]);
        }
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
        const key = el.getAttribute('data-i18n-title');
        if (translations[lang] && translations[lang][key]) {
            el.setAttribute('title', translations[lang][key]);
        }
    });
    document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
        const isActive = btn.getAttribute('data-lang-toggle') === lang;
        btn.classList.toggle('btn-danger', isActive);
        btn.classList.toggle('btn-outline-dark', !isActive);
    });
}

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
});

// Everything below depends on elements that live inside the fetch-loaded
// components (navbar, footer, etc.), so it must wait until the loader has
// injected them rather than firing on the native DOMContentLoaded event.
document.addEventListener("componentsLoaded", function () {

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

    document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const selectedLang = btn.getAttribute('data-lang-toggle');
            localStorage.setItem('siteLang', selectedLang);
            applyTranslations(selectedLang);
        });
    });

    const initialLang = localStorage.getItem('siteLang') || 'ta';
    applyTranslations(initialLang);

    // Vendor Plugin Initializations (AOS)
    if (typeof AOS !== "undefined") {
        AOS.init({ duration: 800, once: true, offset: 100 });
    }
});

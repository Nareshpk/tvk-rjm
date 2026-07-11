/* ======================================================
   COMPONENT LOADER
   Fetches each section's HTML from /components and injects it
   into its placeholder, in document order, then signals the
   rest of the app that the page is ready via "componentsLoaded".
====================================================== */

const components = [
    { id: "navbar-placeholder", src: "components/navbar.html" },
    { id: "hero-placeholder", src: "components/hero.html" },
    { id: "about-placeholder", src: "components/about.html" },
    { id: "projects-placeholder", src: "components/projects.html" },
    { id: "grievance-placeholder", src: "components/grievance.html" },
    { id: "news-placeholder", src: "components/news.html" },
    { id: "gallery-placeholder", src: "components/gallery.html" },
    { id: "team-placeholder", src: "components/team.html" },
    { id: "testimonials-placeholder", src: "components/testimonials.html" },
    { id: "faq-placeholder", src: "components/faq.html" },
    { id: "contact-placeholder", src: "components/contact.html" },
    { id: "footer-placeholder", src: "components/footer.html" }
];

async function loadComponents() {
    for (const { id, src } of components) {
        const target = document.getElementById(id);
        if (!target) continue;
        const response = await fetch(src);
        target.innerHTML = await response.text();
    }

    document.dispatchEvent(new Event("componentsLoaded"));

    // Bootstrap's ScrollSpy auto-inits on window "load" via its data-api,
    // but #mainNavbar only exists after the fetch above completes, so it
    // has to be instantiated manually here.
    if (typeof bootstrap !== "undefined") {
        new bootstrap.ScrollSpy(document.body, {
            target: "#mainNavbar",
            offset: 100
        });
    }
}

loadComponents();

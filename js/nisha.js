
/* =========================================
   LOCALLOOP - NISHA JAVASCRIPT
   EXPERIENCES PAGE
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       1. EXPERIENCES CATEGORY FILTERS
    ===================================== */

    const experienceButtons = document.querySelectorAll(
        ".experience-filter"
    );

    const experienceCards = document.querySelectorAll(
        ".experience-card"
    );

    const experienceEmpty = document.getElementById(
        "experienceEmpty"
    );

    // Stop if this page does not contain experience elements.
    if (!experienceButtons.length || !experienceCards.length) {
        return;
    }

    // Normalize text for reliable matching.
    function normalize(value) {
        return String(value || "").trim().toLowerCase();
    }

    // Filter experience cards.
    function filterExperiences(selectedCategory) {

        const category = normalize(selectedCategory) || "all";
        let visibleCount = 0;

        experienceButtons.forEach(button => {
            const buttonCategory = normalize(button.dataset.filter);

            const isActive = buttonCategory === category;

            button.classList.toggle("active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        experienceCards.forEach(card => {

            const cardCategory = normalize(card.dataset.category);

            const matchesCategory =
                category === "all" ||
                cardCategory === category;

            card.style.display = matchesCategory ? "" : "none";
            card.hidden = !matchesCategory;

            if (matchesCategory) {
                visibleCount++;
            }
        });

        // Display the empty message when no cards match.
        if (experienceEmpty) {
            experienceEmpty.style.display =
                visibleCount === 0 ? "block" : "none";

            experienceEmpty.setAttribute(
                "aria-hidden",
                String(visibleCount !== 0)
            );
        }
    }

    // Attach click events to filter buttons.
    experienceButtons.forEach(button => {

        button.addEventListener("click", () => {
            filterExperiences(button.dataset.filter);
        });

    });

    // Load the default active filter.
    const activeButton = document.querySelector(
        ".experience-filter.active"
    );

    filterExperiences(
        activeButton ? activeButton.dataset.filter : "all"
    );

});

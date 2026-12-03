
/* =========================================
   LOCALLOOP - SHIVTEJA JAVASCRIPT
   HOMESTAYS & LOCAL GUIDES
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       HOMESTAYS SEARCH AND FILTER
    ===================================== */

    const staySearch = document.getElementById("staySearch");
    const stayFilter = document.getElementById("stayFilter");
    const stayGrid = document.getElementById("stayGrid");
    const stayNoResults = document.getElementById("stayNoResults");

    function filterHomestays() {

        if (!stayGrid) return;

        const cards = stayGrid.querySelectorAll(".stay-card");

        const searchText = staySearch
            ? staySearch.value.trim().toLowerCase()
            : "";

        const selectedLocation = stayFilter
            ? stayFilter.value.toLowerCase()
            : "all";

        let visibleCount = 0;

        cards.forEach(card => {

            const cardText = card.textContent.toLowerCase();
            const location = (
                card.dataset.location || ""
            ).toLowerCase();

            const matchesSearch = cardText.includes(searchText);

            const matchesLocation =
                selectedLocation === "all" ||
                location === selectedLocation;

            const shouldShow = matchesSearch && matchesLocation;

            card.style.display = shouldShow ? "" : "none";

            if (shouldShow) {
                visibleCount++;
            }
        });

        if (stayNoResults) {
            stayNoResults.style.display =
                visibleCount === 0 ? "block" : "none";
        }
    }

    if (staySearch) {
        staySearch.addEventListener("input", filterHomestays);
    }

    if (stayFilter) {
        stayFilter.addEventListener("change", filterHomestays);
    }

    filterHomestays();


    /* =====================================
       LOCAL GUIDES SEARCH AND FILTER
    ===================================== */

    const guideSearch = document.getElementById("guideSearch");
    const guideFilter = document.getElementById("guideFilter");
    const guideGrid = document.getElementById("guideGrid");
    const guideNoResults = document.getElementById("guideNoResults");

    function filterGuides() {

        if (!guideGrid) return;

        const cards = guideGrid.querySelectorAll(".guide-card");

        const searchText = guideSearch
            ? guideSearch.value.trim().toLowerCase()
            : "";

        const selectedSpeciality = guideFilter
            ? guideFilter.value.toLowerCase()
            : "all";

        let visibleCount = 0;

        cards.forEach(card => {

            const cardText = card.textContent.toLowerCase();
            const speciality = (
                card.dataset.speciality || ""
            ).toLowerCase();

            const matchesSearch = cardText.includes(searchText);

            const matchesSpeciality =
                selectedSpeciality === "all" ||
                speciality === selectedSpeciality;

            const shouldShow = matchesSearch && matchesSpeciality;

            card.style.display = shouldShow ? "" : "none";

            if (shouldShow) {
                visibleCount++;
            }
        });

        if (guideNoResults) {
            guideNoResults.style.display =
                visibleCount === 0 ? "block" : "none";
        }
    }

    if (guideSearch) {
        guideSearch.addEventListener("input", filterGuides);
    }

    if (guideFilter) {
        guideFilter.addEventListener("change", filterGuides);
    }

    filterGuides();

});

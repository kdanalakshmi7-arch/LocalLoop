
/* =========================================
   LOCALLOOP - DHANALAKSHMI JAVASCRIPT
   HOMEPAGE & PUBLIC DESTINATIONS

   Features:
   1. Preserve original destination cards as fallback
   2. Load admin-managed destinations
   3. Update existing cards without duplicates
   4. Remove admin-deleted destinations
   5. Add newly created destinations
   6. Search destinations
   7. Filter by category
   8. Filter by locality
   9. Validate destination records
   10. Open destination details
   11. Open map locations
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const STORAGE_KEY = "localloopDestinationsV1";

    const destinationGrid = document.getElementById("destinationGrid");

    /* =====================================
       1. HELPER FUNCTIONS
    ===================================== */

    function normalize(value) {
        return String(value ?? "")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, " ");
    }

    function normalizeCategory(value) {
        return normalize(value).replace(/[\s_-]+/g, "");
    }

    function slugify(value) {
        return normalize(value)
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
    }

    function createElement(tag, className = "", text = "") {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== "") {
            element.textContent = text;
        }

        return element;
    }

    function getCoordinate(value, minimum, maximum) {

        if (
            value === null ||
            value === undefined ||
            String(value).trim() === ""
        ) {
            return null;
        }

        const number = Number(value);

        if (
            !Number.isFinite(number) ||
            number < minimum ||
            number > maximum
        ) {
            return null;
        }

        return number;
    }

    function normalizeLocality(value) {

        const locality = normalize(value);

        if (
            locality.includes("kodagu") ||
            locality.includes("coorg") ||
            locality.includes("madikeri")
        ) {
            return "kodagu";
        }

        if (
            locality.includes("chikkamagaluru") ||
            locality.includes("chikmagalur")
        ) {
            return "chikkamagaluru";
        }

        if (
            locality.includes("hampi") ||
            locality.includes("vijayanagara")
        ) {
            return "vijayanagara";
        }

        if (
            locality.includes("mysuru") ||
            locality.includes("mysore")
        ) {
            return "mysuru";
        }

        if (
            locality.includes("gokarna") ||
            locality.includes("uttara-kannada") ||
            locality.includes("uttara kannada")
        ) {
            return "uttara-kannada";
        }

        if (
            locality.includes("shivamogga") ||
            locality.includes("jog falls") ||
            locality.includes("sagara")
        ) {
            return "shivamogga";
        }

        return slugify(locality);
    }

    function getValidRecord(record) {

        if (
            !record ||
            typeof record !== "object" ||
            Array.isArray(record)
        ) {
            return null;
        }

        const id = String(record.id ?? "").trim();
        const name = String(record.name ?? "").trim();
        const category = String(record.category ?? "").trim();
        const locality = String(record.locality ?? "").trim();
        const description = String(record.description ?? "").trim();

        const latitude = getCoordinate(
            record.latitude ?? record.lat,
            -90,
            90
        );

        const longitude = getCoordinate(
            record.longitude ?? record.lng,
            -180,
            180
        );

        if (
            !id ||
            !name ||
            !category ||
            !locality ||
            !description ||
            latitude === null ||
            longitude === null
        ) {
            return null;
        }

        return {
            ...record,
            id,
            name,
            category,
            locality,
            description,
            latitude,
            longitude
        };
    }

    /* =====================================
       2. DETAILS PAGE LINK
    ===================================== */

    function createDetailsLink(id) {

        const link = createElement(
            "a",
            "destination-details-link",
            "View Details →"
        );

        link.href =
            `destination-details.html?id=${encodeURIComponent(id)}`;

        return link;
    }

    function addDetailsLink(card, id) {

        const detailsContainer =
            card.querySelector(".place-details") || card;

        let link = detailsContainer.querySelector(
            ".destination-details-link"
        );

        if (!link) {
            link = createDetailsLink(id);
            detailsContainer.appendChild(link);
        }

        link.href =
            `destination-details.html?id=${encodeURIComponent(id)}`;
    }

    /* =====================================
       3. FIND EXISTING DESTINATION CARD
    ===================================== */

    function findExistingCard(record) {

        if (!destinationGrid) return null;

        const cards = destinationGrid.querySelectorAll(
            ".place-card, .destination-card"
        );

        return Array.from(cards).find(card => {

            const cardId =
                card.dataset.id ||
                card.dataset.mapId ||
                "";

            const cardName =
                card.dataset.name ||
                card.querySelector("h3")?.textContent ||
                "";

            return (
                normalize(cardId) === normalize(record.id) ||
                normalize(cardName) === normalize(record.name)
            );

        }) || null;
    }

    /* =====================================
       4. UPDATE VISITOR INFORMATION
    ===================================== */

    function updateVisitorInformation(card, record) {

        const detailsContainer =
            card.querySelector(".place-details") || card;

        let more = card.querySelector(".place-more");

        if (!more) {
            more = createElement("details", "place-more");
            detailsContainer.appendChild(more);
        }

        more.replaceChildren();

        more.appendChild(
            createElement(
                "summary",
                "",
                "View Visitor Information"
            )
        );

        const information = [
            ["Best time to visit", record.bestTime],
            ["Popular attractions", record.attractions],
            ["Visitor tip", record.tip],
            ["Locality", record.locality]
        ];

        information.forEach(([label, value]) => {

            if (!String(value ?? "").trim()) return;

            more.appendChild(
                createElement("p", "", `${label}: ${value}`)
            );

        });

        more.appendChild(
            createElement(
                "p",
                "",
                `Coordinates: ${record.latitude.toFixed(4)}, ${record.longitude.toFixed(4)}`
            )
        );

        const mapLink = document.createElement("a");

        mapLink.href =
            `https://www.openstreetmap.org/?mlat=${record.latitude}` +
            `&mlon=${record.longitude}` +
            `#map=12/${record.latitude}/${record.longitude}`;

        mapLink.target = "_blank";
        mapLink.rel = "noopener noreferrer";
        mapLink.textContent = "View location on map ↗";

        more.appendChild(mapLink);
    }

    /* =====================================
       5. UPDATE EXISTING DESTINATION CARD
    ===================================== */

    function updateExistingCard(card, record) {

        card.dataset.id = record.id;
        card.dataset.mapId = record.id;
        card.dataset.name = normalize(record.name);
        card.dataset.category = normalizeCategory(record.category);
        card.dataset.locality = normalizeLocality(record.locality);
        card.dataset.lat = record.latitude;
        card.dataset.lng = record.longitude;

        const heading = card.querySelector("h3");

        if (heading) {
            heading.textContent = record.name;
        }

        const location = card.querySelector(".place-location");

        if (location) {
            location.textContent =
                `${record.locality}, KARNATAKA`;
        }

        const description = card.querySelector(
            ".place-details > p:not(.place-location)"
        );

        if (description) {
            description.textContent = record.description;
        }

        const categoryLabel = card.querySelector(".place-category");

        if (categoryLabel) {
            categoryLabel.textContent = record.category;
        }

        updateVisitorInformation(card, record);

        addDetailsLink(card, record.id);

        // Keep the map navigation link available.
        let exploreLink = card.querySelector(".place-link");

        if (!exploreLink) {

            exploreLink = createElement(
                "a",
                "place-link",
                "Explore on Map →"
            );

            const detailsContainer =
                card.querySelector(".place-details") || card;

            detailsContainer.appendChild(exploreLink);
        }

        exploreLink.href = "#destinationMap";
    }

    /* =====================================
       6. CREATE NEW ADMIN DESTINATION CARD
    ===================================== */

    function createAdminCard(record) {

        const card = createElement("article", "place-card");

        card.dataset.id = record.id;
        card.dataset.mapId = record.id;
        card.dataset.name = normalize(record.name);
        card.dataset.category = normalizeCategory(record.category);
        card.dataset.locality = normalizeLocality(record.locality);
        card.dataset.lat = record.latitude;
        card.dataset.lng = record.longitude;

        const image = createElement(
            "div",
            "place-image admin-place-image"
        );

        image.appendChild(
            createElement(
                "span",
                "place-category",
                record.category
            )
        );

        const details = createElement("div", "place-details");

        details.appendChild(
            createElement(
                "p",
                "place-location",
                `${record.locality}, KARNATAKA`
            )
        );

        details.appendChild(
            createElement("h3", "", record.name)
        );

        details.appendChild(
            createElement("p", "", record.description)
        );

        card.append(image, details);

        updateVisitorInformation(card, record);

        details.appendChild(createDetailsLink(record.id));

        const exploreLink = createElement(
            "a",
            "place-link",
            "Explore on Map →"
        );

        exploreLink.href = "#destinationMap";

        details.appendChild(exploreLink);

        return card;
    }

    /* =====================================
       7. LOAD ADMIN DESTINATIONS

       If storage does not exist, preserve
       the original static destination cards.

       If valid admin storage exists, it is
       the authoritative destination list.
    ===================================== */

    function loadAdminDestinations() {

        if (!destinationGrid) return;

        let stored;

        try {
            stored = localStorage.getItem(STORAGE_KEY);
        } catch (error) {

            console.error(
                "LocalLoop: Unable to access destination storage.",
                error
            );

            return;
        }

        // No admin data yet: retain original cards.
        if (stored === null) {
            return;
        }

        let savedRecords;

        try {

            savedRecords = JSON.parse(stored);

            if (!Array.isArray(savedRecords)) {
                console.warn(
                    "LocalLoop: Admin destination data is not a valid list."
                );
                return;
            }

        } catch (error) {

            console.error(
                "LocalLoop: Saved destination data could not be read.",
                error
            );

            return;
        }

        const validRecords = savedRecords
            .map(getValidRecord)
            .filter(Boolean);

        // Remove static cards that no longer exist
        // in the authoritative admin destination list.
        const existingCards = Array.from(
            destinationGrid.querySelectorAll(
                ".place-card, .destination-card"
            )
        );

        existingCards.forEach(card => {

            const cardId =
                card.dataset.id ||
                card.dataset.mapId ||
                "";

            const cardName =
                card.dataset.name ||
                card.querySelector("h3")?.textContent ||
                "";

            const stillExists = validRecords.some(record => {

                return (
                    normalize(record.id) === normalize(cardId) ||
                    normalize(record.name) === normalize(cardName)
                );

            });

            if (!stillExists) {
                card.remove();
            }

        });

        // Update matching cards or create new ones.
        validRecords.forEach(record => {

            const existingCard = findExistingCard(record);

            if (existingCard) {

                updateExistingCard(existingCard, record);

            } else {

                destinationGrid.appendChild(
                    createAdminCard(record)
                );

            }

        });

        console.info(
            `LocalLoop: Loaded ${validRecords.length} admin destination records.`
        );
    }

    /* =====================================
       8. ADD DETAILS LINKS TO STATIC CARDS
    ===================================== */

    function addStaticDestinationLinks() {

        if (!destinationGrid) return;

        const cards = destinationGrid.querySelectorAll(
            ".place-card, .destination-card"
        );

        cards.forEach(card => {

            const id =
                card.dataset.id ||
                card.dataset.mapId ||
                "";

            const name =
                card.dataset.name ||
                card.querySelector("h3")?.textContent ||
                "";

            const finalId = id || slugify(name);

            if (!finalId) return;

            addDetailsLink(card, finalId);
        });
    }

    /* =====================================
       9. VALIDATE DESTINATION CARDS
    ===================================== */

    function validateDestinationCards() {

        if (!destinationGrid) return;

        const cards = destinationGrid.querySelectorAll(
            ".place-card, .destination-card"
        );

        cards.forEach((card, index) => {

            const name =
                card.querySelector("h3")?.textContent.trim();

            const category = card.dataset.category;

            const description = card.querySelector(
                ".place-details > p:not(.place-location)"
            );

            if (
                !name ||
                !category ||
                !description?.textContent.trim()
            ) {
                console.warn(
                    `LocalLoop: Destination card ${index + 1} has incomplete information.`
                );
            }

        });
    }

    /* =====================================
       10. SEARCH AND FILTER ELEMENTS
    ===================================== */

    const searchInput =
        document.getElementById("destinationSearch");

    const searchButton =
        document.getElementById("searchButton");

    const filterButtons = document.querySelectorAll(
        ".filter-buttons [data-filter]"
    );

    const noResults =
        document.getElementById("noResults");

    const localitySelect =
        document.getElementById("localityFilter");

    let activeCategory = "all";

    let activeLocality = localitySelect
        ? normalizeLocality(localitySelect.value) || "all"
        : "all";

    /* =====================================
       11. FILTER DESTINATIONS
    ===================================== */

    function filterDestinations() {

        if (!destinationGrid) return;

        const cards = destinationGrid.querySelectorAll(
            ".place-card, .destination-card"
        );

        const searchText = normalize(searchInput?.value);

        let visibleCount = 0;

        cards.forEach(card => {

            const cardName = normalize(
                card.dataset.name ||
                card.querySelector("h3")?.textContent
            );

            const cardText = normalize(card.textContent);

            const category = normalizeCategory(
                card.dataset.category
            );

            const locality = getCardLocality(card);

            const matchesSearch =
                !searchText ||
                cardText.includes(searchText) ||
                cardName.includes(searchText) ||
                locality.includes(searchText);

            const matchesCategory =
                activeCategory === "all" ||
                category === normalizeCategory(activeCategory);

            const matchesLocality =
                activeLocality === "all" ||
                locality === activeLocality;

            const shouldShow =
                matchesSearch &&
                matchesCategory &&
                matchesLocality;

            card.style.display = shouldShow ? "" : "none";
            card.hidden = !shouldShow;

            if (shouldShow) {
                visibleCount++;
            }

        });

        if (noResults) {

            const showMessage = visibleCount === 0;

            noResults.style.display =
                showMessage ? "block" : "none";

            noResults.hidden = !showMessage;
        }
    }

    function getCardLocality(card) {

        const savedLocality = card.dataset.locality;

        if (savedLocality) {
            return normalizeLocality(savedLocality);
        }

        const locationText =
            card.querySelector(".place-location")?.textContent || "";

        const name =
            card.dataset.name ||
            card.querySelector("h3")?.textContent ||
            "";

        return normalizeLocality(locationText + " " + name);
    }

    /* =====================================
       12. SEARCH EVENTS
    ===================================== */

    if (searchInput) {

        searchInput.addEventListener(
            "input",
            filterDestinations
        );

        searchInput.addEventListener("keydown", event => {

            if (event.key === "Enter") {
                filterDestinations();
            }

        });
    }

    if (searchButton) {

        searchButton.addEventListener(
            "click",
            filterDestinations
        );
    }

    /* =====================================
       13. CATEGORY FILTER EVENTS
    ===================================== */

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            activeCategory =
                normalizeCategory(button.dataset.filter || "all");

            filterButtons.forEach(item => {

                const isActive = item === button;

                item.classList.toggle("active", isActive);

                item.setAttribute(
                    "aria-pressed",
                    String(isActive)
                );

            });

            filterDestinations();
        });
    });

    /* =====================================
       14. LOCALITY FILTER EVENTS
    ===================================== */

    if (localitySelect) {

        localitySelect.addEventListener("change", () => {

            activeLocality =
                normalizeLocality(localitySelect.value) || "all";

            filterDestinations();
        });
    }

    /* =====================================
       15. ADMIN DATA SYNCHRONIZATION
    ===================================== */

    window.addEventListener("storage", event => {

        if (event.key !== STORAGE_KEY && event.key !== null) {
            return;
        }

        loadAdminDestinations();

        addStaticDestinationLinks();

        validateDestinationCards();

        filterDestinations();
    });

    /* =====================================
       16. INITIALIZE
    ===================================== */

    loadAdminDestinations();

    addStaticDestinationLinks();

    validateDestinationCards();

    filterDestinations();

});

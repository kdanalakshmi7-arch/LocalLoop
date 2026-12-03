
/* =========================================
   LOCALLOOP - INTERACTIVE DESTINATION MAP

   Features:
   1. Admin-managed map locations
   2. Original destination fallback
   3. Default + admin destination merging
   4. Dynamic map markers and safe popups
   5. Destination card integration
   6. Marker visibility follows filters
   7. Coordinate validation
   8. Admin storage synchronization
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const STORAGE_KEY = "localloopDestinationsV1";
    const mapContainer = document.getElementById("destinationMap");

    if (!mapContainer) return;

    if (typeof L === "undefined") {
        console.error("LocalLoop: Leaflet library was not loaded.");

        mapContainer.textContent =
            "Map could not be loaded. Please check your internet connection.";

        return;
    }

    /* =====================================
       1. DEFAULT DESTINATIONS
    ===================================== */

    const defaultDestinations = [
        {
            id: "coorg",
            name: "Coorg",
            locality: "Madikeri, Kodagu",
            description: "Coffee estates, misty hills and waterfalls.",
            latitude: 12.4244,
            longitude: 75.7382
        },
        {
            id: "chikkamagaluru",
            name: "Chikkamagaluru",
            locality: "Chikkamagaluru",
            description: "Coffee plantations and beautiful mountain views.",
            latitude: 13.3161,
            longitude: 75.7720
        },
        {
            id: "hampi",
            name: "Hampi",
            locality: "Vijayanagara",
            description: "Ancient temples and historic Vijayanagara ruins.",
            latitude: 15.3350,
            longitude: 76.4600
        },
        {
            id: "mysuru",
            name: "Mysuru",
            locality: "Mysuru",
            description: "Royal architecture, palaces and cultural traditions.",
            latitude: 12.2958,
            longitude: 76.6394
        },
        {
            id: "gokarna",
            name: "Gokarna",
            locality: "Uttara Kannada",
            description: "Scenic beaches and peaceful coastal surroundings.",
            latitude: 14.5479,
            longitude: 74.3188
        },
        {
            id: "jog-falls",
            name: "Jog Falls",
            locality: "Shivamogga",
            description: "A spectacular waterfall surrounded by the Western Ghats.",
            latitude: 14.2290,
            longitude: 74.8120
        }
    ];

    /* =====================================
       2. HELPER FUNCTIONS
    ===================================== */

    function normalize(value) {
        return String(value ?? "").trim().toLowerCase();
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

    /* =====================================
       3. VALIDATE DESTINATION RECORDS
    ===================================== */

    function normalizeDestination(destination) {

        if (!destination || typeof destination !== "object") {
            return null;
        }

        const name =
            typeof destination.name === "string"
                ? destination.name.trim()
                : "";

        const latitude = getCoordinate(
            destination.latitude ?? destination.lat,
            -90,
            90
        );

        const longitude = getCoordinate(
            destination.longitude ?? destination.lng,
            -180,
            180
        );

        if (
            !name ||
            latitude === null ||
            longitude === null
        ) {
            return null;
        }

        return {
            ...destination,

            id: String(destination.id ?? "").trim(),

            name,

            locality:
                typeof destination.locality === "string" &&
                destination.locality.trim()
                    ? destination.locality.trim()
                    : "Karnataka",

            description:
                typeof destination.description === "string"
                    ? destination.description.trim()
                    : "",

            latitude,
            longitude
        };
    }

    /* =====================================
       4. LOAD AND MERGE DESTINATIONS
    ===================================== */

    function getDestinations() {

        const destinationMap = new Map();

        // Add original destinations first.
        defaultDestinations.forEach(destination => {

            const normalized = normalizeDestination(destination);

            if (normalized) {
                destinationMap.set(
                    normalize(normalized.name),
                    normalized
                );
            }

        });

        try {

            const stored = localStorage.getItem(STORAGE_KEY);

            if (stored !== null) {

                const records = JSON.parse(stored);

                if (Array.isArray(records)) {

                    records.forEach(record => {

                        const normalized =
                            normalizeDestination(record);

                        if (!normalized) {
                            console.warn(
                                "LocalLoop: Invalid map destination skipped.",
                                record
                            );
                            return;
                        }

                        const key = normalize(normalized.name);

                        // Update an existing destination by ID or name.
                        const existingKey = Array.from(
                            destinationMap.keys()
                        ).find(existingName => {

                            const existing =
                                destinationMap.get(existingName);

                            return (
                                existingName === key ||
                                (
                                    normalized.id &&
                                    existing.id &&
                                    normalized.id === existing.id
                                )
                            );

                        });

                        if (existingKey) {
                            destinationMap.delete(existingKey);
                        }

                        destinationMap.set(key, normalized);

                    });

                } else {

                    console.warn(
                        "LocalLoop: Admin destination data is not an array."
                    );

                }
            }

        } catch (error) {

            console.error(
                "LocalLoop: Could not load admin map records.",
                error
            );

        }

        return Array.from(destinationMap.values());
    }

    let destinations = getDestinations();

    /* =====================================
       5. CREATE MAP
    ===================================== */

    const map = L.map(mapContainer, {
        scrollWheelZoom: false
    }).setView([14.2, 76.1], 6);

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>',

            maxZoom: 19
        }
    ).addTo(map);

    /* =====================================
       6. CREATE SAFE MARKER POPUP
    ===================================== */

    function createPopup(destination) {

        const popup = document.createElement("div");

        const heading = document.createElement("strong");
        heading.textContent = destination.name;

        const locality = document.createElement("p");
        locality.textContent = destination.locality;

        const description = document.createElement("p");

        description.textContent =
            destination.description ||
            "Explore this Karnataka destination.";

        const detailsLink = document.createElement("a");

        if (destination.id) {

            detailsLink.href =
                `destination-details.html?id=${encodeURIComponent(destination.id)}`;

            detailsLink.textContent = "View destination details";

        } else {

            detailsLink.href =
                `https://www.openstreetmap.org/?mlat=${destination.latitude}&mlon=${destination.longitude}`;

            detailsLink.textContent = "View location on OpenStreetMap";

            detailsLink.target = "_blank";
            detailsLink.rel = "noopener noreferrer";

        }

        popup.append(
            heading,
            locality,
            description,
            detailsLink
        );

        return popup;
    }

    /* =====================================
       7. CREATE AND REMOVE MARKERS
    ===================================== */

    const markerEntries = [];

    function createMarkers() {

        markerEntries.forEach(entry => {

            if (map.hasLayer(entry.marker)) {
                map.removeLayer(entry.marker);
            }

        });

        markerEntries.length = 0;

        destinations.forEach(destination => {

            const marker = L.marker([
                destination.latitude,
                destination.longitude
            ]);

            marker.bindPopup(createPopup(destination));

            markerEntries.push({
                destination,
                marker
            });

        });
    }

    createMarkers();

    /* =====================================
       8. FIND MATCHING DESTINATION CARD
    ===================================== */

    function findCard(destination) {

        const cards = document.querySelectorAll(
            "#destinationGrid .place-card, " +
            "#destinationGrid .destination-card"
        );

        return Array.from(cards).find(card => {

            const cardId =
                card.dataset.id ||
                card.dataset.mapId ||
                "";

            const cardName = normalize(
                card.dataset.name ||
                card.querySelector("h3")?.textContent
            );

            if (
                cardId &&
                destination.id &&
                normalize(cardId) === normalize(destination.id)
            ) {
                return true;
            }

            return cardName === normalize(destination.name);

        }) || null;
    }

    /* =====================================
       9. CONNECT CARDS TO MAP MARKERS
    ===================================== */

    function connectCardsToMarkers() {

        markerEntries.forEach(entry => {

            const card = findCard(entry.destination);

            if (!card) return;

            const exploreLink = card.querySelector(".place-link");

            if (!exploreLink) return;

            exploreLink.href = "#destinationMap";

            if (exploreLink.dataset.mapConnected === "true") {
                return;
            }

            exploreLink.dataset.mapConnected = "true";

            exploreLink.addEventListener("click", event => {

                event.preventDefault();

                map.flyTo(
                    entry.marker.getLatLng(),
                    11,
                    { duration: 1.2 }
                );

                entry.marker.openPopup();

                mapContainer.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

            });

        });
    }

    /* =====================================
       10. SYNC MARKERS WITH FILTERED CARDS
    ===================================== */

    function updateMarkerVisibility() {

        markerEntries.forEach(entry => {

            const card = findCard(entry.destination);

            if (!card) {

                if (!map.hasLayer(entry.marker)) {
                    entry.marker.addTo(map);
                }

                return;
            }

            const shouldShow =
                !card.hidden &&
                card.style.display !== "none";

            if (
                shouldShow &&
                !map.hasLayer(entry.marker)
            ) {
                entry.marker.addTo(map);
            }

            if (
                !shouldShow &&
                map.hasLayer(entry.marker)
            ) {
                map.removeLayer(entry.marker);
            }

        });
    }

    /* =====================================
       11. WATCH DESTINATION CARD CHANGES
    ===================================== */

    const destinationGrid =
        document.getElementById("destinationGrid");

    if (destinationGrid) {

        const observer = new MutationObserver(() => {

            connectCardsToMarkers();
            updateMarkerVisibility();

        });

        observer.observe(destinationGrid, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: [
                "style",
                "hidden",
                "data-id",
                "data-map-id",
                "data-name"
            ]
        });

    }

    /* =====================================
       12. ADMIN STORAGE SYNCHRONIZATION
    ===================================== */

    window.addEventListener("storage", event => {

        if (event.key !== STORAGE_KEY) return;

        destinations = getDestinations();

        createMarkers();
        connectCardsToMarkers();
        updateMarkerVisibility();

    });

    /* =====================================
       13. INITIALIZE MAP
    ===================================== */

    connectCardsToMarkers();
    updateMarkerVisibility();

    requestAnimationFrame(() => {
        map.invalidateSize();
    });

});

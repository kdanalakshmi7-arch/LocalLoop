
/* =========================================
   LOCALLOOP - DESTINATION DETAILS
   Built-in + Admin Destination Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const STORAGE_KEY = "localloopDestinationsV1";

    const elements = {
        hero: document.getElementById("detailHero"),
        category: document.getElementById("detailCategory"),
        name: document.getElementById("detailName"),
        location: document.getElementById("detailLocation"),
        description: document.getElementById("detailDescription"),
        attractions: document.getElementById("detailAttractions"),
        bestTime: document.getElementById("detailBestTime"),
        tip: document.getElementById("detailTip"),
        coordinates: document.getElementById("detailCoordinates"),
        map: document.getElementById("detailMap"),
        mapLink: document.getElementById("detailMapLink"),
        plannerLink: document.getElementById("detailPlannerLink"),
        notFound: document.getElementById("detailNotFound"),
        content: document.querySelector(".detail-content")
    };

    /* =====================================
       BUILT-IN DESTINATIONS
    ===================================== */

    const defaultDestinations = [
        {
            id: "coorg",
            name: "Coorg",
            category: "Nature",
            locality: "Kodagu",
            description: "Coorg, also known as Kodagu, is a beautiful hill destination famous for coffee plantations, misty landscapes, waterfalls and peaceful natural surroundings.",
            bestTime: "October to March",
            attractions: "Abbey Falls, Raja's Seat, Dubare Elephant Camp, Talacauvery",
            tip: "Try local Kodava cuisine and explore the coffee plantations.",
            latitude: 12.3375,
            longitude: 75.8069
        },
        {
            id: "chikkamagaluru",
            name: "Chikkamagaluru",
            category: "Nature",
            locality: "Chikkamagaluru",
            description: "Chikkamagaluru is known for its green hills, coffee estates, scenic viewpoints and refreshing mountain atmosphere.",
            bestTime: "September to March",
            attractions: "Mullayanagiri, Baba Budangiri, Jhari Falls, Hirekolale Lake",
            tip: "Carry comfortable footwear when exploring the hill viewpoints.",
            latitude: 13.3161,
            longitude: 75.7720
        },
        {
            id: "hampi",
            name: "Hampi",
            category: "Heritage",
            locality: "Vijayanagara",
            description: "Hampi is a historic destination filled with remarkable temple architecture, ancient ruins and monuments from the Vijayanagara Empire.",
            bestTime: "October to February",
            attractions: "Virupaksha Temple, Stone Chariot, Vittala Temple, Lotus Mahal",
            tip: "Wear comfortable footwear and allow enough time to explore the heritage sites.",
            latitude: 15.3350,
            longitude: 76.4600
        },
        {
            id: "mysuru",
            name: "Mysuru",
            category: "Heritage",
            locality: "Mysuru",
            description: "Mysuru is celebrated for its royal heritage, magnificent palace, traditional markets, art and cultural festivals.",
            bestTime: "October to March",
            attractions: "Mysore Palace, Chamundi Hills, Brindavan Gardens, St. Philomena's Church",
            tip: "Explore the local markets for Mysore silk, sandalwood products and traditional sweets.",
            latitude: 12.2958,
            longitude: 76.6394
        },
        {
            id: "gokarna",
            name: "Gokarna",
            category: "Beaches",
            locality: "Uttara Kannada",
            description: "Gokarna is a coastal destination known for its beaches, peaceful atmosphere, temples and beautiful Arabian Sea views.",
            bestTime: "October to March",
            attractions: "Om Beach, Kudle Beach, Mahabaleshwar Temple, Half Moon Beach",
            tip: "Respect local customs when visiting temples and coastal communities.",
            latitude: 14.5479,
            longitude: 74.3188
        },
        {
            id: "jog-falls",
            name: "Jog Falls",
            category: "Nature",
            locality: "Shivamogga",
            description: "Jog Falls is one of India's famous waterfalls, surrounded by lush greenery and impressive natural landscapes.",
            bestTime: "July to January",
            attractions: "Jog Falls Viewpoint, Sharavathi Valley, Linganamakki Dam",
            tip: "Check local weather conditions before planning your visit during the rainy season.",
            latitude: 14.2294,
            longitude: 74.8120
        }
    ];

    /* =====================================
       HELPER FUNCTIONS
    ===================================== */

    function normalizeText(value) {
        return String(value ?? "")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, " ");
    }

    function createSlug(value) {
        return normalizeText(value)
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
    }

    function getValidCoordinate(value, minimum, maximum) {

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

    function normalizeRecord(record) {

        if (
            !record ||
            typeof record !== "object" ||
            Array.isArray(record) ||
            typeof record.name !== "string" ||
            !record.name.trim()
        ) {
            return null;
        }

        const name = record.name.trim();

        const latitude = getValidCoordinate(
            record.latitude ?? record.lat,
            -90,
            90
        );

        const longitude = getValidCoordinate(
            record.longitude ?? record.lng,
            -180,
            180
        );

        return {
            ...record,
            id: String(record.id || createSlug(name)),
            name,
            category: String(record.category || "Destination").trim(),
            locality: String(record.locality || "Karnataka").trim(),
            description: String(record.description || "").trim(),
            bestTime: String(record.bestTime || "").trim(),
            attractions: record.attractions ?? "",
            tip: String(record.tip || "").trim(),
            latitude,
            longitude
        };
    }

    /* =====================================
       LOAD DESTINATIONS

       If admin storage exists, it is the
       authoritative list. This ensures
       deleted destinations stay deleted.
    ===================================== */

    function getDestinations() {

        let savedData;

        try {
            savedData = localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            console.error("LocalLoop: Unable to access saved destinations.", error);
            return defaultDestinations.map(item => ({ ...item }));
        }

        // Use built-in destinations only when
        // admin storage has not been created yet.
        if (savedData === null) {
            return defaultDestinations.map(item => ({ ...item }));
        }

        let parsedData;

        try {
            parsedData = JSON.parse(savedData);
        } catch (error) {
            console.error("LocalLoop: Saved destination data is invalid.", error);
            return defaultDestinations.map(item => ({ ...item }));
        }

        if (!Array.isArray(parsedData)) {
            console.error("LocalLoop: Saved destination data is not a list.");
            return defaultDestinations.map(item => ({ ...item }));
        }

        const merged = new Map();

        defaultDestinations.forEach(item => {
            merged.set(normalizeText(item.name), {
                ...item,
                defaultId: item.id
            });
        });

        parsedData.forEach(record => {

            const normalized = normalizeRecord(record);

            if (!normalized) return;

            const key = normalizeText(normalized.name);
            const existing = merged.get(key);

            merged.set(key, {
                ...(existing || {}),
                ...normalized,
                id: normalized.id || existing?.id || createSlug(normalized.name),
                defaultId: existing?.defaultId || normalized.defaultId || null
            });
        });

        return Array.from(merged.values());
    }

    /* =====================================
       FIND REQUESTED DESTINATION
    ===================================== */

    const params = new URLSearchParams(window.location.search);

    const requestedId = params.get("id");
    const requestedDestination = params.get("destination");
    const requestedName = params.get("name");

    const requestedKey = requestedId || requestedDestination;

    const destinations = getDestinations();

    const destination = destinations.find(item => {

        if (requestedKey) {

            const requested = normalizeText(requestedKey);

            if (
                normalizeText(item.id) === requested ||
                normalizeText(item.defaultId) === requested
            ) {
                return true;
            }
        }

        if (
            requestedName &&
            normalizeText(item.name) === normalizeText(requestedName)
        ) {
            return true;
        }

        return false;
    });

    /* =====================================
       HANDLE MISSING DESTINATION
    ===================================== */

    function showNotFound() {

        if (elements.hero) {
            elements.hero.hidden = true;
        }

        if (elements.content) {
            elements.content.hidden = true;
        }

        if (elements.notFound) {
            elements.notFound.hidden = false;
        }

        document.title = "Destination Not Found | LocalLoop";
    }

    if (!destination) {
        showNotFound();
        return;
    }

    /* =====================================
       NORMALIZE DESTINATION INFORMATION
    ===================================== */

    const name = destination.name || "Unknown Destination";

    const category = destination.category || "Destination";

    const locality = destination.locality || "Karnataka";

    const description = destination.description ||
        "Explore this destination and discover its local culture and attractions.";

    const bestTime = destination.bestTime ||
        "Check local seasonal conditions.";

    const tip = destination.tip ||
        "Respect local culture and help keep the destination clean.";

    const latitude = getValidCoordinate(
        destination.latitude ?? destination.lat,
        -90,
        90
    );

    const longitude = getValidCoordinate(
        destination.longitude ?? destination.lng,
        -180,
        180
    );

    const hasCoordinates =
        latitude !== null &&
        longitude !== null;

    /* =====================================
       DISPLAY DESTINATION INFORMATION
    ===================================== */

    document.title = `${name} | LocalLoop`;

    if (elements.name) {
        elements.name.textContent = name;
    }

    if (elements.category) {
        elements.category.textContent = category;
    }

    if (elements.location) {
        elements.location.textContent = `${locality}, Karnataka`;
    }

    if (elements.description) {
        elements.description.textContent = description;
    }

    if (elements.bestTime) {
        elements.bestTime.textContent = bestTime;
    }

    if (elements.tip) {
        elements.tip.textContent = tip;
    }

    if (elements.coordinates) {
        elements.coordinates.textContent = hasCoordinates
            ? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
            : "Location coordinates unavailable";
    }

    /* =====================================
       DISPLAY ATTRACTIONS
    ===================================== */

    function displayAttractions(value) {

        if (!elements.attractions) return;

        elements.attractions.replaceChildren();

        let attractions = [];

        if (Array.isArray(value)) {
            attractions = value;
        } else if (typeof value === "string" && value.trim()) {
            attractions = value.split(/[,|]/);
        }

        attractions = attractions
            .map(item => String(item).trim())
            .filter(Boolean);

        if (attractions.length === 0) {
            attractions = ["Explore local attractions"];
        }

        attractions.forEach(attraction => {

            const listItem = document.createElement("li");

            listItem.textContent = attraction;

            elements.attractions.appendChild(listItem);

        });
    }

    displayAttractions(destination.attractions);

    /* =====================================
       MAP AND NAVIGATION
    ===================================== */

    function showMap() {

        const searchLocation = encodeURIComponent(
            `${name}, ${locality}, Karnataka, India`
        );

        // Always provide an external map link.
        if (elements.mapLink) {

            elements.mapLink.href = hasCoordinates
                ? `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=13/${latitude}/${longitude}`
                : `https://www.openstreetmap.org/search?query=${searchLocation}`;
        }

        if (!elements.map) return;

        if (!hasCoordinates) {

            const message = document.createElement("p");

            message.className = "map-unavailable";

            message.textContent =
                "Map coordinates are not available for this destination. Use the location link to search for it.";

            elements.map.replaceChildren(message);

            return;
        }

        if (typeof L === "undefined") {

            const message = document.createElement("p");

            message.className = "map-unavailable";

            message.textContent =
                "The interactive map could not be loaded. Use the navigation link below.";

            elements.map.replaceChildren(message);

            return;
        }

        try {

            const map = L.map(elements.map, {
                scrollWheelZoom: false
            }).setView([latitude, longitude], 11);

            L.tileLayer(
                "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
                {
                    attribution:
                        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                    maxZoom: 19
                }
            ).addTo(map);

            const popupContent = document.createElement("strong");

            popupContent.textContent = name;

            L.marker([latitude, longitude])
                .addTo(map)
                .bindPopup(popupContent)
                .openPopup();

            requestAnimationFrame(() => {
                map.invalidateSize();
            });

        } catch (error) {

            console.error("LocalLoop: Unable to initialize destination map.", error);

            const message = document.createElement("p");

            message.className = "map-unavailable";

            message.textContent =
                "The interactive map is temporarily unavailable. Use the navigation link below.";

            elements.map.replaceChildren(message);
        }
    }

    showMap();

    /* =====================================
       CONNECT TO TRIP PLANNER
    ===================================== */

    if (elements.plannerLink) {

        elements.plannerLink.href =
            `planner.html?destination=${encodeURIComponent(destination.id)}`;

    }

});

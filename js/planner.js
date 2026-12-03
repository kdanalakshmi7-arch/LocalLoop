
/* =========================================
   LOCALLOOP - SMART TRIP PLANNER

   Features:
   1. Built-in + admin destination integration
   2. Locality selection
   3. Interest-based filtering
   4. Add, remove and reorder destinations
   5. Day-wise itinerary generation
   6. OpenStreetMap navigation links
   7. Illustrative travel budget
   8. Destination Details integration
   9. Admin data synchronization
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const STORAGE_KEY = "localloopDestinationsV1";

    /* =====================================
       1. BUILT-IN DESTINATIONS
    ===================================== */

    const defaultDestinations = [
        {
            id: "coorg",
            name: "Coorg",
            locality: "Coorg",
            category: "nature",
            description: "Explore coffee plantations, misty hills and beautiful waterfalls in Kodagu.",
            bestTime: "October to March",
            attractions: "Abbey Falls, Raja's Seat, Dubare Elephant Camp",
            tip: "Try local Kodava cuisine.",
            latitude: 12.3375,
            longitude: 75.8069,
            cost: 1500
        },
        {
            id: "chikkamagaluru",
            name: "Chikkamagaluru",
            locality: "Chikkamagaluru",
            category: "nature",
            description: "Discover green hills, coffee estates and scenic mountain viewpoints.",
            bestTime: "September to March",
            attractions: "Mullayanagiri, Baba Budangiri, Jhari Falls",
            tip: "Carry comfortable footwear for hill exploration.",
            latitude: 13.3161,
            longitude: 75.7720,
            cost: 1500
        },
        {
            id: "hampi",
            name: "Hampi",
            locality: "Hampi",
            category: "heritage",
            description: "Explore the historic monuments and remarkable architecture of the Vijayanagara Empire.",
            bestTime: "October to February",
            attractions: "Virupaksha Temple, Stone Chariot, Vittala Temple",
            tip: "Allow enough time to explore the heritage sites.",
            latitude: 15.3350,
            longitude: 76.4600,
            cost: 1500
        },
        {
            id: "mysuru",
            name: "Mysuru",
            locality: "Mysuru",
            category: "heritage",
            description: "Discover royal heritage, magnificent palaces and traditional markets.",
            bestTime: "October to March",
            attractions: "Mysore Palace, Chamundi Hills, Brindavan Gardens",
            tip: "Explore the local markets and traditional sweets.",
            latitude: 12.2958,
            longitude: 76.6394,
            cost: 1400
        },
        {
            id: "gokarna",
            name: "Gokarna",
            locality: "Gokarna",
            category: "beaches",
            description: "Enjoy beautiful beaches, coastal scenery and local cultural experiences.",
            bestTime: "October to March",
            attractions: "Om Beach, Kudle Beach, Mahabaleshwar Temple",
            tip: "Respect local customs and coastal communities.",
            latitude: 14.5479,
            longitude: 74.3188,
            cost: 1400
        },
        {
            id: "jog-falls",
            name: "Jog Falls",
            locality: "Shivamogga",
            category: "nature",
            description: "Experience one of India's famous waterfalls surrounded by lush greenery.",
            bestTime: "July to January",
            attractions: "Jog Falls Viewpoint, Sharavathi Valley, Linganamakki Dam",
            tip: "Check local weather conditions before visiting.",
            latitude: 14.2294,
            longitude: 74.8120,
            cost: 1200
        }
    ];

    /* =====================================
       2. INDIVIDUAL ATTRACTIONS
    ===================================== */

    const defaultAttractions = [
        { id: "coorg-abbey-falls", name: "Abbey Falls", locality: "Coorg", category: "nature", cost: 900 },
        { id: "coorg-rajas-seat", name: "Raja's Seat", locality: "Coorg", category: "nature", cost: 600 },
        { id: "coorg-coffee-plantation", name: "Coffee Plantation Visit", locality: "Coorg", category: "food", cost: 1200 },

        { id: "mysuru-palace", name: "Mysuru Palace", locality: "Mysuru", category: "heritage", cost: 900 },
        { id: "mysuru-chamundi-hills", name: "Chamundi Hills", locality: "Mysuru", category: "culture", cost: 500 },
        { id: "mysuru-brindavan-gardens", name: "Brindavan Gardens", locality: "Mysuru", category: "nature", cost: 700 },

        { id: "gokarna-om-beach", name: "Om Beach", locality: "Gokarna", category: "beaches", cost: 900 },
        { id: "gokarna-kudle-beach", name: "Kudle Beach", locality: "Gokarna", category: "beaches", cost: 700 },
        { id: "gokarna-mahabaleshwar", name: "Mahabaleshwar Temple", locality: "Gokarna", category: "heritage", cost: 500 },

        { id: "hampi-virupaksha", name: "Virupaksha Temple", locality: "Hampi", category: "heritage", cost: 800 },
        { id: "hampi-vittala", name: "Vittala Temple", locality: "Hampi", category: "heritage", cost: 900 },
        { id: "hampi-bazaar", name: "Hampi Bazaar", locality: "Hampi", category: "culture", cost: 600 },

        { id: "chikkamagaluru-mullayanagiri", name: "Mullayanagiri", locality: "Chikkamagaluru", category: "adventure", cost: 1000 },
        { id: "chikkamagaluru-baba-budangiri", name: "Baba Budangiri", locality: "Chikkamagaluru", category: "nature", cost: 900 },
        { id: "chikkamagaluru-coffee-museum", name: "Coffee Museum", locality: "Chikkamagaluru", category: "food", cost: 600 },

        { id: "shivamogga-sakrebailu", name: "Sakrebailu Elephant Camp", locality: "Shivamogga", category: "nature", cost: 800 }
    ];

    const categoryDefaultCosts = {
        nature: 900,
        heritage: 800,
        beaches: 800,
        adventure: 1000,
        food: 700,
        culture: 700
    };

    /* =====================================
       3. HTML ELEMENTS
    ===================================== */

    const localitySelect = document.getElementById("plannerLocality");
    const interestInputs = document.querySelectorAll('input[name="interest"]');

    const destinationPicker = document.getElementById("destinationPicker");
    const addButton = document.getElementById("addDestination");

    const itineraryList = document.getElementById("itineraryList");
    const itineraryOutput = document.getElementById("itineraryOutput");

    const calculateButton = document.getElementById("calculateTrip");
    const resetButton = document.getElementById("resetTrip");

    const daysInput = document.getElementById("tripDays");
    const styleInput = document.getElementById("travelStyle");
    const nameInput = document.getElementById("travellerName");

    const errorMessage = document.getElementById("plannerError");

    const requiredElements = [
        localitySelect,
        destinationPicker,
        addButton,
        itineraryList,
        itineraryOutput,
        calculateButton,
        resetButton,
        daysInput,
        styleInput,
        nameInput,
        errorMessage
    ];

    if (requiredElements.some(element => !element)) {
        console.error("LocalLoop: Required Trip Planner HTML elements are missing.");
        return;
    }

    /* =====================================
       4. HELPER FUNCTIONS
    ===================================== */

    function normalizeText(value) {
        return String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
    }

    function normalizeCategory(value) {
        return normalizeText(value).replace(/[\s_-]+/g, "");
    }

    function normalizeLocality(value) {

        const locality = normalizeText(value);

        if (
            locality.includes("kodagu") ||
            locality.includes("coorg") ||
            locality.includes("madikeri")
        ) return "coorg";

        if (
            locality.includes("chikkamagaluru") ||
            locality.includes("chikmagalur")
        ) return "chikkamagaluru";

        if (
            locality.includes("hampi") ||
            locality.includes("vijayanagara")
        ) return "hampi";

        if (
            locality.includes("mysuru") ||
            locality.includes("mysore")
        ) return "mysuru";

        if (
            locality.includes("gokarna") ||
            locality.includes("uttara kannada")
        ) return "gokarna";

        if (
            locality.includes("shivamogga") ||
            locality.includes("jog falls") ||
            locality.includes("sagara")
        ) return "shivamogga";

        return locality.replace(/[^a-z0-9]+/g, "-");
    }

    function createSlug(value) {
        return normalizeText(value)
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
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

    function getDestinationCost(place) {

        const suppliedCost = getCoordinate(
            place.cost ?? place.estimatedCost,
            0,
            100000000
        );

        if (suppliedCost !== null && suppliedCost > 0) {
            return suppliedCost;
        }

        const category = normalizeCategory(place.category);

        return categoryDefaultCosts[category] || 800;
    }

    function normalizeDestination(place, index) {

        if (
            !place ||
            typeof place !== "object" ||
            Array.isArray(place)
        ) {
            return null;
        }

        const name = String(place.name ?? "").trim();
        const locality = String(place.locality ?? "").trim();
        const category = normalizeCategory(place.category);

        if (!name || !locality || !category) {
            return null;
        }

        const latitude = getCoordinate(
            place.latitude ?? place.lat,
            -90,
            90
        );

        const longitude = getCoordinate(
            place.longitude ?? place.lng,
            -180,
            180
        );

        return {
            ...place,
            id: String(place.id || createSlug(name) || `place-${index}`),
            name,
            locality,
            category,
            description: String(place.description ?? ""),
            bestTime: String(place.bestTime ?? ""),
            attractions: place.attractions ?? "",
            tip: String(place.tip ?? ""),
            latitude,
            longitude,
            cost: getDestinationCost(place)
        };
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = message ? "block" : "none";
    }

    function clearError() {
        showError("");
    }

    /* =====================================
       5. LOAD DESTINATIONS

       When admin storage exists, its records
       are authoritative for main destinations.

       Individual attraction options are added
       only for localities that still exist.
    ===================================== */

    let destinations = [];
    let selectedDestinations = [];

    function loadDestinations() {

        let mainRecords = [];

        try {

            const savedData = localStorage.getItem(STORAGE_KEY);

            if (savedData === null) {

                mainRecords = defaultDestinations.map(
                    place => ({ ...place })
                );

            } else {

                const parsedData = JSON.parse(savedData);

                if (!Array.isArray(parsedData)) {
                    throw new Error("Saved destination data is not a list.");
                }

                mainRecords = parsedData;

            }

        } catch (error) {

            console.error("LocalLoop: Could not load admin destinations.", error);

            mainRecords = defaultDestinations.map(
                place => ({ ...place })
            );
        }

        const mainMap = new Map();

        mainRecords.forEach((record, index) => {

            const place = normalizeDestination(record, index);

            if (!place) return;

            const existingKey = Array.from(mainMap.entries()).find(
                ([id, existing]) =>
                    id === place.id ||
                    normalizeText(existing.name) === normalizeText(place.name)
            )?.[0];

            if (existingKey) {
                mainMap.delete(existingKey);
            }

            mainMap.set(place.id, place);

        });

        const availableLocalities = new Set(
            Array.from(mainMap.values()).map(
                place => normalizeLocality(place.locality)
            )
        );

        const attractionMap = new Map();

        defaultAttractions.forEach((record, index) => {

            if (!availableLocalities.has(normalizeLocality(record.locality))) {
                return;
            }

            const place = normalizeDestination(
                record,
                mainRecords.length + index
            );

            if (place) {
                attractionMap.set(place.id, place);
            }

        });

        destinations = [
            ...mainMap.values(),
            ...attractionMap.values()
        ];
    }

    /* =====================================
       6. LOCALITY OPTIONS
    ===================================== */

    function updateLocalityOptions() {

        const currentLocality = localitySelect.value;

        const localities = [
            ...new Map(
                destinations
                    .filter(place => !place.id.includes("-") ||
                        defaultDestinations.some(item => item.id === place.id) ||
                        !defaultAttractions.some(item => item.id === place.id))
                    .map(place => [
                        normalizeLocality(place.locality),
                        place.locality
                    ])
            ).values()
        ].sort((a, b) => a.localeCompare(b));

        localitySelect.replaceChildren();

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select a locality";

        localitySelect.appendChild(placeholder);

        localities.forEach(locality => {

            const option = document.createElement("option");

            option.value = locality;
            option.textContent = locality;

            localitySelect.appendChild(option);

        });

        const matchingOption = Array.from(localitySelect.options).find(
            option =>
                normalizeLocality(option.value) ===
                normalizeLocality(currentLocality)
        );

        if (matchingOption && currentLocality) {
            localitySelect.value = matchingOption.value;
        }
    }

    /* =====================================
       7. INTEREST FILTERING
    ===================================== */

    function getSelectedInterests() {

        return Array.from(interestInputs)
            .filter(input => input.checked)
            .map(input => normalizeCategory(input.value));
    }

    function updateDestinationOptions() {

        const locality = normalizeLocality(localitySelect.value);
        const interests = getSelectedInterests();

        destinationPicker.replaceChildren();

        const placeholder = document.createElement("option");

        placeholder.value = "";
        placeholder.textContent = locality
            ? "Choose a destination"
            : "Select a locality first";

        destinationPicker.appendChild(placeholder);

        if (!locality) return;

        const filtered = destinations.filter(place => {

            const matchesLocality =
                normalizeLocality(place.locality) === locality;

            const matchesInterest =
                interests.length === 0 ||
                interests.includes(normalizeCategory(place.category));

            const notAlreadySelected =
                !selectedDestinations.some(
                    selected => selected.id === place.id
                );

            return matchesLocality && matchesInterest && notAlreadySelected;

        });

        filtered.forEach(place => {

            const option = document.createElement("option");

            option.value = place.id;
            option.textContent = place.name;

            destinationPicker.appendChild(option);

        });

        if (filtered.length === 0) {
            placeholder.textContent =
                "No available destinations match your selection";
        }
    }

    /* =====================================
       8. SELECTED DESTINATION LIST
    ===================================== */

    function renderSelectedDestinations() {

        itineraryList.replaceChildren();

        if (selectedDestinations.length === 0) {
            itineraryList.textContent = "No destinations added yet.";
            return;
        }

        selectedDestinations.forEach((place, index) => {

            const item = document.createElement("div");
            item.className = "planner-selected-item";

            const title = document.createElement("span");
            title.textContent = `${index + 1}. ${place.name}`;

            const controls = document.createElement("div");
            controls.className = "planner-item-controls";

            const upButton = document.createElement("button");
            upButton.type = "button";
            upButton.textContent = "↑";
            upButton.title = "Move up";
            upButton.setAttribute("aria-label", `Move ${place.name} up`);
            upButton.disabled = index === 0;

            upButton.addEventListener("click", () => {
                moveDestination(index, -1);
            });

            const downButton = document.createElement("button");
            downButton.type = "button";
            downButton.textContent = "↓";
            downButton.title = "Move down";
            downButton.setAttribute("aria-label", `Move ${place.name} down`);
            downButton.disabled = index === selectedDestinations.length - 1;

            downButton.addEventListener("click", () => {
                moveDestination(index, 1);
            });

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.textContent = "Remove";
            removeButton.className = "planner-remove";
            removeButton.setAttribute("aria-label", `Remove ${place.name}`);

            removeButton.addEventListener("click", () => {

                selectedDestinations.splice(index, 1);

                renderSelectedDestinations();
                updateDestinationOptions();
                clearGeneratedPlan();
                clearError();

            });

            controls.append(upButton, downButton, removeButton);
            item.append(title, controls);

            itineraryList.appendChild(item);

        });
    }

    /* =====================================
       9. REORDER DESTINATIONS
    ===================================== */

    function moveDestination(index, direction) {

        const newIndex = index + direction;

        if (
            newIndex < 0 ||
            newIndex >= selectedDestinations.length
        ) {
            return;
        }

        [
            selectedDestinations[index],
            selectedDestinations[newIndex]
        ] = [
            selectedDestinations[newIndex],
            selectedDestinations[index]
        ];

        renderSelectedDestinations();
        clearGeneratedPlan();
        clearError();
    }

    /* =====================================
       10. CLEAR GENERATED RESULTS
    ===================================== */

    function clearGeneratedPlan() {

        itineraryOutput.textContent =
            "Generate your itinerary to see the updated plan.";

        const resetValues = {
            resultGreeting: "Your travel plan will appear here.",
            resultLocality: "—",
            resultDestinations: "—",
            resultDays: "—",
            resultStyle: "—",
            stayCost: "₹0",
            foodCost: "₹0",
            travelCost: "₹0",
            activityCost: "₹0",
            resultBudget: "₹0"
        };

        Object.entries(resetValues).forEach(([id, value]) => {

            const element = document.getElementById(id);

            if (element) {
                element.textContent = value;
            }

        });
    }

    /* =====================================
       11. ADD DESTINATION
    ===================================== */

    addButton.addEventListener("click", () => {

        const selectedId = destinationPicker.value;

        if (!selectedId) {
            showError("Please select a destination first.");
            destinationPicker.focus();
            return;
        }

        const place = destinations.find(
            item => String(item.id) === String(selectedId)
        );

        if (!place) {
            showError("This destination is no longer available. Please refresh the list.");
            updateDestinationOptions();
            return;
        }

        if (selectedDestinations.some(item => item.id === place.id)) {
            showError("This destination has already been added.");
            return;
        }

        if (
            selectedDestinations.length > 0 &&
            normalizeLocality(selectedDestinations[0].locality) !==
            normalizeLocality(place.locality)
        ) {
            showError("Please select destinations from the same locality.");
            return;
        }

        selectedDestinations.push(place);

        clearError();
        renderSelectedDestinations();
        updateDestinationOptions();
        clearGeneratedPlan();
    });

    /* =====================================
       12. LOCALITY AND INTEREST EVENTS
    ===================================== */

    localitySelect.addEventListener("change", () => {

        selectedDestinations = [];

        clearError();
        renderSelectedDestinations();
        updateDestinationOptions();
        clearGeneratedPlan();
    });

    interestInputs.forEach(input => {

        input.addEventListener("change", () => {

            clearError();
            updateDestinationOptions();

        });
    });

    /* =====================================
       13. MAP LINKS
    ===================================== */

    function createMapLink(place) {

        const mapLink = document.createElement("a");

        const hasCoordinates =
            place.latitude !== null &&
            place.longitude !== null &&
            Number.isFinite(place.latitude) &&
            Number.isFinite(place.longitude);

        if (hasCoordinates) {

            mapLink.href =
                `https://www.openstreetmap.org/?mlat=${place.latitude}` +
                `&mlon=${place.longitude}` +
                `#map=15/${place.latitude}/${place.longitude}`;

        } else {

            mapLink.href =
                "https://www.openstreetmap.org/search?query=" +
                encodeURIComponent(
                    `${place.name}, ${place.locality}, Karnataka, India`
                );

        }

        mapLink.target = "_blank";
        mapLink.rel = "noopener noreferrer";
        mapLink.textContent = "View on Map ↗";

        return mapLink;
    }

    /* =====================================
       14. GENERATE DAY-WISE ITINERARY
    ===================================== */

    function generateItinerary(days) {

        itineraryOutput.replaceChildren();

        for (let day = 1; day <= days; day++) {

            const daySection = document.createElement("div");
            daySection.className = "planner-day";

            const heading = document.createElement("h3");
            heading.textContent = `Day ${day}`;

            daySection.appendChild(heading);

            const dayPlaces = selectedDestinations.filter(
                (place, index) => index % days === day - 1
            );

            if (dayPlaces.length === 0) {

                const empty = document.createElement("p");
                empty.textContent = "No destination assigned.";

                daySection.appendChild(empty);
            }

            dayPlaces.forEach(place => {

                const placeCard = document.createElement("div");
                placeCard.className = "planner-day-place";

                const placeName = document.createElement("strong");
                placeName.textContent = place.name;

                const locality = document.createElement("p");
                locality.textContent = `${place.locality}, Karnataka`;

                placeCard.append(placeName, locality);

                if (place.description) {

                    const description = document.createElement("p");
                    description.textContent = place.description;

                    placeCard.appendChild(description);
                }

                if (place.bestTime) {

                    const bestTime = document.createElement("p");
                    bestTime.textContent = `Suggested time: ${place.bestTime}`;

                    placeCard.appendChild(bestTime);
                }

                if (place.tip) {

                    const tip = document.createElement("p");
                    tip.textContent = `Travel tip: ${place.tip}`;

                    placeCard.appendChild(tip);
                }

                placeCard.appendChild(createMapLink(place));
                daySection.appendChild(placeCard);

            });

            itineraryOutput.appendChild(daySection);
        }
    }

    /* =====================================
       15. ILLUSTRATIVE BUDGET
    ===================================== */

    function calculateBudget(days, style) {

        const multipliers = {
            budget: 0.75,
            standard: 1,
            premium: 1.5
        };

        const totalDestinationCost = selectedDestinations.reduce(
            (total, place) => total + place.cost,
            0
        );

        const averageDestinationCost =
            totalDestinationCost / selectedDestinations.length;

        const total = Math.round(
            averageDestinationCost *
            days *
            (multipliers[style] || 1)
        );

        const stay = Math.round(total * 0.40);
        const food = Math.round(total * 0.25);
        const travel = Math.round(total * 0.20);
        const activities = total - stay - food - travel;

        const formatRupees = amount =>
            "₹" + amount.toLocaleString("en-IN");

        const budgetElements = {
            stayCost: stay,
            foodCost: food,
            travelCost: travel,
            activityCost: activities,
            resultBudget: total
        };

        Object.entries(budgetElements).forEach(([id, amount]) => {

            const element = document.getElementById(id);

            if (element) {
                element.textContent = formatRupees(amount);
            }

        });
    }

    /* =====================================
       16. GENERATE FINAL TRAVEL PLAN
    ===================================== */

    calculateButton.addEventListener("click", () => {

        clearError();

        const name = nameInput.value.trim();
        const locality = localitySelect.value;
        const days = Number(daysInput.value);
        const style = styleInput.value;

        if (!name) {
            showError("Please enter your name.");
            nameInput.focus();
            return;
        }

        if (!locality) {
            showError("Please select a locality.");
            localitySelect.focus();
            return;
        }

        if (!Number.isInteger(days) || days < 1 || days > 7) {
            showError("Please select a valid trip duration (1–7 days).");
            daysInput.focus();
            return;
        }

        if (!["budget", "standard", "premium"].includes(style)) {
            showError("Please select a valid travel style.");
            styleInput.focus();
            return;
        }

        if (selectedDestinations.length === 0) {
            showError("Please add at least one destination.");
            destinationPicker.focus();
            return;
        }

        const styleNames = {
            budget: "Budget Friendly",
            standard: "Standard",
            premium: "Premium"
        };

        const resultValues = {
            resultGreeting: `Happy travels, ${name}!`,
            resultLocality: locality,
            resultDestinations: selectedDestinations.length,
            resultDays: days + (days === 1 ? " Day" : " Days"),
            resultStyle: styleNames[style]
        };

        Object.entries(resultValues).forEach(([id, value]) => {

            const element = document.getElementById(id);

            if (element) {
                element.textContent = value;
            }

        });

        generateItinerary(days);
        calculateBudget(days, style);
    });

    /* =====================================
       17. RESET PLANNER
    ===================================== */

    resetButton.addEventListener("click", () => {

        nameInput.value = "";
        localitySelect.value = "";
        daysInput.value = "2";
        styleInput.value = "standard";

        interestInputs.forEach(input => {
            input.checked = false;
        });

        selectedDestinations = [];

        clearError();
        updateDestinationOptions();
        renderSelectedDestinations();
        clearGeneratedPlan();

        itineraryOutput.textContent =
            "Your generated itinerary will appear here.";
    });

    /* =====================================
       18. PRESELECT FROM DESTINATION DETAILS
    ===================================== */

    function preselectDestinationFromUrl() {

        const params = new URLSearchParams(window.location.search);
        const requestedId = params.get("destination");

        if (!requestedId) return;

        const place = destinations.find(
            item => normalizeText(item.id) === normalizeText(requestedId)
        );

        if (!place) {
            showError(
                "This destination is not currently available in the Trip Planner. Please choose another destination."
            );
            return;
        }

        const matchingLocality = Array.from(
            localitySelect.options
        ).find(option =>
            normalizeLocality(option.value) ===
            normalizeLocality(place.locality)
        );

        if (matchingLocality) {
            localitySelect.value = matchingLocality.value;
        }

        updateDestinationOptions();

        selectedDestinations = [place];

        renderSelectedDestinations();
        updateDestinationOptions();
        clearGeneratedPlan();
        clearError();
    }

    /* =====================================
       19. INITIALIZE PLANNER
    ===================================== */

    loadDestinations();
    updateLocalityOptions();
    updateDestinationOptions();
    renderSelectedDestinations();
    preselectDestinationFromUrl();

    /* =====================================
       20. SYNCHRONIZE ADMIN CHANGES
    ===================================== */

    window.addEventListener("storage", event => {

        if (event.key !== STORAGE_KEY && event.key !== null) {
            return;
        }

        const previousSelections = selectedDestinations.map(place => ({
            id: place.id,
            name: normalizeText(place.name)
        }));

        loadDestinations();

        selectedDestinations = previousSelections
            .map(previous =>
                destinations.find(place =>
                    place.id === previous.id ||
                    normalizeText(place.name) === previous.name
                )
            )
            .filter(Boolean);

        // Keep the selected locality if it still exists.
        updateLocalityOptions();

        const currentLocality = localitySelect.value;

        selectedDestinations = selectedDestinations.filter(
            place =>
                normalizeLocality(place.locality) ===
                normalizeLocality(currentLocality)
        );

        updateDestinationOptions();
        renderSelectedDestinations();
        clearGeneratedPlan();

        showError(
            "Destination records have changed. Please review your selections."
        );
    });

});

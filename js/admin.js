
/* =========================================
   LOCALLOOP - ADMIN DESTINATION MANAGEMENT

   Features:
   1. Add destination records
   2. Edit destination records
   3. Delete destination records
   4. Search destination records
   5. Validate destination information
   6. Save records in localStorage
   7. Prevent duplicate destinations
   8. Validate coordinates correctly
   9. Synchronize changes across tabs
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    const STORAGE_KEY = "localloopDestinationsV1";

    /* =====================================
       1. GET HTML ELEMENTS
    ===================================== */

    const form = document.getElementById("destinationForm");

    const fields = {
        id: document.getElementById("destinationId"),
        name: document.getElementById("destinationName"),
        category: document.getElementById("destinationCategory"),
        locality: document.getElementById("destinationLocality"),
        bestTime: document.getElementById("destinationBestTime"),
        description: document.getElementById("destinationDescription"),
        attractions: document.getElementById("destinationAttractions"),
        tip: document.getElementById("destinationTip"),
        latitude: document.getElementById("destinationLatitude"),
        longitude: document.getElementById("destinationLongitude")
    };

    const elements = {
        records: document.getElementById("destinationRecords"),
        search: document.getElementById("adminSearch"),
        message: document.getElementById("formMessage"),
        heading: document.getElementById("formHeading"),
        save: document.getElementById("saveButton"),
        cancel: document.getElementById("cancelEditButton"),
        clear: document.getElementById("clearFormButton"),
        empty: document.getElementById("emptyRecords"),
        total: document.getElementById("totalDestinations"),
        nature: document.getElementById("natureCount"),
        heritage: document.getElementById("heritageCount"),
        other: document.getElementById("otherCount")
    };

    if (
        !form ||
        Object.values(fields).some(field => !field) ||
        Object.values(elements).some(element => !element)
    ) {
        console.error("LocalLoop Admin: Required HTML elements are missing.");
        return;
    }

    let destinations = [];
    let storageAvailable = true;

    /* =====================================
       2. DEFAULT DESTINATION DATA
    ===================================== */

    const initialDestinations = [
        {
            id: "coorg",
            name: "Coorg",
            category: "nature",
            locality: "Madikeri, Kodagu",
            bestTime: "October–March",
            description: "Known for coffee estates, misty hills, waterfalls and peaceful landscapes.",
            attractions: "Abbey Falls, Raja's Seat, Coffee Plantations",
            tip: "Carry comfortable walking shoes and rain protection during wet months.",
            latitude: 12.4244,
            longitude: 75.7382
        },
        {
            id: "chikkamagaluru",
            name: "Chikkamagaluru",
            category: "nature",
            locality: "Chikkamagaluru",
            bestTime: "September–March",
            description: "A beautiful hill destination famous for coffee plantations and mountain views.",
            attractions: "Mullayanagiri, Baba Budangiri, Coffee Estates",
            tip: "Check local weather and hill-road conditions before travelling.",
            latitude: 13.3161,
            longitude: 75.7720
        },
        {
            id: "hampi",
            name: "Hampi",
            category: "heritage",
            locality: "Hampi, Vijayanagara",
            bestTime: "October–February",
            description: "Explore magnificent ruins, ancient temples and the history of the Vijayanagara Empire.",
            attractions: "Virupaksha Temple, Vittala Temple, Hampi Bazaar",
            tip: "Wear comfortable footwear and carry drinking water.",
            latitude: 15.3350,
            longitude: 76.4600
        },
        {
            id: "mysuru",
            name: "Mysuru",
            category: "heritage",
            locality: "Mysuru",
            bestTime: "October–March",
            description: "Experience royal architecture, vibrant markets, palaces and cultural traditions.",
            attractions: "Mysuru Palace, Chamundi Hills, Brindavan Gardens",
            tip: "Check attraction opening hours before planning your visit.",
            latitude: 12.2958,
            longitude: 76.6394
        },
        {
            id: "gokarna",
            name: "Gokarna",
            category: "beaches",
            locality: "Gokarna, Uttara Kannada",
            bestTime: "October–March",
            description: "Discover scenic beaches, coastal trails and peaceful seaside surroundings.",
            attractions: "Om Beach, Kudle Beach, Mahabaleshwar Temple",
            tip: "Follow beach safety instructions and check sea conditions.",
            latitude: 14.5479,
            longitude: 74.3188
        },
        {
            id: "jog-falls",
            name: "Jog Falls",
            category: "adventure",
            locality: "Near Sagara, Shivamogga",
            bestTime: "July–January, depending on local conditions",
            description: "Witness a spectacular waterfall surrounded by the lush Western Ghats.",
            attractions: "Jog Falls Viewpoints, Western Ghats Scenery",
            tip: "Follow local safety notices, especially during heavy rainfall.",
            latitude: 14.2290,
            longitude: 74.8120
        }
    ];

    /* =====================================
       3. GENERAL HELPERS
    ===================================== */

    function normalize(value) {
        return String(value ?? "")
            .trim()
            .replace(/\s+/g, " ")
            .toLowerCase();
    }

    function createId() {

        if (
            window.crypto &&
            typeof window.crypto.randomUUID === "function"
        ) {
            return window.crypto.randomUUID();
        }

        return "destination-" +
            Date.now() + "-" +
            Math.random().toString(36).slice(2, 9);
    }

    function cloneDefaults() {
        return initialDestinations.map(item => ({ ...item }));
    }

    function showMessage(message, isError = false) {

        elements.message.textContent = message;

        elements.message.classList.toggle("error", isError);

        elements.message.setAttribute(
            "role",
            isError ? "alert" : "status"
        );
    }

    /* =====================================
       4. VALIDATE SAVED RECORDS
    ===================================== */

    function validateSavedRecord(record) {

        if (!record || typeof record !== "object") {
            return null;
        }

        const name = String(record.name ?? "").trim();
        const category = normalize(record.category);
        const locality = String(record.locality ?? "").trim();
        const description = String(record.description ?? "").trim();

        const rawLatitude = record.latitude ?? record.lat;
        const rawLongitude = record.longitude ?? record.lng;

        if (
            !name ||
            !category ||
            !locality ||
            !description ||
            rawLatitude === null ||
            rawLatitude === undefined ||
            String(rawLatitude).trim() === "" ||
            rawLongitude === null ||
            rawLongitude === undefined ||
            String(rawLongitude).trim() === ""
        ) {
            return null;
        }

        const latitude = Number(rawLatitude);
        const longitude = Number(rawLongitude);

        if (
            !Number.isFinite(latitude) ||
            latitude < -90 ||
            latitude > 90 ||
            !Number.isFinite(longitude) ||
            longitude < -180 ||
            longitude > 180
        ) {
            return null;
        }

        return {
            id: String(record.id || createId()),
            name,
            category,
            locality,
            bestTime: String(record.bestTime ?? "").trim(),
            description,
            attractions: String(record.attractions ?? "").trim(),
            tip: String(record.tip ?? "").trim(),
            latitude,
            longitude
        };
    }

    /* =====================================
       5. LOAD DESTINATIONS
    ===================================== */

    function loadDestinations() {

        try {

            const savedData = localStorage.getItem(STORAGE_KEY);

            if (savedData === null) {

                destinations = cloneDefaults();

                if (!saveDestinations()) {
                    storageAvailable = false;
                }

                return;
            }

            const parsedData = JSON.parse(savedData);

            if (!Array.isArray(parsedData)) {
                throw new Error("Saved destination data is not a valid list.");
            }

            destinations = parsedData
                .map(validateSavedRecord)
                .filter(Boolean);

        } catch (error) {

            console.error(
                "LocalLoop Admin: Could not load saved destinations.",
                error
            );

            storageAvailable = false;

            destinations = cloneDefaults();

            showMessage(
                "Saved data could not be read. Existing browser data was preserved. Changes cannot be saved until storage is available.",
                true
            );
        }
    }

    /* =====================================
       6. SAVE DESTINATIONS
    ===================================== */

    function saveDestinations() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(destinations)
            );

            storageAvailable = true;

            return true;

        } catch (error) {

            console.error(
                "LocalLoop Admin: Could not save destination records.",
                error
            );

            storageAvailable = false;

            showMessage(
                "Unable to save changes. Check browser storage availability.",
                true
            );

            return false;
        }
    }

    /* =====================================
       7. READ AND VALIDATE FORM DATA
    ===================================== */

    function getFormData() {

        const name = fields.name.value.trim();
        const category = normalize(fields.category.value);
        const locality = fields.locality.value.trim();
        const description = fields.description.value.trim();

        const rawLatitude = fields.latitude.value.trim();
        const rawLongitude = fields.longitude.value.trim();

        if (!name || !category || !locality || !description) {
            throw new Error(
                "Please complete all required destination fields."
            );
        }

        // Do not allow blank coordinates to become zero.
        if (!rawLatitude) {
            throw new Error("Please enter the destination latitude.");
        }

        if (!rawLongitude) {
            throw new Error("Please enter the destination longitude.");
        }

        const latitude = Number(rawLatitude);
        const longitude = Number(rawLongitude);

        if (
            !Number.isFinite(latitude) ||
            latitude < -90 ||
            latitude > 90
        ) {
            throw new Error(
                "Enter a valid latitude between -90 and 90."
            );
        }

        if (
            !Number.isFinite(longitude) ||
            longitude < -180 ||
            longitude > 180
        ) {
            throw new Error(
                "Enter a valid longitude between -180 and 180."
            );
        }

        const id = fields.id.value || createId();

        const duplicate = destinations.some(item =>
            normalize(item.name) === normalize(name) &&
            item.id !== id
        );

        if (duplicate) {
            throw new Error(
                "A destination with this name already exists."
            );
        }

        return {
            id,
            name,
            category,
            locality,
            bestTime: fields.bestTime.value.trim(),
            description,
            attractions: fields.attractions.value.trim(),
            tip: fields.tip.value.trim(),
            latitude,
            longitude
        };
    }

    /* =====================================
       8. UPDATE DASHBOARD STATISTICS
    ===================================== */

    function updateStatistics() {

        const natureCount = destinations.filter(
            item => normalize(item.category) === "nature"
        ).length;

        const heritageCount = destinations.filter(
            item => normalize(item.category) === "heritage"
        ).length;

        elements.total.textContent = destinations.length;
        elements.nature.textContent = natureCount;
        elements.heritage.textContent = heritageCount;

        elements.other.textContent =
            destinations.length - natureCount - heritageCount;
    }

    /* =====================================
       9. CREATE RECORD CARD
    ===================================== */

    function createRecordCard(destination) {

        const card = document.createElement("article");
        card.className = "record-card";
        card.dataset.id = destination.id;

        const heading = document.createElement("h3");
        heading.textContent = destination.name;

        const meta = document.createElement("p");
        meta.className = "record-meta";
        meta.textContent =
            `${destination.category} · ${destination.locality}`;

        const description = document.createElement("p");
        description.className = "record-description";
        description.textContent = destination.description;

        const coordinates = document.createElement("p");
        coordinates.className = "record-coordinates";
        coordinates.textContent =
            `Coordinates: ${destination.latitude}, ${destination.longitude}`;

        const actions = document.createElement("div");
        actions.className = "record-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "edit-record";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editDestination(destination.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-record";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            showDeleteConfirmation(destination.id, card);
        });

        actions.append(editButton, deleteButton);

        card.append(
            heading,
            meta,
            description,
            coordinates,
            actions
        );

        return card;
    }

    /* =====================================
       10. RENDER DESTINATIONS
    ===================================== */

    function renderDestinations() {

        const searchText = normalize(elements.search.value);

        elements.records.replaceChildren();

        const filteredDestinations = destinations.filter(destination => {

            const searchableText = normalize([
                destination.name,
                destination.category,
                destination.locality,
                destination.description,
                destination.attractions,
                destination.bestTime,
                destination.tip
            ].join(" "));

            return searchableText.includes(searchText);
        });

        filteredDestinations.forEach(destination => {

            elements.records.appendChild(
                createRecordCard(destination)
            );

        });

        elements.empty.hidden =
            filteredDestinations.length !== 0;

        updateStatistics();
    }

    /* =====================================
       11. RESET FORM
    ===================================== */

    function resetForm() {

        form.reset();

        fields.id.value = "";

        elements.heading.textContent = "Add a Destination";
        elements.save.textContent = "Save Destination";

        elements.cancel.hidden = true;
    }

    /* =====================================
       12. ADD DESTINATION
    ===================================== */

    function addDestination(record) {

        destinations.push(record);

        if (!saveDestinations()) {
            destinations.pop();
            return;
        }

        renderDestinations();
        resetForm();

        showMessage(
            "Destination added successfully."
        );
    }

    /* =====================================
       13. EDIT DESTINATION
    ===================================== */

    function editDestination(id) {

        const destination = destinations.find(
            item => item.id === id
        );

        if (!destination) {
            showMessage("Destination record not found.", true);
            return;
        }

        fields.id.value = destination.id;
        fields.name.value = destination.name;
        fields.category.value = destination.category;
        fields.locality.value = destination.locality;
        fields.bestTime.value = destination.bestTime;
        fields.description.value = destination.description;
        fields.attractions.value = destination.attractions;
        fields.tip.value = destination.tip;
        fields.latitude.value = destination.latitude;
        fields.longitude.value = destination.longitude;

        elements.heading.textContent = "Edit Destination";
        elements.save.textContent = "Update Destination";
        elements.cancel.hidden = false;

        showMessage("Editing " + destination.name + ".");

        form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    /* =====================================
       14. UPDATE DESTINATION
    ===================================== */

    function updateDestination(record) {

        const index = destinations.findIndex(
            item => item.id === record.id
        );

        if (index === -1) {
            showMessage("Destination record not found.", true);
            return;
        }

        const previousRecord = destinations[index];

        destinations[index] = record;

        if (!saveDestinations()) {
            destinations[index] = previousRecord;
            return;
        }

        renderDestinations();
        resetForm();

        showMessage(
            "Destination updated successfully."
        );
    }

    /* =====================================
       15. DELETE CONFIRMATION
    ===================================== */

    function showDeleteConfirmation(id, card) {

        const existingConfirmation =
            card.querySelector(".delete-confirm");

        if (existingConfirmation) {
            existingConfirmation.remove();
            return;
        }

        const confirmation = document.createElement("div");
        confirmation.className = "delete-confirm";

        const message = document.createElement("span");
        message.textContent =
            "Delete this destination record?";

        const confirmButton = document.createElement("button");
        confirmButton.type = "button";
        confirmButton.className = "confirm-delete";
        confirmButton.textContent = "Yes, Delete";

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.className = "cancel-delete";
        cancelButton.textContent = "Cancel";

        confirmButton.addEventListener("click", () => {
            deleteDestination(id);
        });

        cancelButton.addEventListener("click", () => {
            confirmation.remove();
        });

        confirmation.append(
            message,
            confirmButton,
            cancelButton
        );

        card.appendChild(confirmation);
    }

    /* =====================================
       16. DELETE DESTINATION
    ===================================== */

    function deleteDestination(id) {

        const index = destinations.findIndex(
            item => item.id === id
        );

        if (index === -1) return;

        const deletedRecord = destinations.splice(index, 1)[0];

        if (!saveDestinations()) {
            destinations.splice(index, 0, deletedRecord);
            return;
        }

        renderDestinations();

        if (fields.id.value === id) {
            resetForm();
        }

        showMessage(
            deletedRecord.name + " was deleted."
        );
    }

    /* =====================================
       17. FORM SUBMISSION
    ===================================== */

    form.addEventListener("submit", event => {

        event.preventDefault();

        try {

            const record = getFormData();

            if (fields.id.value) {
                updateDestination(record);
            } else {
                addDestination(record);
            }

        } catch (error) {

            showMessage(error.message, true);
        }
    });

    /* =====================================
       18. FORM BUTTONS
    ===================================== */

    elements.cancel.addEventListener("click", () => {

        resetForm();

        showMessage("Editing cancelled.");
    });

    elements.clear.addEventListener("click", () => {

        resetForm();

        showMessage("");
    });

    /* =====================================
       19. SEARCH
    ===================================== */

    elements.search.addEventListener("input", renderDestinations);

    /* =====================================
       20. STORAGE SYNCHRONIZATION
    ===================================== */

    window.addEventListener("storage", event => {

        if (event.key !== STORAGE_KEY) return;

        try {

            if (event.newValue === null) {
                destinations = cloneDefaults();
            } else {

                const parsedData = JSON.parse(event.newValue);

                if (!Array.isArray(parsedData)) {
                    return;
                }

                destinations = parsedData
                    .map(validateSavedRecord)
                    .filter(Boolean);
            }

            renderDestinations();

            showMessage(
                "Destination records were updated in another browser tab."
            );

        } catch (error) {

            console.error(
                "LocalLoop Admin: Could not synchronize storage.",
                error
            );

            showMessage(
                "Could not synchronize destination records.",
                true
            );
        }
    });

    /* =====================================
       21. INITIALIZE ADMIN DASHBOARD
    ===================================== */

    loadDestinations();
    renderDestinations();

});


/* ============================================
   MEDIFIND - ADMIN DASHBOARD
   Flask + Supabase Integration
============================================ */

const API_URL = "https://medicine-availability-finder-3t9j.onrender.com/api";

const adminToken = sessionStorage.getItem("adminToken");

if (!adminToken) {
    window.location.replace("admin-login.html");
}

let medicines = [];
let pharmacies = [];
let inventory = [];

// ============================================
// API REQUEST FUNCTION
// ============================================

async function sendAdminRequest(endpoint, method = "GET", body = null) {

    const options = {
        method,
        headers: {
            "Authorization": `Bearer ${adminToken}`,
            "Content-Type": "application/json"
        }
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);

        const data = await response.json();

        if (response.status === 401) {
            sessionStorage.removeItem("adminToken");
            window.location.replace("admin-login.html");
            throw new Error("Session expired. Please log in again.");
        }

        if (!response.ok) {
            throw new Error(data.error || data.message || "Request failed.");
        }

        return data;

    } catch (error) {

        if (error instanceof TypeError) {
            throw new Error("Cannot connect to Flask backend.");
        }

        throw error;
    }
}

// ============================================
// MESSAGE FUNCTION
// ============================================

function showMessage(id, message, success = false) {

    const element = document.getElementById(id);

    if (!element) return;

    element.textContent = message;
    element.style.color = success ? "#13865b" : "#d93025";
}

// ============================================
// DASHBOARD COUNTS
// ============================================

function updateDashboardCounts() {

    document.getElementById("totalMedicines").textContent =
        medicines.length;

    document.getElementById("totalPharmacies").textContent =
        pharmacies.length;

    document.getElementById("totalInventory").textContent =
        inventory.length;
}

// ============================================
// DISPLAY MEDICINES
// ============================================

function displayMedicines() {

    const table = document.getElementById("medicineTableBody");

    if (!table) return;

    table.innerHTML = "";

    if (medicines.length === 0) {
        table.innerHTML = `
            <tr><td colspan="6">No medicines found.</td></tr>
        `;
        return;
    }

    medicines.forEach(medicine => {

        const row = document.createElement("tr");

        [
            medicine.id,
            medicine.name,
            medicine.generic_name || "-",
            medicine.brand || "-",
            medicine.category || "-",
            medicine.prescription_required ? "Required" : "Not required"
        ].forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value ?? "-";
            row.appendChild(cell);

        });

        table.appendChild(row);
    });
}

// ============================================
// DISPLAY PHARMACIES
// ============================================

function displayPharmacies() {

    const table = document.getElementById("pharmacyTableBody");

    if (!table) return;

    table.innerHTML = "";

    if (pharmacies.length === 0) {
        table.innerHTML = `
            <tr><td colspan="5">No pharmacies found.</td></tr>
        `;
        return;
    }

    pharmacies.forEach(pharmacy => {

        const row = document.createElement("tr");

        [
            pharmacy.id,
            pharmacy.name,
            pharmacy.phone || "-",
            pharmacy.address || "-",
            pharmacy.city || "-"
        ].forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value ?? "-";
            row.appendChild(cell);

        });

        table.appendChild(row);
    });
}

// ============================================
// DISPLAY INVENTORY
// ============================================

function displayInventory() {

    const table = document.getElementById("inventoryTableBody");

    if (!table) return;

    table.innerHTML = "";

    if (inventory.length === 0) {
        table.innerHTML = `
            <tr><td colspan="6">No inventory records found.</td></tr>
        `;
        return;
    }

    inventory.forEach(item => {

        const medicine = medicines.find(
            m => Number(m.id) === Number(item.medicine_id)
        );

        const pharmacy = pharmacies.find(
            p => Number(p.id) === Number(item.pharmacy_id)
        );

        const row = document.createElement("tr");

        [
            item.id ?? "-",
            medicine ? medicine.name : item.medicine_id,
            pharmacy ? pharmacy.name : item.pharmacy_id,
            item.quantity,
            Number(item.price).toFixed(2),
            Number(item.quantity) > 0 ? "In Stock" : "Out of Stock"
        ].forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value ?? "-";
            row.appendChild(cell);

        });

        table.appendChild(row);
    });
}

// ============================================
// POPULATE INVENTORY DROPDOWNS
// ============================================

function populateInventoryDropdowns() {

    const medicineSelect =
        document.getElementById("inventoryMedicine");

    const pharmacySelect =
        document.getElementById("inventoryPharmacy");

    if (medicineSelect) {

        medicineSelect.innerHTML =
            '<option value="">Select Medicine</option>';

        medicines.forEach(medicine => {

            const option = document.createElement("option");

            option.value = medicine.id;
            option.textContent = medicine.name;

            medicineSelect.appendChild(option);
        });
    }

    if (pharmacySelect) {

        pharmacySelect.innerHTML =
            '<option value="">Select Pharmacy</option>';

        pharmacies.forEach(pharmacy => {

            const option = document.createElement("option");

            option.value = pharmacy.id;
            option.textContent = pharmacy.name;

            pharmacySelect.appendChild(option);
        });
    }
}

// ============================================
// LOAD DASHBOARD DATA
// ============================================

async function loadDashboardData() {

    try {

        const [
            medicineData,
            pharmacyData,
            inventoryData
        ] = await Promise.all([

            sendAdminRequest("/admin/medicines"),
            sendAdminRequest("/admin/pharmacies"),
            sendAdminRequest("/admin/inventory")

        ]);

        medicines = Array.isArray(medicineData) ? medicineData : [];
        pharmacies = Array.isArray(pharmacyData) ? pharmacyData : [];
        inventory = Array.isArray(inventoryData) ? inventoryData : [];

        displayMedicines();
        displayPharmacies();
        displayInventory();

        // Update medicine and pharmacy dropdowns
        populateInventoryDropdowns();

        updateDashboardCounts();

    } catch (error) {

        console.error("Dashboard Error:", error);

        showMessage("medicineMessage", error.message);
        showMessage("pharmacyMessage", error.message);
        showMessage("inventoryMessage", error.message);
    }
}

// ============================================
// ADD MEDICINE
// ============================================

const medicineForm = document.getElementById("medicineForm");

if (medicineForm) {

    medicineForm.addEventListener("submit", async event => {

        event.preventDefault();

        const medicine = {
            name: document.getElementById("medicineName").value.trim(),
            generic_name: document.getElementById("genericName").value.trim(),
            brand: document.getElementById("brand").value.trim(),
            category: document.getElementById("category").value.trim(),
            description: document.getElementById("description").value.trim(),
            prescription_required:
                document.getElementById("prescriptionRequired").checked
        };

        if (!medicine.name || !medicine.category) {
            showMessage(
                "medicineMessage",
                "Medicine name and category are required."
            );
            return;
        }

        try {

            const result = await sendAdminRequest(
                "/admin/medicines",
                "POST",
                medicine
            );

            medicineForm.reset();

            await loadDashboardData();

            showMessage(
                "medicineMessage",
                result.message || "Medicine added successfully!",
                true
            );

        } catch (error) {
            showMessage("medicineMessage", error.message);
        }
    });
}

// ============================================
// ADD PHARMACY
// ============================================

const pharmacyForm = document.getElementById("pharmacyForm");

if (pharmacyForm) {

    pharmacyForm.addEventListener("submit", async event => {

        event.preventDefault();

        const pharmacy = {
            name: document.getElementById("pharmacyName").value.trim(),
            phone: document.getElementById("pharmacyPhone").value.trim(),
            address: document.getElementById("pharmacyAddress").value.trim(),
            city: document.getElementById("pharmacyCity").value.trim(),
            state: document.getElementById("pharmacyState").value.trim(),
            pincode: document.getElementById("pharmacyPincode").value.trim()
        };

        if (Object.values(pharmacy).some(value => !value)) {
            showMessage("pharmacyMessage", "Please fill in all fields.");
            return;
        }

        if (!/^\d{6}$/.test(pharmacy.pincode)) {
            showMessage("pharmacyMessage", "Enter a valid 6-digit pincode.");
            return;
        }

        try {

            const result = await sendAdminRequest(
                "/admin/pharmacies",
                "POST",
                pharmacy
            );

            pharmacyForm.reset();

            await loadDashboardData();

            showMessage(
                "pharmacyMessage",
                result.message || "Pharmacy added successfully!",
                true
            );

        } catch (error) {
            showMessage("pharmacyMessage", error.message);
        }
    });
}

// ============================================
// ADD OR UPDATE INVENTORY
// ============================================

const inventoryForm = document.getElementById("inventoryForm");

if (inventoryForm) {

    inventoryForm.addEventListener("submit", async event => {

        event.preventDefault();

        const medicineId = Number(
            document.getElementById("inventoryMedicine").value
        );

        const pharmacyId = Number(
            document.getElementById("inventoryPharmacy").value
        );

        const quantity = Number(
            document.getElementById("stockQuantity").value
        );

        const price = Number(
            document.getElementById("medicinePrice").value
        );

        if (!medicineId || !pharmacyId) {
            showMessage(
                "inventoryMessage",
                "Please select a medicine and pharmacy."
            );
            return;
        }

        if (
            !Number.isInteger(quantity) ||
            quantity < 0 ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            showMessage(
                "inventoryMessage",
                "Enter a valid quantity and price."
            );
            return;
        }

        const inventoryData = {
            medicine_id: medicineId,
            pharmacy_id: pharmacyId,
            quantity: quantity,
            price: price
        };

        try {

            const result = await sendAdminRequest(
                "/admin/inventory",
                "POST",
                inventoryData
            );

            inventoryForm.reset();

            await loadDashboardData();

            showMessage(
                "inventoryMessage",
                result.message || "Inventory saved successfully!",
                true
            );

        } catch (error) {
            showMessage("inventoryMessage", error.message);
        }
    });
}

// ============================================
// ADMIN LOGOUT
// ============================================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", () => {

        sessionStorage.removeItem("adminToken");

        window.location.replace("admin-login.html");
    });
}

// ============================================
// INITIALIZE DASHBOARD
// ============================================

loadDashboardData();

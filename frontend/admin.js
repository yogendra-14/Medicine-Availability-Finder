
/* ============================================
   MEDIFIND - ADMIN DASHBOARD
   Flask + Supabase Integration
============================================ */

const API_URL = "http://127.0.0.1:5000/api";

// ============================================
// CHECK ADMIN LOGIN
// ============================================

const adminToken = sessionStorage.getItem("adminToken");

if (!adminToken) {
    window.location.href = "admin-login.html";
}

// ============================================
// COMMON API REQUEST FUNCTION
// ============================================

async function sendAdminRequest(endpoint, method = "GET", body = null) {

    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${adminToken}`
        }
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${endpoint}`, options);

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("Invalid response from Flask server.");
    }

    if (response.status === 401) {
        sessionStorage.removeItem("adminToken");
        window.location.href = "admin-login.html";
        throw new Error("Session expired. Please log in again.");
    }

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
    }

    return data;
}

// ============================================
// ADD MEDICINE
// ============================================

const medicineForm = document.getElementById("medicineForm");

if (medicineForm) {

    medicineForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const message = document.getElementById("message");

        const medicine = {
            name: document.getElementById("medicineName").value.trim(),
            generic_name: document.getElementById("genericName").value.trim(),
            brand: document.getElementById("brand").value.trim(),
            category: document.getElementById("category").value.trim()
        };

        if (!medicine.name) {
            message.textContent = "Please enter medicine name.";
            return;
        }

        message.textContent = "Adding medicine...";

        try {

            const result = await sendAdminRequest(
                "/admin/medicines",
                "POST",
                medicine
            );

            message.textContent =
                result.message || "Medicine added successfully!";

            medicineForm.reset();

            await loadStockOptions();

        } catch (error) {

            console.error("Medicine Error:", error);
            message.textContent = error.message;

        }

    });

}

// ============================================
// ADD PHARMACY
// ============================================

const pharmacyForm = document.getElementById("pharmacyForm");

if (pharmacyForm) {

    pharmacyForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const message = document.getElementById("pharmacyMessage");

        const pharmacy = {
            name: document.getElementById("pharmacyName").value.trim(),
            phone: document.getElementById("pharmacyPhone").value.trim(),
            address: document.getElementById("pharmacyAddress").value.trim(),
            city: document.getElementById("pharmacyCity").value.trim(),
            state: document.getElementById("pharmacyState").value.trim(),
            pincode: document.getElementById("pharmacyPincode").value.trim()
        };

        if (!pharmacy.name) {
            message.textContent = "Please enter pharmacy name.";
            return;
        }

        message.textContent = "Adding pharmacy...";

        try {

            const result = await sendAdminRequest(
                "/admin/pharmacies",
                "POST",
                pharmacy
            );

            message.textContent =
                result.message || "Pharmacy added successfully!";

            pharmacyForm.reset();

            await loadStockOptions();

        } catch (error) {

            console.error("Pharmacy Error:", error);
            message.textContent = error.message;

        }

    });

}

// ============================================
// MEDICINE AND PHARMACY DROPDOWNS
// ============================================

const stockForm = document.getElementById("stockForm");

const medicineDropdown = document.getElementById("stockMedicine");

const pharmacyDropdown = document.getElementById("stockPharmacy");

const stockMessage = document.getElementById("stockMessage");

async function loadStockOptions() {

    if (!medicineDropdown || !pharmacyDropdown) {
        return;
    }

    stockMessage.textContent = "Loading medicines and pharmacies...";

    try {

        const [medicines, pharmacies] = await Promise.all([

            sendAdminRequest("/admin/medicines"),

            sendAdminRequest("/admin/pharmacies")

        ]);

        // Clear existing options

        medicineDropdown.innerHTML =
            '<option value="">Select Medicine</option>';

        pharmacyDropdown.innerHTML =
            '<option value="">Select Pharmacy</option>';

        // Load medicine dropdown

        medicines.forEach(function(medicine) {

            const option = document.createElement("option");

            option.value = medicine.id;

            option.textContent = medicine.name;

            medicineDropdown.appendChild(option);

        });

        // Load pharmacy dropdown

        pharmacies.forEach(function(pharmacy) {

            const option = document.createElement("option");

            option.value = pharmacy.id;

            option.textContent = pharmacy.name;

            pharmacyDropdown.appendChild(option);

        });

        stockMessage.textContent =
            "Medicines and pharmacies loaded successfully!";

    } catch (error) {

        console.error("Dropdown Error:", error);

        stockMessage.textContent = error.message;

    }

}

// Load dropdowns when dashboard opens

if (stockForm) {

    loadStockOptions();

}

// ============================================
// ADD OR UPDATE INVENTORY
// ============================================

if (stockForm) {

    stockForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const medicineId = Number(medicineDropdown.value);

        const pharmacyId = Number(pharmacyDropdown.value);

        const price = Number(
            document.getElementById("stockPrice").value
        );

        const quantity = Number(
            document.getElementById("stockQuantity").value
        );

        // Validate input

        if (!medicineId || !pharmacyId) {

            stockMessage.textContent =
                "Please select a medicine and pharmacy.";

            return;

        }

        if (!Number.isFinite(price) || price < 0) {

            stockMessage.textContent =
                "Please enter a valid price.";

            return;

        }

        if (!Number.isInteger(quantity) || quantity < 0) {

            stockMessage.textContent =
                "Please enter a valid whole-number quantity.";

            return;

        }

        const stock = {

            medicine_id: medicineId,

            pharmacy_id: pharmacyId,

            price: price,

            quantity: quantity

        };

        stockMessage.textContent = "Saving inventory...";

        try {

            const result = await sendAdminRequest(
                "/admin/inventory",
                "POST",
                stock
            );

            stockMessage.textContent =
                result.message || "Inventory saved successfully!";

            stockForm.reset();

        } catch (error) {

            console.error("Inventory Error:", error);

            stockMessage.textContent = error.message;

        }

    });

}

// ============================================
// ADMIN LOGOUT
// ============================================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", function(event) {

        event.preventDefault();

        sessionStorage.removeItem("adminToken");

        window.location.href = "admin-login.html";

    });

}

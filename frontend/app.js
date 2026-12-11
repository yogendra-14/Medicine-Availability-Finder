const API_URL = "https://medicine-availability-finder-3t9j.onrender.com/api";

// Search medicines
async function searchMedicine() {
    const input =
        document.getElementById("medicineInput") ||
        document.getElementById("medicineSearch");

    const results = document.getElementById("medicineResults");

    if (!input || !results) {
        console.error("Search input or medicineResults element not found.");
        return;
    }

    const medicineInput = input.value.trim();

    if (!medicineInput) {
        results.innerHTML = "<p>Please enter a medicine name.</p>";
        return;
    }

    results.innerHTML = "<p>Searching medicines...</p>";

    try {
        const response = await fetch(
            `${API_URL}/medicines?name=${encodeURIComponent(medicineInput)}`
        );

        const medicines = await response.json();

        if (!response.ok) {
            throw new Error(medicines.error || "Medicine search failed.");
        }

        results.innerHTML = "";

        if (!medicines.length) {
            results.innerHTML = "<p>No medicines found.</p>";
            return;
        }

        medicines.forEach(medicine => {
            const card = document.createElement("div");
            card.className = "medicine-card";

            const heading = document.createElement("h3");
            heading.textContent = medicine.name;

            const brand = document.createElement("p");
            brand.textContent =
                "Brand: " + (medicine.brand || "Not specified");

            const button = document.createElement("button");
            button.textContent = "Check Availability";
            button.type = "button";

            button.addEventListener("click", () => {
                checkAvailability(medicine.id);
            });

            card.append(heading, brand, button);
            results.appendChild(card);
        });

    } catch (error) {
        console.error("Medicine search error:", error);
        results.innerHTML = "<p>Unable to search medicines. Check the server.</p>";
    }
}

// Check pharmacy availability
async function checkAvailability(medicineId) {
    const results = document.getElementById("medicineResults");

    results.innerHTML = "<p>Loading pharmacy details...</p>";

    try {
        const response = await fetch(
            `${API_URL}/availability/${medicineId}`
        );

        const pharmacies = await response.json();

        if (!response.ok) {
            throw new Error(pharmacies.error || "Availability request failed.");
        }

        results.innerHTML = "<h3>Pharmacy Availability</h3>";

        if (!pharmacies.length) {
            results.innerHTML += "<p>No pharmacy records found.</p>";
            return;
        }

        pharmacies.forEach(item => {
            const pharmacy = item.pharmacy || {};
            const card = document.createElement("div");
            card.className = "medicine-card";

            const name = document.createElement("h3");
            name.textContent = pharmacy.name || "Pharmacy";

            const address = document.createElement("p");
            address.textContent = [
                pharmacy.address,
                pharmacy.city,
                pharmacy.state,
                pharmacy.pincode
            ].filter(Boolean).join(", ");

            const price = document.createElement("p");
            price.textContent = "Price: ₹" + (item.price ?? "Not available");

            const stock = document.createElement("p");
            stock.textContent =
                (item.availability ||
                (Number(item.quantity) > 0 ? "In Stock" : "Out of Stock")) +
                " | Quantity: " + (item.quantity ?? 0);

            card.append(name, address, price, stock);
            results.appendChild(card);
        });

    } catch (error) {
        console.error("Availability error:", error);
        results.innerHTML = "<p>Unable to load pharmacy information.</p>";
    }
}

// Connect the search button/form
document.addEventListener("DOMContentLoaded", () => {
    const searchForm = document.getElementById("searchForm");
    const searchButton = document.getElementById("searchButton");

    if (searchForm) {
        searchForm.addEventListener("submit", event => {
            event.preventDefault();
            searchMedicine();
        });
    } else if (searchButton) {
        searchButton.addEventListener("click", searchMedicine);
    }
});

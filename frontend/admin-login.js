
const API_URL = "http://127.0.0.1:5000";

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "Logging in...";

    try {
        const response = await fetch(`${API_URL}/api/admin/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Login failed");
        }

        // Save admin authentication token
        localStorage.setItem("adminToken", data.token);

        loginMessage.textContent = "Login successful!";

        // Redirect to admin dashboard
        window.location.href = "admin.html";

    } catch (error) {
        console.error("Login error:", error);

        loginMessage.textContent =
            error.message || "Unable to connect to server.";

        loginMessage.style.color = "red";
    }
});

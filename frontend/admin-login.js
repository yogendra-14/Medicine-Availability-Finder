
/* ============================================
   MEDIFIND - ADMIN LOGIN
============================================ */

const API_URL = "https://medicine-availability-finder-3t9j.onrender.com/api";

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        loginMessage.textContent = "Logging in...";
        loginMessage.style.color = "#13865b";

        try {

            const response = await fetch(`${API_URL}/admin/login`, {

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
                throw new Error(data.error || data.message || "Login failed.");
            }

            if (!data.token) {
                throw new Error("Login response does not contain an authentication token.");
            }

            // Save token in sessionStorage
            sessionStorage.setItem("adminToken", data.token);

            loginMessage.textContent = "Login successful! Redirecting...";
            loginMessage.style.color = "#13865b";

            // Redirect to admin dashboard
            window.location.replace("admin.html");

        } catch (error) {

            console.error("Login Error:", error);

            loginMessage.textContent = error.message;

            loginMessage.style.color = "red";

        }

    });

}

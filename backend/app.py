
import os
from functools import wraps

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from supabase import create_client

# ==========================================
# CONFIGURATION
# ==========================================

load_dotenv()

app = Flask(__name__)
CORS(app)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "").strip().lower()

required_variables = {
    "SUPABASE_URL": SUPABASE_URL,
    "SUPABASE_KEY": SUPABASE_KEY,
    "SUPABASE_SERVICE_ROLE_KEY": SUPABASE_SERVICE_ROLE_KEY,
    "ADMIN_EMAIL": ADMIN_EMAIL
}

missing = [
    key for key, value in required_variables.items()
    if not value
]

if missing:
    raise RuntimeError(
        "Missing environment variables: " + ", ".join(missing)
    )

# Public client: user authentication
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Admin client: database operations
admin_supabase = create_client(
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY
)


# ==========================================
# HELPER FUNCTIONS
# ==========================================

def error_response(message, status=400):
    return jsonify({"error": message}), status


def verify_admin(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):

        auth_header = request.headers.get("Authorization", "")

        if not auth_header.startswith("Bearer "):
            return error_response("Authentication required", 401)

        token = auth_header[7:].strip()

        try:
            response = supabase.auth.get_user(token)
            user = response.user

            if (
                not user
                or (user.email or "").strip().lower() != ADMIN_EMAIL
            ):
                return error_response("Admin verification failed", 403)

            request.admin_user = user

        except Exception:
            app.logger.exception("Admin verification failed")
            return error_response("Invalid authentication", 401)

        return fn(*args, **kwargs)

    return wrapper


def get_single_row(response):
    rows = response.data or []
    return rows[0] if rows else None


def get_json_body():
    return request.get_json(silent=True) or {}


# ==========================================
# HOME API
# ==========================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "status": "success",
        "message": "MediFind Flask Backend is running!"
    })


# ==========================================
# HEALTH CHECK
# ==========================================

@app.route("/api/health", methods=["GET"])
def health():

    try:
        admin_supabase.table("medicines").select("id").limit(1).execute()

        return jsonify({
            "status": "success",
            "message": "Supabase connected successfully"
        })

    except Exception:
        app.logger.exception("Health check failed")
        return error_response("Supabase connection failed", 500)


# ==========================================
# ADMIN LOGIN
# ==========================================

@app.route("/api/admin/login", methods=["POST"])
def admin_login():

    body = get_json_body()

    email = (body.get("email") or "").strip()
    password = body.get("password") or ""

    if not email or not password:
        return error_response("Email and password are required")

    if email.lower() != ADMIN_EMAIL:
        return error_response("Admin access denied", 403)

    try:
        result = supabase.auth.sign_in_with_password({
            "email": email,
            "password": password
        })

        if not result.user or not result.session:
            return error_response("Invalid login credentials", 401)

        return jsonify({
            "message": "Admin login successful",
            "token": result.session.access_token
        })

    except Exception:
        app.logger.warning("Admin login failed")
        return error_response("Invalid login credentials", 401)


# ==========================================
# PUBLIC MEDICINE SEARCH
# ==========================================

@app.route("/api/medicines", methods=["GET"])
def search_medicines():

    name = (request.args.get("name") or "").strip()

    if not name:
        return error_response("Please enter a medicine name")

    try:
        result = (
            supabase.table("medicines")
            .select("*")
            .ilike("name", f"%{name}%")
            .order("name")
            .execute()
        )

        return jsonify(result.data or [])

    except Exception:
        app.logger.exception("Medicine search failed")
        return error_response("Unable to search medicines", 500)


# ==========================================
# ADMIN: GET ALL MEDICINES
# ==========================================

@app.route("/api/admin/medicines", methods=["GET"])
@verify_admin
def get_admin_medicines():

    try:
        result = (
            admin_supabase.table("medicines")
            .select("*")
            .order("name")
            .execute()
        )

        return jsonify(result.data or [])

    except Exception:
        app.logger.exception("Fetch medicines failed")
        return error_response("Unable to fetch medicines", 500)


# ==========================================
# ADMIN: ADD MEDICINE
# ==========================================

@app.route("/api/admin/medicines", methods=["POST"])
@verify_admin
def add_medicine():

    body = get_json_body()

    name = body.get("name")
    category = body.get("category")

    if not isinstance(name, str) or not name.strip():
        return error_response("Medicine name is required")

    if not isinstance(category, str) or not category.strip():
        return error_response("Medicine category is required")

    prescription_required = body.get("prescription_required", False)

    if not isinstance(prescription_required, bool):
        return error_response(
            "Prescription requirement must be true or false"
        )

    medicine = {
        "name": name.strip(),
        "generic_name": (body.get("generic_name") or "").strip() or None,
        "brand": (body.get("brand") or "").strip() or None,
        "category": category.strip(),
        "description": (body.get("description") or "").strip() or None,
        "prescription_required": prescription_required
    }

    try:
        result = (
            admin_supabase.table("medicines")
            .insert(medicine)
            .execute()
        )

        return jsonify({
            "message": "Medicine added successfully",
            "medicine": get_single_row(result)
        }), 201

    except Exception:
        app.logger.exception("Add medicine failed")
        return error_response("Unable to add medicine. Check your medicines table columns.", 500)


# ==========================================
# ADMIN: GET ALL PHARMACIES
# ==========================================

@app.route("/api/admin/pharmacies", methods=["GET"])
@verify_admin
def get_admin_pharmacies():

    try:
        result = (
            admin_supabase.table("pharmacies")
            .select("*")
            .order("name")
            .execute()
        )

        return jsonify(result.data or [])

    except Exception:
        app.logger.exception("Fetch pharmacies failed")
        return error_response("Unable to fetch pharmacies", 500)


# ==========================================
# ADMIN: ADD PHARMACY
# ==========================================

@app.route("/api/admin/pharmacies", methods=["POST"])
@verify_admin
def add_pharmacy():

    body = get_json_body()

    required_fields = [
        "name",
        "phone",
        "address",
        "city",
        "state",
        "pincode"
    ]

    pharmacy = {}

    for field in required_fields:

        value = body.get(field)

        if not isinstance(value, str) or not value.strip():
            return error_response(
                f"{field.replace('_', ' ').title()} is required"
            )

        pharmacy[field] = value.strip()

    try:
        result = (
            admin_supabase.table("pharmacies")
            .insert(pharmacy)
            .execute()
        )

        return jsonify({
            "message": "Pharmacy added successfully",
            "pharmacy": get_single_row(result)
        }), 201

    except Exception:
        app.logger.exception("Add pharmacy failed")
        return error_response("Unable to add pharmacy. Check your pharmacies table columns.", 500)


# ==========================================
# ADMIN: GET ALL INVENTORY
# ==========================================

@app.route("/api/admin/inventory", methods=["GET"])
@verify_admin
def get_admin_inventory():

    try:
        result = (
            admin_supabase.table("inventory")
            .select("*")
            .order("id")
            .execute()
        )

        return jsonify(result.data or [])

    except Exception:
        app.logger.exception("Fetch inventory failed")
        return error_response("Unable to fetch inventory", 500)


# ==========================================
# ADMIN: ADD OR UPDATE INVENTORY
# ==========================================

@app.route("/api/admin/inventory", methods=["POST"])
@verify_admin
def save_inventory():

    body = get_json_body()

    try:
        medicine_id = int(body.get("medicine_id"))
        pharmacy_id = int(body.get("pharmacy_id"))
        quantity = int(body.get("quantity"))
        price = float(body.get("price"))

    except (TypeError, ValueError):
        return error_response(
            "Enter valid medicine ID, pharmacy ID, quantity and price"
        )

    if (
        medicine_id <= 0
        or pharmacy_id <= 0
        or quantity < 0
        or price < 0
    ):
        return error_response(
            "Medicine ID and pharmacy ID must be positive. Quantity and price cannot be negative."
        )

    inventory_data = {
        "medicine_id": medicine_id,
        "pharmacy_id": pharmacy_id,
        "quantity": quantity,
        "price": price
    }

    try:
        result = (
            admin_supabase.table("inventory")
            .upsert(
                inventory_data,
                on_conflict="pharmacy_id,medicine_id"
            )
            .execute()
        )

        return jsonify({
            "message": "Stock saved successfully!",
            "inventory": get_single_row(result)
        }), 201

    except Exception:
        app.logger.exception("Save inventory failed")
        return error_response(
            "Unable to save stock. Check that the inventory table has a unique constraint on pharmacy_id and medicine_id.",
            500
        )


# ==========================================
# PUBLIC: CHECK PHARMACY AVAILABILITY
# ==========================================

@app.route("/api/availability/<int:medicine_id>", methods=["GET"])
def check_availability(medicine_id):

    if medicine_id <= 0:
        return error_response("Invalid medicine ID")

    try:
        result = (
            supabase.table("inventory")
            .select(
                "price, quantity, pharmacies("
                "id, name, phone, address, city, state, pincode)"
            )
            .eq("medicine_id", medicine_id)
            .execute()
        )

        availability = []

        for item in result.data or []:

            quantity = item.get("quantity") or 0

            availability.append({
                "pharmacy": item.get("pharmacies"),
                "price": item.get("price"),
                "quantity": quantity,
                "availability": (
                    "In Stock" if quantity > 0 else "Out of Stock"
                )
            })

        return jsonify(availability)

    except Exception:
        app.logger.exception("Availability lookup failed")
        return error_response("Unable to fetch availability", 500)


# ==========================================
# UNKNOWN API ROUTES
# ==========================================

@app.errorhandler(404)
def not_found(error):

    if request.path.startswith("/api/"):
        return jsonify({
            "error": "API route not found",
            "method": request.method,
            "path": request.path
        }), 404

    return jsonify({"error": "Page not found"}), 404


# ==========================================
# START FLASK SERVER
# ==========================================

if __name__ == "__main__":

    PORT = int(os.getenv("PORT", "5000"))

    app.run(
        host="127.0.0.1",
        port=PORT,
        debug=True
    )

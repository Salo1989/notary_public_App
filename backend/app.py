from flask import Flask, request, jsonify, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import stripe # type: ignore


app = Flask(__name__)
app.secret_key = "dev-secret-key"  # MVP only
CORS(app, supports_credentials=True)

DB_NAME = "bookings.db"

# ---------- DATABASE ----------
def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS notaries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            email TEXT UNIQUE,
            password TEXT
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            notary_id INTEGER,
            name TEXT,
            phone TEXT,
            service TEXT,
            after_hours INTEGER,
            price INTEGER,
            status TEXT DEFAULT 'New'
        )
    """)

    conn.commit()
    conn.close()

init_db()

# ---------- AUTH ----------

@app.route("/api/signup", methods=["POST"])
def signup():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid JSON"}), 400

    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO notaries (username, email, password) VALUES (?, ?, ?)",
            (
                data["username"],
                data["email"],
                generate_password_hash(data["password"])
            )
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"error": "User already exists"}), 400

    conn.close()
    return jsonify({"message": "Account created"}), 201


@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid JSON"}), 400

    conn = get_db()
    user = conn.execute(
        "SELECT * FROM notaries WHERE email = ?",
        (data["email"],)
    ).fetchone()
    conn.close()

    if user and check_password_hash(user["password"], data["password"]):
        session["notary_id"] = user["id"]
        return jsonify({"message": "Logged in"})

    return jsonify({"error": "Invalid credentials"}), 401


@app.route("/api/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Logged out"})

# ---------- PUBLIC NOTARY LOOKUP ----------

@app.route("/api/notary/<username>", methods=["GET"])
def get_notary(username):
    conn = get_db()
    notary = conn.execute(
        "SELECT id, username FROM notaries WHERE username = ?",
        (username,)
    ).fetchone()
    conn.close()

    if not notary:
        return jsonify({"error": "Notary not found"}), 404

    return jsonify({
        "id": notary["id"],
        "username": notary["username"],
        "name": notary["username"].capitalize()
    })

# ---------- PUBLIC BOOKING ----------

@app.route("/api/bookings", methods=["POST"])
def create_booking():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid JSON"}), 400

    conn = get_db()
    notary = conn.execute(
        "SELECT id FROM notaries WHERE username = ?",
        (data["username"],)
    ).fetchone()

    if not notary:
        conn.close()
        return jsonify({"error": "Notary not found"}), 404

    conn.execute(
        """
        INSERT INTO bookings (notary_id, name, phone, service, after_hours, price)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            notary["id"],
            data["name"],
            data["phone"],
            data["service"],
            int(data["afterHours"]),
            data["price"]
        )
    )

    conn.commit()
    conn.close()
    return jsonify({"message": "Booking saved"}), 201

# ---------- DASHBOARD ----------

@app.route("/api/bookings", methods=["GET"])
def get_bookings():
    notary_id = session.get("notary_id")
    if not notary_id:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    rows = conn.execute(
        """
        SELECT * FROM bookings
        WHERE notary_id = ?
        ORDER BY id DESC
        """,
        (notary_id,)
    ).fetchall()
    conn.close()

    return jsonify([dict(r) for r in rows])


@app.route("/api/bookings/<int:booking_id>", methods=["PATCH"])
def update_booking(booking_id):
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid JSON"}), 400

    conn = get_db()
    conn.execute(
        "UPDATE bookings SET status = ? WHERE id = ?",
        (data["status"], booking_id)
    )
    conn.commit()
    conn.close()

    return jsonify({"message": "Updated"})

# ---------- DIRECTORY ----------

@app.route("/api/notaries", methods=["GET"])
def list_notaries():
    conn = get_db()
    rows = conn.execute(
        "SELECT username FROM notaries ORDER BY username"
    ).fetchall()
    conn.close()

    return jsonify([
        {
            "username": row["username"],
            "name": row["username"].capitalize()
        }
        for row in rows
    ])



# ---------- STRIPE ----------

stripe.api_key = "sk_test_YOUR_SECRET_KEY_HERE"

@app.route("/api/create-checkout-session", methods=["POST"])
def create_checkout_session():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid JSON"}), 400

    checkout_session = stripe.checkout.Session.create(
        payment_method_types=["card"],
        mode="payment",
        line_items=[{
            "price_data": {
                "currency": "usd",
                "product_data": {
                    "name": f"Notary Service ({data['service']})"
                },
                "unit_amount": int(data["price"]) * 100,
            },
            "quantity": 1,
        }],
        success_url="http://localhost:5173/payment-success",
        cancel_url="http://localhost:5173/payment-cancel",
        metadata={
            "username": data["username"],
            "name": data["name"],
            "phone": data["phone"],
            "service": data["service"],
        }
    )

    return jsonify({"url": checkout_session.url})
# ---------- RUN ----------
if __name__ == "__main__":
    app.run(debug=True)

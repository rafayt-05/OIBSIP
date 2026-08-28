import os
import sqlite3
from pathlib import Path

from flask import Flask, flash, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

BASE_DIR = Path(__file__).resolve().parent
DATABASE = BASE_DIR / "users.db"

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-only-change-this-secret")
app.config["DATABASE"] = DATABASE


def get_db():
    connection = sqlite3.connect(app.config["DATABASE"])
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with get_db() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE COLLATE NOCASE,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_hash TEXT NOT NULL
            )
            """
        )


def validate_registration(username, email, password):
    errors = []
    if not username or not email or not password:
        errors.append("All fields are required.")
    if password and len(password) < 8:
        errors.append("Password must be at least 8 characters long.")
    if password and not any(character.isdigit() for character in password):
        errors.append("Password must contain at least one number.")
    if email and ("@" not in email or "." not in email.rsplit("@", 1)[-1]):
        errors.append("Enter a valid email address.")
    return errors


@app.route("/")
def index():
    return redirect(url_for("dashboard" if "user_id" in session else "login"))


@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        errors = validate_registration(username, email, password)

        if not errors:
            with get_db() as connection:
                existing_user = connection.execute(
                    "SELECT id FROM users WHERE username = ? OR email = ?",
                    (username, email),
                ).fetchone()
                if existing_user:
                    errors.append("That username or email is already registered.")
                else:
                    connection.execute(
                        "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
                        (username, email, generate_password_hash(password)),
                    )

        if errors:
            for error in errors:
                flash(error, "error")
            return render_template("register.html", username=username, email=email)

        flash("Registration successful. You can now log in.", "success")
        return redirect(url_for("login"))

    return render_template("register.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        identifier = request.form.get("identifier", "").strip()
        password = request.form.get("password", "")

        if not identifier or not password:
            flash("Username/email and password are required.", "error")
            return render_template("login.html", identifier=identifier)

        with get_db() as connection:
            user = connection.execute(
                "SELECT id, username, password_hash FROM users "
                "WHERE username = ? OR email = ?",
                (identifier, identifier.lower()),
            ).fetchone()

        if user is None or not check_password_hash(user["password_hash"], password):
            flash("Incorrect username/email or password.", "error")
            return render_template("login.html", identifier=identifier)

        session.clear()
        session["user_id"] = user["id"]
        session["username"] = user["username"]
        return redirect(url_for("dashboard"))

    return render_template("login.html")


@app.route("/dashboard")
def dashboard():
    if "user_id" not in session:
        flash("Please log in to access your dashboard.", "error")
        return redirect(url_for("login"))
    return render_template("dashboard.html", username=session["username"])


@app.post("/logout")
def logout():
    session.clear()
    flash("You have been logged out.", "success")
    return redirect(url_for("login"))


init_db()

if __name__ == "__main__":
    app.run(debug=True)

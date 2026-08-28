# Flask Login Authentication System

A simple Flask authentication project with registration, login, sessions, a protected dashboard, logout, SQLite, and Werkzeug password hashing.

## Run on Windows

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000` in a browser.

## Features

- Registration requires a username, email, and a password with at least 8 characters and one number.
- Duplicate usernames and emails are rejected without exposing database details.
- Login accepts either username or email and returns one generic credential error.
- `/dashboard` requires a Flask session and redirects unauthenticated visitors to `/login`.
- Logout clears the session.
- Passwords are stored as Werkzeug PBKDF2 hashes in `users.db`, never as plain text.

For deployment, set a strong random `SECRET_KEY` environment variable instead of using the development fallback.

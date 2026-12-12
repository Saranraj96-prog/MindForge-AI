from db.mysql_client import get_connection
from mysql.connector import Error
from datetime import datetime


def create_user(username: str, email: str, hashed_password: str, full_name: str = "", avatar_color: str = "#6366f1"):
    """Insert a new user into the database."""
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """INSERT INTO users (username, email, hashed_password, full_name, avatar_color)
               VALUES (%s, %s, %s, %s, %s)""",
            (username.strip(), email.strip().lower(), hashed_password, full_name, avatar_color)
        )
        conn.commit()
        user_id = cursor.lastrowid
        return get_user_by_id(user_id)
    except Error as e:
        conn.rollback()
        raise e
    finally:
        cursor.close()
        conn.close()


def get_user_by_username(username: str):
    """Fetch a user by username."""
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM users WHERE username = %s", (username.strip(),))
        return cursor.fetchone()
    finally:
        cursor.close()
        conn.close()


def get_user_by_email(email: str):
    """Fetch a user by email."""
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM users WHERE email = %s", (email.strip().lower(),))
        return cursor.fetchone()
    finally:
        cursor.close()
        conn.close()


def get_user_by_id(user_id: int):
    """Fetch a user by ID."""
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
        return cursor.fetchone()
    finally:
        cursor.close()
        conn.close()


def set_verified(user_id: int):
    """Mark a user as verified."""
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE users SET is_verified = 1 WHERE id = %s", (user_id,))
        conn.commit()
    finally:
        cursor.close()
        conn.close()


def update_last_login(user_id: int):
    """Update the last login timestamp."""
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE users SET last_login = %s WHERE id = %s", (datetime.utcnow(), user_id))
        conn.commit()
    finally:
        cursor.close()
        conn.close()

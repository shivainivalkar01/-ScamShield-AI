
import os
import sqlite3
import json
from pathlib import Path
from datetime import datetime, timezone


# ==============================
# DATABASE CONFIGURATION
# ==============================

if os.getenv("VERCEL"):
    DB_PATH = Path("/tmp/scamshield_history.db")
else:
    DB_PATH = Path(__file__).resolve().parent / "scamshield_history.db"


# ==============================
# DATABASE CONNECTION
# ==============================

def get_connection():
    connection = sqlite3.connect(str(DB_PATH))
    connection.row_factory = sqlite3.Row
    return connection


# ==============================
# INITIALIZE DATABASE
# ==============================

def initialize_database():
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS scan_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            scan_type TEXT NOT NULL,
            input_text TEXT NOT NULL,
            risk_score INTEGER DEFAULT 0,
            risk_level TEXT DEFAULT 'Unknown',
            findings TEXT,
            urls TEXT,
            result_data TEXT,
            created_at TEXT NOT NULL
        )
    """)

    connection.commit()
    connection.close()


# ==============================
# SAVE SCAN
# ==============================

def save_scan(scan_type: str, input_text: str, result: dict):
    connection = get_connection()

    score = result.get("score", result.get("risk_score", 0))
    risk = result.get("risk", result.get("risk_level", "Unknown"))

    findings = result.get("findings", [])
    urls = result.get("urls", [])

    connection.execute(
        """
        INSERT INTO scan_history (
            scan_type,
            input_text,
            risk_score,
            risk_level,
            findings,
            urls,
            result_data,
            created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            scan_type,
            input_text,
            score,
            risk,
            json.dumps(findings),
            json.dumps(urls),
            json.dumps(result),
            datetime.now(timezone.utc).isoformat()
        )
    )

    connection.commit()
    connection.close()


# ==============================
# GET ALL SCANS
# ==============================

def get_all_scans():
    connection = get_connection()

    records = connection.execute(
        """
        SELECT * FROM scan_history
        ORDER BY id DESC
        """
    ).fetchall()

    connection.close()

    history = []

    for record in records:
        item = dict(record)
        item["findings"] = json.loads(item["findings"] or "[]")
        item["urls"] = json.loads(item["urls"] or "[]")
        item["result_data"] = json.loads(item["result_data"] or "{}")

        history.append(item)

    return history


# ==============================
# DELETE ONE SCAN
# ==============================

def delete_scan(scan_id: int):
    connection = get_connection()

    cursor = connection.execute(
        "DELETE FROM scan_history WHERE id = ?",
        (scan_id,)
    )

    connection.commit()
    deleted = cursor.rowcount > 0
    connection.close()

    return deleted


# ==============================
# DELETE ALL SCANS
# ==============================

def delete_all_scans():
    connection = get_connection()

    connection.execute("DELETE FROM scan_history")

    connection.commit()
    connection.close()

    return True

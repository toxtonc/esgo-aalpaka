import sqlite3
import json

DB_PATH = "esgo.db"

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS company (
            id TEXT PRIMARY KEY,
            name TEXT,
            legal_form TEXT,
            nace_code TEXT,
            employees INTEGER,
            turnover_eur REAL
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS disclosures (
            id TEXT PRIMARY KEY,
            company_id TEXT,
            code TEXT,
            status TEXT,
            data_json TEXT
        )
    """)
    conn.commit()
    conn.close()

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

if __name__ == "__main__":
    init_db()

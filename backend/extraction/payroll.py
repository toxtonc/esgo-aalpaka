import requests
import json
import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
from config import OLLAMA_BASE_URL, OLLAMA_LLM_MODEL

def extract_payroll_data(text: str, tables: list) -> dict:
    """Post-process Docling output for payroll summaries using Qwen."""
    prompt = f"""
    Dai seguenti dati estratti da un payroll XLSX, calcola o estrai rigorosamente:
    1. total_employees (numero intero)
    2. male (maschi)
    3. female (femmine)
    4. permanent (contratto indeterminato)
    5. temporary (contratto determinato)
    6. avg_gross_hourly_male (paga oraria maschi)
    7. avg_gross_hourly_female (paga oraria femmine)

    Restituisci solo un JSON valido con queste chiavi esatte. /no_think

    Testo/Tabelle estratti: {text[:4000]}
    """
    try:
        req = requests.post(f"{OLLAMA_BASE_URL}/api/generate", json={
            "model": OLLAMA_LLM_MODEL,
            "prompt": prompt,
            "stream": False,
            "format": "json"
        }, timeout=300)
        return json.loads(req.json().get("response", "{}"))
    except Exception as e:
        print(f"LLM Extraction failed: {e}")
        return {
            "total_employees": 0, "male": 0, "female": 0,
            "permanent": 0, "temporary": 0,
            "avg_gross_hourly_male": 0.0, "avg_gross_hourly_female": 0.0
        }

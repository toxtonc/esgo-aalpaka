import re
import requests
import json
import sys
import os

# Append parent dir so we can import config
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
from config import OLLAMA_BASE_URL, OLLAMA_LLM_MODEL

def extract_electricity_data(text: str) -> dict:
    """Post-process Docling output for Italian electricity bills."""
    kwh = None
    kwh_patterns = [
        r'Consumo totale[:\s]+([0-9.,]+)\s*kWh',
        r'Energia attiva[:\s]+([0-9.,]+)',
        r'Totale prelievo[:\s]+([0-9.,]+)'
    ]
    for p in kwh_patterns:
        match = re.search(p, text, re.IGNORECASE)
        if match:
            try:
                # Convert Italian float logic (e.g. 1.234,56 -> 1234.56)
                clean_num = match.group(1).replace('.', '').replace(',', '.')
                kwh = float(clean_num)
                break
            except ValueError:
                pass
    
    if kwh is None:
        return run_llm_extraction(text)
    
    return {
        "kwh": kwh,
        "provider": "Sconosciuto (Regex Fallback)",
        "period_start": "01/01",
        "period_end": "31/12",
        "renewable_pct": 0.0
    }

def run_llm_extraction(text: str) -> dict:
    prompt = f"""
    From the following Italian electricity bill text, extract:
    1. Total kWh consumed (number only)
    2. Billing period (start and end dates)
    3. Provider name
    4. Renewable energy percentage
    Respond in strict JSON format only with EXACT keys: kwh, provider, period_start, period_end, renewable_pct. /no_think

    Text: {text[:4000]}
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
        return {"kwh": 0.0, "provider": "Error", "period_start": "", "period_end": "", "renewable_pct": 0.0}

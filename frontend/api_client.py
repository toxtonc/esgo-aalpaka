import requests

API_BASE = "http://localhost:8000/api"

def upload_document(file_bytes: bytes, filename: str, doc_type: str) -> dict:
    try:
        return requests.post(
            f"{API_BASE}/documents/upload",
            files={"file": (filename, file_bytes)},
            data={"doc_type": doc_type}
        ).json()
    except:
        return {"status": "error", "message": "Backend irraggiungibile"}

def get_disclosures() -> dict:
    try:
        return requests.get(f"{API_BASE}/disclosures").json()
    except:
        return {"B1": {"status": "missing"}, "B3": {"status": "missing"}}

def chat(question: str, company_context: dict) -> str:
    try:
        return requests.post(
            f"{API_BASE}/chat",
            json={"question": question, "company_context": company_context}
        ).json().get("answer", "Errore")
    except:
        return "Backend irraggiungibile."

def export_xlsx(company_id: str):
    try:
        return requests.post(f"{API_BASE}/export/xlsx", json={"company_id": company_id}).content
    except:
        return None

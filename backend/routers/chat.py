from fastapi import APIRouter
from pydantic import BaseModel
from typing import Dict

# Using absolute import logic
import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
from backend.rag.query import query_vsme

router = APIRouter()

class ChatRequest(BaseModel):
    question: str
    company_context: Dict

@router.post("/")
async def chat_endpoint(request: ChatRequest):
    """Question in, RAG answer out."""
    chunks = query_vsme(request.question, top_k=3)
    context = "\n".join([c["text"] for c in chunks]) if chunks else "Nessun contesto pertinente trovato nei manuali."
    
    import requests
    from config import OLLAMA_BASE_URL, OLLAMA_LLM_MODEL
    
    system_prompt = f"""
    Sei un assistente ESG che aiuta le PMI italiane a compilare lo standard VSME.
    Parli in italiano. Spieghi concetti tecnici in modo semplice e pratico.
    Usa IL SEGUENTE CONTESTO ESTRATTO DAL DOCUMENTO UFFICIALE VSME per rispondere con precisione.
    
    Dati aziendali attuali: {request.company_context}
    
    Contesto VSME Estratto:
    {context}
    
    Domanda dell'utente: {request.question}
    """
    
    try:
        req = requests.post(f"{OLLAMA_BASE_URL}/api/generate", json={
            "model": OLLAMA_LLM_MODEL,
            "prompt": system_prompt,
            "stream": False
        }, timeout=300)
        answer = req.json().get("response", "Errore nella generazione della risposta.")
    except Exception as e:
        print(f"Ollama Error: {e}")
        answer = f"Errore di connessione a Ollama: {e}. Assicurati che Ollama sia in esecuzione (es. 'ollama run qwen3.5:9b')."
    
    return {"answer": answer}

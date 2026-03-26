import requests
import chromadb
import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
from config import CHROMA_PERSIST_DIR, OLLAMA_BASE_URL, OLLAMA_EMBED_MODEL

def embed_text(text: str) -> list[float]:
    """Get embeddings from Qwen3-embedding via Ollama."""
    try:
        response = requests.post(
            f"{OLLAMA_BASE_URL}/api/embed",
            json={"model": OLLAMA_EMBED_MODEL, "input": text}
        )
        return response.json().get("embeddings", [[0.0]])[0]
    except Exception as e:
        print(f"Embedding failed: {e}")
        return [0.0] * 768

def query_vsme(question: str, top_k: int = 5) -> list[dict]:
    """Retrieves relevant chunks for a question."""
    try:
        chroma_client = chromadb.PersistentClient(path=CHROMA_PERSIST_DIR)
        collection = chroma_client.get_collection(name="vsme_collection")
        query_embedding = embed_text(question)
        
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k
        )
        
        chunks = []
        if 'documents' in results and results['documents']:
            for i, doc in enumerate(results['documents'][0]):
                meta = results['metadatas'][0][i] if 'metadatas' in results else {}
                chunks.append({"text": doc, "metadata": meta})
        return chunks
    except Exception as e:
        print(f"ChromaDB query failed: {e}")
        return []

if __name__ == "__main__":
    print(query_vsme("Cosa richiede la disclosure B3?"))

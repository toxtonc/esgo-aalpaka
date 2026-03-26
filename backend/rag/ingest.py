import os
import chromadb
import pymupdf  # fitz
from llama_index.core import VectorStoreIndex, StorageContext, Document
from llama_index.vector_stores.chroma import ChromaVectorStore
from llama_index.embeddings.ollama import OllamaEmbedding
import sys

# Aggiungiamo config al PATH
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
from config import OLLAMA_BASE_URL, OLLAMA_EMBED_MODEL

def extract_text_with_pymupdf(pdf_path):
    """Estrae testo pulito e leggibile evitando codici interni del PDF."""
    text = ""
    try:
        with pymupdf.open(pdf_path) as doc:
            for page in doc:
                text += page.get_text("text") + "\n"
    except Exception as e:
        print(f"Errore PyMuPDF su {pdf_path}: {e}")
    return text

def run_ingestion(data_dir: str = "data/"):
    print(f"🔄 Avvio Ingestion RAG della cartella: {data_dir}...")
    
    chroma_client = chromadb.PersistentClient(path="./chroma_db")
    chroma_collection = chroma_client.get_or_create_collection("vsme_collection")
    vector_store = ChromaVectorStore(chroma_collection=chroma_collection)
    storage_context = StorageContext.from_defaults(vector_store=vector_store)
    
    embed_model = OllamaEmbedding(model_name=OLLAMA_EMBED_MODEL, base_url=OLLAMA_BASE_URL)
    
    documents = []
    for f in os.listdir(data_dir):
        if f.lower().endswith(".pdf"):
            file_path = os.path.join(data_dir, f)
            print(f"📖 Lettura del testo leggibile da: {f}...")
            content = extract_text_with_pymupdf(file_path)
            
            if content.strip():
                doc = Document(text=content, metadata={"filename": f})
                documents.append(doc)
                print(f"✅ Documento {f} estratto correttamente ({len(content)} caratteri).")
            else:
                print(f"⚠️ Documento {f} sembra vuoto o non leggibile.")
        
    if documents:
        print(f"⚙️ Generazione Embeddings vettoriali in corso per {len(documents)} documenti...")
        index = VectorStoreIndex.from_documents(
            documents, 
            storage_context=storage_context, 
            embed_model=embed_model,
            show_progress=True
        )
        print("✅ Ingestion terminata! Database vettoriale generato con successo.")
    else:
        print("⚠️ Nessun testo valido trovato nei PDF della cartella data/.")

if __name__ == "__main__":
    run_ingestion()

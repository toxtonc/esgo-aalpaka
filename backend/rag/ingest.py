import os
import sys
import requests
import chromadb

# To allow running standalone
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

def run_ingestion(data_dir: str = "data/"):
    try:
        from llama_index.readers.docling import DoclingReader
    except ImportError:
        print("LlamaIndex or DoclingReader not available, skipping ingestion setup")
        return
        
    print(f"Reading documents from {data_dir} using Docling...")
    reader = DoclingReader()
    documents = []
    
    for f in os.listdir(data_dir):
        if f.lower().endswith(".pdf"):
            try:
                docs = reader.load_data(file_path=os.path.join(data_dir, f))
                documents.extend(docs)
                print(f"Loaded {f}")
            except Exception as e:
                print(f"Failed to load {f}: {e}")

    print("Splitting semantics...")
    try:
        from llama_index.core.node_parser import SentenceSplitter
        # Fallback to SentenceSplitter which is more stable across versions than SemanticSplitterNodeParser
        splitter = SentenceSplitter(chunk_size=512, chunk_overlap=50)
        nodes = splitter.get_nodes_from_documents(documents)
    except Exception as e:
        print(f"Splitting failed: {e}")
        return

    print("Storing chunks in ChromaDB...")
    # Make sure persist dir exists
    os.makedirs(CHROMA_PERSIST_DIR, exist_ok=True)
    chroma_client = chromadb.PersistentClient(path=CHROMA_PERSIST_DIR)
    collection = chroma_client.get_or_create_collection(name="vsme_docs")
    
    for i, node in enumerate(nodes):
        embedding = embed_text(node.text)
        collection.add(
            ids=[f"doc_{i}"],
            embeddings=[embedding],
            documents=[node.text],
            metadatas=[{"source": node.metadata.get('file_path', 'unknown')}]
        )
    print("Ingestion complete!")

if __name__ == "__main__":
    run_ingestion()

@echo off
color 0E
echo Installazione Plugin LlamaIndex e PyMuPDF Mancanti...
"C:\Users\hack-ai-thon\AppData\Local\Python\pythoncore-3.14-64\python.exe" -m pip install llama-index-vector-stores-chroma llama-index-embeddings-ollama pymupdf --quiet
echo Fatto! Ora il RAG avra i moduli per Ollama, ChromaDB e lettura PDF pulita.
pause

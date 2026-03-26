import streamlit as st
import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
from frontend.api_client import upload_document

st.title("📄 Upload Documenti")
st.write("Carica le tue bollette, bilanci e file paghe. Il sistema estrarrà automaticamente i dati necessari per il report VSME.")

doc_type = st.selectbox("Tipo di Documento", [
    "Bolletta Elettricità (PDF)",
    "Libro Unico del Lavoro / Payroll (XLSX, CSV)",
    "Bilancio (PDF, XLSX)"
])

uploaded_file = st.file_uploader("Scegli un file", type=["pdf", "xlsx", "csv"])

if uploaded_file is not None:
    if st.button("Elabora Documento"):
        with st.spinner("Analisi in corso tramite Docling + Qwen..."):
            result = upload_document(uploaded_file.getvalue(), uploaded_file.name, doc_type)
            if "status" in result and result["status"] == "processing":
                st.success(result.get("message", "Successo"))
                st.session_state.documents.append(uploaded_file.name)
            else:
                st.error("Errore durante l'elaborazione. Avvia FastAPI e Ollama.")

import streamlit as st
import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
from frontend.api_client import export_xlsx

st.title("📥 Esporta Report VSME")
st.write("Scarica il file Excel ufficiale EFRAG compilato, o procedi con XBRL.")

if st.button("Genera EFRAG Digital Template (XLSX)"):
    with st.spinner("Compilazione template in corso..."):
        piva = st.session_state.company.get("piva", "000000000")
        file_bytes = export_xlsx(piva)
        if file_bytes:
            st.download_button(
                label="⬇️ Scarica VSME_Report.xlsx",
                data=file_bytes,
                file_name="VSME_Report_Filled.xlsx",
                mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            )
            st.success("Template pronto!")
        else:
            st.error("Errore di connessione al backend.")

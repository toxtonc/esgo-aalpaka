import streamlit as st
import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
from frontend.api_client import get_disclosures

st.title("📊 Dashboard Aziendale")

with st.form("company_info"):
    col1, col2 = st.columns(2)
    with col1:
        name = st.text_input("Nome Azienda", value=st.session_state.company.get("name", ""))
        piva = st.text_input("Partita IVA", value=st.session_state.company.get("piva", ""))
        nace = st.text_input("Codice NACE", value=st.session_state.company.get("nace", "C25"))
    with col2:
        employees = st.number_input("Numero Dipendenti", value=st.session_state.company.get("employees", 0))
        turnover = st.number_input("Fatturato (€)", value=st.session_state.company.get("turnover", 0.0))
        legal_form = st.selectbox("Forma Giuridica", ["SRL", "SPA", "SNC", "SAS"], index=0)
    
    submitted = st.form_submit_button("Salva Dati Aziendali")
    if submitted:
        st.session_state.company = {
            "name": name, "piva": piva, "nace": nace,
            "employees": employees, "turnover": turnover, "legal_form": legal_form
        }
        st.success("Dati salvati!")

st.header("Stato Disclosures (Modulo Base B1-B11)")
disclosures = get_disclosures()

for code, info in disclosures.items():
    status = info["status"]
    icon = "🟢" if status == "completed" else "🔴"
    with st.expander(f"{icon} {code}"):
        st.write(f"Stato: {status}")
        if "data" in info and info["data"]:
            st.json(info["data"])
        else:
            st.write("Nessun dato ancora estratto. Vai alla sezione Upload.")

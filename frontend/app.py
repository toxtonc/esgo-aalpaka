import streamlit as st

st.set_page_config(
    page_title="ESGo — VSME per le PMI",
    page_icon="🌱",
    layout="wide",
    initial_sidebar_state="expanded"
)

st.sidebar.title("🌱 ESGo")
st.sidebar.markdown("Il tuo report VSME, automatizzato.")

if "company" not in st.session_state:
    st.session_state.company = {}
if "disclosures" not in st.session_state:
    st.session_state.disclosures = {
        f"B{i}": {"status": "missing", "data": {}} for i in range(1, 12)
    }
if "documents" not in st.session_state:
    st.session_state.documents = []

st.title("Benvenuto in ESGo 🌱")
st.write("Usa la barra laterale per navigare tra la **Dashboard**, il caricamento documenti (**Upload**), l'Assistente AI (**Chat**) e per scaricare il tuo report finale (**Export**).")

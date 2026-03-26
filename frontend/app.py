import streamlit as st

# Configurazione Pagina
st.set_page_config(
    page_title="VSME Compass — Rendicontazione ESG Intelligente",
    page_icon="🌱",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Leggiamo il contenuto del file HTML fornito dall'utente
try:
    with open("vsme-site.html", "r", encoding="utf-8") as f:
        html_code = f.read()
except FileNotFoundError:
    html_code = "<h1>Errore: File vsme-site.html non trovato nella root del progetto.</h1>"

# 1. CSS per nascondere componenti Streamlit superflui sulla Landing Page
st.markdown("""
    <style>
    /* Nascondi header Streamlit standard */
    header {visibility: hidden;}
    #MainMenu {visibility: visible;}
    footer {visibility: hidden;}
    
    /* Rimuovi margini Streamlit per far respirare l'HTML personalizzato */
    .block-container {
        padding-top: 0rem;
        padding-bottom: 0rem;
        padding-left: 0rem;
        padding-right: 0rem;
    }
    
    /* Stile per il bottone di Login di Streamlit sovrapposto o pulsanti di navigazione */
    .stButton>button {
        width: 100%;
        background-color: #2d4a35;
        color: white;
    }
    </style>
""", unsafe_allow_html=True)

# 2. Inserimento dell'HTML Personalizzato
# Nota: L'HTML dell'utente contiene già NAV, HERO, SECTIONS e il MODAL di login (estetico).
# Useremo un trucco: aggiungiamo un bottone Streamlit "Entra" nella sidebar per navigare davvero alle pagine tecniche.
st.components.v1.html(html_code, height=4500, scrolling=False)

# 3. Sidebar dedicata alla navigazione reale verso l'App tecnica
with st.sidebar:
    st.image("https://img.icons8.com/illustrations/64/000000/leaf.png", width=50)
    st.title("Area Riservata")
    st.write("Accedi agli strumenti di analisi ESG.")
    
    if st.button("🚀 Apri Dashboard Tecnica"):
        st.switch_page("pages/1_📊_Dashboard.py")
    
    st.divider()
    st.caption("VSME Compass v1.2.0 - Hackathon Edition")

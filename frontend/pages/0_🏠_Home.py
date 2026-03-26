import streamlit as st

# Pagina placeholder per far apparire la "Home" anche nel menu laterale delle pagine
st.set_page_config(page_title="ESGo - Home", page_icon="🏠")

st.info("💡 Torna alla pagina principale per visualizzare la Landing Page.")
if st.button("Vai alla Home"):
    st.switch_page("app.py")

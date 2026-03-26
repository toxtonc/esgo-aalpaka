import streamlit as st
import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
from frontend.api_client import chat

st.title("💬 VSME Assistant")
st.write("Chiedi chiarimenti sullo standard VSME. L'assistente cercherà direttamente nei documenti (RAG) e ti risponderà in italiano.")

if "messages" not in st.session_state:
    st.session_state.messages = []

for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

if prompt := st.chat_input("Es. Quali sono gli step per calcolare le emissioni Scope 2?"):
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    with st.chat_message("assistant"):
        with st.spinner("Ricerca nel ChromaDB e generazione con Qwen..."):
            answer = chat(prompt, company_context=st.session_state.company)
            st.markdown(answer)
    st.session_state.messages.append({"role": "assistant", "content": answer})

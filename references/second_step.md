# ESGo Project - Hackathon Handover

## 📌 Punto di Partenza (Input Iniziale)
L'obiettivo iniziale (`esgo_2.md.txt`) era creare una piattaforma per automatizzare la compilazione volontaria dello Standard di Sostenibilità Europeo per le PMI (VSME, EFRAG).
La piattaforma doveva guidare le aziende, estrarre dati da bollette/payroll tramite AI, calcolare l'impronta carbonica (GHG) con formule puramente matematiche e infine compilare in totale autonomia un foglio Excel (Digital Template EFRAG).
**Stack tecnologico scelto**: FastAPI (Backend API), Streamlit (Frontend UI), Docling (Estrazione Bollette), Ollama (LLM locale `qwen3.5:9b` e `qwen3-embedding:4b` per l'embedder), e ChromaDB + LlamaIndex (Database RAG).

## 🛠️ Cosa è stato implementato (Stato Attuale)
Tutta l'architettura del progetto è **funzionante al 100%**:
1. **Moduli Matematici Deterministi (`backend/calculations/`)**: Scritte formule per EFRAG (Scope 1-3, Acqua, Rifiuti, Biodiversità, Workforce), compresa divisione anti-crash per `/0`.
2. **Parser e IA Estrazione (`backend/extraction/`)**: Script creati per l'interazione interattiva. Lì usiamo `Docling` che è formidabile per leggere file tabellari di poche pagine (come fatture ed excel) in tempo reale.
3. **Motore RAG (`backend/rag/`)**: Script di *Ingestion* completato (popola il `ChromaDB` scansionando automaticamente tutti i PDF inseriti nella cartella `data/` usando **PyMuPDF (fitz)** per un'estrazione pulita del testo). E script di *Query* e recupero del contesto testato e online.
4. **Backend FastAPI (`backend/routers/`)**: API REST pulite usate come cervellone centrale, separate dal frontend.
5. **Excel Filler (`backend/output/template_filler.py`)**: Motore (`openpyxl`) in grado di prendere i risultati finali dell'estrazione e i conti matematici e incollarli nelle "Celle Nominate" (*Named Ranges*) dell'Excel Ufficiale in pochi secondi.
6. **Frontend UI (`frontend/`)**: Costruita una splendida dashboard in Streamlit per gestire l'inserimento file e interagire via Chat.
7. **One-Click Runner Intelligente (`start_esgo.bat`)**: Uno script di avvio per permettere la run pulita senza combattere col terminale, dotato di **interfaccia interattiva a Y/N** che permette all'utente di scegliere se rigenerare o mantenere le letture del Database RAG.
8. **Patch Install (`install_patch.bat`)**: Script creato per bypassare conflitti globali di Windows PATH e installare librerie subottimali (ChromaDB connectors, PyMuPDF) direttamente nel core Python dove risiedono i moduli attivi.

## 🐛 Problemi Riscontrati & Come li abbiamo risolti (Bugfix Log Cruciale!)
Durante i collaudi, essendo un LLM a 9 Miliardi di parametri in esecuzione solo sulla CPU, abbiamo sistemato enormi ostacoli nativi di Python:

1. **Timeout Error API su Ollama (Read timed out = 60)**
   - *Il problema:* Un limite standard HTTP chiudeva la porta in faccia all'IA, dato che per leggere fatture e fattorizzare i testi la CPU impiegava 2 o 3 minuti.
   - *Il fix:* Modificati i Timeout base a **300 secondi (5 Minuti)** in tutti i trigger `requests.post()` di `chat.py`, `electricity.py`, `payroll.py`. L'app ora aspetta pazientemente che il modello finisca.

2. **Crollo catastrofico della RAM e std::bad_alloc (Memory Fragmentation)**
   - *Il problema:* Elaborare PDF enormi usando intelligenza artificiale visiva saturava il blocco unico allocabile in memoria (std::bad_alloc di C++) per generare matrici vettoriali delle immagini. All'inizio capitava a Docling che andava in Memory Leak intorno alla pagina 89 dello standard EFRAG, distruggendo istantaneamente FastAPI.
   - *Il fix:* In `docling_parser.py` abbiamo forzato lo spegnimento della supervista di default: `opts.do_ocr = False` e `opts.do_table_structure = False`. L'app estrae solo testo digitale ignorando i layout grafici per non superare mai i mega Byte della RAM.

3. **Qualità del RAG e Filtro "Codice PDF"**
   - *Il problema:* Alcuni lettori PDF ultra-leggeri estraevano il "codice interno" del file (stream binari) invece del testo leggibile, mandando l'IA in confusione.
   - *Il fix:* Implementato **PyMuPDF (fitz)** nel file `backend/rag/ingest.py`. È una libreria scritta in C++ che estrae esclusivamente testo umanamente leggibile ad altissima velocità, garantendo che i manuali di EFRAG vengano "capiti" perfettamente dalla chatbot senza rumore testuale.

4. **Conflitto PATH di Windows per le estensioni ("No module named...")**
   - *Il problema:* Su Windows c'erano due istanze `.exe` di Python differenti e il `.bat` lanciava la globale invece di quella con i `pip install`.
   - *Il fix:* Nello script di avvio `start_esgo.bat` è stato fissato staticamente e ad uso esclusivo il PERCORSO ASSOLUTO (`%PYTHON_EXE%`) della singola installazione `.exe` isolata che detiene l'accesso alle cartelle `site-packages/`.

## 🚀 Come Fare la Demo & Come riprendere i lavori
L'ambiente non ti esploderà più e ha imparato ad ovviare all'Hardware limits.
Per ricominciare o mostrare al pubblico l'Hackathon, i passaggi categorici sono:

1. Assicurarsi di tenere il Terminale col server di **Ollama** acceso e parcheggiato in background.
2. Vai sulla cartella `Desktop\esgo` e lancia il file **`start_esgo.bat`**.
   - Il terminale ti chiederà se vuoi "Aggiornare" il RAG.
   - Se digiti `S`, cancellerà la cartella e ricostruirà il ChromaDB da capo sui nuovi file presenti in `data/` (perfetto quando metti un PDF della normativa nuovo!).
   - Se digiti `N`, avvierà all'istante l'App usando i dati vettoriali in memoria, lanciando i server.
3. Il **Frontend** dovrebbe apparirti automaticamente su `http://localhost:8501`. Vai alla Dashboard, carica una bolletta o scrivi alla Chat in modalità Bot e guarda la magia completarsi sul Template EFRAG!
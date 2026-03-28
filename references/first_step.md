# ESGo — Implementation Prompt

## Context

We are participating in a 2-day hackathon focused on ESG (Environmental, Social, Governance) problems for businesses, with solutions that must include AI (open-source/free models, RAG, Agents).

The jury evaluates: business strategy, business model, marketing/sales, scalability, ease of use, cybersecurity & business continuity, system completeness & marketability, maintenance & reliability, and architecture/engineering.

## The Problem

The VSME (Voluntary Sustainability Reporting Standard for non-listed SMEs) was published by EFRAG in December 2024. As of March 2026, the EU Omnibus I Directive (in force March 18, 2026) made VSME the reference framework for voluntary sustainability reporting for all European companies under 1,000 employees. Italian banks already map their ESG data requests to VSME disclosures for credit assessment.

The VSME has 20 disclosures (B1-B11 Basic Module, C1-C9 Comprehensive Module) covering energy, GHG emissions, water, waste, workforce, governance. Filling them requires extracting data from utility bills, payroll systems, fuel receipts, waste manifests — then applying specific formulas (emission factors, GHG intensity ratios, pay gap calculations) that most SME owners have never seen.

EFRAG provides a free Excel Digital Template (XLSX with named ranges) and an open-source XBRL converter. But the template requires manual data entry and ESG expertise that SMEs don't have.

## Our Solution: "ESGo"

An AI-powered Streamlit web platform that:
1. **Guides** SMEs through VSME compilation by telling them exactly which documents to upload for each disclosure
2. **Extracts** data from uploaded documents (PDFs, XLSX, CSV) using parsing + LLM-assisted extraction
3. **Calculates** VSME metrics using deterministic Python functions (emission factors, pay gaps, accident rates, GHG intensity)
4. **Fills** the official EFRAG Digital Template automatically
5. **Exports** XBRL-compliant reports via EFRAG's open-source converter
6. **Explains** the VSME standard via a RAG-powered chat agent in Italian

Tagline: "EFRAG built the form. We built the brain that fills it."

## Tech Stack

- **Frontend:** Streamlit (Python) — entire UI in Italian
- **Backend API:** FastAPI (Python) — all business logic, extraction, calculations, RAG queries. Streamlit calls FastAPI endpoints. This separation matters for the jury (architecture criterion) and for production scalability.
- **LLM:** Qwen 3.5 9B via Ollama (local, free, open-source). Pull with: `ollama pull qwen3.5:9b`
- **Embeddings:** Qwen 3 Embedding 4B via Ollama. Pull with: `ollama pull qwen3-embedding:4b`. Use Ollama's `/api/embed` endpoint to generate embeddings.
- **Vector Store:** ChromaDB (persistent, on disk)
- **Document Parsing:** Docling (by IBM, open-source, MIT license). Docling handles PDF, DOCX, XLSX, CSV, images with unified API. It extracts text, tables, and document structure in a single pipeline. Install: `pip install docling`
- **Semantic Chunking:** LlamaIndex for intelligent chunking of the VSME standard. Instead of fixed-size token splits, LlamaIndex's `SemanticSplitterNodeParser` groups semantically related paragraphs together, producing higher-quality RAG retrieval. Install: `pip install llama-index llama-index-core llama-index-readers-docling`
- **Calculations:** Pure Python deterministic functions (NO LLM for math)
- **Output:** openpyxl to fill EFRAG XLSX template, EFRAG's XBRL converter (Python/Flask, MIT license)
- **Database:** SQLite for hackathon (PostgreSQL in production)
- **Auth:** streamlit-authenticator for basic login on Streamlit side

## Project Structure

```
esgo/
├── backend/
│   ├── main.py                     # FastAPI app entry point
│   ├── routers/
│   │   ├── documents.py            # POST /documents/upload, GET /documents/{id}/status
│   │   ├── disclosures.py          # GET /disclosures, GET /disclosures/{code}, PUT /disclosures/{code}
│   │   ├── chat.py                 # POST /chat (RAG + LLM)
│   │   └── export.py               # POST /export/xlsx, POST /export/xbrl
│   ├── models.py                   # Pydantic schemas for request/response
│   ├── database.py                 # SQLite connection + tables
│   ├── rag/
│   │   ├── ingest.py               # Chunk VSME with LlamaIndex + embed with Qwen3-embedding via Ollama
│   │   └── query.py                # Retrieve relevant chunks for a query
│   ├── extraction/
│   │   ├── docling_parser.py       # Unified document parsing via Docling
│   │   ├── electricity.py          # Post-processing: electricity bill → kWh, provider, renewable %
│   │   ├── financial.py            # Post-processing: financial statement → turnover, balance sheet
│   │   └── payroll.py              # Post-processing: payroll summary → headcount, gender, contracts
│   ├── calculations/
│   │   ├── energy.py               # Fuel-to-MWh conversions (VSME paragraphs 86-89)
│   │   ├── emissions.py            # Scope 1, Scope 2, GHG intensity (paragraphs 98-109)
│   │   └── workforce.py            # Pay gap (§195), accident rate (§185), turnover rate (§183)
│   └── output/
│       └── template_filler.py      # Populate EFRAG XLSX named ranges with computed values
├── frontend/
│   ├── app.py                      # Main Streamlit entry point
│   ├── pages/
│   │   ├── 1_📊_Dashboard.py      # Company info + disclosure completion status
│   │   ├── 2_📄_Upload.py         # Guided document upload per disclosure
│   │   ├── 3_💬_Chat.py           # RAG-powered VSME assistant (Italian)
│   │   └── 4_📥_Export.py         # EFRAG template download + XBRL export
│   └── api_client.py              # Helper functions to call FastAPI endpoints
├── data/
│   ├── VSME_Standard.pdf           # Full 66-page VSME standard (for RAG ingestion)
│   ├── emission_factors.json       # IPCC + ISPRA emission factors for Italy
│   └── fuel_properties.json        # Net calorific values + densities per fuel type
├── templates/
│   └── VSME_Digital_Template.xlsx  # Official EFRAG template v1.2.0 (downloaded from EFRAG)
├── demo/
│   ├── bolletta_enel_example.pdf   # Fake but realistic Italian electricity bill
│   ├── payroll_summary.xlsx        # Fake payroll export (headcount, gender, contracts, pay)
│   └── bilancio_excerpt.pdf        # Fake financial statement extract (turnover, balance sheet)
├── config.py                       # Ollama URL, ChromaDB path, emission factors path
├── requirements.txt
└── README.md
```

## Detailed Implementation

### 1. RAG Pipeline (`backend/rag/`)

**`ingest.py`** — Run once to build the vector store:
- Load all the files in the `data/` folder using **Docling** via the LlamaIndex Docling reader (`llama-index-readers-docling`). Docling preserves document structure (headings, tables, paragraphs) which produces better chunks than raw text extraction.
- Use **LlamaIndex's `SemanticSplitterNodeParser`** for chunking. This groups semantically related content together instead of splitting at arbitrary token boundaries. Since the VSME is structured by numbered paragraphs (1-244), semantic chunking will naturally keep related guidance together (e.g., paragraphs 104-107 on Scope 1 calculation will stay in one chunk).
  - Configure with `buffer_size=1`, `breakpoint_percentile_threshold=85`
  - Embed model for the splitter: Qwen3-embedding 4B via Ollama
- Also ingest the VSME Appendix A (defined terms, pages 49-55) and Appendix B (sustainability issues list, pages 56-58)
- **Embeddings via Qwen3-embedding 4B through Ollama:**
  ```python
  import requests

  def embed_text(text: str) -> list[float]:
      """Get embeddings from Qwen3-embedding via Ollama."""
      response = requests.post(
          f"{OLLAMA_BASE_URL}/api/embed",
          json={"model": "qwen3-embedding:4b", "input": text}
      )
      return response.json()["embeddings"][0]
  ```
- Store in ChromaDB with persistent directory at `./chroma_db/`
- Metadata per chunk: `paragraph_number`, `section` (Basic/Comprehensive/Guidance), `disclosure_code` (B1-B11, C1-C9 if identifiable)

**LlamaIndex integration pattern:**
```python
from llama_index.core import VectorStoreIndex, Settings
from llama_index.core.node_parser import SemanticSplitterNodeParser
from llama_index.readers.docling import DoclingReader
from llama_index.core.schema import TextNode

# Read with Docling
reader = DoclingReader()
documents = reader.load_data("data/") #load all the files in the data folder

# Semantic chunking
splitter = SemanticSplitterNodeParser(
    buffer_size=1,
    breakpoint_percentile_threshold=85,
    embed_model=ollama_embed_model  # custom wrapper around Qwen3-embedding
)
nodes = splitter.get_nodes_from_documents(documents)

# Store in ChromaDB
# Use the embed_text() function above to embed each node, then store via ChromaDB client
```

**`query.py`** — Function `query_vsme(question: str, top_k: int = 5) -> list[dict]`:
- Embed the question using `embed_text()` (Qwen3-embedding 4B via Ollama)
- Query ChromaDB for top_k nearest chunks
- Return list of dicts with `text`, `paragraph_number`, `section`, `score`

### 1b. FastAPI Backend (`backend/main.py`)

The FastAPI app serves as the single source of truth for all business logic. Streamlit is a thin UI layer that calls these endpoints.

```python
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="ESGo API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Streamlit origin in production
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
from routers import documents, disclosures, chat, export
app.include_router(documents.router, prefix="/api/documents", tags=["documents"])
app.include_router(disclosures.router, prefix="/api/disclosures", tags=["disclosures"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(export.router, prefix="/api/export", tags=["export"])
```

**Key endpoints:**

```
POST /api/documents/upload        — accepts file, runs Docling parsing + extraction, returns extracted data
GET  /api/documents/{id}/status   — extraction job status

GET  /api/disclosures             — all 20 disclosures with completion status
GET  /api/disclosures/{code}      — single disclosure (e.g., B3) with extracted + computed data
PUT  /api/disclosures/{code}      — manual override / confirmation of extracted values

POST /api/chat                    — question in, RAG + Qwen3.5 answer out (streamed)

POST /api/export/xlsx             — generate filled EFRAG template, return file
POST /api/export/xbrl             — convert via EFRAG converter, return file
```

**Streamlit calls FastAPI via `frontend/api_client.py`:**
```python
import requests

API_BASE = "http://localhost:8000/api"

def upload_document(file_bytes: bytes, filename: str, doc_type: str) -> dict:
    return requests.post(
        f"{API_BASE}/documents/upload",
        files={"file": (filename, file_bytes)},
        data={"doc_type": doc_type}
    ).json()

def get_disclosures() -> dict:
    return requests.get(f"{API_BASE}/disclosures").json()

def chat(question: str, company_context: dict) -> str:
    return requests.post(
        f"{API_BASE}/chat",
        json={"question": question, "company_context": company_context}
    ).json()["answer"]

def export_xlsx(company_id: str) -> bytes:
    return requests.post(f"{API_BASE}/export/xlsx", json={"company_id": company_id}).content
```

### 2. Calculation Engine (`calculations/`)

CRITICAL: These are deterministic functions. No LLM. Implement EXACTLY the formulas from the VSME standard.

**`energy.py`:**
```python
def fuel_to_mwh(volume_liters: float, density_kg_per_liter: float, ncv_tj_per_gg: float) -> float:
    """VSME paragraphs 86-89. Convert fuel volume to MWh."""
    mass_tonnes = (volume_liters * density_kg_per_liter) / 1000
    tj = mass_tonnes * ncv_tj_per_gg / 1000
    mwh = tj * 277.78
    return round(mwh, 2)
```

**`emissions.py`:**
```python
def scope1_emissions(fuel_volume_m3: float, ncv_tj_per_m3: float, ef_tco2_per_tj: float) -> float:
    """VSME paragraph 104-105. Scope 1 from fuel combustion."""
    return round(fuel_volume_m3 * ncv_tj_per_m3 * ef_tco2_per_tj, 2)

def scope2_emissions(kwh: float, grid_ef_gco2_per_kwh: float) -> float:
    """VSME paragraph 108. Location-based Scope 2."""
    return round(kwh * grid_ef_gco2_per_kwh / 1_000_000, 2)

def ghg_intensity(total_ghg_tco2: float, turnover_eur: float) -> float:
    """VSME paragraph 31. GHG intensity = total GHG / turnover."""
    if turnover_eur == 0:
        return 0.0
    return round(total_ghg_tco2 / turnover_eur, 8)
```

**`workforce.py`:**
```python
def gender_pay_gap(avg_gross_hourly_male: float, avg_gross_hourly_female: float) -> float:
    """VSME paragraph 195. Percentage gap."""
    if avg_gross_hourly_male == 0:
        return 0.0
    return round(((avg_gross_hourly_male - avg_gross_hourly_female) / avg_gross_hourly_male) * 100, 2)

def accident_rate(num_accidents: int, total_hours_worked: int) -> float:
    """VSME paragraph 185. Rate per 200,000 hours."""
    if total_hours_worked == 0:
        return 0.0
    return round((num_accidents / total_hours_worked) * 200_000, 2)

def employee_turnover_rate(employees_left: int, avg_employees: float) -> float:
    """VSME paragraph 183."""
    if avg_employees == 0:
        return 0.0
    return round((employees_left / avg_employees) * 100, 2)
```

**`emission_factors.json`** — Include at minimum:
```json
{
  "electricity_grid": {
    "IT": {"ef_gco2_per_kwh": 315, "source": "ISPRA 2024", "year": 2024}
  },
  "fuels": {
    "natural_gas": {"ncv_tj_per_gg": 48.0, "ef_tco2_per_tj": 56.1, "density_kg_per_m3": 0.717},
    "diesel": {"ncv_tj_per_gg": 43.0, "ef_tco2_per_tj": 74.1, "density_kg_per_liter": 0.84},
    "gasoline": {"ncv_tj_per_gg": 44.3, "ef_tco2_per_tj": 69.3, "density_kg_per_liter": 0.75},
    "lpg": {"ncv_tj_per_gg": 47.3, "ef_tco2_per_tj": 63.1, "density_kg_per_liter": 0.54},
    "heating_oil": {"ncv_tj_per_gg": 40.4, "ef_tco2_per_tj": 77.4, "density_kg_per_liter": 0.94}
  }
}
```
Sources: IPCC 2006 Guidelines Table 2.2-2.3, ISPRA for Italian grid factor.

### 3. Document Extraction (`backend/extraction/`)

**`docling_parser.py`** — Unified document parsing via Docling:

Docling (by IBM, MIT license) handles all document formats (PDF, DOCX, XLSX, CSV, images) through a single API. It extracts text, tables, and document structure automatically — including OCR for scanned documents. This replaces PyMuPDF, pdfplumber, and openpyxl-for-reading. One parser for everything.

```python
from docling.document_converter import DocumentConverter

converter = DocumentConverter()

def parse_document(file_path: str) -> dict:
    """Parse any supported document with Docling. Returns structured content."""
    result = converter.convert(file_path)
    doc = result.document

    full_text = doc.export_to_markdown()

    tables = []
    for table in doc.tables:
        tables.append(table.export_to_dataframe())

    return {
        "text": full_text,
        "tables": tables,
        "metadata": {
            "num_pages": len(doc.pages) if hasattr(doc, 'pages') else None,
        }
    }
```

The domain-specific extractors below post-process Docling's output.

**`electricity.py`** — Post-process Docling output for Italian electricity bills:
- Takes the `text` from `docling_parser.parse_document()`
- Regex patterns to find:
  - Total kWh: patterns like `Consumo totale[:\s]+([0-9.,]+)\s*kWh`, `Energia attiva[:\s]+([0-9.,]+)`, `Totale prelievo[:\s]+([0-9.,]+)`
  - Provider name: check for known strings ("Enel", "A2A", "Edison", "Iren", "Hera", "Eni Plenitude")
  - Billing period: date ranges to determine if it covers full year
  - Renewable %: look for "energia verde", "100% rinnovabile", "garanzia d'origine"
- If regex fails on a specific field, fall back to LLM: send the extracted text to Qwen 3.5 via Ollama with prompt:
  ```
  From the following Italian electricity bill text, extract:
  1. Total kWh consumed (number only)
  2. Billing period (start and end dates)
  3. Provider name
  Respond in JSON format only. /no_think

  Text: {extracted_text}
  ```
  Note: `/no_think` at the end disables Qwen 3.5's internal reasoning mode, speeding up structured extraction where chain-of-thought is unnecessary.
- Return a dict: `{"kwh": float, "provider": str, "period_start": str, "period_end": str, "renewable_pct": float or None}`

**`payroll.py`** — Post-process Docling output for payroll summaries:
- Docling extracts tables directly as DataFrames from XLSX/CSV/PDF
- Look for columns matching: "sesso"/"genere", "tipo contratto"/"contratto", "retribuzione"/"RAL"/"paga oraria"
- Return: `{"total_employees": int, "male": int, "female": int, "permanent": int, "temporary": int, "avg_gross_hourly_male": float, "avg_gross_hourly_female": float}`

**`financial.py`** — Post-process Docling output for financial statement extracts:
- Regex on Docling's text output for: `Ricavi[:\s]+([0-9.,]+)`, `Fatturato[:\s]+([0-9.,]+)`, `Totale attivo[:\s]+([0-9.,]+)`
- Return: `{"turnover_eur": float, "balance_sheet_total_eur": float}`

### 4. EFRAG Template Filler (`backend/output/template_filler.py`)

- Open `templates/VSME_Digital_Template.xlsx` with openpyxl
- List all named ranges with `wb.defined_names` to map them to disclosure data points
- Write a function `fill_template(data: dict) -> bytes` that:
  1. Copies the template to a new workbook
  2. Writes values to the named ranges based on the `data` dict
  3. The `data` dict keys should match disclosure codes: `{"B1_legal_form": "SRL", "B1_nace": "C25", "B1_turnover": 5000000, "B3_electricity_renewable_mwh": 300, ...}`
  4. Returns the workbook as bytes for Streamlit download
- IMPORTANT: Inspect the actual template first. The named ranges may use specific formats. Preserve all formatting, formulas, and validation rules in the template — only write to data cells.

### 5. Streamlit Frontend

The Streamlit app is a thin UI layer. All business logic lives in FastAPI. Streamlit calls the backend via `frontend/api_client.py`.

**`frontend/app.py`** — Main entry point:
```python
import streamlit as st

st.set_page_config(
    page_title="ESGo — VSME per le PMI",
    page_icon="🌱",
    layout="wide",
    initial_sidebar_state="expanded"
)

st.sidebar.title("🌱 ESGo")
st.sidebar.markdown("Il tuo report VSME, automatizzato.")

# Initialize session state for company data and extracted values
if "company" not in st.session_state:
    st.session_state.company = {}
if "disclosures" not in st.session_state:
    st.session_state.disclosures = {
        f"B{i}": {"status": "missing", "data": {}} for i in range(1, 12)
    }
if "documents" not in st.session_state:
    st.session_state.documents = []
```

**`frontend/pages/1_📊_Dashboard.py`** — Company info + completion status:
- Form for: company name, legal form (dropdown), NACE code, P.IVA, number of employees, turnover, country
- Display a table/grid of all 11 Basic disclosures (B1-B11) with status indicators:
  - 🟢 Complete (all required data extracted and computed)
  - 🟡 Partial (some data available, gaps remain)
  - 🔴 Missing (no data yet)
- Show what documents are still needed for each incomplete disclosure
- Store everything in `st.session_state`

**`frontend/pages/2_📄_Upload.py`** — Guided document upload:
- For each disclosure, show:
  - What the disclosure requires (plain Italian explanation, pulled from RAG if needed)
  - What document types are accepted
  - File uploader (`st.file_uploader`)
- When a file is uploaded:
  1. Detect document type (electricity bill, payroll, financial statement) — by user selection from a dropdown
  2. Send file to `POST /api/documents/upload` via `api_client.upload_document()`
  3. Backend runs Docling parsing → domain-specific extraction → calculations
  4. Show extracted values for user confirmation ("Abbiamo trovato: 45.000 kWh. È corretto?")
  5. User confirms or manually corrects (corrections sent via `PUT /api/disclosures/{code}`)
  6. Dashboard auto-updates disclosure status

**`frontend/pages/3_💬_Chat.py`** — RAG-powered VSME assistant:
- Use `st.chat_message` and `st.chat_input` for the chat UI
- Calls `POST /api/chat` on the FastAPI backend, which handles RAG retrieval + Qwen 3.5 inference
- System prompt (in Italian, configured in backend):
  ```
  Sei un assistente ESG che aiuta le PMI italiane a compilare lo standard VSME.
  Parli in italiano. Spieghi concetti tecnici in modo semplice e pratico.
  Quando l'utente chiede di una specifica disclosure, usa il contesto VSME fornito per dare una risposta precisa.

  Dati aziendali attuali: {company_context from session_state}
  Contesto VSME: {rag_chunks}
  ```
- Flow: user question → Streamlit sends to FastAPI `/api/chat` → backend embeds with Qwen3-embedding → RAG query on ChromaDB → inject top-5 chunks into prompt → send to Qwen 3.5 via Ollama → stream response back to Streamlit

**`frontend/pages/4_📥_Export.py`** — Report generation:
- Show summary of all completed disclosures with their computed values
- Button: "Scarica Template EFRAG (XLSX)" → calls `POST /api/export/xlsx` → `st.download_button`
- Button: "Converti in XBRL" → calls `POST /api/export/xbrl` or shows link to https://xbrl.efrag.org/convert/

### 6. Demo Data (`demo/`)

Create realistic fake documents for the demo company "Meccanica Rossi Srl":
- **Company profile:** SRL, NACE C25.1 (fabricated metal products), Brescia, 45 employees, turnover €5M, balance sheet €3.2M
- **Electricity bill:** Create a realistic-looking PDF or use a simplified text format. Key data: 186,000 kWh total, Enel Energia, period Jan-Dec 2025, standard grid mix
- **Payroll summary:** XLSX with 45 rows. Columns: Nome, Sesso (M/F), Tipo Contratto (Indeterminato/Determinato), RAL, Ore Settimanali. Mix: 32M/13F, 40 permanent/5 temporary, avg male €15.20/hr, avg female €13.10/hr
- **Expected outputs for verification:**
  - B3 Energy: 186 MWh electricity (non-renewable)
  - B3 Scope 2: 186,000 kWh × 315 gCO2/kWh = 58.59 tCO2eq
  - B3 GHG intensity: 58.59 / 5,000,000 = 0.00001172
  - B8 Workforce: 45 total, 32M/13F, 40 permanent/5 temporary
  - B10 Pay gap: ((15.20 - 13.10) / 15.20) × 100 = 13.82%

### 7. Config (`config.py`)

```python
import os

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_LLM_MODEL = os.getenv("OLLAMA_LLM_MODEL", "qwen3.5:9b")
OLLAMA_EMBED_MODEL = os.getenv("OLLAMA_EMBED_MODEL", "qwen3-embedding:4b")
CHROMA_PERSIST_DIR = os.getenv("CHROMA_PERSIST_DIR", "./chroma_db")
EFRAG_TEMPLATE_PATH = os.getenv("EFRAG_TEMPLATE_PATH", "./templates/VSME_Digital_Template.xlsx")
EMISSION_FACTORS_PATH = os.getenv("EMISSION_FACTORS_PATH", "./data/emission_factors.json")
FUEL_PROPERTIES_PATH = os.getenv("FUEL_PROPERTIES_PATH", "./data/fuel_properties.json")
FASTAPI_HOST = os.getenv("FASTAPI_HOST", "http://localhost:8000")
ITALY_GRID_EF = 315  # gCO2eq/kWh, ISPRA 2024
```

## Implementation Order (PRIORITY)

Build in this exact order. If time runs short, cut from the bottom:

1. **`backend/calculations/`** — All formula functions + emission_factors.json + tests (1.5 hours)
2. **`backend/rag/ingest.py` + `backend/rag/query.py`** — Docling reader + LlamaIndex semantic chunking + Qwen3-embedding + ChromaDB storage. Test retrieval (2.5 hours)
3. **`backend/extraction/docling_parser.py` + `backend/extraction/electricity.py`** — Parse electricity bill → kWh (1.5 hours)
4. **`backend/main.py` + routers** — FastAPI skeleton with `/api/documents/upload`, `/api/disclosures`, `/api/export/xlsx` (1.5 hours)
5. **`backend/output/template_filler.py`** — Fill EFRAG template with hardcoded values first, then dynamic (1.5 hours)
6. **`frontend/app.py` + `frontend/api_client.py` + Dashboard + Upload pages** — Streamlit calling FastAPI (2 hours)
7. **`backend/extraction/payroll.py`** — Parse payroll via Docling → workforce data (1 hour)
8. **`frontend/pages/3_Chat.py`** + **`backend/routers/chat.py`** — RAG chat agent via FastAPI (1.5 hours)
9. **`frontend/pages/4_Export.py`** — Download buttons for XLSX + XBRL (1 hour)
10. **`backend/extraction/financial.py`** — Parse financial statement via Docling (0.5 hours)
11. **Demo polish** — End-to-end flow with demo data, fix bugs (2 hours)

## Non-Negotiable Demo Flow

The minimum viable demo that MUST work:

```
User enters company info (Meccanica Rossi Srl, NACE C25, 45 employees, €5M turnover)
    → User uploads electricity bill PDF
        → System extracts 186,000 kWh
        → System computes Scope 2: 58.59 tCO2eq
        → System computes GHG intensity: 0.00001172
        → User confirms values
    → User uploads payroll XLSX
        → System extracts: 45 employees, 32M/13F, 40 perm/5 temp
        → System computes gender pay gap: 13.82%
        → User confirms values
    → Dashboard shows B1 🟢, B3 🟢, B8 🟢, B10 🟡, rest 🔴
    → User downloads filled EFRAG template XLSX
    → User asks chat: "Cosa devo fare per completare B6?" → RAG answers in Italian
```

## Key Constraints

- **ALL models must be open-source and free.** No OpenAI, no Anthropic API, no paid services.
- **Ollama runs locally.** Start it before running the app. Pull both models: `ollama pull qwen3.5:9b` and `ollama pull qwen3-embedding:4b`
- **The entire app must run on a single machine** for the hackathon demo. Two processes: `uvicorn backend.main:app --port 8000` and `streamlit run frontend/app.py --server.port 8501`
- **Italian language** for all user-facing text.
- **Calculations are NEVER done by the LLM.** The LLM is for extraction assistance, chat, and explanation only. Math is deterministic Python.
- **The EFRAG template is the canonical output.** We don't invent our own report format.
- **Docling is the single document parser.** Do not use PyMuPDF, pdfplumber, or other parsers. Docling handles all formats.
- **LlamaIndex handles chunking only.** We use LlamaIndex's SemanticSplitterNodeParser for ingestion, but ChromaDB is the vector store queried at runtime (not LlamaIndex's built-in retriever). This keeps the query path simple.
- **Qwen 3.5 `/no_think` flag:** For structured extraction tasks (JSON output), append `/no_think` to the prompt to disable chain-of-thought reasoning and get faster, cleaner responses. For chat/explanation tasks, omit it to let the model reason.

## What We DON'T Build (but present in slides)

- 2FA authentication (describe architecture, show streamlit-authenticator as basic auth)
- PostgreSQL with encryption at rest (use SQLite for demo, show production schema)
- Redundant servers / disaster recovery (architecture diagram only)
- Kubernetes deployment (architecture diagram only)
- Geospatial enrichment for B5 Biodiversity / B6 Water stress (show the approach)
- Full document type coverage beyond 3 types (roadmap slide)
- Mobile app (mockup only)
- Prometheus/Grafana monitoring (architecture diagram only)

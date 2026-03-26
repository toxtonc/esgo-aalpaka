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

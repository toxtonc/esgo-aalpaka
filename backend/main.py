from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from backend.database import init_db

# Initialize routers
from backend.routers import documents, disclosures, chat, export

app = FastAPI(title="ESGo API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize DB
init_db()

# Include Routers
app.include_router(documents.router, prefix="/api/documents", tags=["documents"])
app.include_router(disclosures.router, prefix="/api/disclosures", tags=["disclosures"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(export.router, prefix="/api/export", tags=["export"])

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

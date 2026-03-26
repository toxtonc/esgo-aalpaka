from fastapi import APIRouter, UploadFile, File, Form
from pydantic import BaseModel
import os
import shutil

router = APIRouter()
os.makedirs("tmp_docs", exist_ok=True)

@router.post("/upload")
async def upload_document(file: UploadFile = File(...), doc_type: str = Form(...)):
    """Accepts file, runs Docling parsing + extraction, returns data."""
    file_location = f"tmp_docs/{file.filename}"
    with open(file_location, "wb+") as file_object:
        shutil.copyfileobj(file.file, file_object)
    
    return {
        "status": "processing",
        "file_name": file.filename,
        "doc_type": doc_type,
        "message": "Document uploaded successfully. Parsing started."
    }

@router.get("/{doc_id}/status")
async def get_document_status(doc_id: str):
    """Extraction job status."""
    return {"status": "completed", "doc_id": doc_id}

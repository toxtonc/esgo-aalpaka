from pydantic import BaseModel
from typing import Optional, Dict

class DisclosureResponse(BaseModel):
    code: str
    status: str
    data: Dict

class ChatRequest(BaseModel):
    question: str
    company_context: Dict

class ChatResponse(BaseModel):
    answer: str

class ExportRequest(BaseModel):
    company_id: str

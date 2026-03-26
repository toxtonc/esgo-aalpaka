from fastapi import APIRouter
from fastapi.responses import FileResponse
from pydantic import BaseModel
import os

router = APIRouter()

class ExportRequest(BaseModel):
    company_id: str

@router.post("/xlsx")
async def export_xlsx(request: ExportRequest):
    """Generate filled EFRAG template."""
    mock_file = "templates/VSME_Digital_Template_Filled.xlsx"
    os.makedirs("templates", exist_ok=True)
    if not os.path.exists(mock_file):
        with open(mock_file, "w") as f:
            f.write("mock")
            
    return FileResponse(mock_file, filename="VSME_Report.xlsx")

@router.post("/xbrl")
async def export_xbrl(request: ExportRequest):
    return {"message": "XBRL Conversion triggered."}

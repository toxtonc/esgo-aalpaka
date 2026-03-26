from fastapi import APIRouter
from typing import Dict, Any

router = APIRouter()

@router.get("/")
async def get_all_disclosures():
    """Returns all disclosures with completion status."""
    return {
        "B1": {"status": "missing"},
        "B3": {"status": "completed", "data": {"kwh": 186000}},
        "B8": {"status": "missing"}
    }

@router.get("/{code}")
async def get_disclosure(code: str):
    return {"code": code, "status": "completed", "data": {}}

@router.put("/{code}")
async def update_disclosure(code: str, data: Dict[str, Any]):
    return {"message": f"Disclosure {code} updated successfully", "data": data}

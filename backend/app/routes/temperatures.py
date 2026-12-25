from typing import Any

from fastapi import APIRouter


"""GET /measurements/latest	Viimeisin mittaus
GET /measurements?hours=24	Mittaushistoria
GET /measurements/stats	Minimi, maksimi ja keskiarvo
GET /devices/status	Laitteen yhteystila
GET /health	Backendin toimintatila

"""

router = APIRouter(prefix="/sensors", tags=["Temperatures"])



@router.get("/temperatures")
async def get_temperatures() -> dict[str, Any]:
    return {"message": "Get temperatures endpoint"}

@router.get("/temperatures/indoor")
async def get_temperatures() -> dict[str, Any]:
    return {"message": "Get indoor temperature endpoint"}

@router.get("/temperatures/outdoor")
async def get_temperatures() -> dict[str, Any]:
    return {"message": "Get outdoor temperature endpoint"}

@router.get("/temperatures/history")
async def get_temperatures() -> dict[str, Any]:
    return {"message": "Get temperatures history endpoint"}

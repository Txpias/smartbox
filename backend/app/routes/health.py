from typing import Any

from fastapi import APIRouter




router = APIRouter(prefix="/health", tags=["Health"])

@router.get("/status")
async def get_health_status() -> dict[str, Any]:
    return {"message": "Get health status endpoint"}

from typing import Any

from fastapi import APIRouter


router = APIRouter(prefix="/devices", tags=["Devices"])



@router.get("/status/device")
async def get_device_status(device_id: str) -> dict[str, Any]:
    return {"message": "Get device status endpoint"}

@router.get("/status")
async def get_all_devices_status() -> dict[str, Any]:
    return {"message": "Get all devices status endpoint"}

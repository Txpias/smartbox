from fastapi import APIRouter

from . import devices, health, temperatures


api_router = APIRouter(prefix="/api/routes", tags=["API"])

api_router.include_router(temperatures.router)
api_router.include_router(devices.router)
api_router.include_router(health.router)

__all__ = ["api_router"]

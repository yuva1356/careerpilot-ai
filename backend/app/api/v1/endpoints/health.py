from fastapi import APIRouter
from app.db.mongodb import get_database
from app.core.config import settings

router = APIRouter()


@router.get("")
async def health_check():
    db = get_database()
    db_status = "connected" if db is not None else "disconnected"
    return {
        "status": "ok",
        "service": settings.PROJECT_NAME,
        "database": db_status,
    }


@router.get("/ping")
async def ping():
    return {"ping": "pong"}

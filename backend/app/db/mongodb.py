
import logging
from typing import Optional

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.core.config import settings

logger = logging.getLogger(__name__)


class MongoDB:
    client: Optional[AsyncIOMotorClient] = None
    db: Optional[AsyncIOMotorDatabase] = None


db_manager = MongoDB()


async def ensure_indexes(db: AsyncIOMotorDatabase):
    try:
        await db.users.create_index("email", unique=True)
        await db.companies.create_index("slug", unique=True)
        await db.profiles.create_index("user_id", unique=True)
        await db.roadmaps.create_index("user_id", unique=True)
        await db.coach_sessions.create_index("user_id", unique=True)
        await db.progress_goals.create_index("user_id", unique=True)
        await db.otps.create_index("expires_at", expireAfterSeconds=0)
        await db.activities.create_index(
            [("user_id", 1), ("created_at", -1)]
        )
        await db.notifications.create_index(
            [("user_id", 1), ("created_at", -1)]
        )
        await db.resume_analyses.create_index(
            [("user_id", 1), ("created_at", -1)]
        )
        await db.assessment_attempts.create_index(
            [("user_id", 1), ("created_at", -1)]
        )

        logger.info("MongoDB indexes verified successfully")

    except Exception:
        logger.exception("Failed to create MongoDB indexes")


async def connect_to_mongo():
    logger.info("MongoDB connection function started")
    logger.info("Environment: %s", settings.ENVIRONMENT)
    logger.info("Debug mode: %s", settings.DEBUG)
    client: Optional[AsyncIOMotorClient] = None

    try:
        client = AsyncIOMotorClient(
            settings.MONGODB_URI,
            serverSelectionTimeoutMS=10000
        )

        await client.admin.command("ping")

        logger.info("MongoDB ping successful")

        db_manager.client = client
        db_manager.db = client[settings.DB_NAME]

        await ensure_indexes(db_manager.db)

        logger.info(
            "Connected to MongoDB database: %s",
            settings.DB_NAME
        )

    except Exception:
        logger.exception("MongoDB connection failed")

        if client is not None:
            client.close()

        db_manager.client = None
        db_manager.db = None

        if settings.ENVIRONMENT == "development" or settings.DEBUG:
            try:
                from mongomock_motor import AsyncMongoMockClient

                mock_client = AsyncMongoMockClient()

                db_manager.client = mock_client
                db_manager.db = mock_client[settings.DB_NAME]

                await ensure_indexes(db_manager.db)

                logger.warning(
                    "Using in-memory MongoDB fallback. "
                    "Data will not persist across restarts."
                )

                return

            except Exception:
                logger.exception(
                    "Failed to initialize in-memory MongoDB fallback"
                )

        raise RuntimeError(
            "MongoDB connection failed. Check database configuration."
        )


async def close_mongo_connection():
    if db_manager.client is not None:
        db_manager.client.close()
        db_manager.client = None
        db_manager.db = None

        logger.info("MongoDB connection closed")


def get_database() -> Optional[AsyncIOMotorDatabase]:
    return db_manager.db

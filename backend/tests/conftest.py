import pytest_asyncio
from mongomock_motor import AsyncMongoMockClient
from app.db.mongodb import db_manager


@pytest_asyncio.fixture
async def setup_mock_db():
    client = AsyncMongoMockClient()
    db = client["careerpilot_test"]
    db_manager.client = client
    db_manager.db = db
    yield db
    db_manager.client = None
    db_manager.db = None

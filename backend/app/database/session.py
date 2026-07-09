import os
import logging
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base
from backend.app.config.settings import settings

# Setup logging
logger = logging.getLogger(__name__)

# Ensure data directory exists for SQLite database
db_path = settings.DATABASE_URL
if db_path.startswith("sqlite:///"):
    # Target path relative to project root
    relative_path = db_path.replace("sqlite:///", "")
    dir_name = os.path.dirname(relative_path)
    if dir_name:
        os.makedirs(dir_name, exist_ok=True)

# Generate asynchronous database URL
async_db_url = settings.async_database_url
logger.info(f"Initializing Async Database Engine on route: {async_db_url}")

# Create Async Engine
engine = create_async_engine(
    async_db_url,
    connect_args={"check_same_thread": False} if "sqlite" in async_db_url else {}
)

# Async Session Factory
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

# Declarative Base
Base = declarative_base()

async def get_db():
    """
    Dependency helper yielding database session instances.
    Ensures rollback in case of exceptions and auto-closes sessions.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception as e:
            await session.rollback()
            logger.error(f"Database transaction exception occurred: {e}")
            raise e
        finally:
            await session.close()

async def init_db():
    """
    Creates database schema structures inside SQLite databases.
    Executed at startup event listeners.
    """
    logger.info("Initializing database schema tables.")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException

from backend.app.config.settings import settings
from backend.app.config.logging import setup_logging
from backend.app.database.session import init_db
from backend.app.api.routes import router as api_router

# Configure rotating logs
setup_logging()
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    FastAPI Lifespan management hook.
    Executes database structure migrations, preloads Whisper model, and logging on launch.
    """
    logger.info("Initializing SpeakSense AI Backend Service...")
    try:
        await init_db()
        logger.info("Database schemas initialized successfully.")
    except Exception as e:
        logger.critical(f"Database schema initialization failed on startup: {e}")
        raise e

    try:
        from backend.app.services.speech import load_whisper_model
        load_whisper_model()
        logger.info("Whisper model preloaded successfully on startup.")
    except Exception as e:
        logger.error(f"Whisper model preloading failed on startup (lazy loading will be used): {e}")
        
    yield
    logger.info("Shutting down SpeakSense AI Backend Service.")

# FastAPI Initialization
app = FastAPI(
    title=settings.APP_NAME,
    description="Development API Endpoint server for SpeakSense AI speech analytics portal.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Middleware (Required for frontend to reach local API ports)
# Allow local React Dev ports: localhost:3000, 5173 etc.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permits debugging connections in developmental local builds
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Router
app.include_router(api_router, prefix=settings.API_V1_STR)

# --------------------------------------------------------------------------
# GLOBAL EXCEPTION HANDLERS (Custom JSON Error Returns)
# --------------------------------------------------------------------------

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    Captures input Pydantic request validation exceptions and formats clean responses.
    """
    logger.warning(f"Request validation constraint error on route {request.url.path}: {exc.errors()}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "status": "error",
            "error_type": "ValidationError",
            "message": "Input validation constraints failed.",
            "details": exc.errors()
        }
    )

@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    """
    Formats standard FastAPI/Starlette HTTP status exceptions.
    """
    logger.warning(f"HTTP exception occurred on path {request.url.path}: status={exc.status_code}, detail={exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "status": "error",
            "error_type": "HTTPException",
            "message": exc.detail
        }
    )

@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    """
    Catch-all generic filter mapping internal codes into clean JSON responses.
    """
    logger.error(f"Unexpected internal server error on route {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "status": "error",
            "error_type": "ServerError",
            "message": "An unexpected server-side error occurred. Please verify logs."
        }
    )

@app.get("/")
def read_root():
    """
    Root status page.
    """
    return {
        "app": settings.APP_NAME,
        "environment": settings.APP_ENV,
        "status": "online",
        "api_v1_docs": f"{settings.API_V1_STR}/docs" if settings.DEBUG else "hidden"
    }

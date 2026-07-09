import os
import logging
from logging.handlers import RotatingFileHandler
from backend.app.config.settings import settings

def setup_logging():
    """
    Initializes the logging framework.
    Creates folder buffers, sets custom format templates, and activates
    console outputs and rotating log file handlers.
    """
    # Exclude root settings error if directory target is missing
    log_file_path = settings.LOG_FILE
    log_dir = os.path.dirname(log_file_path)
    
    if log_dir and not os.path.exists(log_dir):
        os.makedirs(log_dir, exist_ok=True)

    # Convert log levels from string names configuration
    numeric_level = getattr(logging, settings.LOG_LEVEL.upper(), None)
    if not isinstance(numeric_level, int):
        numeric_level = logging.INFO

    # Custom log format template
    log_format = "%(asctime)s - %(name)s - %(levelname)s - [%(filename)s:%(lineno)d] - %(message)s"
    formatter = logging.Formatter(log_format)

    # Root Logger Setup
    root_logger = logging.getLogger()
    root_logger.setLevel(numeric_level)

    # Empty already configured handlers to prevent duplicate lines
    if root_logger.hasHandlers():
        root_logger.handlers.clear()

    # Stream Handler (Standard Console output)
    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)
    console_handler.setLevel(numeric_level)
    root_logger.addHandler(console_handler)

    # Shared File Handler (Rotating buffer files)
    try:
        file_handler = RotatingFileHandler(
            log_file_path,
            maxBytes=10 * 1024 * 1024,  # 10 Megabyte limit per file
            backupCount=5,              # Keep up to 5 rotation sets
            encoding="utf-8"
        )
        file_handler.setFormatter(formatter)
        file_handler.setLevel(numeric_level)
        root_logger.addHandler(file_handler)
    except Exception as e:
        # Fallback if filesystem permission errors restrict write routes
        logging.warning(f"Unable to write logs directly to filesystem directory path {log_file_path}: {e}")

    # Set external libraries to quiet settings to prevent noise logs
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
    logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)
    logging.getLogger("transformers").setLevel(logging.WARNING)

    logging.info(f"Logging setup complete. Level: {settings.LOG_LEVEL}, Target Route: {log_file_path}")

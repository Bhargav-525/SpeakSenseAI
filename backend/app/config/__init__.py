from backend.app.config.settings import settings
from backend.app.config.logging import setup_logging

# Auto-initialize system-wide logging configuration on import
setup_logging()

__all__ = ["settings", "setup_logging"]

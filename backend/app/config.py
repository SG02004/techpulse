from __future__ import annotations

import os

from dotenv import load_dotenv

load_dotenv()


class Settings:
    newsapi_key: str
    gnews_key: str
    gemini_api_key: str
    frontend_origin: str

    def __init__(self) -> None:
        self.newsapi_key = os.getenv("NEWSAPI_KEY", "").strip()
        self.gnews_key = os.getenv("GNEWS_KEY", "").strip()
        self.gemini_api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173").strip()


settings = Settings()

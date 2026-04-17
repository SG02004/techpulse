from __future__ import annotations

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .feed_service import get_feed, get_trending
from .models import FeedResponse, TrendingResponse

app = FastAPI(title="TechPulse API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://127.0.0.1:5173", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/feed", response_model=FeedResponse)
async def feed(
    categories: str = Query(default=""),
    enabled_sources: str = Query(default=""),
    days_back: int = Query(default=7, ge=1, le=90),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> FeedResponse:
    selected_categories = [value.strip() for value in categories.split(",") if value.strip()]
    selected_sources = [value.strip() for value in enabled_sources.split(",") if value.strip()]
    articles, warnings = await get_feed(
        selected_categories=selected_categories,
        enabled_sources=selected_sources,
        days_back=days_back,
        limit=limit,
        offset=offset,
    )
    return FeedResponse(articles=articles, warnings=warnings)


@app.get("/api/trending", response_model=TrendingResponse)
async def trending(
    categories: str = Query(default=""),
    enabled_sources: str = Query(default=""),
    days_back: int = Query(default=3, ge=1, le=14),
) -> TrendingResponse:
    selected_categories = [value.strip() for value in categories.split(",") if value.strip()]
    selected_sources = [value.strip() for value in enabled_sources.split(",") if value.strip()]
    buckets, warnings = await get_trending(
        selected_categories=selected_categories,
        enabled_sources=selected_sources,
        days_back=days_back,
    )
    return TrendingResponse(categories=buckets, warnings=warnings)

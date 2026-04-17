from __future__ import annotations

from pydantic import BaseModel, Field


class FeedArticle(BaseModel):
    id: str
    title: str
    excerpt: str
    summary: str
    whyItMatters: str
    skillsCovered: list[str] = Field(default_factory=list)
    category: str
    level: str
    readTime: str
    publishedAt: str
    image: str
    url: str
    source: str
    sourceType: str


class FeedResponse(BaseModel):
    articles: list[FeedArticle]
    warnings: list[str]


class TrendingTopic(BaseModel):
    topic: str
    score: int


class TrendingBucket(BaseModel):
    category: str
    topics: list[TrendingTopic]


class TrendingResponse(BaseModel):
    categories: list[TrendingBucket]
    warnings: list[str]


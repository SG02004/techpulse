from __future__ import annotations

import asyncio
import re
from collections import Counter, defaultdict
from datetime import UTC, datetime, timedelta
from typing import Any

from .categories import (
    CATEGORY_QUERY_MAP,
    CATEGORY_SKILLS_MAP,
    DEFAULT_CATEGORIES,
    SKILL_KEYWORDS,
    STOPWORDS,
)
from .config import settings
from .models import FeedArticle, TrendingBucket, TrendingTopic
from .source_fetchers import fetch_company_blogs, fetch_devto, fetch_gnews, fetch_newsapi

ONE_DAY = timedelta(days=1)


def _parse_datetime(value: str) -> datetime:
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return datetime.now(UTC)
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=UTC)
    return parsed.astimezone(UTC)


def _normalize_categories(categories: list[str] | None) -> list[str]:
    if not categories:
        return DEFAULT_CATEGORIES
    allowed = set(DEFAULT_CATEGORIES)
    cleaned = [category.strip() for category in categories if category and category.strip() in allowed]
    return cleaned or DEFAULT_CATEGORIES


def _infer_category(selected_categories: list[str], text: str, hint: str = "") -> str:
    if hint in selected_categories:
        return hint
    lowered = text.lower()
    for category in selected_categories:
        keyword_string = CATEGORY_QUERY_MAP.get(category, "")
        keywords = [token.strip().lower() for token in keyword_string.split("OR") if token.strip()]
        if any(keyword in lowered for keyword in keywords):
            return category
    return selected_categories[0] if selected_categories else "General"


def _infer_level(title: str, excerpt: str) -> str:
    text = f"{title} {excerpt}".lower()
    if re.search(r"(deep|advanced|architecture|scal|resilien|production)", text):
        return "Advanced"
    if re.search(r"(guide|intro|basics|beginner|getting started)", text):
        return "Beginner"
    return "Intermediate"


def _estimate_read_time(excerpt: str) -> str:
    words = len([word for word in excerpt.split() if word.strip()])
    minutes = max(4, min(12, (words // 42) + 1))
    return f"{minutes} min read"


def _clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"\[\+\d+\s+chars\]", "", text or "")).strip()


def _default_image(article_id: str) -> str:
    return f"https://picsum.photos/seed/{article_id}/1200/800"


def _extract_skills(category: str, text: str) -> list[str]:
    lowered = text.lower()
    skills = []
    for skill in CATEGORY_SKILLS_MAP.get(category, []):
        keywords = SKILL_KEYWORDS.get(skill, [])
        if any(keyword in lowered for keyword in keywords):
            skills.append(skill)
    if skills:
        return skills[:4]
    return CATEGORY_SKILLS_MAP.get(category, [])[:3]


def _build_why_it_matters(category: str, skills: list[str]) -> str:
    skill_text = ", ".join(skills[:3]) if skills else "core engineering skills"
    return (
        f"This update is relevant for {category} because it highlights practical patterns teams can adopt now. "
        f"Focus on {skill_text} to turn this news into portfolio-ready learning."
    )


def _build_summary(excerpt: str, category: str) -> str:
    cleaned = _clean_text(excerpt)
    if not cleaned:
        return (
            f"This {category} update introduces current developments and practical direction for students. "
            "Open the article for implementation details and examples."
        )
    short = cleaned if len(cleaned) <= 320 else f"{cleaned[:317].rstrip()}..."
    return (
        f"{short} This {category} story helps you understand what changed, why it matters, and how to respond next."
    )


def _dedupe(items: list[FeedArticle]) -> list[FeedArticle]:
    seen: set[str] = set()
    deduped: list[FeedArticle] = []
    for item in items:
        key = f"{item.title.lower()}|{item.publishedAt[:10]}"
        if key in seen:
            continue
        seen.add(key)
        deduped.append(item)
    return deduped


def _normalize_records(records: list[dict[str, Any]], selected_categories: list[str]) -> list[FeedArticle]:
    normalized: list[FeedArticle] = []
    for record in records:
        title = (record.get("title") or "Untitled").strip()
        excerpt = (record.get("excerpt") or "No excerpt available.").strip()
        combined = f"{title} {excerpt}"
        category = _infer_category(
            selected_categories,
            combined,
            hint=record.get("hintCategory", ""),
        )
        skills = _extract_skills(category, combined)
        article_id = (record.get("id") or "").strip() or f"{re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')}-{int(datetime.now().timestamp())}"
        normalized.append(
            FeedArticle(
                id=article_id,
                title=title,
                excerpt=excerpt,
                summary=_build_summary(record.get("summary") or excerpt, category),
                whyItMatters=_build_why_it_matters(category, skills),
                skillsCovered=skills,
                category=category,
                level=_infer_level(title, excerpt),
                readTime=_estimate_read_time(excerpt),
                publishedAt=(record.get("publishedAt") or datetime.now(UTC).isoformat()),
                image=(record.get("image") or "").strip() or _default_image(article_id),
                url=(record.get("url") or "").strip(),
                source=(record.get("source") or "Unknown").strip(),
                sourceType=(record.get("sourceType") or "news").strip(),
            )
        )
    deduped = _dedupe(normalized)
    deduped.sort(key=lambda item: _parse_datetime(item.publishedAt), reverse=True)
    return deduped


async def get_feed(
    selected_categories: list[str] | None,
    enabled_sources: list[str] | None,
    days_back: int = 7,
    limit: int = 20,
    offset: int = 0,
) -> tuple[list[FeedArticle], list[str]]:
    categories = _normalize_categories(selected_categories)
    sources = enabled_sources or ["NewsAPI", "Dev.to", "GNews", "Company Blogs"]

    end = datetime.now(UTC)
    start = end - timedelta(days=max(1, min(days_back, 90)))

    tasks = []
    if "NewsAPI" in sources:
        tasks.append(asyncio.to_thread(fetch_newsapi, categories, start, end, settings.newsapi_key))
    if "GNews" in sources:
        tasks.append(asyncio.to_thread(fetch_gnews, categories, start, end, settings.gnews_key))
    if "Dev.to" in sources:
        tasks.append(asyncio.to_thread(fetch_devto, categories, start, end))
    if "Company Blogs" in sources:
        tasks.append(asyncio.to_thread(fetch_company_blogs, start, end))

    if not tasks:
        return [], ["No sources selected."]

    results = await asyncio.gather(*tasks, return_exceptions=True)
    raw_records: list[dict[str, Any]] = []
    warnings: list[str] = []

    for result in results:
        if isinstance(result, Exception):
            warnings.append(str(result))
            continue
        records, warning = result
        raw_records.extend(records)
        if warning:
            warnings.append(warning)

    normalized = _normalize_records(raw_records, categories)
    safe_limit = max(1, min(limit, 100))
    safe_offset = max(0, offset)
    # Pagination happens after normalization/sorting so each page is stable and predictable.
    paged = normalized[safe_offset : safe_offset + safe_limit]
    return paged, warnings


async def get_trending(
    selected_categories: list[str] | None,
    enabled_sources: list[str] | None,
    days_back: int = 3,
) -> tuple[list[TrendingBucket], list[str]]:
    articles, warnings = await get_feed(
        selected_categories=selected_categories,
        enabled_sources=enabled_sources,
        days_back=days_back,
        limit=120,
    )

    by_category: dict[str, Counter[str]] = defaultdict(Counter)
    for article in articles:
        tokens = re.findall(r"[a-zA-Z][a-zA-Z0-9.+#-]{2,}", article.title.lower())
        for token in tokens:
            if token in STOPWORDS:
                continue
            by_category[article.category][token] += 1

    buckets: list[TrendingBucket] = []
    for category, counter in by_category.items():
        topics = [TrendingTopic(topic=token, score=score) for token, score in counter.most_common(6)]
        if topics:
            buckets.append(TrendingBucket(category=category, topics=topics))

    buckets.sort(key=lambda bucket: bucket.category)
    return buckets, warnings

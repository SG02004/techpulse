from __future__ import annotations

import json
import re
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import UTC, datetime, timedelta
from email.utils import parsedate_to_datetime
from typing import Any

from .categories import CATEGORY_QUERY_MAP, DEFAULT_CATEGORIES

ONE_DAY = timedelta(days=1)


def _http_error_warning(source: str, error: Exception) -> str:
    if isinstance(error, urllib.error.HTTPError) and error.code == 429:
        return f"{source} rate limit reached (HTTP 429). Please retry in a few minutes."
    if isinstance(error, urllib.error.HTTPError):
        return f"{source} request failed (HTTP {error.code})."
    return f"{source} request failed."


def _http_get_json(url: str) -> Any:
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "TechPulseBot/1.0 (+https://localhost)",
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(request, timeout=14) as response:
        return json.loads(response.read().decode("utf-8"))


def _http_get_text(url: str) -> str:
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "TechPulseBot/1.0 (+https://localhost)",
            "Accept": "application/rss+xml, application/xml, text/xml, */*",
        },
    )
    with urllib.request.urlopen(request, timeout=14) as response:
        return response.read().decode("utf-8", errors="replace")


def _to_iso_date(date_value: datetime) -> str:
    return date_value.date().isoformat()


def _in_date_window(date_text: str, start: datetime, end: datetime) -> bool:
    try:
        parsed = datetime.fromisoformat(date_text.replace("Z", "+00:00"))
    except ValueError:
        return False
    return start <= parsed <= end


def _build_query(selected_categories: list[str]) -> str:
    categories = selected_categories or DEFAULT_CATEGORIES
    return " OR ".join(CATEGORY_QUERY_MAP.get(category, "") for category in categories if category)


def _compact_query(query: str, max_terms: int = 6, fallback: str = "technology") -> str:
    terms = [term.strip() for term in query.split("OR") if term.strip()]
    if not terms:
        return fallback
    compact = " OR ".join(terms[:max_terms])
    return compact or fallback


def _normalize_raw_items(items: list[dict[str, Any]], start: datetime, end: datetime) -> list[dict[str, Any]]:
    return [item for item in items if _in_date_window(item.get("publishedAt", ""), start, end)]


def fetch_newsapi(
    selected_categories: list[str],
    start: datetime,
    end: datetime,
    api_key: str,
) -> tuple[list[dict[str, Any]], str | None]:
    if not api_key:
        return [], "Backend NEWSAPI_KEY missing."

    query = _build_query(selected_categories) or "technology"
    params = {
        "q": query,
        "language": "en",
        "sortBy": "publishedAt",
        "pageSize": "40",
        "from": _to_iso_date(start),
        "to": _to_iso_date(end),
        "apiKey": api_key,
    }
    url = f"https://newsapi.org/v2/everything?{urllib.parse.urlencode(params)}"
    try:
        data = _http_get_json(url)
    except Exception as error:
        return [], _http_error_warning("NewsAPI", error)
    if not isinstance(data, dict):
        return [], "NewsAPI returned an invalid response."
    if data.get("status") == "error":
        message = str(data.get("message") or "Unknown NewsAPI error.")
        return [], f"NewsAPI error: {message}"

    raw = []
    for idx, item in enumerate(data.get("articles", [])):
        raw.append(
            {
                "source": "NewsAPI",
                "sourceType": "news",
                "id": item.get("url") or f"newsapi-{idx}",
                "title": item.get("title") or "Untitled",
                "excerpt": item.get("description") or item.get("content") or "No excerpt available.",
                "summary": item.get("content") or item.get("description") or "No summary available.",
                "image": item.get("urlToImage") or "",
                "publishedAt": item.get("publishedAt") or datetime.now(UTC).isoformat(),
                "url": item.get("url") or "",
            }
        )

    return _normalize_raw_items(raw, start, end), None


def fetch_gnews(
    selected_categories: list[str],
    start: datetime,
    end: datetime,
    api_key: str,
) -> tuple[list[dict[str, Any]], str | None]:
    if not api_key:
        return [], "Backend GNEWS_KEY missing."

    query = _compact_query(_build_query(selected_categories), max_terms=5)
    params = {
        "q": query,
        "lang": "en",
        "sortby": "publishedAt",
        "max": "30",
        "from": f"{_to_iso_date(start)}T00:00:00Z",
        "to": f"{_to_iso_date(end)}T23:59:59Z",
        "apikey": api_key,
    }
    url = f"https://gnews.io/api/v4/search?{urllib.parse.urlencode(params)}"
    try:
        data = _http_get_json(url)
    except Exception as error:
        return [], _http_error_warning("GNews", error)
    if not isinstance(data, dict):
        return [], "GNews returned an invalid response."
    if data.get("errors"):
        message = str(data.get("errors"))
        return [], f"GNews error: {message}"

    raw = []
    for idx, item in enumerate(data.get("articles", [])):
        raw.append(
            {
                "source": "GNews",
                "sourceType": "news",
                "id": item.get("url") or f"gnews-{idx}",
                "title": item.get("title") or "Untitled",
                "excerpt": item.get("description") or "No excerpt available.",
                "summary": item.get("content") or item.get("description") or "No summary available.",
                "image": item.get("image") or "",
                "publishedAt": item.get("publishedAt") or datetime.now(UTC).isoformat(),
                "url": item.get("url") or "",
            }
        )

    return _normalize_raw_items(raw, start, end), None


def fetch_devto(selected_categories: list[str], start: datetime, end: datetime) -> tuple[list[dict[str, Any]], str | None]:
    category_to_tag = {
        "Web Development": "webdev",
        "Data Science": "datascience",
        "Artificial Intelligence": "ai",
        "Cyber Security": "security",
        "Cloud Computing": "cloud",
        "DevOps": "devops",
    }
    tags = [category_to_tag.get(category, "") for category in (selected_categories or DEFAULT_CATEGORIES)]
    tags = [tag for tag in tags if tag]
    if not tags:
        tags = ["webdev"]

    collected: list[dict[str, Any]] = []
    warnings: list[str] = []
    for tag in tags[:3]:
        params = {"tag": tag, "per_page": "12", "top": "7"}
        url = f"https://dev.to/api/articles?{urllib.parse.urlencode(params)}"
        try:
            data = _http_get_json(url)
        except Exception as error:
            warnings.append(_http_error_warning("Dev.to", error))
            continue
        for idx, item in enumerate(data or []):
            collected.append(
                {
                    "source": "Dev.to",
                    "sourceType": "community-blog",
                    "id": item.get("url") or f"devto-{tag}-{idx}",
                    "title": item.get("title") or "Untitled",
                    "excerpt": item.get("description") or "No excerpt available.",
                    "summary": item.get("description") or "No summary available.",
                    "image": item.get("cover_image") or "",
                    "publishedAt": item.get("published_at") or datetime.now(UTC).isoformat(),
                    "url": item.get("url") or "",
                }
            )

    warning = "; ".join(dict.fromkeys(warnings)) if warnings else None
    return _normalize_raw_items(collected, start, end), warning


def _parse_rss_datetime(value: str) -> datetime | None:
    if not value:
        return None
    try:
        parsed = parsedate_to_datetime(value)
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=UTC)
        return parsed.astimezone(UTC)
    except (TypeError, ValueError):
        pass
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return parsed.astimezone(UTC)
    except ValueError:
        return None


def fetch_company_blogs(start: datetime, end: datetime) -> tuple[list[dict[str, Any]], str | None]:
    feeds = [
        {
            "source": "Netflix TechBlog",
            "url": "https://netflixtechblog.com/feed",
            "hint": "DevOps",
        },
        {
            "source": "AWS Blog",
            "url": "https://aws.amazon.com/blogs/aws/feed/",
            "hint": "Cloud Computing",
        },
        {
            "source": "NVIDIA Developer",
            "url": "https://developer.nvidia.com/blog/feed/",
            "hint": "Artificial Intelligence",
        },
        {
            "source": "Google Cloud Blog",
            "url": "https://cloud.google.com/blog/products/ai-machine-learning/rss/",
            "hint": "Artificial Intelligence",
        },
        {
            "source": "Meta Engineering",
            "url": "https://engineering.fb.com/feed/",
            "hint": "Web Development",
        },
    ]

    collected: list[dict[str, Any]] = []
    failed_sources: list[str] = []

    for feed in feeds:
        try:
            xml_text = _http_get_text(feed["url"])
            root = ET.fromstring(xml_text)
            items = root.findall(".//item")
            for idx, item in enumerate(items[:10]):
                title = (item.findtext("title") or "").strip() or "Untitled"
                link = (item.findtext("link") or "").strip()
                description = re.sub("<[^>]+>", " ", (item.findtext("description") or "")).strip()
                pub_date = _parse_rss_datetime(item.findtext("pubDate") or item.findtext("{http://www.w3.org/2005/Atom}updated") or "")
                if pub_date is None:
                    pub_date = datetime.now(UTC)
                if not (start <= pub_date <= end + ONE_DAY):
                    continue
                collected.append(
                    {
                        "source": feed["source"],
                        "sourceType": "company-blog",
                        "id": link or f"company-{feed['source']}-{idx}",
                        "title": title,
                        "excerpt": description or "No excerpt available.",
                        "summary": description or "No summary available.",
                        "image": "",
                        "publishedAt": pub_date.isoformat(),
                        "url": link,
                        "hintCategory": feed["hint"],
                    }
                )
        except Exception:
            failed_sources.append(feed["source"])

    warning = None
    if not collected and failed_sources:
        warning = "Company Blogs source is temporarily unavailable."
    elif len(failed_sources) == len(feeds):
        warning = "Company Blogs source is temporarily unavailable."
    return collected, warning

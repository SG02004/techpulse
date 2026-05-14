from __future__ import annotations

import json
from collections import Counter
from typing import Any

import google.generativeai as genai

from .config import settings


def generate_learning_path(read_events: list[dict[str, Any]], categories: list[str]) -> dict[str, Any]:
    try:
        genai.configure(api_key=settings.gemini_api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")

        selected_categories = categories or []
        events = read_events or []

        if events:
            category_counts = Counter(str(event.get("category", "Unknown")).strip() or "Unknown" for event in events)
            level_counts = Counter(str(event.get("level", "Unknown")).strip() or "Unknown" for event in events)
            total_articles = len(events)

            prompt = (
                "You are a tech learning advisor. "
                f"A user has read {total_articles} articles.\n"
                f"Their selected learning categories are: {selected_categories}.\n"
                f"Articles read per category: {dict(category_counts)}.\n"
                f"Difficulty levels read: {dict(level_counts)}.\n"
                "Based on this, generate a personalized 4-week learning roadmap.\n"
                "Respond ONLY with raw JSON in exactly this format, no markdown, no backticks, no explanation:\n"
                "{\n"
                '  "title": "Your Personalized Learning Path",\n'
                '  "summary": "one sentence describing where the user is right now",\n'
                '  "weeks": [\n'
                "    {\n"
                '      "week": 1,\n'
                '      "focus": "topic name",\n'
                '      "goal": "what they will achieve this week",\n'
                '      "actions": ["specific action 1", "specific action 2", "specific action 3"]\n'
                "    }\n"
                "  ],\n"
                '  "next_skill": "the single most important skill for this user to learn next"\n'
                "}\n"
                "Generate exactly 4 weeks. Make it specific to their actual categories and reading level."
            )
        else:
            prompt = (
                "You are a tech learning advisor. "
                "This user has not read any articles yet.\n"
                f"Their selected learning categories are: {selected_categories}.\n"
                "Create a beginner-friendly personalized 4-week learning roadmap using only those categories.\n"
                "Respond ONLY with raw JSON in exactly this format, no markdown, no backticks, no explanation:\n"
                "{\n"
                '  "title": "Your Personalized Learning Path",\n'
                '  "summary": "one sentence describing where the user is right now",\n'
                '  "weeks": [\n'
                "    {\n"
                '      "week": 1,\n'
                '      "focus": "topic name",\n'
                '      "goal": "what they will achieve this week",\n'
                '      "actions": ["specific action 1", "specific action 2", "specific action 3"]\n'
                "    }\n"
                "  ],\n"
                '  "next_skill": "the single most important skill for this user to learn next"\n'
                "}\n"
                "Generate exactly 4 weeks. Keep it practical and beginner-level."
            )

        response = model.generate_content(prompt)

        try:
            parsed = json.loads(response.text)
        except Exception:
            return {"error": "Could not generate learning path. Please try again."}

        return parsed if isinstance(parsed, dict) else {"error": "Could not generate learning path. Please try again."}
    except Exception:
        return {"error": "Could not generate learning path. Please try again."}

from __future__ import annotations

import json
from typing import Any

import google.generativeai as genai

from .config import settings


def generate_quiz(title: str, excerpt: str) -> dict[str, Any]:
    try:
        genai.configure(api_key=settings.gemini_api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")

        prompt = (
            "You are a tech education assistant. Based on the following article, generate exactly 3 multiple choice questions to test understanding.\n"
            f"Article title: {title}\n"
            f"Article excerpt: {excerpt}\n"
            "Respond ONLY with raw JSON in exactly this format, no markdown, no backticks, no explanation:\n"
            "{\n"
            '  "questions": [\n'
            "    {\n"
            '      "question": "question text here",\n'
            '      "options": ["A. option one", "B. option two", "C. option three", "D. option four"],\n'
            '      "correct": "A",\n'
            '      "explanation": "brief explanation of why this answer is correct"\n'
            "    }\n"
            "  ]\n"
            "}\n"
            "Generate exactly 3 questions. Make them specific to the article content."
        )

        response = model.generate_content(prompt)

        try:
            parsed = json.loads(response.text)
        except Exception:
            return {"error": "Could not generate quiz. Please try again."}

        return parsed if isinstance(parsed, dict) else {"error": "Could not generate quiz. Please try again."}
    except Exception:
        return {"error": "Could not generate quiz. Please try again."}

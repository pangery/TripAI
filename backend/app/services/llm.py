"""Volitelná vrstva LLM — bez klíče vrací None a použijí se seed taglines."""

import json
import re
from typing import Any, Dict, List, Optional

from app.config import get_settings


def _fallback_route_intro(city_name: str, place_names: List[str]) -> str:
    if not place_names:
        return "Zatím žádné výlety — swipeuj a naplň si itinerář."
    first = place_names[0]
    last = place_names[-1]
    c = city_name.lower()
    if "liberec" in c:
        theme = "přírodou a výhledy"
    elif "praha" in c or "prague" in c:
        theme = "historií a uličkami"
    else:
        theme = "objevy v okolí"
    return (
        f"Tady je tvůj dnešní plán v {city_name}: Začneme u „{first}“ a skončíme u „{last}“ "
        f"— mix {theme}, šité na míru tvým swipeům."
    )


async def generate_route_intro_llm(
    city_name: str, places: List[Dict[str, Any]]
) -> Optional[str]:
    settings = get_settings()
    if not settings.openai_api_key or not places:
        return None

    from openai import AsyncOpenAI

    client = AsyncOpenAI(api_key=settings.openai_api_key, timeout=settings.llm_timeout_s)
    names = [p.get("name", "") for p in places]

    prompt = (
        "Jsi Triprr — napiš jeden krátký úvod (max 2 věty) česky k městské trase výletů. "
        f"Město: {city_name}. Pořadí zastávek: {', '.join(names)}. "
        "Tón: hravý, Tinder-style, bez markdownu."
    )

    res = await client.chat.completions.create(
        model=settings.openai_model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.9,
        max_tokens=200,
    )
    text = (res.choices[0].message.content or "").strip()
    return text or None


async def enrich_taglines_llm(
    city: str,
    places: List[Dict[str, Any]],
    vibes: List[str],
) -> Optional[Dict[str, str]]:
    """
    Vrátí mapu id -> nový tagline.
    Při chybějícím klíči nebo výjimce vrátí None (použijí se seed texty).
    """
    settings = get_settings()
    if not settings.openai_api_key or not places:
        return None

    from openai import AsyncOpenAI

    client = AsyncOpenAI(api_key=settings.openai_api_key, timeout=settings.llm_timeout_s)

    payload = [
        {"id": p["id"], "name": p["name"], "vibeTags": p.get("vibeTags", [])}
        for p in places
    ]
    user = (
        "Úkol: pro každé místo napiš jeden krátký „Tinder-style“ tagline česky (max 140 znaků), "
        "vtipně, bez urážek. Město uživatele: "
        f"{city}. Preferované viby: {', '.join(vibes) or 'žádné speciální'}.\n"
        "Vstup (JSON pole): "
        + json.dumps(payload, ensure_ascii=False)
        + "\nVýstup: čistý JSON objekt mapující `id` místa na řetězec tagline, např. "
        '{"pr-1": "text...", "pr-2": "..."}'
    )

    res = await client.chat.completions.create(
        model=settings.openai_model,
        messages=[{"role": "user", "content": user}],
        temperature=0.85,
        max_tokens=800,
    )
    raw = (res.choices[0].message.content or "").strip()
    raw = re.sub(r"^```(?:json)?\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)
    try:
        data = json.loads(raw)
        if isinstance(data, dict):
            return {str(k): str(v) for k, v in data.items()}
    except json.JSONDecodeError:
        pass
    return None


def route_intro_sync_fallback(city_name: str, place_names: List[str]) -> str:
    return _fallback_route_intro(city_name, place_names)

from typing import Dict, List

from app.models import CardsRequest, TripPlaceOut
from app.services.geo import distance_km
from app.services.llm import enrich_taglines_llm
from app.services.seed_places import (
    MOCK_PLACES,
    filter_by_vibes,
    resolve_mock_city,
)


async def build_cards(req: CardsRequest) -> List[TripPlaceOut]:
    key = resolve_mock_city(req.city)
    raw = MOCK_PLACES[key]
    filtered = filter_by_vibes(raw, req.vibes)
    base = filtered if filtered else raw

    seeds: List[Dict] = [dict(p) for p in base]

    new_lines = await enrich_taglines_llm(req.city, seeds, req.vibes)
    if new_lines:
        for s in seeds:
            tid = s["id"]
            if tid in new_lines:
                s["tagline"] = new_lines[tid]

    out: List[TripPlaceOut] = []
    for s in seeds:
        d = distance_km(req.lat, req.lng, s["latitude"], s["longitude"])
        out.append(
            TripPlaceOut(
                id=s["id"],
                name=s["name"],
                tagline=s["tagline"],
                latitude=s["latitude"],
                longitude=s["longitude"],
                distance_km=d,
                vibe_tags=s["vibeTags"],
                image_url=s["imageUrl"],
            )
        )
    return out

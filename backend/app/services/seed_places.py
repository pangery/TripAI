"""Stejná logika měst jako ve frontě — Praha (historie), Liberec (příroda)."""

from typing import Dict, List, Literal, TypedDict


class PlaceSeed(TypedDict):
    id: str
    name: str
    tagline: str
    latitude: float
    longitude: float
    vibeTags: List[str]
    imageUrl: str


MockCityKey = Literal["praha", "liberec", "generic"]


def resolve_mock_city(city: str) -> MockCityKey:
    c = city.lower()
    if "praha" in c or "prague" in c:
        return "praha"
    if "liberec" in c:
        return "liberec"
    return "generic"


MOCK_PLACES: Dict[MockCityKey, List[PlaceSeed]] = {
    "praha": [
        {
            "id": "pr-1",
            "name": "Pražský hrad",
            "tagline": (
                "Swipe doprava, pokud chceš korunovat svůj den výhledem, "
                "který bere dech víc než tvůj ex."
            ),
            "latitude": 50.0911,
            "longitude": 14.4017,
            "vibeTags": ["🏛️ Historie", "👑 Královský vibe", "📸 Instagram"],
            "imageUrl": "https://images.unsplash.com/photo-1541849546-216549ae216d?w=1200&q=80",
        },
        {
            "id": "pr-2",
            "name": "Karlův most",
            "tagline": (
                "Most přes Vltavu i přes tvoje pochybnosti — legendy, sochy a šance na romantiku."
            ),
            "latitude": 50.0865,
            "longitude": 14.4114,
            "vibeTags": ["🏛️ Historie", "👻 Záhady", "📸 Instagram"],
            "imageUrl": "https://images.unsplash.com/photo-1528722828814-77b9b83aafb2?w=1200&q=80",
        },
        {
            "id": "pr-3",
            "name": "Židovské město",
            "tagline": (
                "Úzké uličky, staré příběhy a gastro, které ti nedá spát (v dobrém)."
            ),
            "latitude": 50.0899,
            "longitude": 14.4184,
            "vibeTags": ["🍽️ Gastro", "🏛️ Historie", "👻 Mystery"],
            "imageUrl": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80",
        },
        {
            "id": "pr-4",
            "name": "Vyšehrad",
            "tagline": (
                "Klid nad městem, hradby a výhledy — ideální „match“ pro zen večer."
            ),
            "latitude": 50.0644,
            "longitude": 14.4178,
            "vibeTags": ["🧘 Zen", "🏛️ Historie", "🌅 Výhledy"],
            "imageUrl": "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=1200&q=80",
        },
        {
            "id": "pr-5",
            "name": "Národní muzeum",
            "tagline": (
                "Neon na Václaváku + dávka kultury. Pro tebe, když chceš být chytřejší než algoritmus."
            ),
            "latitude": 50.081,
            "longitude": 14.4328,
            "vibeTags": ["🏛️ Historie", "🧠 Kulturní buff", "📸 Instagram"],
            "imageUrl": "https://images.unsplash.com/photo-1566127444979-b3d2b64e943c?w=1200&q=80",
        },
    ],
    "liberec": [
        {
            "id": "lb-1",
            "name": "Ještěd",
            "tagline": (
                "Ikona horizontu. Když swipeuješ sem, bereš výšky doslova i metaforicky."
            ),
            "latitude": 50.7322,
            "longitude": 14.9873,
            "vibeTags": ["🌲 Příroda", "📸 Instagram", "🧘 Zen"],
            "imageUrl": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
        },
        {
            "id": "lb-2",
            "name": "Botanická zahrada Liberec",
            "tagline": (
                "Skleníky plné zeleně — ideální „date“ s přírodou bez komplikovaného chatu."
            ),
            "latitude": 50.7674,
            "longitude": 15.0586,
            "vibeTags": ["🌲 Příroda", "🧘 Zen", "📸 Instagram"],
            "imageUrl": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80",
        },
        {
            "id": "lb-3",
            "name": "Harcovská přehrada",
            "tagline": (
                "Voda, les a klid — swipe doprava, pokud tvůj vibe je „offline režim“."
            ),
            "latitude": 50.7412,
            "longitude": 15.0345,
            "vibeTags": ["🌲 Příroda", "🧘 Zen", "🌊 Chill"],
            "imageUrl": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80",
        },
        {
            "id": "lb-4",
            "name": "Jizerské hory (okolí)",
            "tagline": (
                "Série turistických tras pro ty, co chtějí algoritmus vyměnit za šumění stromů."
            ),
            "latitude": 50.82,
            "longitude": 15.25,
            "vibeTags": ["🌲 Příroda", "🥾 Turistika", "🌤️ Fresh air"],
            "imageUrl": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=80",
        },
        {
            "id": "lb-5",
            "name": "Centrum Liberec — náměstí",
            "tagline": (
                "Městský pulz před horami — káva, architektura a rychlý přechod do přírody."
            ),
            "latitude": 50.767,
            "longitude": 15.056,
            "vibeTags": ["🍽️ Gastro", "🏛️ Historie", "🌲 Příroda nearby"],
            "imageUrl": "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1200&q=80",
        },
    ],
    "generic": [
        {
            "id": "gen-1",
            "name": "Objev v okolí",
            "tagline": (
                "Mock: žádné specifické město — ale stejně máš náš nejlepší „random“ tip."
            ),
            "latitude": 50.08,
            "longitude": 14.44,
            "vibeTags": ["✨ Surprise", "🗺️ Explore"],
            "imageUrl": "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=80",
        },
    ],
}


VIBE_KEYWORDS: dict[str, list[str]] = {
    "gastro": ["gastro", "káva", "food", "restaur"],
    "mystery": ["záhad", "mystery", "legend"],
    "instagram": ["instagram", "foto"],
    "zen": ["zen", "klid", "chill"],
    "history": ["histor", "muze", "hrad", "měst"],
    "nature": ["přírod", "les", "hora", "voda", "turist"],
    "culture": ["kultur", "divad", "galer", "koncert", "kulturní"],
    "romantic": ["romant", "rande", "láska"],
    "nightlife": ["noční", "bar", "klub", "party", "večer"],
    "active": ["aktiv", "sport", "cyklo", "běh", "turist"],
    "family": ["rodin", "dět", "kid"],
    "views": ["výhled", "panorama", "rozhled"],
    "local": ["lokál", "místní", "autent", "okolí"],
    "budget": ["levn", "budget", "zdarma", "lacin"],
}


def filter_by_vibes(places: List[PlaceSeed], vibes: List[str]) -> List[PlaceSeed]:
    if not vibes:
        return places
    out: List[PlaceSeed] = []
    for p in places:
        hay = f"{p['name']} {p['tagline']} {' '.join(p['vibeTags'])}".lower()
        if any(
            any(k in hay for k in VIBE_KEYWORDS.get(v, []))
            for v in vibes
        ):
            out.append(p)
    return out

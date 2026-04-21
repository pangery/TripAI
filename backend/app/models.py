from pydantic import BaseModel, ConfigDict, Field


class TripPlaceOut(BaseModel):
    """Odpověď kompatibilní s `TripPlace` v React Native (camelCase v JSON)."""

    model_config = ConfigDict(populate_by_name=True)

    id: str
    name: str
    tagline: str
    latitude: float
    longitude: float
    distance_km: float = Field(serialization_alias="distanceKm")
    vibe_tags: list[str] = Field(serialization_alias="vibeTags")
    image_url: str = Field(serialization_alias="imageUrl")


class CardsRequest(BaseModel):
    lat: float
    lng: float
    city: str
    vibes: list[str] = []


class CardsResponse(BaseModel):
    places: list[TripPlaceOut]


class RouteIntroPlaceIn(BaseModel):
    id: str
    name: str


class RouteIntroRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    city_name: str = Field(alias="cityName")
    places: list[RouteIntroPlaceIn]


class RouteIntroResponse(BaseModel):
    intro: str

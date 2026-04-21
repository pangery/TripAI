from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models import CardsRequest, CardsResponse, RouteIntroRequest, RouteIntroResponse
from app.services.cards import build_cards
from app.services.llm import generate_route_intro_llm, route_intro_sync_fallback


@asynccontextmanager
async def lifespan(_: FastAPI):
    yield


app = FastAPI(title="Triprr API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/v1/cards", response_model=CardsResponse)
async def post_cards(body: CardsRequest) -> CardsResponse:
    places = await build_cards(body)
    return CardsResponse(places=places)


@app.post("/v1/route-intro", response_model=RouteIntroResponse)
async def post_route_intro(body: RouteIntroRequest) -> RouteIntroResponse:
    names = [p.name for p in body.places]
    llm_text = await generate_route_intro_llm(
        body.city_name,
        [{"id": p.id, "name": p.name} for p in body.places],
    )
    intro = llm_text or route_intro_sync_fallback(body.city_name, names)
    return RouteIntroResponse(intro=intro)

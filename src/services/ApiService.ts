import { TRIPRR_API_URL } from '../config/api';
import type { TripPlace, VibeId } from '../types/trip';
import { distanceKm } from '../utils/geo';

const MOCK_LATENCY_MS = 650;

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

type MockCityKey = 'praha' | 'liberec' | 'generic';

function resolveMockCity(city: string): MockCityKey {
  const c = city.toLowerCase();
  if (c.includes('praha') || c.includes('prague')) return 'praha';
  if (c.includes('liberec')) return 'liberec';
  return 'generic';
}

/** Ukázková data: Praha = historie, Liberec = příroda */
const MOCK_PLACES: Record<MockCityKey, Omit<TripPlace, 'distanceKm'>[]> = {
  praha: [
    {
      id: 'pr-1',
      name: 'Pražský hrad',
      tagline:
        'Swipe doprava, pokud chceš korunovat svůj den výhledem, který bere dech víc než tvůj ex.',
      latitude: 50.0911,
      longitude: 14.4017,
      vibeTags: ['🏛️ Historie', '👑 Královský vibe', '📸 Instagram'],
      imageUrl:
        'https://images.unsplash.com/photo-1541849546-216549ae216d?w=1200&q=80',
    },
    {
      id: 'pr-2',
      name: 'Karlův most',
      tagline:
        'Most přes Vltavu i přes tvoje pochybnosti — legendy, sochy a šance na romantiku.',
      latitude: 50.0865,
      longitude: 14.4114,
      vibeTags: ['🏛️ Historie', '👻 Záhady', '📸 Instagram'],
      imageUrl:
        'https://images.unsplash.com/photo-1528722828814-77b9b83aafb2?w=1200&q=80',
    },
    {
      id: 'pr-3',
      name: 'Židovské město',
      tagline:
        'Úzké uličky, staré příběhy a gastro, které ti nedá spát (v dobrém).',
      latitude: 50.0899,
      longitude: 14.4184,
      vibeTags: ['🍽️ Gastro', '🏛️ Historie', '👻 Mystery'],
      imageUrl:
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
    },
    {
      id: 'pr-4',
      name: 'Vyšehrad',
      tagline:
        'Klid nad městem, hradby a výhledy — ideální „match“ pro zen večer.',
      latitude: 50.0644,
      longitude: 14.4178,
      vibeTags: ['🧘 Zen', '🏛️ Historie', '🌅 Výhledy'],
      imageUrl:
        'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=1200&q=80',
    },
    {
      id: 'pr-5',
      name: 'Národní muzeum',
      tagline:
        'Neon na Václaváku + dávka kultury. Pro tebe, když chceš být chytřejší než algoritmus.',
      latitude: 50.081,
      longitude: 14.4328,
      vibeTags: ['🏛️ Historie', '🧠 Kulturní buff', '📸 Instagram'],
      imageUrl:
        'https://images.unsplash.com/photo-1566127444979-b3d2b64e943c?w=1200&q=80',
    },
  ],
  liberec: [
    {
      id: 'lb-1',
      name: 'Ještěd',
      tagline:
        'Ikona horizontu. Když swipeuješ sem, bereš výšky doslova i metaforicky.',
      latitude: 50.7322,
      longitude: 14.9873,
      vibeTags: ['🌲 Příroda', '📸 Instagram', '🧘 Zen'],
      imageUrl:
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
    },
    {
      id: 'lb-2',
      name: 'Botanická zahrada Liberec',
      tagline:
        'Skleníky plné zeleně — ideální „date“ s přírodou bez komplikovaného chatu.',
      latitude: 50.7674,
      longitude: 15.0586,
      vibeTags: ['🌲 Příroda', '🧘 Zen', '📸 Instagram'],
      imageUrl:
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80',
    },
    {
      id: 'lb-3',
      name: 'Harcovská přehrada',
      tagline:
        'Voda, les a klid — swipe doprava, pokud tvůj vibe je „offline režim“.',
      latitude: 50.7412,
      longitude: 15.0345,
      vibeTags: ['🌲 Příroda', '🧘 Zen', '🌊 Chill'],
      imageUrl:
        'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80',
    },
    {
      id: 'lb-4',
      name: 'Jizerské hory (okolí)',
      tagline:
        'Série turistických tras pro ty, co chtějí algoritmus vyměnit za šumění stromů.',
      latitude: 50.82,
      longitude: 15.25,
      vibeTags: ['🌲 Příroda', '🥾 Turistika', '🌤️ Fresh air'],
      imageUrl:
        'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=80',
    },
    {
      id: 'lb-5',
      name: 'Centrum Liberec — náměstí',
      tagline:
        'Městský pulz před horami — káva, architektura a rychlý přechod do přírody.',
      latitude: 50.767,
      longitude: 15.056,
      vibeTags: ['🍽️ Gastro', '🏛️ Historie', '🌲 Příroda nearby'],
      imageUrl:
        'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1200&q=80',
    },
  ],
  generic: [
    {
      id: 'gen-1',
      name: 'Objev v okolí',
      tagline:
        'Mock: žádné specifické město — ale stejně máš náš nejlepší „random“ tip.',
      latitude: 50.08,
      longitude: 14.44,
      vibeTags: ['✨ Surprise', '🗺️ Explore'],
      imageUrl:
        'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=80',
    },
  ],
};

function withDistances(
  places: Omit<TripPlace, 'distanceKm'>[],
  lat: number,
  lng: number
): TripPlace[] {
  return places.map((p) => ({
    ...p,
    distanceKm: Math.round(distanceKm(lat, lng, p.latitude, p.longitude) * 10) / 10,
  }));
}

function filterByVibes(
  places: TripPlace[],
  vibes: VibeId[]
): TripPlace[] {
  if (vibes.length === 0) return places;
  return places.filter((p) => {
    const hay = `${p.name} ${p.tagline} ${p.vibeTags.join(' ')}`.toLowerCase();
    return vibes.some((v) => {
      const map: Record<VibeId, string[]> = {
        gastro: ['gastro', 'káva', 'food', 'restaur'],
        mystery: ['záhad', 'mystery', 'legend'],
        instagram: ['instagram', 'foto'],
        zen: ['zen', 'klid', 'chill'],
        history: ['histor', 'muze', 'hrad', 'měst'],
        nature: ['přírod', 'les', 'hora', 'voda', 'turist'],
        culture: ['kultur', 'divad', 'galer', 'koncert', 'kulturní'],
        romantic: ['romant', 'rande', 'láska'],
        nightlife: ['noční', 'bar', 'klub', 'party', 'večer'],
        active: ['aktiv', 'sport', 'cyklo', 'běh', 'turist'],
        family: ['rodin', 'dět', 'kid'],
        views: ['výhled', 'panorama', 'rozhled'],
        local: ['lokál', 'místní', 'autent', 'okolí'],
        budget: ['levn', 'budget', 'zdarma', 'lacin'],
      };
      return map[v].some((k) => hay.includes(k));
    });
  });
}

/**
 * Simuluje Python backend + LLM: vrací karty s unikátními popisky a GPS pro MapKit.
 */
export async function getCards(
  lat: number,
  lng: number,
  city: string,
  vibes: VibeId[]
): Promise<TripPlace[]> {
  await delay(MOCK_LATENCY_MS);
  const key = resolveMockCity(city);
  const raw = MOCK_PLACES[key];
  const withD = withDistances(raw, lat, lng);
  const filtered = filterByVibes(withD, vibes);
  return filtered.length > 0 ? filtered : withD;
}

async function fetchCardsFromRemote(
  cityName: string,
  lat: number,
  lng: number,
  vibes: VibeId[]
): Promise<TripPlace[]> {
  const res = await fetch(`${TRIPRR_API_URL}/v1/cards`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ lat, lng, city: cityName, vibes }),
  });
  if (!res.ok) {
    throw new Error(`Triprr cards: HTTP ${res.status}`);
  }
  const json = (await res.json()) as { places: TripPlace[] };
  return json.places;
}

/**
 * Veřejný vstup pro změnu města — volá se při přechodu do nového města (geofencing / reverse geocode).
 * Je nastavené `EXPO_PUBLIC_TRIPRR_API_URL` (nebo legacy `EXPO_PUBLIC_TRIPAI_API_URL`), použije se FastAPI backend v `backend/`.
 */
export async function fetchCityCards(
  cityName: string,
  lat: number,
  lng: number,
  vibes: VibeId[]
): Promise<TripPlace[]> {
  if (TRIPRR_API_URL) {
    try {
      return await fetchCardsFromRemote(cityName, lat, lng, vibes);
    } catch {
      // offline / špatná URL → lokální mock
    }
  }
  return getCards(lat, lng, cityName, vibes);
}

/**
 * Mock „AI“ úvod k finální trase podle liknutých míst.
 */
export function generateRouteIntro(cityName: string, places: TripPlace[]): string {
  if (places.length === 0) {
    return 'Zatím žádné výlety — swipeuj a naplň si itinerář.';
  }
  const first = places[0]?.name ?? 'start';
  const last = places[places.length - 1]?.name ?? 'cíl';
  const c = cityName.toLowerCase();
  const theme = c.includes('liberec')
    ? 'přírodou a výhledy'
    : c.includes('praha') || c.includes('prague')
      ? 'historií a uličkami'
      : 'objevy v okolí';

  return `Tady je tvůj dnešní plán v ${cityName}: Začneme u „${first}“ a skončíme u „${last}“ — mix ${theme}, šité na míru tvým swipeům.`;
}

/**
 * Úvod k trase z backendu (`/v1/route-intro`), jinak stejný text jako `generateRouteIntro`.
 */
export async function getRouteIntroAsync(
  cityName: string,
  places: TripPlace[]
): Promise<string> {
  if (!TRIPRR_API_URL) {
    return generateRouteIntro(cityName, places);
  }
  try {
    const res = await fetch(`${TRIPRR_API_URL}/v1/route-intro`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        cityName,
        places: places.map((p) => ({ id: p.id, name: p.name })),
      }),
    });
    if (!res.ok) {
      throw new Error(`Triprr route-intro: HTTP ${res.status}`);
    }
    const json = (await res.json()) as { intro: string };
    return json.intro;
  } catch {
    return generateRouteIntro(cityName, places);
  }
}

export const ApiService = {
  getCards,
  fetchCityCards,
  generateRouteIntro,
  getRouteIntroAsync,
};

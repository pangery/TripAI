export type VibeId =
  | 'gastro'
  | 'mystery'
  | 'instagram'
  | 'zen'
  | 'history'
  | 'nature'
  | 'culture'
  | 'romantic'
  | 'nightlife'
  | 'active'
  | 'family'
  | 'views'
  | 'local'
  | 'budget';

export interface TripPlace {
  id: string;
  name: string;
  /** Tinder-style krátký popisek od „LLM“ */
  tagline: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  /** Zobrazené tagy (emoji + text) */
  vibeTags: string[];
  imageUrl: string;
}

export interface CityPayload {
  cityName: string;
  lat: number;
  lng: number;
}

import { create } from 'zustand';

import type { TripPlace, VibeId } from '../types/trip';

interface ItineraryState {
  selectedVibes: VibeId[];
  setSelectedVibes: (vibes: VibeId[]) => void;

  currentCity: string | null;
  setCurrentCity: (city: string | null) => void;

  deck: TripPlace[];
  setDeck: (cards: TripPlace[]) => void;

  liked: TripPlace[];
  addLiked: (place: TripPlace) => void;
  clearLiked: () => void;

  resetSession: () => void;
}

export const useItineraryStore = create<ItineraryState>((set) => ({
  selectedVibes: ['history', 'nature'],
  setSelectedVibes: (vibes) => set({ selectedVibes: vibes }),

  currentCity: null,
  setCurrentCity: (city) => set({ currentCity: city }),

  deck: [],
  setDeck: (cards) => set({ deck: cards }),

  liked: [],
  addLiked: (place) =>
    set((s) => ({
      liked: s.liked.some((p) => p.id === place.id) ? s.liked : [...s.liked, place],
    })),
  clearLiked: () => set({ liked: [] }),

  resetSession: () =>
    set({
      deck: [],
      liked: [],
      currentCity: null,
    }),
}));

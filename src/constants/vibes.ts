import type { VibeId } from '../types/trip';

export type VibeOption = { id: VibeId; label: string; emoji: string };

export const VIBE_SECTIONS: { title: string; items: VibeOption[] }[] = [
  {
    title: 'Nálada a styl',
    items: [
      { id: 'gastro', label: 'Gastro', emoji: '🍽️' },
      { id: 'zen', label: 'Klid & zen', emoji: '🧘' },
      { id: 'mystery', label: 'Záhady', emoji: '👻' },
      { id: 'romantic', label: 'Romantika', emoji: '💕' },
      { id: 'nightlife', label: 'Noční život', emoji: '🌃' },
      { id: 'instagram', label: 'Instagram', emoji: '📸' },
    ],
  },
  {
    title: 'Co chceš zažít',
    items: [
      { id: 'history', label: 'Historie', emoji: '🏛️' },
      { id: 'culture', label: 'Kultura', emoji: '🎭' },
      { id: 'nature', label: 'Příroda', emoji: '🌲' },
      { id: 'views', label: 'Výhledy', emoji: '🌅' },
      { id: 'active', label: 'Aktivně', emoji: '🚴' },
    ],
  },
  {
    title: 'Jak a s kým',
    items: [
      { id: 'family', label: 'S rodinou', emoji: '👨‍👩‍👧' },
      { id: 'local', label: 'Lokální tipy', emoji: '🧭' },
      { id: 'budget', label: 'Laciněji', emoji: '💸' },
    ],
  },
];

/** Všechny volby (např. validace, testy) */
export const VIBE_OPTIONS: VibeOption[] = VIBE_SECTIONS.flatMap((s) => s.items);

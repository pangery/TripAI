import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Systém = dříve: iOS Apple Maps, Android Google. */
export type MapProviderPreference = 'system' | 'google' | 'apple';

interface SettingsState {
  mapProvider: MapProviderPreference;
  setMapProvider: (v: MapProviderPreference) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      mapProvider: 'system',
      setMapProvider: (mapProvider) => set({ mapProvider }),
    }),
    {
      name: 'triprr-settings-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

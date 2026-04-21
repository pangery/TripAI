import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Jen pro __DEV__ / interní test: simulace odemčení bez App Store.
 * V produkčním buildu se nepoužívá.
 */
interface DevWatchState {
  demoUnlocked: boolean;
  setDemoUnlocked: (v: boolean) => void;
}

export const useDevWatchUnlockStore = create<DevWatchState>()(
  persist(
    (set) => ({
      demoUnlocked: false,
      setDemoUnlocked: (demoUnlocked) => set({ demoUnlocked }),
    }),
    {
      name: 'triprr-dev-watch-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

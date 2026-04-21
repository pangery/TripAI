import { useEffect, useState } from 'react';

import { startCityTracking } from '../services/LocationService';
import type { CityPayload } from '../types/trip';

export function useLocationTracking() {
  const [payload, setPayload] = useState<CityPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let remove: (() => void) | undefined;

    (async () => {
      try {
        remove = await startCityTracking((p) => {
          setPayload(p);
        });
      } catch (e) {
        const msg =
          e instanceof Error && e.message === 'LOCATION_PERMISSION_DENIED'
            ? 'Povol přístup k poloze v nastavení.'
            : 'Nepodařilo se načíst polohu.';
        setError(msg);
      }
    })();

    return () => {
      remove?.();
    };
  }, []);

  return { payload, error };
}

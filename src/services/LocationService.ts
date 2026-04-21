import * as Location from 'expo-location';

import type { CityPayload } from '../types/trip';

export type CityChangeHandler = (payload: CityPayload) => void;

/**
 * Požádá o foreground oprávnění k poloze.
 */
export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === Location.PermissionStatus.GRANTED;
}

function extractCityName(
  place: Location.LocationGeocodedAddress | undefined
): string {
  if (!place) return 'Neznámé';
  return (
    place.city ||
    place.district ||
    place.subregion ||
    place.region ||
    'Neznámé'
  );
}

/**
 * Sleduje polohu; při změně města (reverse geocoding) zavolá `onCityChange`.
 * Vrací funkci pro zrušení sledování.
 */
export async function startCityTracking(
  onCityChange: CityChangeHandler
): Promise<() => void> {
  const granted = await requestLocationPermission();
  if (!granted) {
    throw new Error('LOCATION_PERMISSION_DENIED');
  }

  let lastCity: string | null = null;

  const emitIfCityChanged = async (
    coords: Location.LocationObjectCoords
  ) => {
    const { latitude, longitude } = coords;
    try {
      const geo = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      const cityName = extractCityName(geo[0]);
      if (cityName !== lastCity) {
        lastCity = cityName;
        onCityChange({ cityName, lat: latitude, lng: longitude });
      }
    } catch {
      // ignore geocode errors
    }
  };

  const current = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  await emitIfCityChanged(current.coords);

  const subscription = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 20000,
      distanceInterval: 500,
    },
    async (loc) => {
      await emitIfCityChanged(loc.coords);
    }
  );

  return () => subscription.remove();
}

/** Seskupení funkcí pro práci s polohou a „geofencingem“ podle města. */
export const LocationService = {
  requestLocationPermission,
  startCityTracking,
};

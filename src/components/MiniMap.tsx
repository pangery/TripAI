import { Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { resolveMapProvider } from '../map/resolveMapProvider';
import { useSettingsStore } from '../store/settingsStore';
import type { TripPlace } from '../types/trip';

interface MiniMapProps {
  userLat: number;
  userLng: number;
  place: TripPlace | null;
}

function regionFor(userLat: number, userLng: number, place: TripPlace | null) {
  if (!place) {
    return {
      latitude: userLat,
      longitude: userLng,
      latitudeDelta: 0.06,
      longitudeDelta: 0.06,
    };
  }
  const midLat = (userLat + place.latitude) / 2;
  const midLng = (userLng + place.longitude) / 2;
  const latD = Math.max(Math.abs(userLat - place.latitude) * 2.2, 0.04);
  const lngD = Math.max(Math.abs(userLng - place.longitude) * 2.2, 0.04);
  return {
    latitude: midLat,
    longitude: midLng,
    latitudeDelta: latD,
    longitudeDelta: lngD,
  };
}

export function MiniMap({ userLat, userLng, place }: MiniMapProps) {
  const r = regionFor(userLat, userLng, place);
  const mapProvider = useSettingsStore((s) => s.mapProvider);

  return (
    <View className="mt-3 h-40 overflow-hidden rounded-2xl border border-trip-border">
      <MapView
        key={mapProvider}
        style={{ flex: 1 }}
        provider={resolveMapProvider(mapProvider)}
        region={r}
        showsUserLocation
        showsMyLocationButton={false}
      >
        <Marker
          coordinate={{ latitude: userLat, longitude: userLng }}
          title="Ty"
          pinColor="#22d3ee"
        />
        {place ? (
          <Marker
            coordinate={{ latitude: place.latitude, longitude: place.longitude }}
            title={place.name}
            pinColor="#a78bfa"
          />
        ) : null}
      </MapView>
      <View className="pointer-events-none absolute bottom-2 left-2 rounded-lg bg-black/50 px-2 py-1">
        <Text className="text-xs text-white">Živá mapa · aktuální karta</Text>
      </View>
    </View>
  );
}

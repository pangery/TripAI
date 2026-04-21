import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { resolveMapProvider } from '../map/resolveMapProvider';
import { generateRouteIntro, getRouteIntroAsync } from '../services/ApiService';
import { useItineraryStore } from '../store/itineraryStore';
import { useSettingsStore } from '../store/settingsStore';

export function RouteScreen() {
  const liked = useItineraryStore((s) => s.liked);
  const currentCity = useItineraryStore((s) => s.currentCity);
  const mapProvider = useSettingsStore((s) => s.mapProvider);
  const likedKey = liked.map((p) => p.id).join(',');

  const [intro, setIntro] = useState(() =>
    generateRouteIntro(currentCity ?? 'tvém okolí', liked)
  );

  useEffect(() => {
    const city = currentCity ?? 'tvém okolí';
    setIntro(generateRouteIntro(city, liked));
    let cancelled = false;
    void getRouteIntroAsync(city, liked).then((t) => {
      if (!cancelled) setIntro(t);
    });
    return () => {
      cancelled = true;
    };
  }, [currentCity, likedKey]);

  const coords = liked.map((p) => ({
    latitude: p.latitude,
    longitude: p.longitude,
  }));

  const region = (() => {
    if (coords.length === 0) {
      return {
        latitude: 50.08,
        longitude: 14.44,
        latitudeDelta: 0.2,
        longitudeDelta: 0.2,
      };
    }
    const lats = coords.map((c) => c.latitude);
    const lngs = coords.map((c) => c.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: Math.max(maxLat - minLat, 0.05) * 1.4 || 0.08,
      longitudeDelta: Math.max(maxLng - minLng, 0.05) * 1.4 || 0.08,
    };
  })();

  return (
    <View className="flex-1 bg-trip-bg">
      <View className="px-4 pb-3 pt-2">
        <Text className="text-base leading-6 text-trip-text">{intro}</Text>
      </View>
      <View className="flex-1 px-4 pb-6">
        <MapView
          key={`${liked.map((p) => p.id).join('-')}-${mapProvider}`}
          style={{ flex: 1, borderRadius: 16 }}
          provider={resolveMapProvider(mapProvider)}
          initialRegion={region}
        >
          {coords.length > 1 ? (
            <Polyline
              coordinates={coords}
              strokeColor="#22d3ee"
              strokeWidth={3}
            />
          ) : null}
          {liked.map((p) => (
            <Marker
              key={p.id}
              coordinate={{ latitude: p.latitude, longitude: p.longitude }}
              title={p.name}
              description={p.tagline}
            />
          ))}
        </MapView>
      </View>
    </View>
  );
}

import { ImageBackground, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import type { TripPlace } from '../types/trip';

interface TripCardProps {
  place: TripPlace;
}

export function TripCard({ place }: TripCardProps) {
  return (
    <View className="flex-1 overflow-hidden rounded-3xl border border-trip-border bg-trip-surface">
      <ImageBackground
        source={{ uri: place.imageUrl }}
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['transparent', 'rgba(10,10,15,0.25)', 'rgba(10,10,15,0.95)']}
          style={{ flex: 1, justifyContent: 'flex-end', padding: 20 }}
        >
          <Text className="text-2xl font-bold text-trip-text">{place.name}</Text>
          <Text className="mt-1 text-sm text-trip-muted">
            {place.distanceKm} km · AI doporučení
          </Text>
          <Text className="mt-3 text-base leading-6 text-slate-200">{place.tagline}</Text>
          <View className="mt-4 flex-row flex-wrap gap-2">
            {place.vibeTags.map((tag) => (
              <View
                key={tag}
                className="rounded-full border border-white/10 bg-white/10 px-3 py-1"
              >
                <Text className="text-xs font-medium text-trip-text">{tag}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
}

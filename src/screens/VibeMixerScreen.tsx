import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text, TouchableOpacity, View, ScrollView } from 'react-native';

import { VIBE_SECTIONS } from '../constants/vibes';
import type { RootStackParamList } from '../navigation/types';
import { useItineraryStore } from '../store/itineraryStore';
import type { VibeId } from '../types/trip';

type Nav = NativeStackNavigationProp<RootStackParamList, 'VibeMixer'>;

export function VibeMixerScreen() {
  const navigation = useNavigation<Nav>();
  const selectedVibes = useItineraryStore((s) => s.selectedVibes);
  const setSelectedVibes = useItineraryStore((s) => s.setSelectedVibes);

  const toggle = (id: VibeId) => {
    if (selectedVibes.includes(id)) {
      setSelectedVibes(selectedVibes.filter((v) => v !== id));
    } else {
      setSelectedVibes([...selectedVibes, id]);
    }
  };

  const onContinue = () => {
    navigation.navigate('Discovery');
  };

  return (
    <ScrollView
      className="flex-1 bg-trip-bg px-5 pt-4"
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <Text className="text-3xl font-bold text-trip-text">Triprr</Text>
      <Text className="mt-2 text-base text-trip-muted">
        „Tinder pro výlety“ — vyber si vibe mix. Spolu s polohou to pošleme do (mock) AI
        backendu.
      </Text>

      <Text className="mb-2 mt-8 text-sm font-semibold uppercase tracking-wide text-trip-accent">
        Vibe mixer
      </Text>
      <Text className="mb-4 text-sm text-trip-muted">
        Vyber jednu nebo víc kategorií — čím víc, tím širší mix tipů.
      </Text>

      {VIBE_SECTIONS.map((section) => (
        <View key={section.title} className="mb-6">
          <Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-trip-muted">
            {section.title}
          </Text>
          <View className="flex-row flex-wrap gap-3">
            {section.items.map((v) => {
              const active = selectedVibes.includes(v.id);
              return (
                <TouchableOpacity
                  key={v.id}
                  onPress={() => toggle(v.id)}
                  activeOpacity={0.85}
                  className={`rounded-2xl border px-4 py-3 ${
                    active
                      ? 'border-trip-accent bg-trip-accent/15'
                      : 'border-trip-border bg-trip-surface'
                  }`}
                >
                  <Text className="text-base text-trip-text">
                    {v.emoji} {v.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}

      <TouchableOpacity
        onPress={onContinue}
        className="mt-10 items-center rounded-2xl bg-trip-accent py-4"
        activeOpacity={0.9}
      >
        <Text className="text-lg font-semibold text-trip-bg">Začít objevovat</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

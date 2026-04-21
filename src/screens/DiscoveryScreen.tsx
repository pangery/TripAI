import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Swiper from 'react-native-deck-swiper';

import { MiniMap } from '../components/MiniMap';
import { TripCard } from '../components/TripCard';
import { useLocationTracking } from '../hooks/useLocationTracking';
import type { RootStackParamList } from '../navigation/types';
import { fetchCityCards } from '../services/ApiService';
import { useItineraryStore } from '../store/itineraryStore';
import type { TripPlace } from '../types/trip';

const { width: W, height: H } = Dimensions.get('window');

type Nav = NativeStackNavigationProp<RootStackParamList, 'Discovery'>;

export function DiscoveryScreen() {
  const navigation = useNavigation<Nav>();
  const { payload, error: locError } = useLocationTracking();

  const selectedVibes = useItineraryStore((s) => s.selectedVibes);
  const setCurrentCity = useItineraryStore((s) => s.setCurrentCity);
  const deck = useItineraryStore((s) => s.deck);
  const setDeck = useItineraryStore((s) => s.setDeck);
  const addLiked = useItineraryStore((s) => s.addLiked);
  const liked = useItineraryStore((s) => s.liked);

  const [loading, setLoading] = useState(false);
  const [bootstrapped, setBootstrapped] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [topIndex, setTopIndex] = useState(0);
  const [deckEmpty, setDeckEmpty] = useState(false);

  const loadCards = useCallback(async () => {
    if (!payload) return;
    setLoading(true);
    setFetchError(null);
    setDeckEmpty(false);
    setTopIndex(0);
    try {
      const cards = await fetchCityCards(
        payload.cityName,
        payload.lat,
        payload.lng,
        selectedVibes
      );
      setDeck(cards);
      setCurrentCity(payload.cityName);
    } catch {
      setFetchError('Nepodařilo se načíst karty.');
    } finally {
      setLoading(false);
      setBootstrapped(true);
    }
  }, [payload, selectedVibes, setCurrentCity, setDeck]);

  useEffect(() => {
    void loadCards();
  }, [loadCards]);

  useEffect(() => {
    setTopIndex(0);
    setDeckEmpty(false);
  }, [deck]);

  const currentPlace: TripPlace | null = useMemo(() => {
    if (!deck.length || topIndex >= deck.length) return null;
    return deck[topIndex];
  }, [deck, topIndex]);

  const swiperKey = useMemo(
    () =>
      `${payload?.cityName ?? 'city'}-${deck.map((c) => c.id).join('-')}`,
    [payload?.cityName, deck]
  );

  return (
    <View className="flex-1 bg-trip-bg px-4 pb-6 pt-2">
      {locError ? (
        <Text className="text-red-400">{locError}</Text>
      ) : (
        <Text className="text-sm text-trip-muted">
          {payload
            ? `Město: ${payload.cityName} · obsah se mění při změně města`
            : 'Zjišťuji polohu…'}
        </Text>
      )}

      {loading ? (
        <View className="mt-8 items-center">
          <ActivityIndicator color="#22d3ee" size="large" />
          <Text className="mt-3 text-trip-muted">Načítám AI karty…</Text>
        </View>
      ) : null}

      {fetchError ? <Text className="mt-4 text-red-400">{fetchError}</Text> : null}

      {!loading && !deckEmpty && deck.length > 0 && payload ? (
        <View className="mt-3 flex-1">
          <View style={{ height: H * 0.52 }}>
            <Swiper
              key={swiperKey}
              cards={deck}
              renderCard={(card) => <TripCard place={card} />}
              cardStyle={{
                width: W - 32,
                height: H * 0.5,
                borderRadius: 24,
                overflow: 'hidden',
              }}
              backgroundColor="transparent"
              stackSize={2}
              stackSeparation={14}
              animateOverlayLabelsOpacity
              overlayLabels={{
                left: {
                  title: 'SKIP',
                  style: {
                    label: {
                      color: '#f87171',
                      fontSize: 22,
                      fontWeight: '700',
                    },
                  },
                },
                right: {
                  title: 'LIKE',
                  style: {
                    label: {
                      color: '#4ade80',
                      fontSize: 22,
                      fontWeight: '700',
                    },
                  },
                },
              }}
              onSwipedLeft={(cardIndex) => {
                setTopIndex(cardIndex + 1);
              }}
              onSwipedRight={(cardIndex) => {
                const p = deck[cardIndex];
                if (p) addLiked(p);
                setTopIndex(cardIndex + 1);
              }}
              onSwipedAll={() => {
                setDeckEmpty(true);
              }}
            />
          </View>

          <MiniMap
            userLat={payload.lat}
            userLng={payload.lng}
            place={currentPlace}
          />
        </View>
      ) : null}

      {bootstrapped &&
      !loading &&
      deck.length === 0 &&
      payload &&
      !fetchError ? (
        <View className="mt-8 rounded-2xl border border-trip-border bg-trip-surface p-6">
          <Text className="text-center text-trip-text">
            Pro toto město zatím nemáme karty — zkus jiný vibe mix.
          </Text>
          <TouchableOpacity
            onPress={() => void loadCards()}
            className="mt-4 items-center rounded-xl bg-trip-accent/20 py-3"
          >
            <Text className="font-semibold text-trip-accent">Znovu načíst</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {deckEmpty ? (
        <View className="mt-4 items-center">
          {liked.length > 0 ? (
            <TouchableOpacity
              onPress={() => navigation.navigate('Route')}
              className="w-full items-center rounded-2xl bg-trip-accent py-4"
              activeOpacity={0.9}
            >
              <Text className="text-center text-lg font-semibold text-trip-bg">
                Zobrazit trasu z {liked.length} vybraných míst
              </Text>
            </TouchableOpacity>
          ) : (
            <Text className="text-center text-trip-muted">
              Žádné „liky“ — swipe doprava pro uložení do itineráře.
            </Text>
          )}
          <TouchableOpacity
            onPress={() => void loadCards()}
            className="mt-3"
          >
            <Text className="text-trip-accent">Načíst nový balíček (stejné město)</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {!deckEmpty && deck.length > 0 ? (
        <TouchableOpacity
          onPress={() => navigation.navigate('Route')}
          className="mt-3 items-center rounded-xl border border-trip-border py-3"
        >
          <Text className="text-trip-muted">Otevřít itinerář ({liked.length})</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

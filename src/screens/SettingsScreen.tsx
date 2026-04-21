import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { useWatchEntitlement } from '../hooks/useWatchEntitlement';
import { useAuthStore } from '../store/authStore';
import {
  type MapProviderPreference,
  useSettingsStore,
} from '../store/settingsStore';
import type { OAuthProviderId } from '../services/authService';
import type { RootStackParamList } from '../navigation/types';
import { useItineraryStore } from '../store/itineraryStore';

type SettingsNav = NativeStackNavigationProp<RootStackParamList, 'Settings'>;

const OAUTH_LABEL: Record<OAuthProviderId, string> = {
  google: 'Google',
  microsoft: 'Microsoft',
  apple: 'Apple',
};

const MAP_OPTIONS: {
  id: MapProviderPreference;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'system',
    title: 'Výchozí podle systému',
    subtitle:
      Platform.OS === 'ios'
        ? 'Na iOS obvykle Apple Maps, na Androidu Google.'
        : 'Na tomto zařízení Google Maps.',
  },
  {
    id: 'google',
    title: 'Google Maps',
    subtitle: 'Stejný vzhled na iOS i Androidu.',
  },
  {
    id: 'apple',
    title: 'Apple Maps',
    subtitle:
      Platform.OS === 'ios'
        ? 'Nativní mapy Apple.'
        : 'Apple Maps nejsou na Androidu — použije se Google.',
  },
];

export function SettingsScreen() {
  const navigation = useNavigation<SettingsNav>();
  const userEmail = useAuthStore((s) => s.userEmail);
  const oauthProvider = useAuthStore((s) => s.oauthProvider);
  const isGuest = useAuthStore((s) => s.isGuest);
  const logout = useAuthStore((s) => s.logout);
  const { canUseWatchFeatures, loading: watchLoading } = useWatchEntitlement();

  const mapProvider = useSettingsStore((s) => s.mapProvider);
  const setMapProvider = useSettingsStore((s) => s.setMapProvider);
  const resetSession = useItineraryStore((s) => s.resetSession);

  const onLogout = async () => {
    await logout();
    resetSession();
  };

  return (
    <ScrollView
      className="flex-1 bg-trip-bg px-5 pt-4"
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <Text className="text-sm font-semibold uppercase tracking-wide text-trip-accent">
        Účet
      </Text>
      <View className="mt-3 rounded-2xl border border-trip-border bg-trip-surface px-4 py-4">
        {userEmail ? (
          <>
            <Text className="text-xs uppercase tracking-wide text-trip-muted">Přihlášen</Text>
            <Text className="mt-1 text-base text-trip-text">{userEmail}</Text>
            {oauthProvider ? (
              <Text className="mt-2 text-sm text-trip-muted">
                Účet: {OAUTH_LABEL[oauthProvider]}
              </Text>
            ) : (
              <Text className="mt-2 text-sm text-trip-muted">
                Přihlášení e‑mailem a heslem (jen v tomto zařízení)
              </Text>
            )}
          </>
        ) : isGuest ? (
          <>
            <Text className="text-xs uppercase tracking-wide text-trip-muted">Režim</Text>
            <Text className="mt-1 text-base text-trip-text">Host (bez účtu)</Text>
            <Text className="mt-2 text-sm text-trip-muted">
              Pro synchronizaci mezi zařízeními založ účet na přihlašovací obrazovce (odhlášení níže).
            </Text>
          </>
        ) : null}
      </View>

      <Text className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-trip-accent">
        Hodinky
      </Text>
      <TouchableOpacity
        onPress={() => navigation.navigate('WatchPass')}
        activeOpacity={0.85}
        className="mb-2 rounded-2xl border border-trip-border bg-trip-surface px-4 py-4"
      >
        <View className="flex-row items-center justify-between">
          <Text className="text-base font-medium text-trip-text">Přístup na hodinky</Text>
          {watchLoading ? (
            <Text className="text-sm text-trip-muted">…</Text>
          ) : canUseWatchFeatures ? (
            <Text className="text-sm font-medium text-emerald-400">Aktivní</Text>
          ) : (
            <Text className="text-sm text-trip-muted">Zakoupit</Text>
          )}
        </View>
        <Text className="mt-1 text-sm leading-5 text-trip-muted">
          Po platbě můžeš používat doplněk na Apple Watch / Wear OS (distribuce přes obchody).
        </Text>
      </TouchableOpacity>

      <Text className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-trip-accent">
        Mapy
      </Text>
      <Text className="mb-3 text-sm text-trip-muted">
        Volba se projeví na náhledu u karet a na obrazovce itineráře.
      </Text>

      {MAP_OPTIONS.map((opt) => {
        const active = mapProvider === opt.id;
        return (
          <TouchableOpacity
            key={opt.id}
            onPress={() => setMapProvider(opt.id)}
            activeOpacity={0.85}
            className={`mb-3 rounded-2xl border px-4 py-4 ${
              active ? 'border-trip-accent bg-trip-accent/15' : 'border-trip-border bg-trip-surface'
            }`}
          >
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-medium text-trip-text">{opt.title}</Text>
              {active ? (
                <Text className="text-trip-accent" accessibilityLabel="Vybráno">
                  ✓
                </Text>
              ) : null}
            </View>
            <Text className="mt-1 text-sm leading-5 text-trip-muted">{opt.subtitle}</Text>
          </TouchableOpacity>
        );
      })}

      {(userEmail || isGuest) && (
        <TouchableOpacity
          className="mt-8 items-center rounded-2xl border border-red-900/60 bg-red-950/30 py-4"
          onPress={() => void onLogout()}
          activeOpacity={0.85}
        >
          <Text className="text-base font-semibold text-red-300">Odhlásit se</Text>
          <Text className="mt-1 text-center text-xs text-trip-muted">
            Smaže uloženou relaci na tomto zařízení a vyprázdní rozpracovaný itinerář.
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import type { RootStackParamList } from '../navigation/types';
import {
  getDefaultWatchPackage,
  purchaseWatchPackage,
  restoreWatchPurchases,
} from '../services/watchEntitlement';
import { useDevWatchUnlockStore } from '../store/devWatchUnlockStore';
import { useWatchEntitlement } from '../hooks/useWatchEntitlement';
import type { PurchasesPackage } from 'react-native-purchases';

type Nav = NativeStackNavigationProp<RootStackParamList, 'WatchPass'>;

export function WatchPassScreen() {
  const navigation = useNavigation<Nav>();
  const {
    canUseWatchFeatures,
    revenueCatUnlocked,
    loading: entLoading,
    refresh,
    hasStoreConfig,
    entitlementId,
    isDevDemoUnlock,
  } = useWatchEntitlement();

  const demoUnlocked = useDevWatchUnlockStore((s) => s.demoUnlocked);
  const setDemoUnlocked = useDevWatchUnlockStore((s) => s.setDemoUnlocked);

  const [pkg, setPkg] = useState<PurchasesPackage | null>(null);
  const [priceLoading, setPriceLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadPackage = useCallback(async () => {
    if (!hasStoreConfig) {
      setPriceLoading(false);
      return;
    }
    setPriceLoading(true);
    try {
      const p = await getDefaultWatchPackage();
      setPkg(p);
    } catch {
      setPkg(null);
    } finally {
      setPriceLoading(false);
    }
  }, [hasStoreConfig]);

  useEffect(() => {
    void loadPackage();
  }, [loadPackage]);

  const onPurchase = async () => {
    if (!pkg) return;
    setActionError(null);
    setBuying(true);
    try {
      await purchaseWatchPackage(pkg);
      await refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Nákup se nepovedl.');
    } finally {
      setBuying(false);
    }
  };

  const onRestore = async () => {
    setActionError(null);
    setBuying(true);
    try {
      await restoreWatchPurchases();
      await refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Obnova se nepovedla.');
    } finally {
      setBuying(false);
    }
  };

  const busy = buying || entLoading;

  return (
    <ScrollView
      className="flex-1 bg-trip-bg px-5 pt-4"
      contentContainerStyle={{ paddingBottom: 48 }}
    >
      <Text className="text-2xl font-bold text-trip-text">Triprr na hodinkách</Text>
      <Text className="mt-2 text-base leading-6 text-trip-muted">
        Samostatná aplikace pro Apple Watch / Wear OS se distribuuje přes obchody. Tady v telefonu
        ověříme, že máš aktivní přístup — bez zaplacení se doplněk na hodinky neodemkne.
      </Text>

      {canUseWatchFeatures ? (
        <View className="mt-8 rounded-2xl border border-emerald-800/60 bg-emerald-950/40 px-4 py-5">
          <Text className="text-lg font-semibold text-emerald-200">Přístup je aktivní</Text>
          <Text className="mt-2 text-sm leading-5 text-trip-muted">
            {isDevDemoUnlock && __DEV__
              ? 'Demo režim (jen vývoj).'
              : revenueCatUnlocked
                ? `Entitlement „${entitlementId}“ je u RevenueCat zapnutý.`
                : 'Přístup je aktivní.'}
          </Text>
          <Text className="mt-4 text-sm leading-5 text-trip-muted">
            Na hodinkách pak nainstaluj „Triprr Watch“ (až bude v App Store / Play) — telefon předá
            stav přihlášení a platby.
          </Text>
        </View>
      ) : (
        <>
          <View className="mt-8 rounded-2xl border border-trip-border bg-trip-surface px-4 py-4">
            <Text className="text-sm font-semibold uppercase tracking-wide text-trip-accent">
              Co získáš
            </Text>
            <Text className="mt-3 text-base leading-6 text-trip-text">
              • Rychlé karty a další krok na řemeni{'\n'}• Notifikace u itineráře{'\n'}• Jen po
              ověřené platbě v obchodě
            </Text>
          </View>

          {!hasStoreConfig ? (
            <View className="mt-6 rounded-2xl border border-amber-800/50 bg-amber-950/30 px-4 py-4">
              <Text className="text-sm font-medium text-amber-100">
                Nákupy nejsou v téhle build konfiguraci zapnuté.
              </Text>
              <Text className="mt-2 text-sm leading-5 text-trip-muted">
                Přidej do projektu klíče RevenueCat a produkt v App Store Connect / Google Play (viz
                .env.example). Pro ostrý prodej použij development / production build (Expo Go IAP
                neumí).
              </Text>
            </View>
          ) : (
            <View className="mt-6 rounded-2xl border border-trip-border bg-trip-surface px-4 py-5">
              <Text className="text-center text-sm uppercase tracking-wide text-trip-muted">
                Jednorázově nebo předplatné dle nastavení v RevenueCat
              </Text>
              {priceLoading ? (
                <View className="mt-4 items-center">
                  <ActivityIndicator color="#22d3ee" />
                </View>
              ) : pkg ? (
                <Text className="mt-3 text-center text-3xl font-bold text-trip-text">
                  {pkg.product.priceString}
                </Text>
              ) : (
                <Text className="mt-3 text-center text-sm text-amber-300">
                  V RevenueCat přiřaď produkt k aktuální offering a entitlement „{entitlementId}“.
                </Text>
              )}

              {actionError ? (
                <Text className="mt-3 text-center text-sm text-red-400">{actionError}</Text>
              ) : null}

              <TouchableOpacity
                className="mt-6 items-center rounded-2xl bg-trip-accent py-4 opacity-100"
                disabled={busy || !pkg}
                onPress={() => void onPurchase()}
                activeOpacity={0.9}
              >
                {buying ? (
                  <ActivityIndicator color="#0a0a0f" />
                ) : (
                  <Text className="text-lg font-semibold text-trip-bg">Zakoupit přístup</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                className="mt-3 items-center py-3"
                disabled={busy}
                onPress={() => void onRestore()}
              >
                <Text className="text-base text-trip-accent">Obnovit nákupy</Text>
              </TouchableOpacity>
            </View>
          )}

          {__DEV__ ? (
            <View className="mt-8 rounded-2xl border border-dashed border-trip-border px-4 py-4">
              <Text className="text-xs uppercase tracking-wide text-trip-muted">Vývojář</Text>
              <TouchableOpacity
                className="mt-3 items-center rounded-xl bg-trip-surface py-3"
                onPress={() => setDemoUnlocked(!demoUnlocked)}
              >
                <Text className="text-sm text-trip-text">
                  {demoUnlocked ? 'Vypnout demo odemčení hodinek' : 'Zapnout demo odemčení hodinek'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </>
      )}

      <TouchableOpacity
        className="mt-10 items-center py-3"
        onPress={() => navigation.goBack()}
      >
        <Text className="text-base text-trip-muted">Zpět do nastavení</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

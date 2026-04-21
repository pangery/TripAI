import { Platform } from 'react-native';

/** Entitlement v RevenueCat dashboardu (např. `watch`) – musí být navázaný na produkt v App Store / Play. */
export const WATCH_ENTITLEMENT_ID =
  process.env.EXPO_PUBLIC_RC_ENTITLEMENT_ID?.trim() || 'watch';

export function getRevenueCatApiKey(): string | null {
  const ios = process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY?.trim();
  const android = process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY?.trim();
  if (Platform.OS === 'ios') return ios || null;
  if (Platform.OS === 'android') return android || null;
  return null;
}

export function isRevenueCatConfigured(): boolean {
  return Boolean(getRevenueCatApiKey());
}

import { Platform } from 'react-native';
import { PROVIDER_GOOGLE } from 'react-native-maps';

import type { MapProviderPreference } from '../store/settingsStore';

/**
 * Vrací `provider` pro `MapView` podle uživatelského výběru.
 * Apple Maps jsou jen na iOS (`undefined`); na Androidu se pro „Apple“ použije Google.
 */
export function resolveMapProvider(
  pref: MapProviderPreference
): typeof PROVIDER_GOOGLE | undefined {
  switch (pref) {
    case 'google':
      return PROVIDER_GOOGLE;
    case 'apple':
      return Platform.OS === 'ios' ? undefined : PROVIDER_GOOGLE;
    case 'system':
    default:
      return Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined;
  }
}

import { Platform } from 'react-native';

/** Google OAuth – v konzoli přidej iOS / Android / Web klienty a redirect URI. */
export function getGoogleAuthConfig() {
  return {
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() ?? '',
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() ?? '',
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID?.trim() ?? '',
  };
}

export function isGoogleOAuthConfigured(): boolean {
  const { webClientId, iosClientId, androidClientId } = getGoogleAuthConfig();
  if (Platform.OS === 'ios') return Boolean(iosClientId);
  if (Platform.OS === 'android') return Boolean(androidClientId);
  return Boolean(webClientId);
}

export function getMicrosoftClientId(): string {
  return process.env.EXPO_PUBLIC_MICROSOFT_CLIENT_ID?.trim() ?? '';
}

export function isMicrosoftOAuthConfigured(): boolean {
  return Boolean(getMicrosoftClientId());
}

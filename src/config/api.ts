function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

/**
 * V `.env` pro Expo: EXPO_PUBLIC_TRIPRR_API_URL=http://IP:8766
 * (starý název EXPO_PUBLIC_TRIPAI_API_URL se ještě bere jako fallback)
 */
function readApiUrl(): string {
  if (typeof process === 'undefined') return '';
  const raw =
    process.env?.EXPO_PUBLIC_TRIPRR_API_URL ||
    process.env?.EXPO_PUBLIC_TRIPAI_API_URL;
  return raw ? stripTrailingSlash(raw) : '';
}

export const TRIPRR_API_URL = readApiUrl();

/** @deprecated Použij TRIPRR_API_URL */
export const TRIPAI_API_URL = TRIPRR_API_URL;

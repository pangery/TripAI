import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const USERS_KEY = 'triprr_users_v1';
const SESSION_KEY = 'triprr_session_v1';

export type OAuthProviderId = 'google' | 'apple' | 'microsoft';

export type Session =
  | { kind: 'guest' }
  | { kind: 'user'; email: string }
  | {
      kind: 'oauth';
      email: string;
      provider: OAuthProviderId;
      subject: string;
    };

async function hashPassword(password: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `triprr:${password}`
  );
}

export async function registerUser(email: string, password: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes('@')) {
    throw new Error('Zadej platný e‑mail.');
  }
  if (password.length < 6) {
    throw new Error('Heslo musí mít alespoň 6 znaků.');
  }
  const raw = await AsyncStorage.getItem(USERS_KEY);
  const users: { email: string; hash: string }[] = raw ? JSON.parse(raw) : [];
  if (users.some((u) => u.email === normalized)) {
    throw new Error('Účet s tímto e‑mailem už existuje.');
  }
  const hash = await hashPassword(password);
  users.push({ email: normalized, hash });
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function loginUser(email: string, password: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const raw = await AsyncStorage.getItem(USERS_KEY);
  const users: { email: string; hash: string }[] = raw ? JSON.parse(raw) : [];
  const hash = await hashPassword(password);
  const row = users.find((u) => u.email === normalized);
  if (!row || row.hash !== hash) {
    throw new Error('Neplatný e‑mail nebo heslo.');
  }
}

export async function saveSession(session: Session): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function loadSession(): Promise<Session | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
}

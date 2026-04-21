import { create } from 'zustand';

import type { OAuthProviderId } from '../services/authService';
import * as Auth from '../services/authService';

interface AuthState {
  hydrated: boolean;
  userEmail: string | null;
  /** Heslo / lokální účet = null; OAuth = poskytovatel */
  oauthProvider: OAuthProviderId | null;
  isGuest: boolean;
  error: string | null;
  clearError: () => void;
  setErrorMessage: (msg: string | null) => void;
  bootstrap: () => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  signInWithOAuth: (payload: {
    email: string;
    provider: OAuthProviderId;
    subject: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  hydrated: false,
  userEmail: null,
  oauthProvider: null,
  isGuest: false,
  error: null,
  clearError: () => set({ error: null }),
  setErrorMessage: (msg) => set({ error: msg }),
  bootstrap: async () => {
    const s = await Auth.loadSession();
    if (!s) {
      set({ hydrated: true, userEmail: null, oauthProvider: null, isGuest: false });
      return;
    }
    if (s.kind === 'guest') {
      set({ hydrated: true, userEmail: null, oauthProvider: null, isGuest: true });
      return;
    }
    if (s.kind === 'oauth') {
      set({
        hydrated: true,
        userEmail: s.email,
        oauthProvider: s.provider,
        isGuest: false,
      });
      return;
    }
    set({
      hydrated: true,
      userEmail: s.email,
      oauthProvider: null,
      isGuest: false,
    });
  },
  register: async (email, password) => {
    try {
      await Auth.registerUser(email, password);
      const normalized = email.trim().toLowerCase();
      await Auth.saveSession({ kind: 'user', email: normalized });
      set({ userEmail: normalized, oauthProvider: null, isGuest: false, error: null });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Registrace se nepovedla.';
      set({ error: msg });
      throw e;
    }
  },
  login: async (email, password) => {
    try {
      await Auth.loginUser(email, password);
      const normalized = email.trim().toLowerCase();
      await Auth.saveSession({ kind: 'user', email: normalized });
      set({ userEmail: normalized, oauthProvider: null, isGuest: false, error: null });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Přihlášení se nepovedlo.';
      set({ error: msg });
      throw e;
    }
  },
  continueAsGuest: async () => {
    await Auth.saveSession({ kind: 'guest' });
    set({ userEmail: null, oauthProvider: null, isGuest: true, error: null });
  },
  signInWithOAuth: async ({ email, provider, subject }) => {
    await Auth.saveSession({
      kind: 'oauth',
      email: email.trim().toLowerCase(),
      provider,
      subject,
    });
    set({
      userEmail: email.trim().toLowerCase(),
      oauthProvider: provider,
      isGuest: false,
      error: null,
    });
  },
  logout: async () => {
    await Auth.clearSession();
    set({ userEmail: null, oauthProvider: null, isGuest: false, error: null });
  },
}));

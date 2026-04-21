import * as AppleAuthentication from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Text, TouchableOpacity, View } from 'react-native';

import {
  getGoogleAuthConfig,
  getMicrosoftClientId,
  isGoogleOAuthConfigured,
  isMicrosoftOAuthConfigured,
} from '../config/oauth';
import { fetchGoogleProfile, fetchMicrosoftProfile } from '../services/oauthProfiles';
import { useAuthStore } from '../store/authStore';

WebBrowser.maybeCompleteAuthSession();

type Props = {
  disabled?: boolean;
  /** „Přihlášení“ vs „Registrace“ – stejný OAuth flow */
  mode?: 'login' | 'register';
};

function GoogleAuthRow({ disabled, onBusy }: { disabled?: boolean; onBusy: (v: boolean) => void }) {
  const signInWithOAuth = useAuthStore((s) => s.signInWithOAuth);
  const setErrorMessage = useAuthStore((s) => s.setErrorMessage);
  const cfg = getGoogleAuthConfig();
  const [request, response, promptAsync] = Google.useAuthRequest(
    {
      webClientId: cfg.webClientId || undefined,
      iosClientId: cfg.iosClientId || undefined,
      androidClientId: cfg.androidClientId || undefined,
    },
    { scheme: 'triprr' }
  );
  const handledKey = useRef<string | null>(null);

  useEffect(() => {
    if (!response || response.type !== 'success') return;
    const token =
      response.authentication?.accessToken ??
      (response.params.access_token as string | undefined);
    if (!token) return;
    const dedupe = `g-${token.slice(0, 24)}`;
    if (handledKey.current === dedupe) return;
    handledKey.current = dedupe;

    let cancelled = false;
    onBusy(true);
    void (async () => {
      try {
        const { email, sub } = await fetchGoogleProfile(token);
        if (!cancelled) await signInWithOAuth({ email, provider: 'google', subject: sub });
      } catch (e) {
        if (!cancelled) {
          setErrorMessage(e instanceof Error ? e.message : 'Google přihlášení selhalo.');
        }
      } finally {
        if (!cancelled) onBusy(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [response, onBusy, setErrorMessage, signInWithOAuth]);

  const loading = !request;
  return (
    <TouchableOpacity
      className="mb-3 flex-row items-center justify-center rounded-2xl border border-trip-border bg-trip-surface py-3.5"
      disabled={disabled || loading}
      onPress={() => {
        setErrorMessage(null);
        void promptAsync();
      }}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator color="#f1f5f9" />
      ) : (
        <Text className="text-base font-medium text-trip-text">G  Google</Text>
      )}
    </TouchableOpacity>
  );
}

function MicrosoftAuthRow({ disabled, onBusy }: { disabled?: boolean; onBusy: (v: boolean) => void }) {
  const signInWithOAuth = useAuthStore((s) => s.signInWithOAuth);
  const setErrorMessage = useAuthStore((s) => s.setErrorMessage);
  const clientId = getMicrosoftClientId();
  const discovery = AuthSession.useAutoDiscovery(
    'https://login.microsoftonline.com/common/v2.0'
  );
  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'triprr', path: 'redirect' });

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId,
      scopes: ['openid', 'profile', 'email', 'offline_access'],
      redirectUri,
    },
    discovery
  );

  const handledKey = useRef<string | null>(null);

  useEffect(() => {
    if (!response || response.type !== 'success') return;
    const token = response.authentication?.accessToken;
    if (!token) return;
    const dedupe = `m-${token.slice(0, 24)}`;
    if (handledKey.current === dedupe) return;
    handledKey.current = dedupe;

    let cancelled = false;
    onBusy(true);
    void (async () => {
      try {
        const { email, sub } = await fetchMicrosoftProfile(token);
        if (!cancelled) await signInWithOAuth({ email, provider: 'microsoft', subject: sub });
      } catch (e) {
        if (!cancelled) {
          setErrorMessage(e instanceof Error ? e.message : 'Microsoft přihlášení selhalo.');
        }
      } finally {
        if (!cancelled) onBusy(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [response, onBusy, setErrorMessage, signInWithOAuth]);

  const loading = !request || !discovery;
  return (
    <TouchableOpacity
      className="mb-3 flex-row items-center justify-center rounded-2xl border border-trip-border bg-trip-surface py-3.5"
      disabled={disabled || loading}
      onPress={() => {
        setErrorMessage(null);
        void promptAsync();
      }}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator color="#f1f5f9" />
      ) : (
        <Text className="text-base font-medium text-trip-text">⊞  Microsoft</Text>
      )}
    </TouchableOpacity>
  );
}

export function SocialAuthButtons({ disabled, mode: _mode = 'login' }: Props) {
  const signInWithOAuth = useAuthStore((s) => s.signInWithOAuth);
  const setErrorMessage = useAuthStore((s) => s.setErrorMessage);
  const [oauthBusy, setOauthBusy] = useState(false);
  const [appleAvailable, setAppleAvailable] = useState(Platform.OS === 'ios');

  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    void AppleAuthentication.isAvailableAsync().then(setAppleAvailable);
  }, []);

  const busy = Boolean(disabled) || oauthBusy;
  const showGoogle = isGoogleOAuthConfigured();
  const showMicrosoft = isMicrosoftOAuthConfigured();

  const onApple = async () => {
    setErrorMessage(null);
    setOauthBusy(true);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      const subject = credential.user;
      const email =
        credential.email ??
        `apple-${subject.replace(/\W/g, '').slice(0, 16)}@users.triprr.local`;
      await signInWithOAuth({
        email,
        provider: 'apple',
        subject,
      });
    } catch (e: unknown) {
      if (
        e &&
        typeof e === 'object' &&
        'code' in e &&
        (e as { code?: string }).code === 'ERR_REQUEST_CANCELED'
      ) {
        return;
      }
      setErrorMessage(
        e instanceof Error ? e.message : 'Apple přihlášení se nepovedlo.'
      );
    } finally {
      setOauthBusy(false);
    }
  };

  const anyProviderConfigured = showGoogle || showMicrosoft || appleAvailable;
  if (!anyProviderConfigured) {
    return (
      <View className="rounded-2xl border border-dashed border-trip-border bg-trip-surface/50 px-4 py-3">
        <Text className="text-center text-sm leading-5 text-trip-muted">
          Pro Google a Microsoft doplníš klienty v souboru{' '}
          <Text className="text-trip-text">.env</Text> — viz{' '}
          <Text className="text-trip-text">.env.example</Text>. Na iPhonu je k dispozici Apple bez
          těchto klíčů.
        </Text>
      </View>
    );
  }

  return (
    <View>
      <Text className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-trip-muted">
        Nebo pokračuj přes účet
      </Text>
      {showGoogle ? (
        <GoogleAuthRow disabled={busy} onBusy={setOauthBusy} />
      ) : null}
      {showMicrosoft ? (
        <MicrosoftAuthRow disabled={busy} onBusy={setOauthBusy} />
      ) : null}
      {appleAvailable ? (
        <View
          style={{ marginBottom: 12, opacity: busy ? 0.55 : 1 }}
          pointerEvents={busy ? 'none' : 'auto'}
        >
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE_OUTLINE}
            cornerRadius={14}
            style={{ width: '100%', height: 48 }}
            onPress={() => void onApple()}
          />
        </View>
      ) : null}
    </View>
  );
}

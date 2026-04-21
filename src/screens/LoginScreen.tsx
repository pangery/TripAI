import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { SocialAuthButtons } from '../components/SocialAuthButtons';
import type { RootStackParamList } from '../navigation/types';
import { useAuthStore } from '../store/authStore';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Login'>;

export function LoginScreen() {
  const navigation = useNavigation<Nav>();
  const login = useAuthStore((s) => s.login);
  const continueAsGuest = useAuthStore((s) => s.continueAsGuest);
  const clearError = useAuthStore((s) => s.clearError);
  const storeError = useAuthStore((s) => s.error);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const err = localError ?? storeError;

  const onSubmit = async () => {
    setLocalError(null);
    clearError();
    if (!email.trim() || !password) {
      setLocalError('Vyplň e‑mail a heslo.');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch {
      /* chyba v store */
    } finally {
      setLoading(false);
    }
  };

  const onGuest = async () => {
    setLocalError(null);
    clearError();
    setLoading(true);
    try {
      await continueAsGuest();
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-trip-bg"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        className="flex-1 px-6 pt-16"
        contentContainerStyle={{ paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-3xl font-bold text-trip-text">Triprr</Text>
        <Text className="mt-2 text-base text-trip-muted">Přihlas se nebo pokračuj jako host.</Text>

        <View className="mt-8">
          <SocialAuthButtons disabled={loading} mode="login" />
        </View>

        <Text className="mb-2 mt-10 text-sm font-semibold text-trip-text">Nebo e‑mail</Text>
        <TextInput
          className="rounded-2xl border border-trip-border bg-trip-surface px-4 py-3 text-base text-trip-text"
          placeholder="tvuj@email.cz"
          placeholderTextColor="#64748b"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <Text className="mb-2 mt-4 text-sm font-semibold text-trip-text">Heslo</Text>
        <TextInput
          className="rounded-2xl border border-trip-border bg-trip-surface px-4 py-3 text-base text-trip-text"
          placeholder="••••••••"
          placeholderTextColor="#64748b"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {err ? (
          <Text className="mt-4 text-sm text-red-400">{err}</Text>
        ) : null}

        <TouchableOpacity
          className="mt-8 items-center rounded-2xl bg-trip-accent py-4 opacity-100"
          onPress={() => void onSubmit()}
          disabled={loading}
          activeOpacity={0.9}
        >
          {loading ? (
            <ActivityIndicator color="#0a0a0f" />
          ) : (
            <Text className="text-lg font-semibold text-trip-bg">Přihlásit se</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="mt-4 items-center py-3"
          onPress={() => {
            clearError();
            navigation.navigate('Register');
          }}
          disabled={loading}
        >
          <Text className="text-base text-trip-accent">Nemáš účet? Registrace</Text>
        </TouchableOpacity>

        <View className="my-8 h-px bg-trip-border" />

        <TouchableOpacity
          className="items-center rounded-2xl border border-trip-border bg-trip-surface py-4"
          onPress={() => void onGuest()}
          disabled={loading}
          activeOpacity={0.85}
        >
          <Text className="text-base font-medium text-trip-text">Pokračovat bez účtu</Text>
          <Text className="mt-1 text-center text-sm text-trip-muted">
            Data zůstanou jen v tomhle zařízení.
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

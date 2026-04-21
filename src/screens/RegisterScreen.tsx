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

type Nav = NativeStackNavigationProp<RootStackParamList, 'Register'>;

export function RegisterScreen() {
  const navigation = useNavigation<Nav>();
  const register = useAuthStore((s) => s.register);
  const clearError = useAuthStore((s) => s.clearError);
  const storeError = useAuthStore((s) => s.error);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const err = localError ?? storeError;

  const onSubmit = async () => {
    setLocalError(null);
    clearError();
    if (!email.trim()) {
      setLocalError('Zadej e‑mail.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Heslo musí mít alespoň 6 znaků.');
      return;
    }
    if (password !== password2) {
      setLocalError('Hesla se neshodují.');
      return;
    }
    setLoading(true);
    try {
      await register(email.trim(), password);
    } catch {
      /* chyba v store */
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
        <Text className="text-3xl font-bold text-trip-text">Registrace</Text>
        <Text className="mt-2 text-base text-trip-muted">
          Účet se ukládá jen do tohoto telefonu (demo režim).
        </Text>

        <View className="mt-8">
          <SocialAuthButtons disabled={loading} mode="register" />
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
          placeholder="min. 6 znaků"
          placeholderTextColor="#64748b"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Text className="mb-2 mt-4 text-sm font-semibold text-trip-text">Potvrzení hesla</Text>
        <TextInput
          className="rounded-2xl border border-trip-border bg-trip-surface px-4 py-3 text-base text-trip-text"
          placeholder="znovu heslo"
          placeholderTextColor="#64748b"
          secureTextEntry
          value={password2}
          onChangeText={setPassword2}
        />

        {err ? (
          <Text className="mt-4 text-sm text-red-400">{err}</Text>
        ) : null}

        <TouchableOpacity
          className="mt-8 items-center rounded-2xl bg-trip-accent py-4"
          onPress={() => void onSubmit()}
          disabled={loading}
          activeOpacity={0.9}
        >
          {loading ? (
            <ActivityIndicator color="#0a0a0f" />
          ) : (
            <Text className="text-lg font-semibold text-trip-bg">Založit účet</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="mt-6 items-center py-3"
          onPress={() => {
            clearError();
            navigation.navigate('Login');
          }}
          disabled={loading}
        >
          <Text className="text-base text-trip-accent">Už máš účet? Přihlášení</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

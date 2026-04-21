import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { HeaderSettingsButton } from '../components/HeaderSettingsButton';
import { DiscoveryScreen } from '../screens/DiscoveryScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { RouteScreen } from '../screens/RouteScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { VibeMixerScreen } from '../screens/VibeMixerScreen';
import { WatchPassScreen } from '../screens/WatchPassScreen';
import { PurchasesUserSync } from '../components/PurchasesUserSync';
import { useAuthStore } from '../store/authStore';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0a0a0f',
    card: '#12121a',
    primary: '#22d3ee',
    text: '#f1f5f9',
    border: '#1e293b',
    notification: '#a78bfa',
  },
};

export function RootNavigator() {
  const hydrated = useAuthStore((s) => s.hydrated);
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const userEmail = useAuthStore((s) => s.userEmail);
  const isGuest = useAuthStore((s) => s.isGuest);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const showMain = userEmail !== null || isGuest;

  if (!hydrated) {
    return (
      <View className="flex-1 items-center justify-center bg-trip-bg">
        <ActivityIndicator size="large" color="#22d3ee" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {showMain ? <PurchasesUserSync /> : null}
      <Stack.Navigator
        key={showMain ? 'main' : 'auth'}
        initialRouteName={showMain ? 'VibeMixer' : 'Login'}
        screenOptions={{
          headerStyle: { backgroundColor: '#0a0a0f' },
          headerTintColor: '#f1f5f9',
          headerShadowVisible: false,
          contentStyle: { backgroundColor: '#0a0a0f' },
        }}
      >
        {showMain ? (
          <>
            <Stack.Screen
              name="VibeMixer"
              component={VibeMixerScreen}
              options={{
                title: 'Triprr',
                headerRight: () => <HeaderSettingsButton />,
              }}
            />
            <Stack.Screen
              name="Discovery"
              component={DiscoveryScreen}
              options={{
                title: 'Objevuj',
                headerRight: () => <HeaderSettingsButton />,
              }}
            />
            <Stack.Screen
              name="Route"
              component={RouteScreen}
              options={{
                title: 'Itinerář',
                headerRight: () => <HeaderSettingsButton />,
              }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ title: 'Nastavení' }}
            />
            <Stack.Screen
              name="WatchPass"
              component={WatchPassScreen}
              options={{ title: 'Hodinky' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ headerShown: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

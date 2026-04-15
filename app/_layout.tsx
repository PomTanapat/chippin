import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Figtree_800ExtraBold,
} from '@expo-google-fonts/figtree';
import {
  Anybody_400Regular,
  Anybody_700Bold,
  Anybody_900Black,
} from '@expo-google-fonts/anybody';
import { QueryClientProvider } from '@tanstack/react-query';
import 'react-native-reanimated';

import { colors } from '../src/theme/colors';
import { queryClient } from '../src/lib/queryClient';
import { useAuthStore } from '../src/stores/authStore';

// Keep splash screen visible while fonts load
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
    Figtree_800ExtraBold,
    Anybody_400Regular,
    Anybody_700Bold,
    Anybody_900Black,
  });

  const initialize = useAuthStore((s) => s.initialize);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const segments = useSegments();
  const routerNav = useRouter();

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Auth redirect logic:
  // No token → auth/welcome
  // Token but no display_name → auth/setup-name
  // Token + display_name → tabs
  useEffect(() => {
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!token) {
      if (!inAuthGroup) {
        routerNav.replace('/(auth)/welcome');
      }
    } else if (!user?.display_name) {
      routerNav.replace('/(auth)/setup-name');
    } else {
      if (inAuthGroup) {
        routerNav.replace('/(tabs)');
      }
    }
  }, [isInitialized, token, user?.display_name, segments]);

  useEffect(() => {
    if ((fontsLoaded || fontError) && isInitialized) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, isInitialized]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  if (!isInitialized) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.black },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="bill/create" options={{ presentation: 'modal' }} />
        <Stack.Screen name="bill/[id]" />
        <Stack.Screen name="bill/invite" options={{ presentation: 'modal' }} />
        <Stack.Screen name="bill/join" options={{ presentation: 'modal' }} />
        <Stack.Screen name="bill/scan" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="bill/add-member" options={{ presentation: 'modal' }} />
      </Stack>
      <StatusBar style="light" />
    </QueryClientProvider>
  );
}

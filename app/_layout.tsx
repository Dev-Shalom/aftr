import React, { useEffect } from 'react';
import { DarkTheme, Stack, ThemeProvider as NavThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { ChakraPetch_600SemiBold, ChakraPetch_700Bold } from '@expo-google-fonts/chakra-petch';
import { Michroma_400Regular } from '@expo-google-fonts/michroma';
import { Rajdhani_600SemiBold, Rajdhani_700Bold } from '@expo-google-fonts/rajdhani';
import { BarlowCondensed_600SemiBold, BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed';
import { SpaceGrotesk_500Medium, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { useHydrated } from '../src/store/hydrate';

SplashScreen.preventAutoHideAsync();

const NAV_THEME = { ...DarkTheme, colors: { ...DarkTheme.colors, background: '#000000', card: '#000000', border: '#1F1F1F' } };

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    ChakraPetch_600SemiBold, ChakraPetch_700Bold, Michroma_400Regular,
    Rajdhani_600SemiBold, Rajdhani_700Bold, BarlowCondensed_600SemiBold, BarlowCondensed_700Bold,
    SpaceGrotesk_500Medium, SpaceGrotesk_700Bold,
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
  });
  const hydrated = useHydrated();
  const ready = fontsLoaded && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000' }}>
      <SafeAreaProvider>
        <NavThemeProvider value={NAV_THEME}>
          <ThemeProvider>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#000' }, animation: 'fade', animationDuration: 450 }}>
              <Stack.Screen name="onboarding" options={{ animation: 'fade', animationDuration: 600 }} />
              <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
            </Stack>
          </ThemeProvider>
        </NavThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

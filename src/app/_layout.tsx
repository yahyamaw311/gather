import { Stack } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { audio } from '@/core/audio/engine';
import { stopNarration } from '@/core/audio/narrator';
import { useSettings } from '@/core/settings/store';
import { prefetchArt } from '@/core/ui/ArtSlot';
import { useAppFonts } from '@/core/ui/fonts';
import { GAMES } from '@/games/registry';
import { LaunchProvider } from '@/hub/LaunchProvider';
import { hubSounds } from '@/hub/sounds';
import { H, hubFonts } from '@/hub/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const ALL_FONTS: Record<string, number> = Object.assign({}, hubFonts, ...GAMES.map((g) => g.fonts));
const ALL_SOUNDS = [hubSounds, ...GAMES.map((g) => g.sounds)].flatMap((bank) => Object.values(bank));

export default function RootLayout() {
  const ready = useAppFonts(ALL_FONTS);
  const artStyle = useSettings((s) => s.artStyle);

  useEffect(() => {
    audio.init();
    if (Platform.OS !== 'web') {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => undefined);
    }
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') audio.resume();
      else {
        audio.suspend();
        stopNarration();
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => undefined);
    // Après les polices : la centaine de sons ne doit pas ralentir l'ouverture.
    void audio.prefetch(ALL_SOUNDS);
  }, [ready]);

  useEffect(() => {
    if (ready) void prefetchArt(artStyle);
  }, [ready, artStyle]);

  if (!ready) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: H.cream }}>
      <SafeAreaProvider>
        <LaunchProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: H.cream } }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="joueurs" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="reglages" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="jeu/[id]" options={{ animation: 'none', gestureEnabled: false }} />
          </Stack>
        </LaunchProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

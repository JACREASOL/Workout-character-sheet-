import { Cinzel_400Regular } from '@expo-google-fonts/cinzel/400Regular';
import { Cinzel_700Bold } from '@expo-google-fonts/cinzel/700Bold';
import { EBGaramond_400Regular } from '@expo-google-fonts/eb-garamond/400Regular';
import { EBGaramond_400Regular_Italic } from '@expo-google-fonts/eb-garamond/400Regular_Italic';
import { EBGaramond_600SemiBold } from '@expo-google-fonts/eb-garamond/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { setPTReminder, setupNotifications } from '../lib/notify';
import { useStore } from '../store/store';
import { useTheme } from '../theme';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const t = useTheme();
  const scheme = useColorScheme();
  const [loaded, error] = useFonts({
    EBGaramond_400Regular,
    EBGaramond_400Regular_Italic,
    EBGaramond_600SemiBold,
    Cinzel_400Regular,
    Cinzel_700Bold,
  });

  useEffect(() => {
    void setupNotifications().then(() => {
      // Re-arm the PT reminder (e.g. after an import or reinstall).
      const s = useStore.getState();
      const r = s.profiles[s.activeId]?.settings.ptReminder;
      if (r?.enabled) void setPTReminder(true, r.hour, r.minute);
    });
  }, []);

  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync().catch(() => undefined);
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.card },
          headerTintColor: t.ink,
          headerTitleStyle: { fontFamily: 'Cinzel_700Bold' },
          contentStyle: { backgroundColor: t.bg },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="character" options={{ title: 'Character' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="ask" options={{ title: 'Ask Claude' }} />
      </Stack>
    </SafeAreaProvider>
  );
}

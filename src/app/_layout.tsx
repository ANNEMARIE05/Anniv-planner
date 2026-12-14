import '../global.css';

import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useState } from 'react';
import { LogBox, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';

import { AnimatedSplash } from '@/components/animated-splash';
import { ToastFeedback } from '@/components/ui/toast-feedback';
import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import { useAuthStore } from '@/store/auth-store';

SplashScreen.preventAutoHideAsync();

if (__DEV__) {
  configureReanimatedLogger({
    level: ReanimatedLogLevel.error,
    strict: false,
  });
  LogBox.ignoreLogs(['[Reanimated] Reduced motion setting is enabled on this device']);
}

export default function RootLayout() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const hydrated = useAnniversaireStore((s) => s.hydrated);
  const setHydrated = useAnniversaireStore((s) => s.setHydrated);
  const [authReady, setAuthReady] = useState(() => useAuthStore.persist.hasHydrated());
  const [splashDone, setSplashDone] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  const ready = hydrated && authReady && (fontsLoaded || !!fontError);
  const isFramedDesktop = Platform.OS === 'web' && width > MaxContentWidth + 40;

  useEffect(() => {
    const unsubApp = useAnniversaireStore.persist.onFinishHydration(() => setHydrated(true));
    const unsubAuth = useAuthStore.persist.onFinishHydration(() => setAuthReady(true));
    if (useAnniversaireStore.persist.hasHydrated()) setHydrated(true);
    const t = setTimeout(() => {
      setHydrated(true);
      setAuthReady(true);
    }, 800);
    return () => {
      unsubApp?.();
      unsubAuth?.();
      clearTimeout(t);
    };
  }, [setHydrated]);

  const onSplashFinish = useCallback(() => setSplashDone(true), []);

  const stageBg = theme.background === '#0D0D0F' ? '#070709' : '#EAEAEF';

  return (
    <View
      style={[
        styles.stage,
        { backgroundColor: isFramedDesktop ? stageBg : theme.background },
      ]}>
      <View
        style={[
          styles.appShell,
          { backgroundColor: theme.background },
          isFramedDesktop && [
            styles.appShellDesktop,
            { borderColor: theme.border },
          ],
        ]}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.background },
            animation: 'fade_from_bottom',
          }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="connexion" options={{ animation: 'fade' }} />
          <Stack.Screen name="inscription" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="ajouter" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="personne/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="message/[id]" options={{ animation: 'slide_from_right' }} />
        </Stack>

        <ToastFeedback />
        {!splashDone ? <AnimatedSplash ready={ready} onFinish={onSplashFinish} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    alignItems: 'center',
  },
  appShell: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
  },
  appShellDesktop: {
    maxWidth: MaxContentWidth,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
});

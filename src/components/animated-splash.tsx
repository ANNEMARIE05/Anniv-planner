import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeOut,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { NOM_APP, TAGLINE_APP } from '@/lib/brand';

const MIN_VISIBLE_MS = 450;

type Props = {
  ready: boolean;
  onFinish: () => void;
};

export function AnimatedSplash({ ready, onFinish }: Props) {
  const finished = useRef(false);
  const nativeHidden = useRef(false);
  const startedAt = useRef<number>(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const opacity = useSharedValue(0);
  const rootOpacity = useSharedValue(1);

  const hideNative = useCallback(() => {
    if (nativeHidden.current) return;
    nativeHidden.current = true;
    void SplashScreen.hideAsync();
  }, []);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    rootOpacity.set(
      withTiming(
        0,
        { duration: 240, easing: Easing.out(Easing.cubic) },
        (done) => {
          if (done) runOnJS(onFinish)();
        },
      ),
    );
  }, [onFinish, rootOpacity]);

  useEffect(() => {
    startedAt.current = Date.now();
    hideNative();
    opacity.set(withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) }));
  }, [hideNative, opacity]);

  useEffect(() => {
    if (finished.current || !ready) return;
    if (timer.current) clearTimeout(timer.current);
    const elapsed = startedAt.current ? Date.now() - startedAt.current : 0;
    const wait = Math.max(0, MIN_VISIBLE_MS - elapsed);
    timer.current = setTimeout(finish, wait);
  }, [ready, finish]);

  useEffect(() => {
    const t = setTimeout(() => {
      hideNative();
      if (!finished.current) finish();
    }, 1800);
    return () => {
      if (timer.current) clearTimeout(timer.current);
      clearTimeout(t);
    };
  }, [finish, hideNative]);

  const rootAnim = useAnimatedStyle(() => ({ opacity: rootOpacity.value }));
  const contentAnim = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[styles.root, rootAnim]} pointerEvents="none" exiting={FadeOut.duration(220)}>
      <Animated.View style={[styles.center, contentAnim]}>
        <View style={styles.mark}>
          <Text style={styles.markLetter}>S</Text>
        </View>
        <Text style={styles.name}>{NOM_APP}</Text>
        <Text style={styles.tagline}>{TAGLINE_APP}</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: Colors.light.background,
    zIndex: 999,
    elevation: 999,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: Spacing.two,
  },
  mark: {
    width: 52,
    height: 52,
    borderRadius: Radius.lg,
    backgroundColor: Colors.light.surfaceInverse,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  markLetter: {
    color: '#FFFFFF',
    fontSize: 24,
    fontFamily: Fonts.bold,
    letterSpacing: -0.5,
  },
  name: {
    fontSize: 24,
    fontFamily: Fonts.bold,
    letterSpacing: -0.6,
    color: Colors.light.text,
  },
  tagline: {
    fontSize: 13.5,
    fontFamily: Fonts.regular,
    color: Colors.light.textSecondary,
  },
});

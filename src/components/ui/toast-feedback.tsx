import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/ui/app-icon';
import { Fonts, MaxContentWidth, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useToastStore } from '@/store/toast-store';

export function ToastFeedback() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const current = useToastStore((s) => s.current);
  const hide = useToastStore((s) => s.hide);

  if (!current) return null;

  const iconBg =
    current.tone === 'success'
      ? theme.successSoft
      : current.tone === 'gold'
        ? theme.goldSoft
        : current.tone === 'primary'
          ? theme.primarySoft
          : theme.surfaceMuted;

  const iconColor =
    current.tone === 'success'
      ? theme.success
      : current.tone === 'gold'
        ? theme.accentGold
        : current.tone === 'primary'
          ? theme.primary
          : theme.text;

  const borderColor =
    current.tone === 'success'
      ? `${theme.success}45`
      : current.tone === 'gold'
        ? `${theme.accentGold}50`
        : current.tone === 'primary'
          ? `${theme.primary}45`
          : theme.border;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) + 68 }]}>
      <Animated.View
        key={current.id}
        entering={FadeInDown.duration(180).reduceMotion(ReduceMotion.Never)}
        exiting={FadeOutDown.duration(160).reduceMotion(ReduceMotion.Never)}
        style={styles.inner}>
        <Pressable
          onPress={hide}
          style={[
            styles.toast,
            {
              backgroundColor: theme.backgroundElement,
              borderColor,
              shadowColor: '#000',
            },
          ]}>
          <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
            <AppIcon name={current.icon ?? 'check'} size={14} color={iconColor} />
          </View>
          <Text
            numberOfLines={2}
            style={[styles.text, { color: theme.text, fontFamily: Fonts.semibold }]}>
            {current.text}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 14,
    right: 14,
    alignItems: 'center',
    zIndex: 90,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth - 28,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  iconWrap: {
    width: 26,
    height: 26,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
});

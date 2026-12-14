import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, type PressableProps, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = PressableProps & {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
  size?: 'md' | 'sm';
  icon?: string;
  iconNode?: ReactNode;
};

export function BoutonPrincipal({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  iconNode,
  style,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const theme = useTheme();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bg =
    variant === 'primary'
      ? theme.primary
      : variant === 'success'
        ? theme.success
        : variant === 'secondary'
          ? theme.surfaceMuted
          : variant === 'danger'
            ? theme.dangerSoft
            : 'transparent';

  const borderColor =
    variant === 'primary'
      ? theme.primary
      : variant === 'success'
        ? theme.success
        : variant === 'danger'
          ? theme.danger
          : theme.border;

  const color =
    variant === 'primary'
      ? theme.primaryText
      : variant === 'success'
        ? '#FFFFFF'
        : variant === 'danger'
          ? theme.danger
          : theme.text;

  return (
    <Animated.View style={[typeof style === 'function' ? undefined : style, animStyle]}>
      <Pressable
        {...rest}
        disabled={disabled}
        onPressIn={(e) => {
          if (!disabled) {
            scale.set(
              withSpring(0.965, {
                damping: 16,
                stiffness: 380,
                reduceMotion: ReduceMotion.Never,
              }),
            );
          }
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          scale.set(
            withSpring(1, {
              damping: 14,
              stiffness: 280,
              reduceMotion: ReduceMotion.Never,
            }),
          );
          onPressOut?.(e);
        }}
        style={(state) => [
          styles.base,
          size === 'sm' && styles.sm,
          {
            backgroundColor: bg,
            opacity: disabled ? 0.45 : state.pressed ? 0.9 : 1,
            borderWidth: variant === 'primary' || variant === 'success' ? 0 : 1,
            borderColor,
          },
          typeof style === 'function' ? style(state) : undefined,
        ]}>
        <View style={styles.row}>
          {iconNode ?? (icon ? <Text style={[styles.icon, { color }]}>{icon}</Text> : null)}
          <Text
            numberOfLines={1}
            style={[
              styles.label,
              size === 'sm' && styles.labelSm,
              { color, fontFamily: Fonts.semibold },
            ]}>
            {label}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 45,
    borderRadius: Radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sm: {
    minHeight: 38,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  icon: { fontSize: 15 },
  label: { fontSize: 14, letterSpacing: -0.15 },
  labelSm: { fontSize: 12.5 },
});

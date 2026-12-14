import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Line, Path, Rect } from 'react-native-svg';

type Props = {
  primaryColor?: string;
  goldColor?: string;
  opacity?: number;
};

/**
 * Motif géométrique festif animé d’un léger flottement et scintillement
 * pour apporter un air d’anniversaire raffiné et vivant.
 */
export function MotifFete({
  primaryColor = '#EE6C77',
  goldColor = '#E2B456',
  opacity = 0.72,
}: Props) {
  const drift = useSharedValue(0);

  useEffect(() => {
    drift.value = withRepeat(
      withSequence(
        withTiming(1, {
          duration: 2100,
          easing: Easing.inOut(Easing.sin),
          reduceMotion: ReduceMotion.Never,
        }),
        withTiming(0, {
          duration: 2100,
          easing: Easing.inOut(Easing.sin),
          reduceMotion: ReduceMotion.Never,
        }),
      ),
      -1,
      true,
    );
  }, [drift]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity * (0.78 + drift.value * 0.28),
    transform: [
      { translateY: -drift.value * 3.5 },
      { scale: 0.97 + drift.value * 0.05 },
    ],
  }));

  return (
    <View style={styles.wrap} pointerEvents="none">
      <Animated.View style={animStyle}>
        <Svg width={132} height={76} viewBox="0 0 132 76">
          {/* Éclat champagne */}
          <Path
            d="M104 12 L106.4 18.6 L113 21 L106.4 23.4 L104 30 L101.6 23.4 L95 21 L101.6 18.6 Z"
            fill={goldColor}
          />
          <Path
            d="M72 18 L73.3 21.7 L77 23 L73.3 24.3 L72 28 L70.7 24.3 L67 23 L70.7 21.7 Z"
            fill={primaryColor}
          />
          {/* Confettis géométriques rectilignes */}
          <Rect x={116} y={40} width={8} height={2.5} rx={1} fill={primaryColor} transform="rotate(-24 120 41)" />
          <Rect x={86} y={38} width={7} height={2.2} rx={1} fill={goldColor} transform="rotate(28 89 39)" />
          <Rect x={50} y={10} width={6} height={2.2} rx={1} fill={goldColor} transform="rotate(-18 53 11)" />
          <Rect x={118} y={10} width={5} height={5} rx={1} fill="none" stroke={primaryColor} strokeWidth={1.3} transform="rotate(15 120 12)" />
          <Line x1={96} y1={52} x2={104} y2={48} stroke={goldColor} strokeWidth={1.5} strokeLinecap="round" />
          <Line x1={62} y1={36} x2={68} y2={39} stroke={primaryColor} strokeWidth={1.4} strokeLinecap="round" />
          <Rect x={110} y={58} width={4} height={4} rx={1} fill={goldColor} opacity={0.85} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
});

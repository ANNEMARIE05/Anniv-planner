import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const PIECES = [
  { x: -155, y: -120, endY: 230, rot: 260, color: '#E04455', w: 10, h: 4.5, delay: 0 },
  { x: -125, y: -165, endY: 255, rot: -230, color: '#F0AE2E', w: 8, h: 8, delay: 20 },
  { x: -92, y: -185, endY: 280, rot: 310, color: '#F28B96', w: 11, h: 4.5, delay: 40 },
  { x: -58, y: -150, endY: 245, rot: -280, color: '#2F9E72', w: 7, h: 7, delay: 15 },
  { x: -24, y: -195, endY: 270, rot: 240, color: '#5A8DEE', w: 10, h: 4.5, delay: 30 },
  { x: 10, y: -180, endY: 260, rot: -250, color: '#F0AE2E', w: 9, h: 5, delay: 10 },
  { x: 42, y: -190, endY: 275, rot: 290, color: '#E04455', w: 8, h: 8, delay: 35 },
  { x: 78, y: -160, endY: 250, rot: -220, color: '#5A8DEE', w: 11, h: 4.5, delay: 25 },
  { x: 112, y: -145, endY: 240, rot: 270, color: '#2F9E72', w: 7, h: 7, delay: 45 },
  { x: 148, y: -115, endY: 225, rot: -245, color: '#F28B96', w: 10, h: 4.5, delay: 20 },
  { x: -138, y: -80, endY: 205, rot: 210, color: '#F0AE2E', w: 9, h: 4, delay: 65 },
  { x: -75, y: -105, endY: 220, rot: -270, color: '#E04455', w: 7, h: 7, delay: 50 },
  { x: -12, y: -125, endY: 215, rot: 225, color: '#F28B96', w: 10, h: 4.5, delay: 60 },
  { x: 54, y: -110, endY: 230, rot: -200, color: '#2F9E72', w: 9, h: 4.5, delay: 55 },
  { x: 120, y: -85, endY: 200, rot: 250, color: '#F0AE2E', w: 8, h: 8, delay: 75 },
  { x: -102, y: -140, endY: 265, rot: -310, color: '#5A8DEE', w: 8, h: 4.5, delay: 85 },
  { x: -38, y: -160, endY: 290, rot: 280, color: '#E04455', w: 10, h: 4, delay: 70 },
  { x: 28, y: -150, endY: 285, rot: -260, color: '#F0AE2E', w: 7, h: 7, delay: 90 },
  { x: 92, y: -135, endY: 260, rot: 295, color: '#F28B96', w: 9, h: 4.5, delay: 80 },
  { x: 158, y: -70, endY: 195, rot: -215, color: '#E04455', w: 7, h: 4, delay: 95 },
] as const;

type PieceProps = (typeof PIECES)[number] & { trigger: number };

function ConfettiPiece({ x, y, endY, rot, color, w, h, delay, trigger }: PieceProps) {
  const progress = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (trigger <= 0) return;
    progress.value = 0;
    opacity.value = 1;
    progress.value = withDelay(
      delay,
      withTiming(1, {
        duration: 1350,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.Never,
      }),
    );
    opacity.value = withDelay(
      delay + 700,
      withTiming(0, {
        duration: 620,
        reduceMotion: ReduceMotion.Never,
      }),
    );
  }, [trigger, delay, opacity, progress]);

  const animStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const tx = x * (0.15 + p * 0.95);
    const ty = p < 0.3 ? y * (p / 0.3) : y + (endY - y) * ((p - 0.3) / 0.7);
    return {
      opacity: opacity.value,
      transform: [
        { translateX: tx },
        { translateY: ty },
        { rotate: `${rot * p}deg` },
        { scale: 0.75 + (1 - Math.abs(p - 0.35)) * 0.45 },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        { width: w, height: h, backgroundColor: color, borderRadius: 1.5 },
        animStyle,
      ]}
    />
  );
}

/** Explosion festive de confettis colorés (toujours fluide sur mobile & web). */
export function ConfettisBurst({ trigger }: { trigger: number }) {
  if (trigger <= 0) return null;
  return (
    <View style={styles.overlay} pointerEvents="none">
      <View style={styles.origin}>
        {PIECES.map((piece, idx) => (
          <ConfettiPiece key={idx} {...piece} trigger={trigger} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 40,
    overflow: 'hidden',
  },
  origin: {
    position: 'relative',
    width: 1,
    height: 1,
    marginTop: -40,
  },
  piece: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});

import { Image } from 'expo-image';
import { useEffect } from 'react';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';
import { useAuthStore, type GenreUtilisateur } from '@/store/auth-store';

const AVATAR_FETE_FEMME = require('../../assets/images/avatar_bonhomme_fete_1796909971722.jpg');
const AVATAR_FETE_HOMME = require('../../assets/images/avatar_bonhomme_fete_homme_1797200182184.jpg');

type Props = {
  size?: number;
  genre?: GenreUtilisateur;
  animated?: boolean;
};

/**
 * Illustration festive (femme ou homme selon le profil choisi)
 * animée d’un léger hochement joyeux périodique.
 */
export function BonhommeFete({ size = 40, genre, animated = true }: Props) {
  const theme = useTheme();
  const userGenre = useAuthStore((s) => s.user?.genre ?? 'femme');
  const resolvedGenre: GenreUtilisateur = genre ?? userGenre;
  const source = resolvedGenre === 'homme' ? AVATAR_FETE_HOMME : AVATAR_FETE_FEMME;
  const radius = Math.max(4, Math.min(7, Math.round(size * 0.14)));
  const tilt = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!animated) {
      tilt.value = 0;
      pulse.value = 1;
      return;
    }

    tilt.value = withDelay(
      1200,
      withRepeat(
        withSequence(
          withTiming(-5, { duration: 220, easing: Easing.out(Easing.ease), reduceMotion: ReduceMotion.Never }),
          withTiming(5, { duration: 240, easing: Easing.inOut(Easing.ease), reduceMotion: ReduceMotion.Never }),
          withTiming(-2.5, { duration: 180, easing: Easing.inOut(Easing.ease), reduceMotion: ReduceMotion.Never }),
          withTiming(0, { duration: 200, easing: Easing.out(Easing.ease), reduceMotion: ReduceMotion.Never }),
          withDelay(3400, withTiming(0, { duration: 100, reduceMotion: ReduceMotion.Never })),
        ),
        -1,
        false,
      ),
    );

    pulse.value = withDelay(
      1200,
      withRepeat(
        withSequence(
          withTiming(1.06, { duration: 260, easing: Easing.out(Easing.ease), reduceMotion: ReduceMotion.Never }),
          withTiming(1, { duration: 360, easing: Easing.inOut(Easing.ease), reduceMotion: ReduceMotion.Never }),
          withDelay(3600, withTiming(1, { duration: 100, reduceMotion: ReduceMotion.Never })),
        ),
        -1,
        false,
      ),
    );
  }, [tilt, pulse, animated]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${tilt.value}deg` }, { scale: pulse.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: '#FCEAD8',
          borderWidth: 1.5,
          borderColor: `${theme.primary}55`,
          overflow: 'hidden',
        },
        animStyle,
      ]}>
      <Image
        source={source}
        style={{ width: size, height: size }}
        contentFit="cover"
        accessibilityLabel={resolvedGenre === 'homme' ? 'Avatar festif homme' : 'Avatar festif femme'}
      />
    </Animated.View>
  );
}

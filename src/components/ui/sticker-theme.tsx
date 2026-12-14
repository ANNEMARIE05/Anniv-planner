import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { Radius, type CarteStickerId } from '@/constants/theme';

type StickerMeta = {
  icon: IconName;
  color: string;
  bg: string;
};

/** Stickers Souhait — icônes vectorielles SVG nettes, palette sobre et harmonisée. */
export const STICKER_LOOK: Record<CarteStickerId, StickerMeta> = {
  cake: { icon: 'cake', color: '#D94F57', bg: '#FDF0F1' },
  gift: { icon: 'gift', color: '#C96A4B', bg: '#FBF2EE' },
  balloon: { icon: 'heart', color: '#D94F57', bg: '#FDF0F1' },
  hat: { icon: 'hat', color: '#B08415', bg: '#FAF5E6' },
  star: { icon: 'star', color: '#B88918', bg: '#FAF5E6' },
  heart: { icon: 'heart', color: '#D94F57', bg: '#FDF0F1' },
  flower: { icon: 'sparkles', color: '#A94F62', bg: '#FBF0F3' },
  champagne: { icon: 'sparkles', color: '#9D7916', bg: '#FAF5E6' },
  sparkle: { icon: 'sparkles', color: '#9D7916', bg: '#FAF5E6' },
  crown: { icon: 'hat', color: '#9D7916', bg: '#FAF5E6' },
  butterfly: { icon: 'sparkles', color: '#6E56B0', bg: '#F3F0FA' },
  ribbon: { icon: 'gift', color: '#A94F62', bg: '#FBF0F3' },
};

type Props = {
  id: CarteStickerId;
  size?: number;
  style?: StyleProp<ViewStyle>;
  bare?: boolean;
};

export function StickerTheme({ id, size = 40, style, bare }: Props) {
  const look = STICKER_LOOK[id];
  const iconSize = Math.round(size * (bare ? 0.85 : 0.5));

  if (bare) {
    return <AppIcon name={look.icon} size={iconSize} color={look.color} style={style} />;
  }

  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: Radius.md,
          backgroundColor: look.bg,
          borderColor: `${look.color}55`,
        },
        style,
      ]}>
      <AppIcon name={look.icon} size={iconSize} color={look.color} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});

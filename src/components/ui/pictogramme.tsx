import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { STICKER_LOOK } from '@/components/ui/sticker-theme';
import { Radius, type CarteStickerId } from '@/constants/theme';

export type PictogrammeId =
  | CarteStickerId
  | 'bell'
  | 'message'
  | 'mail'
  | 'users'
  | 'link'
  | 'note'
  | 'home';

type Look = {
  icon: IconName;
  color: string;
  bg: string;
};

const EXTRA: Record<Exclude<PictogrammeId, CarteStickerId>, Look> = {
  bell: { icon: 'bell', color: '#18181B', bg: '#F0F0F3' },
  message: { icon: 'message', color: '#18181B', bg: '#F0F0F3' },
  mail: { icon: 'mail', color: '#18181B', bg: '#F0F0F3' },
  users: { icon: 'users', color: '#18181B', bg: '#F0F0F3' },
  link: { icon: 'link', color: '#18181B', bg: '#F0F0F3' },
  note: { icon: 'edit', color: '#18181B', bg: '#F0F0F3' },
  home: { icon: 'home', color: '#18181B', bg: '#F0F0F3' },
};

function lookFor(id: PictogrammeId): Look {
  if (id in STICKER_LOOK) return STICKER_LOOK[id as CarteStickerId];
  return EXTRA[id as Exclude<PictogrammeId, CarteStickerId>];
}

type Props = {
  id: PictogrammeId;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export function Pictogramme({ id, size = 34, style }: Props) {
  const look = lookFor(id);
  const iconSize = Math.round(size * 0.5);

  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: Radius.md,
          backgroundColor: look.bg,
          borderColor: `${look.color}28`,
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

import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  name: IconName;
  size?: number;
  iconSize?: number;
  variant?: 'soft' | 'solid' | 'outline';
  style?: StyleProp<ViewStyle>;
  delay?: number;
};

export function IconBulle({
  name,
  size = 40,
  iconSize,
  variant = 'soft',
  style,
}: Props) {
  const theme = useTheme();
  const glyph = iconSize ?? Math.round(size * 0.44);

  const bg =
    variant === 'solid'
      ? theme.primary
      : variant === 'outline'
        ? 'transparent'
        : theme.surfaceMuted;
  const borderColor = variant === 'solid' ? theme.primary : theme.border;
  const color = variant === 'solid' ? theme.primaryText : theme.text;

  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: Radius.md,
          backgroundColor: bg,
          borderColor,
          borderWidth: 1,
        },
        style,
      ]}>
      <AppIcon name={name} size={glyph} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

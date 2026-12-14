import { StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { statutLabel } from '@/lib/labels';
import type { MessageStatut } from '@/types/anniversaire';

type Props = { statut: MessageStatut };

export function BadgeStatut({ statut }: Props) {
  const theme = useTheme();
  const sent = statut === 'envoye';
  const ready = statut === 'pret';
  const scheduled = statut === 'programme';

  const color = sent || ready
    ? theme.success
    : scheduled
      ? theme.accentGold
      : theme.textSecondary;
  const bg = sent || ready
    ? theme.successSoft
    : scheduled
      ? theme.goldSoft
      : theme.surfaceMuted;
  const borderColor = sent || ready
    ? `${theme.success}35`
    : scheduled
      ? `${theme.accentGold}45`
      : theme.border;

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor }]}>
      {sent ? <AppIcon name="check" size={12} color={color} /> : null}
      {scheduled ? <AppIcon name="clock" size={12} color={color} /> : null}
      <Text style={[styles.text, { color, fontFamily: Fonts.semibold }]}>
        {statutLabel(statut)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: { fontSize: 12, lineHeight: 16 },
});

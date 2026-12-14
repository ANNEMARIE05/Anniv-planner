import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { GuideId } from '@/lib/guides';
import { useAnniversaireStore } from '@/store/anniversaire-store';

import { BoutonPrincipal } from './bouton-principal';

type Props = {
  id: GuideId;
  title: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function CarteGuide({ id, title, text, actionLabel, onAction }: Props) {
  const theme = useTheme();
  const vu = useAnniversaireStore((s) => s.guidesVus[id]);
  const marquerGuideVu = useAnniversaireStore((s) => s.marquerGuideVu);

  if (vu) return null;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
      ]}>
      <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.semibold }]}>{title}</Text>
      <Text style={[styles.text, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
        {text}
      </Text>
      <View style={styles.actions}>
        {actionLabel && onAction ? (
          <BoutonPrincipal
            label={actionLabel}
            size="sm"
            onPress={() => {
              marquerGuideVu(id);
              onAction();
            }}
            style={styles.btn}
          />
        ) : null}
        <Pressable
          onPress={() => marquerGuideVu(id)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Masquer cette aide"
          style={styles.dismiss}>
          <Text style={[styles.dismissLabel, { color: theme.textSecondary, fontFamily: Fonts.semibold }]}>
            Fermer
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 6,
  },
  title: { fontSize: 14.5 },
  text: { fontSize: 13.5, lineHeight: 19 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: 6,
  },
  btn: { flex: 1 },
  dismiss: { paddingVertical: 8, paddingHorizontal: 8 },
  dismissLabel: { fontSize: 13 },
});

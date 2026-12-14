import { StyleSheet, Text, View } from 'react-native';

import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { CREDITS_GRATUITS_PAR_JOUR, labelCreditsRestants } from '@/lib/quota-cartes';
import { useAnniversaireStore } from '@/store/anniversaire-store';

export function PastilleQuota() {
  const theme = useTheme();
  const restantes = useAnniversaireStore((s) => s.cartesRestantesAujourdhui());
  const epuise = restantes <= 0;
  const ratio = Math.min(1, Math.max(0, restantes / CREDITS_GRATUITS_PAR_JOUR));

  return (
    <View
      style={[
        styles.box,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: epuise ? theme.danger : theme.border,
        },
      ]}>
      <View style={styles.row}>
        <Text
          style={[
            styles.label,
            {
              color: epuise ? theme.danger : theme.text,
              fontFamily: Fonts.semibold,
            },
          ]}>
          {labelCreditsRestants(restantes)}
        </Text>
        <Text
          style={[
            styles.meta,
            {
              color: theme.textSecondary,
              fontFamily: Fonts.medium,
            },
          ]}>
          {CREDITS_GRATUITS_PAR_JOUR} gratuits / jour
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: theme.surfaceMuted }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${Math.round(ratio * 100)}%`,
              backgroundColor: epuise ? theme.danger : theme.primary,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  meta: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
});

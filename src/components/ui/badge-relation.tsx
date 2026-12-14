import { StyleSheet, Text, View } from 'react-native';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { labelRelation } from '@/lib/labels';
import type { RelationId } from '@/types/anniversaire';

type Props = {
  relation: RelationId;
  custom?: string;
};

/** Métadonnée relationnelle sobre, sans capsule arrondie. */
export function BadgeRelation({ relation, custom }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.text, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
        {labelRelation(relation, custom)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  text: { fontSize: 13, lineHeight: 18 },
});

import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/ui/app-icon';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDateAnniv, weekdayFor } from '@/lib/labels';

export type DateAnnivValue = {
  jour: number;
  mois: number;
  annee?: number;
};

type Props = {
  label?: string;
  hint?: string;
  value: DateAnnivValue;
  onChange: (value: DateAnnivValue) => void;
  anneeFacultative?: boolean;
  style?: StyleProp<ViewStyle>;
};

const MOIS = [
  { id: 1, label: 'Janvier' },
  { id: 2, label: 'Février' },
  { id: 3, label: 'Mars' },
  { id: 4, label: 'Avril' },
  { id: 5, label: 'Mai' },
  { id: 6, label: 'Juin' },
  { id: 7, label: 'Juillet' },
  { id: 8, label: 'Août' },
  { id: 9, label: 'Septembre' },
  { id: 10, label: 'Octobre' },
  { id: 11, label: 'Novembre' },
  { id: 12, label: 'Décembre' },
] as const;

type Field = 'jour' | 'mois' | 'annee';

function daysInMonth(mois: number, annee?: number) {
  const y = annee ?? 2000;
  return new Date(y, mois, 0).getDate();
}

function clampJour(jour: number, mois: number, annee?: number) {
  const max = daysInMonth(mois, annee);
  return Math.min(Math.max(jour, 1), max);
}

export function SelecteurDate({
  label,
  hint,
  value,
  onChange,
  anneeFacultative = false,
  style,
}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [openField, setOpenField] = useState<Field | null>(null);

  const currentYear = new Date().getFullYear();
  const annees = useMemo(() => {
    const list: { id: number | null; label: string }[] = [];
    if (anneeFacultative) list.push({ id: null, label: 'Non précisée' });
    for (let y = currentYear; y >= 1920; y -= 1) {
      list.push({ id: y, label: String(y) });
    }
    return list;
  }, [anneeFacultative, currentYear]);

  const jours = useMemo(() => {
    const max = daysInMonth(value.mois || 1, value.annee);
    return Array.from({ length: max }, (_, i) => ({ id: i + 1, label: String(i + 1) }));
  }, [value.mois, value.annee]);

  const dateLabel =
    value.jour >= 1 && value.mois >= 1 && value.mois <= 12
      ? formatDateAnniv(value.jour, value.mois)
      : '—';

  const weekday =
    value.jour >= 1 && value.mois >= 1 && value.mois <= 12
      ? weekdayFor(value.jour, value.mois)
      : 'Choisissez le jour et le mois';

  const moisLabel = MOIS.find((m) => m.id === value.mois)?.label ?? 'Mois';

  const patch = (partial: Partial<DateAnnivValue>) => {
    const mois = partial.mois ?? value.mois;
    const annee = 'annee' in partial ? partial.annee : value.annee;
    const jour = clampJour(partial.jour ?? value.jour, mois, annee);
    onChange({ jour, mois, annee });
  };

  const options =
    openField === 'jour'
      ? jours
      : openField === 'mois'
        ? MOIS.map((m) => ({ id: m.id, label: m.label }))
        : annees;

  const sheetTitle =
    openField === 'jour' ? 'Jour' : openField === 'mois' ? 'Mois' : 'Année de naissance';

  const initialIndex = useMemo(() => {
    if (openField === 'jour') return Math.max(0, value.jour - 1);
    if (openField === 'mois') return Math.max(0, value.mois - 1);
    if (openField === 'annee') {
      const idx = annees.findIndex((a) => a.id === (value.annee ?? null));
      return idx >= 0 ? idx : 0;
    }
    return 0;
  }, [openField, value.jour, value.mois, value.annee, annees]);

  return (
    <View style={[styles.wrap, style]}>
      {label ? (
        <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.semibold }]}>{label}</Text>
      ) : null}

      <View
        style={[
          styles.previewBox,
          { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
        ]}>
        <Text style={[styles.bigDate, { color: theme.text, fontFamily: Fonts.bold }]}>
          {dateLabel}
          {value.annee ? ` ${value.annee}` : ''}
        </Text>
        <Text style={[styles.weekday, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
          {weekday}
        </Text>
      </View>

      <View style={styles.rowFields}>
        <SelectField
          label="Jour"
          value={String(value.jour)}
          onPress={() => setOpenField('jour')}
          flex={0.72}
        />
        <SelectField
          label="Mois"
          value={moisLabel}
          onPress={() => setOpenField('mois')}
          flex={1.72}
        />
        <SelectField
          label={anneeFacultative ? 'Année' : 'Année'}
          value={value.annee != null ? String(value.annee) : '—'}
          onPress={() => setOpenField('annee')}
          flex={0.96}
        />
      </View>

      {hint ? (
        <Text style={[styles.hint, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
          {hint}
        </Text>
      ) : null}

      <Modal
        visible={openField != null}
        transparent
        animationType="slide"
        onRequestClose={() => setOpenField(null)}>
        <Pressable style={[styles.backdrop, { backgroundColor: theme.overlay }]} onPress={() => setOpenField(null)}>
          <Pressable
            style={[
              styles.sheet,
              {
                backgroundColor: theme.backgroundElement,
                borderTopColor: theme.border,
                paddingBottom: insets.bottom + 14,
              },
            ]}
            onPress={(e) => e.stopPropagation()}>
            <View style={[styles.sheetHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.sheetTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
                {sheetTitle}
              </Text>
              <Pressable onPress={() => setOpenField(null)} hitSlop={10}>
                <AppIcon name="x" size={19} color={theme.textSecondary} />
              </Pressable>
            </View>
            <FlatList
              data={options}
              keyExtractor={(item) => String(item.id)}
              style={{ maxHeight: 340 }}
              contentContainerStyle={{ paddingTop: 8 }}
              initialScrollIndex={Math.min(initialIndex, Math.max(0, options.length - 1))}
              getItemLayout={(_, index) => ({ length: 50, offset: 50 * index, index })}
              renderItem={({ item }) => {
                const selected =
                  openField === 'jour'
                    ? item.id === value.jour
                    : openField === 'mois'
                      ? item.id === value.mois
                      : item.id === (value.annee ?? null);
                return (
                  <Pressable
                    onPress={() => {
                      if (openField === 'jour') patch({ jour: item.id as number });
                      else if (openField === 'mois') patch({ mois: item.id as number });
                      else patch({ annee: (item.id as number | null) ?? undefined });
                      setOpenField(null);
                    }}
                    style={[
                      styles.option,
                      {
                        backgroundColor: selected ? theme.surfaceMuted : 'transparent',
                        borderColor: selected ? theme.primary : 'transparent',
                      },
                    ]}>
                    <Text
                      style={{
                        color: selected ? theme.primary : theme.text,
                        fontFamily: selected ? Fonts.semibold : Fonts.regular,
                        fontSize: 15,
                      }}>
                      {item.label}
                    </Text>
                    {selected ? <AppIcon name="check" size={16} color={theme.primary} /> : null}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function SelectField({
  label,
  value,
  onPress,
  flex = 1,
}: {
  label: string;
  value: string;
  onPress: () => void;
  flex?: number;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.fieldWrap, { flex }]}>
      <Text style={[styles.fieldLabel, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
        {label}
      </Text>
      <Pressable
        onPress={onPress}
        style={[
          styles.select,
          { backgroundColor: theme.input, borderColor: theme.border },
        ]}>
        <Text
          numberOfLines={1}
          style={[styles.selectValue, { color: theme.text, fontFamily: Fonts.medium }]}>
          {value}
        </Text>
        <AppIcon name="chevron-right" size={14} color={theme.textTertiary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.two + 2 },
  label: { fontSize: 13, letterSpacing: -0.1 },
  previewBox: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  bigDate: { fontSize: 18, letterSpacing: -0.3, fontVariant: ['tabular-nums'] },
  weekday: { fontSize: 13, textTransform: 'capitalize' },
  rowFields: {
    flexDirection: 'row',
    gap: 6,
  },
  fieldWrap: { gap: 5 },
  fieldLabel: { fontSize: 12 },
  select: {
    borderWidth: 1,
    borderRadius: Radius.md,
    minHeight: 44,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  selectValue: { fontSize: 13.5, fontVariant: ['tabular-nums'] },
  hint: { fontSize: 12.5, lineHeight: 18 },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    paddingTop: Spacing.three,
    paddingHorizontal: Spacing.three,
    maxHeight: '70%',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  sheetTitle: { fontSize: 16, letterSpacing: -0.2 },
  option: {
    height: 44,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
});

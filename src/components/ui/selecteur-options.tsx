import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PictogrammeId } from '@/components/ui/pictogramme';

type Option = {
  id: string;
  label: string;
  icon?: IconName;
  sticker?: PictogrammeId;
};

type Props = {
  options: readonly Option[] | Option[];
  value?: string | string[];
  multiple?: boolean;
  layout?: 'grid' | 'chips';
  onChange: (id: string) => void;
};

export function SelecteurOptions({ options, value, layout = 'grid', onChange }: Props) {
  const theme = useTheme();
  const selected = Array.isArray(value) ? value : value ? [value] : [];

  if (layout === 'chips') {
    return (
      <View style={styles.chipsWrap}>
        {options.map((opt) => {
          const active = selected.includes(opt.id);
          return (
            <Pressable
              key={opt.id}
              onPress={() => onChange(opt.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.primary : theme.backgroundElement,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}>
              {opt.icon ? (
                <AppIcon
                  name={opt.icon}
                  size={14}
                  color={active ? theme.primaryText : theme.textSecondary}
                />
              ) : null}
              <Text
                style={[
                  styles.chipLabel,
                  {
                    color: active ? theme.primaryText : theme.text,
                    fontFamily: active ? Fonts.semibold : Fonts.medium,
                  },
                ]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <View style={styles.grid}>
      {options.map((opt) => {
        const active = selected.includes(opt.id);
        return (
          <Pressable
            key={opt.id}
            onPress={() => onChange(opt.id)}
            style={[
              styles.card,
              {
                backgroundColor: active ? theme.surfaceMuted : theme.backgroundElement,
                borderColor: active ? theme.primary : theme.border,
              },
            ]}>
            <View style={styles.cardTop}>
              {opt.icon ? (
                <AppIcon
                  name={opt.icon}
                  size={16}
                  color={active ? theme.primary : theme.textSecondary}
                />
              ) : null}
              {active ? <AppIcon name="check" size={14} color={theme.primary} /> : null}
            </View>
            <Text
              numberOfLines={2}
              style={[
                styles.label,
                {
                  color: theme.text,
                  fontFamily: active ? Fonts.semibold : Fonts.medium,
                },
              ]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  card: {
    width: '48.2%',
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 18,
  },
  label: { fontSize: 13.5, lineHeight: 18 },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  chipLabel: {
    fontSize: 13.5,
  },
});

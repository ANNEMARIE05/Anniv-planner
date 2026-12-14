import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  itemLabel?: string;
  onChange: (nextPage: number) => void;
};

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  itemLabel = 'éléments',
  onChange,
}: Props) {
  const theme = useTheme();

  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  const pages: number[] = [];
  const maxVisible = 5;
  let first = Math.max(1, safePage - 2);
  const last = Math.min(totalPages, first + maxVisible - 1);
  if (last - first + 1 < maxVisible) {
    first = Math.max(1, last - maxVisible + 1);
  }
  for (let p = first; p <= last; p += 1) pages.push(p);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}>
      <Text style={[styles.summary, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
        {start}–{end} sur {totalItems} {itemLabel}
      </Text>

      <View style={styles.controls}>
        <Pressable
          disabled={safePage <= 1}
          onPress={() => onChange(safePage - 1)}
          accessibilityRole="button"
          accessibilityLabel="Page précédente"
          style={({ pressed }) => [
            styles.navBtn,
            {
              backgroundColor: theme.surfaceMuted,
              borderColor: theme.border,
              opacity: safePage <= 1 ? 0.38 : pressed ? 0.75 : 1,
            },
          ]}>
          <AppIcon name="chevron-left" size={15} color={theme.text} />
        </Pressable>

        <View style={styles.pageNums}>
          {pages.map((p) => {
            const active = p === safePage;
            return (
              <Pressable
                key={p}
                onPress={() => onChange(p)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Page ${p}`}
                style={({ pressed }) => [
                  styles.pageBtn,
                  {
                    backgroundColor: active ? theme.primary : theme.surfaceMuted,
                    borderColor: active ? theme.primary : theme.border,
                    opacity: pressed && !active ? 0.78 : 1,
                  },
                ]}>
                <Text
                  style={[
                    styles.pageText,
                    {
                      color: active ? theme.primaryText : theme.text,
                      fontFamily: active ? Fonts.bold : Fonts.semibold,
                    },
                  ]}>
                  {p}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          disabled={safePage >= totalPages}
          onPress={() => onChange(safePage + 1)}
          accessibilityRole="button"
          accessibilityLabel="Page suivante"
          style={({ pressed }) => [
            styles.navBtn,
            {
              backgroundColor: theme.surfaceMuted,
              borderColor: theme.border,
              opacity: safePage >= totalPages ? 0.38 : pressed ? 0.75 : 1,
            },
          ]}>
          <AppIcon name="chevron-right" size={15} color={theme.text} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginTop: 4,
  },
  summary: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageNums: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageBtn: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: 8,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageText: {
    fontSize: 12.5,
    fontVariant: ['tabular-nums'],
  },
});

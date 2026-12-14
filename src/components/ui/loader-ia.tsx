import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

import { AppIcon } from '@/components/ui/app-icon';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { GenerationProgress } from '@/services/iaService';

type Props = { steps: GenerationProgress[] };

export function LoaderIA({ steps }: Props) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}>
      <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.semibold }]}>
        Préparation du message
      </Text>
      <View style={styles.list}>
        {steps.map((s, i) => {
          const isCurrent = !s.done && i === steps.findIndex((x) => !x.done);
          return (
            <Animated.View
              entering={FadeInDown.delay(i * 60).reduceMotion(ReduceMotion.Never)}
              key={s.label}
              style={[
                styles.row,
                i < steps.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border },
              ]}>
              <View
                style={[
                  styles.statusBox,
                  {
                    backgroundColor: s.done ? theme.successSoft : theme.surfaceMuted,
                    borderColor: s.done ? theme.success : theme.border,
                  },
                ]}>
                {s.done ? <AppIcon name="check" size={12} color={theme.success} /> : null}
              </View>
              <Text
                style={{
                  color: s.done || isCurrent ? theme.text : theme.textSecondary,
                  fontFamily: isCurrent ? Fonts.semibold : Fonts.regular,
                  fontSize: 14,
                  flex: 1,
                }}>
                {s.label}
              </Text>
              {isCurrent ? (
                <Text style={{ color: theme.textSecondary, fontSize: 12, fontFamily: Fonts.medium }}>
                  En cours
                </Text>
              ) : null}
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three + 2,
    gap: Spacing.two,
  },
  title: { fontSize: 15, letterSpacing: -0.2 },
  list: { alignSelf: 'stretch' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  statusBox: {
    width: 20,
    height: 20,
    borderRadius: Radius.xs,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

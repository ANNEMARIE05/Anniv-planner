import { StyleSheet, Text, View } from 'react-native';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  icon?: IconName;
  emoji?: string;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  mascotte?: boolean;
};

export function EmptyState({
  icon = 'calendar',
  title,
  subtitle,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
}: Props) {
  const theme = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <View style={[styles.iconBox, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
        <AppIcon name={icon} size={22} color={theme.textSecondary} />
      </View>
      <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.semibold }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
        {subtitle}
      </Text>
      {actionLabel && onAction ? (
        <BoutonPrincipal
          label={actionLabel}
          onPress={onAction}
          style={{ marginTop: 8, alignSelf: 'stretch' }}
        />
      ) : null}
      {secondaryLabel && onSecondary ? (
        <BoutonPrincipal
          label={secondaryLabel}
          variant="ghost"
          onPress={onSecondary}
          style={{ alignSelf: 'stretch' }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingVertical: Spacing.five,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: { fontSize: 17, textAlign: 'center', letterSpacing: -0.2 },
  subtitle: { fontSize: 13.5, lineHeight: 20, textAlign: 'center', maxWidth: 320 },
});

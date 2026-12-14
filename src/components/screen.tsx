import { StyleSheet, Text, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BoutonProfil } from '@/components/ui/bouton-profil';
import { Fonts, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = ViewProps & {
  title?: string;
  subtitle?: string;
  tabSafe?: boolean;
  right?: React.ReactNode;
  showProfile?: boolean;
  gradient?: boolean;
};

export function Screen({
  title,
  subtitle,
  tabSafe,
  right,
  showProfile,
  style,
  children,
  ...rest
}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const profileVisible = showProfile ?? !!(tabSafe && title);
  const showHeader = !!(title || subtitle || right || profileVisible);

  const bottomPad = tabSafe ? 0 : insets.bottom + Spacing.two;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: theme.background,
          paddingTop: insets.top + Spacing.three,
          paddingBottom: bottomPad,
        },
        style,
      ]}
      {...rest}>
      <View style={styles.inner}>
        {showHeader ? (
          <View style={styles.header}>
            <View style={styles.headerText}>
              {title ? (
                <Text
                  style={[
                    styles.title,
                    { color: theme.text, fontFamily: Fonts.bold },
                  ]}
                  numberOfLines={1}>
                  {title}
                </Text>
              ) : null}
              {subtitle ? (
                <Text
                  style={[
                    styles.subtitle,
                    { color: theme.textSecondary, fontFamily: Fonts.regular },
                  ]}
                  numberOfLines={2}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
            <View style={styles.headerActions}>
              {right}
              {profileVisible ? <BoutonProfil /> : null}
            </View>
          </View>
        ) : null}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two + 4,
    marginBottom: Spacing.three,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    flexShrink: 0,
  },
  title: {
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
});

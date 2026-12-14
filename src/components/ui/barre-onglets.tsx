import { router, Tabs } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { type ComponentProps, useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { Fonts, MaxContentWidth, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useReseauStore } from '@/store/reseau-store';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const ICONS: Record<string, IconName> = {
  index: 'home',
  calendrier: 'calendar',
  personnes: 'gift',
  assistant: 'message',
  reseau: 'users',
  parametres: 'user',
};

const LABELS: Record<string, string> = {
  index: 'Accueil',
  calendrier: 'Dates',
  personnes: 'Proches',
  assistant: 'Vœux',
  reseau: 'Réseau',
  parametres: 'Profil',
};

const ORDER = ['index', 'calendrier', 'personnes', 'assistant', 'reseau', 'parametres'];
const FAB_ROUTES = new Set(['index', 'calendrier', 'personnes', 'assistant']);

function FloatingAddButton({
  primaryColor,
  primaryText,
}: {
  primaryColor: string;
  primaryText: string;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.fabAnim, animStyle]}>
      <Pressable
        onPress={() => {
          try {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          } catch {
            // ignore
          }
          router.push('/ajouter');
        }}
        onPressIn={() => {
          scale.set(
            withSpring(0.92, {
              damping: 16,
              stiffness: 400,
              reduceMotion: ReduceMotion.Never,
            }),
          );
        }}
        onPressOut={() => {
          scale.set(
            withSpring(1, {
              damping: 13,
              stiffness: 300,
              reduceMotion: ReduceMotion.Never,
            }),
          );
        }}
        accessibilityRole="button"
        accessibilityLabel="Ajouter un anniversaire"
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: primaryColor,
            opacity: pressed ? 0.92 : 1,
          },
        ]}>
        <AppIcon name="add" size={23} color={primaryText} strokeWidth={2.4} />
      </Pressable>
    </Animated.View>
  );
}

function TabItem({
  label,
  icon,
  focused,
  color,
  primaryColor,
  primaryText,
  invitationsCount,
  onPress,
}: {
  label: string;
  icon: IconName;
  focused: boolean;
  color: string;
  primaryColor: string;
  primaryText: string;
  invitationsCount: number;
  onPress: () => void;
}) {
  const lift = useSharedValue(focused ? -2.5 : 0);
  const iconScale = useSharedValue(focused ? 1.12 : 1);
  const barScale = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    lift.set(
      withSpring(focused ? -2.5 : 0, {
        damping: 14,
        stiffness: 280,
        reduceMotion: ReduceMotion.Never,
      }),
    );
    iconScale.set(
      withSpring(focused ? 1.12 : 1, {
        damping: 12,
        stiffness: 300,
        reduceMotion: ReduceMotion.Never,
      }),
    );
    barScale.set(
      withTiming(focused ? 1 : 0, {
        duration: 200,
        reduceMotion: ReduceMotion.Never,
      }),
    );
  }, [barScale, focused, iconScale, lift]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.value }, { scale: iconScale.value }],
  }));

  const barStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: barScale.value }],
    opacity: barScale.value,
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={focused ? { selected: true } : {}}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.itemWrapper, pressed && { opacity: 0.72 }]}>
      <Animated.View
        style={[styles.activeBar, { backgroundColor: primaryColor }, barStyle]}
      />
      <Animated.View style={[styles.iconWrap, iconStyle]}>
        <AppIcon name={icon} size={20} color={color} />
        {invitationsCount > 0 ? (
          <View style={[styles.countBadge, { backgroundColor: primaryColor }]}>
            <Text
              style={[styles.countText, { color: primaryText, fontFamily: Fonts.bold }]}>
              {invitationsCount}
            </Text>
          </View>
        ) : null}
      </Animated.View>
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          {
            color,
            fontFamily: focused ? Fonts.semibold : Fonts.medium,
          },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function BarreOnglets({ state, descriptors, emitter, navigateToTab }: TabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const invitationsCount = useReseauStore(
    (s) => s.connexions.filter((c) => c.statut === 'recu').length,
  );
  const bottom = Math.max(insets.bottom, Platform.OS === 'web' ? 10 : 8);
  const currentRouteName = state.routes[state.index]?.name ?? 'index';
  const showFab = FAB_ROUTES.has(currentRouteName);

  return (
    <View style={styles.anchor}>
      {showFab ? (
        <View pointerEvents="box-none" style={styles.fabRow}>
          <FloatingAddButton
            primaryColor={theme.primary}
            primaryText={theme.primaryText}
          />
        </View>
      ) : null}

      <View
        style={[
          styles.outer,
          {
            paddingBottom: bottom,
            backgroundColor: theme.backgroundElement,
            borderTopColor: theme.border,
          },
        ]}>
        <View style={styles.row}>
          {[...state.routes]
            .map((route, index) => ({ route, index }))
            .filter(({ route }) => {
              const { options } = descriptors[route.key];
              return (options as { href?: string | null }).href !== null;
            })
            .sort((a, b) => {
              const ia = ORDER.indexOf(a.route.name);
              const ib = ORDER.indexOf(b.route.name);
              return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
            })
            .map(({ route, index }) => {
              const { options } = descriptors[route.key];
              const focused = state.index === index;
              const label = LABELS[route.name] ?? options.title ?? route.name;
              const icon = ICONS[route.name] ?? 'cake';
              const color = focused ? theme.primary : theme.navMuted;
              const showCount = route.name === 'reseau' ? invitationsCount : 0;

              const onPress = () => {
                const event = emitter.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  try {
                    void Haptics.selectionAsync();
                  } catch {
                    // ignore
                  }
                  navigateToTab(route.key);
                }
              };

              return (
                <TabItem
                  key={route.key}
                  label={label}
                  icon={icon}
                  focused={focused}
                  color={color}
                  primaryColor={theme.primary}
                  primaryText={theme.primaryText}
                  invitationsCount={showCount}
                  onPress={onPress}
                />
              );
            })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'relative',
    zIndex: 40,
  },
  fabRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '100%',
    paddingBottom: 12,
    paddingHorizontal: 14,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    alignItems: 'flex-end',
    zIndex: 50,
  },
  fabAnim: {
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outer: {
    borderTopWidth: 1,
    paddingHorizontal: 4,
  },
  row: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
  },
  itemWrapper: {
    flex: 1,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 0,
    paddingBottom: 4,
    paddingHorizontal: 2,
  },
  activeBar: {
    width: 24,
    height: 2.5,
    borderRadius: 1.5,
    marginBottom: 7,
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 15,
    height: 15,
    paddingHorizontal: 3,
    borderRadius: Radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 9.5,
    lineHeight: 11,
    fontVariant: ['tabular-nums'],
  },
  label: {
    fontSize: 10.5,
    marginTop: 4,
    textAlign: 'center',
    letterSpacing: -0.1,
  },
});

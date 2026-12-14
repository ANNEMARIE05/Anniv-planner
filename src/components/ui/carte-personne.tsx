import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AppIcon } from '@/components/ui/app-icon';
import { AvatarPersonne } from '@/components/ui/avatar-personne';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  daysUntil,
  formatDateAnniv,
  isSameDay,
  labelCountdown,
  labelRelation,
  statutLabel,
} from '@/lib/labels';
import type { Personne } from '@/types/anniversaire';

type Props = {
  personne: Personne;
  onPress?: () => void;
  onToggleFavori?: () => void;
  onSimulateSend?: () => void;
  compact?: boolean;
  showStatus?: boolean;
};

export function CartePersonne({
  personne,
  onPress,
  onToggleFavori,
  onSimulateSend,
  compact,
  showStatus = true,
}: Props) {
  const theme = useTheme();
  const days = daysUntil(personne.jour, personne.mois);
  const today = isSameDay(personne.jour, personne.mois);

  const scale = useSharedValue(1);
  const cakePulse = useSharedValue(1);

  useEffect(() => {
    if (!today) return;
    cakePulse.set(
      withRepeat(
        withSequence(
          withTiming(1.16, {
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            reduceMotion: ReduceMotion.Never,
          }),
          withTiming(1, {
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            reduceMotion: ReduceMotion.Never,
          }),
        ),
        -1,
        true,
      ),
    );
  }, [cakePulse, today]);

  const cardAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const cakeAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cakePulse.value }],
  }));

  const scheduled = personne.statut === 'programme' && !!personne.envoiProgramme?.actif;
  const statusColor =
    personne.statut === 'envoye' || personne.statut === 'pret'
      ? theme.success
      : scheduled
        ? theme.accentGold
        : theme.textTertiary;

  const soon = !today && days <= 7;

  return (
    <Animated.View style={cardAnimStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          scale.set(
            withSpring(0.98, {
              damping: 18,
              stiffness: 380,
              reduceMotion: ReduceMotion.Never,
            }),
          );
        }}
        onPressOut={() => {
          scale.set(
            withSpring(1, {
              damping: 14,
              stiffness: 280,
              reduceMotion: ReduceMotion.Never,
            }),
          );
        }}
        style={[
          styles.card,
          compact && styles.compact,
          {
            backgroundColor: today ? theme.primarySoft : theme.backgroundElement,
            borderColor: today ? `${theme.primary}55` : soon ? `${theme.accentGold}45` : theme.border,
          },
        ]}>
        <AvatarPersonne
          prenom={personne.prenom}
          nom={personne.nom}
          photoUri={personne.photoUri}
          size={42}
        />

        <View style={styles.content}>
          <View style={styles.nameRow}>
            <Text
              style={[styles.name, { color: theme.text, fontFamily: Fonts.semibold }]}
              numberOfLines={1}>
              {personne.prenom} {personne.nom}
            </Text>
            {personne.favori && !onToggleFavori ? (
              <AppIcon name="star" size={12} color={theme.accentGold} />
            ) : null}
          </View>
          <Text
            style={[styles.meta, { color: theme.textSecondary, fontFamily: Fonts.regular }]}
            numberOfLines={1}>
            {formatDateAnniv(personne.jour, personne.mois)} ·{' '}
            {labelRelation(personne.relation, personne.relationPersonnalisee)}
          </Text>
          {showStatus ? (
            <View style={styles.statusRow}>
              {scheduled ? (
                <AppIcon
                  name={personne.envoiProgramme?.envoiAutomatique ? 'send' : 'clock'}
                  size={11}
                  color={personne.envoiProgramme?.envoiAutomatique ? theme.success : statusColor}
                />
              ) : null}
              <Text
                style={[
                  styles.status,
                  {
                    color:
                      scheduled && personne.envoiProgramme?.envoiAutomatique
                        ? theme.success
                        : statusColor,
                    fontFamily: Fonts.medium,
                  },
                ]}
                numberOfLines={1}>
                {personne.statut === 'envoye' ? '✓ ' : ''}
                {scheduled
                  ? `Auto ${personne.envoiProgramme?.heure}${
                      personne.envoiProgramme?.whatsappChatNom
                        ? ` · ${personne.envoiProgramme.whatsappChatNom}`
                        : ''
                    }`
                  : statutLabel(personne.statut)}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.right}>
          {onSimulateSend && scheduled ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onSimulateSend();
              }}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Simuler l’envoi WhatsApp pour ${personne.prenom}`}
              style={[
                styles.quickIconBtn,
                { backgroundColor: theme.successSoft, borderColor: `${theme.success}40` },
              ]}>
              <AppIcon name="send" size={12} color={theme.success} />
            </Pressable>
          ) : null}
          {onToggleFavori ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                try {
                  void Haptics.selectionAsync();
                } catch {
                  // ignore
                }
                onToggleFavori();
              }}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={personne.favori ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              style={[
                styles.quickIconBtn,
                {
                  backgroundColor: personne.favori ? theme.goldSoft : theme.surfaceMuted,
                  borderColor: personne.favori ? `${theme.accentGold}55` : theme.border,
                },
              ]}>
              <AppIcon
                name="star"
                size={12}
                color={personne.favori ? theme.accentGold : theme.textTertiary}
              />
            </Pressable>
          ) : null}
          {today ? (
            <Animated.View style={cakeAnimStyle}>
              <AppIcon name="cake" size={14} color={theme.primary} />
            </Animated.View>
          ) : null}
          <Text
            style={[
              styles.countdown,
              {
                color: today ? theme.primary : soon ? theme.accentGold : theme.textSecondary,
                fontFamily: today || soon ? Fonts.semibold : Fonts.medium,
              },
            ]}>
            {today ? "Aujourd'hui" : labelCountdown(days)}
          </Text>
          <AppIcon name="chevron-right" size={15} color={theme.textTertiary} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  compact: { minWidth: 240, marginRight: Spacing.two },
  content: {
    flex: 1,
    gap: 1.5,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 14.5,
    lineHeight: 19,
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  meta: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  status: {
    fontSize: 11.5,
    lineHeight: 15,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  quickIconBtn: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdown: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    textAlign: 'right',
  },
});

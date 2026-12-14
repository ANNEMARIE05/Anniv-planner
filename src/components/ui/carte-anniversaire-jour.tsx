import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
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
import { formatDateAnniv, labelDestination, labelRelation } from '@/lib/labels';
import { useToastStore } from '@/store/toast-store';
import type { Personne } from '@/types/anniversaire';

const QUICK_CHEERS = [
  { emoji: '🎉', label: 'Bravo' },
  { emoji: '🎂', label: 'Gâteau' },
  { emoji: '🥂', label: 'Santé' },
  { emoji: '💐', label: 'Fleurs' },
] as const;

type Props = {
  personne: Personne;
  onPrepare: () => void;
  onCelebrate?: () => void;
  onSimulateSend?: () => void;
  showMascotte?: boolean;
};

/**
 * Carte lumineuse, interactive et claire pour l’anniversaire du jour.
 */
export function CarteAnniversaireDuJour({
  personne,
  onPrepare,
  onCelebrate,
  onSimulateSend,
}: Props) {
  const theme = useTheme();
  const showToast = useToastStore((s) => s.show);
  const [selectedCheer, setSelectedCheer] = useState<string | null>(null);
  const age = personne.annee ? new Date().getFullYear() - personne.annee : null;
  const scheduled = personne.statut === 'programme' && !!personne.envoiProgramme?.actif;

  const cakeBob = useSharedValue(0);
  const ctaScale = useSharedValue(1);
  const partyScale = useSharedValue(1);

  useEffect(() => {
    cakeBob.set(
      withRepeat(
        withSequence(
          withTiming(-2, {
            duration: 1200,
            easing: Easing.inOut(Easing.sin),
            reduceMotion: ReduceMotion.Never,
          }),
          withTiming(1.5, {
            duration: 1200,
            easing: Easing.inOut(Easing.sin),
            reduceMotion: ReduceMotion.Never,
          }),
        ),
        -1,
        true,
      ),
    );
  }, [cakeBob]);

  const cakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: cakeBob.value }],
  }));

  const ctaAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ctaScale.value }],
  }));

  const partyAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: partyScale.value }],
  }));

  const ctaLabel =
    personne.statut === 'envoye'
      ? 'Voir le souhait envoyé'
      : scheduled
        ? `Modifier l’envoi · ${personne.envoiProgramme?.heure}`
        : personne.statut === 'pret'
          ? 'Programmer l’envoi WhatsApp'
          : 'Préparer son souhait';

  const ctaIcon =
    personne.statut === 'envoye'
      ? 'check'
      : scheduled
        ? 'clock'
        : personne.statut === 'pret'
          ? 'send'
          : 'edit';

  const handleCheer = (emoji: string) => {
    setSelectedCheer(emoji);
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // ignore
    }
    onCelebrate?.();
    showToast(`${emoji} Bonne fête à ${personne.prenom} !`, {
      icon: 'cake',
      tone: 'primary',
    });
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: `${theme.primary}38`,
        },
      ]}>
      <View
        style={[
          styles.topStrip,
          {
            backgroundColor: theme.primarySoft,
            borderBottomColor: `${theme.primary}22`,
          },
        ]}>
        <View style={styles.badge}>
          <Animated.View style={cakeStyle}>
            <AppIcon name="cake" size={14} color={theme.primary} />
          </Animated.View>
          <Text style={[styles.kicker, { color: theme.primary, fontFamily: Fonts.bold }]}>
            Anniversaire aujourd’hui
          </Text>
        </View>
        <Text style={[styles.date, { color: theme.textSecondary, fontFamily: Fonts.semibold }]}>
          {formatDateAnniv(personne.jour, personne.mois)}
        </Text>
      </View>

      <View style={styles.body}>
        <View style={styles.identityRow}>
          <AvatarPersonne
            prenom={personne.prenom}
            nom={personne.nom}
            photoUri={personne.photoUri}
            size={46}
          />
          <View style={styles.identityText}>
            <Text style={[styles.name, { color: theme.text, fontFamily: Fonts.extraBold }]}>
              {personne.prenom} {personne.nom}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.meta, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
              {age && age > 0 ? `${age} ans · ` : ''}
              {labelRelation(personne.relation, personne.relationPersonnalisee)} ·{' '}
              {labelDestination(personne.destination)}
            </Text>
          </View>
        </View>

        {scheduled && personne.envoiProgramme ? (
          <Pressable
            onPress={onSimulateSend}
            style={({ pressed }) => [
              styles.autoSendRow,
              {
                backgroundColor: theme.successSoft,
                borderColor: `${theme.success}38`,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <AppIcon name="send" size={13} color={theme.success} />
            <Text
              numberOfLines={1}
              style={[styles.autoSendText, { color: theme.success, fontFamily: Fonts.semibold }]}>
              Envoi auto à {personne.envoiProgramme.heure}
              {personne.envoiProgramme.whatsappChatNom
                ? ` · ${personne.envoiProgramme.whatsappChatNom}`
                : ` · ${labelDestination(personne.envoiProgramme.canal)}`}
            </Text>
            {onSimulateSend ? (
              <Text
                style={[styles.simPill, { color: theme.success, fontFamily: Fonts.bold }]}>
                Simuler ›
              </Text>
            ) : null}
          </Pressable>
        ) : null}

        {personne.messageActuel ? (
          <View
            style={[
              styles.previewBox,
              {
                backgroundColor: theme.surfaceMuted,
                borderColor: theme.border,
              },
            ]}>
            <Text
              numberOfLines={2}
              style={[styles.previewText, { color: theme.text, fontFamily: Fonts.regular }]}>
              « {personne.messageActuel.replace(/\n/g, ' ')} »
            </Text>
          </View>
        ) : null}

        <View style={styles.cheerRow}>
          <Text style={[styles.cheerLabel, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
            Réaction rapide
          </Text>
          <View style={styles.cheerBtns}>
            {QUICK_CHEERS.map((c) => {
              const active = selectedCheer === c.emoji;
              return (
                <Pressable
                  key={c.emoji}
                  onPress={() => handleCheer(c.emoji)}
                  accessibilityRole="button"
                  accessibilityLabel={c.label}
                  style={({ pressed }) => [
                    styles.cheerBtn,
                    {
                      backgroundColor: active ? theme.primarySoft : theme.surfaceMuted,
                      borderColor: active ? theme.primary : theme.border,
                      transform: [{ scale: pressed ? 0.92 : 1 }],
                    },
                  ]}>
                  <Text style={styles.cheerEmoji}>{c.emoji}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.ctaRow}>
          <Animated.View style={[{ flex: 1 }, ctaAnimStyle]}>
            <Pressable
              onPress={onPrepare}
              onPressIn={() => {
                ctaScale.set(
                  withSpring(0.97, {
                    damping: 16,
                    stiffness: 360,
                    reduceMotion: ReduceMotion.Never,
                  }),
                );
              }}
              onPressOut={() => {
                ctaScale.set(
                  withSpring(1, {
                    damping: 14,
                    stiffness: 280,
                    reduceMotion: ReduceMotion.Never,
                  }),
                );
              }}
              style={[styles.cta, { backgroundColor: theme.primary }]}>
              <View style={styles.ctaLeft}>
                <AppIcon name={ctaIcon} size={15} color={theme.primaryText} />
                <Text
                  numberOfLines={1}
                  style={[styles.ctaLabel, { color: theme.primaryText, fontFamily: Fonts.semibold }]}>
                  {ctaLabel}
                </Text>
              </View>
              <AppIcon name="chevron-right" size={16} color={theme.primaryText} />
            </Pressable>
          </Animated.View>

          {onSimulateSend ? (
            <Animated.View style={partyAnimStyle}>
              <Pressable
                onPress={() => {
                  partyScale.set(
                    withSequence(
                      withSpring(0.88, { damping: 12, stiffness: 420, reduceMotion: ReduceMotion.Never }),
                      withSpring(1.06, { damping: 10, stiffness: 320, reduceMotion: ReduceMotion.Never }),
                      withSpring(1, { damping: 14, stiffness: 260, reduceMotion: ReduceMotion.Never }),
                    ),
                  );
                  onSimulateSend();
                }}
                accessibilityRole="button"
                accessibilityLabel="Simuler l’envoi WhatsApp"
                style={[
                  styles.celebrateBtn,
                  { backgroundColor: theme.successSoft, borderColor: `${theme.success}45` },
                ]}>
                <AppIcon name="send" size={16} color={theme.success} />
              </Pressable>
            </Animated.View>
          ) : onCelebrate ? (
            <Animated.View style={partyAnimStyle}>
              <Pressable
                onPress={() => {
                  partyScale.set(
                    withSequence(
                      withSpring(0.86, { damping: 12, stiffness: 420, reduceMotion: ReduceMotion.Never }),
                      withSpring(1.08, { damping: 10, stiffness: 320, reduceMotion: ReduceMotion.Never }),
                      withSpring(1, { damping: 14, stiffness: 260, reduceMotion: ReduceMotion.Never }),
                    ),
                  );
                  onCelebrate();
                }}
                accessibilityRole="button"
                accessibilityLabel="Lancer des confettis"
                style={[
                  styles.celebrateBtn,
                  { backgroundColor: theme.goldSoft, borderColor: `${theme.accentGold}45` },
                ]}>
                <AppIcon name="gift" size={17} color={theme.accentGold} />
              </Pressable>
            </Animated.View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  topStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: 9,
    borderBottomWidth: 1,
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  kicker: {
    fontSize: 12.5,
  },
  date: {
    fontSize: 12.5,
    fontVariant: ['tabular-nums'],
  },
  body: {
    padding: Spacing.three,
    gap: 10,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  identityText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  name: {
    fontSize: 18.5,
    lineHeight: 23,
    letterSpacing: -0.4,
  },
  meta: {
    fontSize: 13,
    lineHeight: 18,
  },
  autoSendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  autoSendText: {
    fontSize: 12.5,
    flex: 1,
    fontVariant: ['tabular-nums'],
  },
  simPill: {
    fontSize: 12,
  },
  previewBox: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  previewText: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  cheerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cheerLabel: {
    fontSize: 12,
  },
  cheerBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  cheerBtn: {
    width: 34,
    height: 30,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cheerEmoji: {
    fontSize: 14,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 42,
    borderRadius: Radius.button,
    paddingHorizontal: 13,
  },
  ctaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  ctaLabel: {
    fontSize: 13.5,
    letterSpacing: -0.1,
  },
  celebrateBtn: {
    width: 42,
    height: 42,
    borderRadius: Radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});

import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInUp, ReduceMotion } from 'react-native-reanimated';

import { AppIcon } from '@/components/ui/app-icon';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { ConfettisBurst } from '@/components/ui/confettis-burst';
import { WhatsAppComposer } from '@/components/ui/whatsapp-composer';
import {
  CARTE_FONDS,
  Fonts,
  MaxContentWidth,
  Radius,
  Spacing,
  type CarteThemeId,
} from '@/constants/theme';
import { defaultWhatsAppChatFor } from '@/data/mock-whatsapp';
import { useTheme } from '@/hooks/use-theme';
import { formatDateAnniv } from '@/lib/labels';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import { useToastStore } from '@/store/toast-store';
import type { Personne, WhatsAppChatType } from '@/types/anniversaire';

type Props = {
  visible: boolean;
  personne: Personne | null;
  messageOverride?: string;
  chatNomOverride?: string;
  chatTypeOverride?: WhatsAppChatType;
  heureOverride?: string;
  inclureCarteOverride?: boolean;
  onClose: () => void;
  onMarkSent?: (personneId: string) => void;
};

type ChatBubble = {
  id: string;
  sender: string;
  senderColor?: string;
  text?: string;
  time: string;
  outgoing?: boolean;
  kind?: 'text' | 'voice' | 'card';
  voiceDuration?: string;
  cardThemeId?: Exclude<CarteThemeId, 'perso'>;
};

const QUICK_REPLIES = [
  'Profite bien de ta journée ! 🎉',
  'On fête ça très vite 🥂',
  'Encore joyeux anniversaire 🎂',
];

const INITIAL_REACTIONS = [
  { emoji: '🎉', count: 4, reacted: false },
  { emoji: '🎂', count: 3, reacted: false },
  { emoji: '❤️', count: 2, reacted: false },
];

const WAVE_BARS = [6, 12, 17, 10, 20, 14, 8, 16, 22, 13, 9, 18, 15, 7, 12, 16, 10, 6];

function resolveCardVisual(themeId?: CarteThemeId | string | null, fondPersoUri?: string) {
  if (themeId === 'perso' && fondPersoUri) {
    return {
      id: 'perso' as const,
      label: 'Ma photo',
      image: { uri: fondPersoUri },
      text: '#1C1C1F',
      muted: '#4B4B53',
      accent: '#C94E5C',
    };
  }
  return CARTE_FONDS.find((c) => c.id === themeId) ?? CARTE_FONDS[0];
}

export function ModalSimulationWhatsApp({
  visible,
  personne,
  messageOverride,
  chatNomOverride,
  chatTypeOverride,
  heureOverride,
  inclureCarteOverride,
  onClose,
  onMarkSent,
}: Props) {
  if (!visible || !personne) return null;

  return (
    <SimulationWhatsAppContent
      key={`${personne.id}-${chatNomOverride ?? ''}-${heureOverride ?? ''}`}
      personne={personne}
      messageOverride={messageOverride}
      chatNomOverride={chatNomOverride}
      chatTypeOverride={chatTypeOverride}
      heureOverride={heureOverride}
      inclureCarteOverride={inclureCarteOverride}
      onClose={onClose}
      onMarkSent={onMarkSent}
    />
  );
}

function SimulationWhatsAppContent({
  personne,
  messageOverride,
  chatNomOverride,
  chatTypeOverride,
  heureOverride,
  inclureCarteOverride,
  onClose,
  onMarkSent,
}: Omit<Props, 'visible' | 'personne'> & { personne: Personne }) {
  const theme = useTheme();
  const showToast = useToastStore((s) => s.show);
  const updatePersonne = useAnniversaireStore((s) => s.updatePersonne);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const fallbackChat = defaultWhatsAppChatFor(
    personne,
    personne.envoiProgramme?.canal ?? personne.destination,
  );
  const chatNom =
    chatNomOverride ?? personne.envoiProgramme?.whatsappChatNom ?? fallbackChat.nom;
  const chatType =
    chatTypeOverride ?? personne.envoiProgramme?.whatsappChatType ?? fallbackChat.type;
  const isGroupe = chatType === 'groupe';
  const heure = heureOverride ?? personne.envoiProgramme?.heure ?? personne.rappels.heure ?? '08:00';
  const inclureCarte = inclureCarteOverride ?? personne.envoiProgramme?.inclureCarte ?? true;

  const messageText =
    messageOverride?.trim() ||
    personne.messageActuel?.trim() ||
    `Joyeux anniversaire ${personne.prenom} ! Je te souhaite une très belle journée remplie de joie, de rires et de beaux moments.`;

  const initialTheme: CarteThemeId =
    personne.carte?.theme && (personne.carte.theme === 'perso' || CARTE_FONDS.some((c) => c.id === personne.carte?.theme))
      ? personne.carte.theme
      : 'fleurie';

  const [selectedCardTheme, setSelectedCardTheme] = useState<CarteThemeId>(initialTheme);
  const [runId, setRunId] = useState(1);
  const [phase, setPhase] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [reactions, setReactions] = useState(INITIAL_REACTIONS);
  const [extraReplies, setExtraReplies] = useState<ChatBubble[]>([]);
  const [draftReply, setDraftReply] = useState('');
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [confettiCount, setConfettiCount] = useState(0);

  const mainCard = resolveCardVisual(selectedCardTheme, personne.carte?.fondPersoUri);
  const dateLabel = formatDateAnniv(personne.jour, personne.mois);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 650);
    const t2 = setTimeout(() => {
      setPhase(2);
      try {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {
        // ignore
      }
    }, 1350);
    const t3 = setTimeout(() => setPhase(3), 2250);
    const t4 = setTimeout(() => {
      setPhase(4);
      setConfettiCount((c) => c + 1);
    }, 3150);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [runId]);

  useEffect(() => {
    const t = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 90);
    return () => clearTimeout(t);
  }, [phase, extraReplies.length]);

  const replay = () => {
    setPhase(0);
    setExtraReplies([]);
    setReactions(INITIAL_REACTIONS);
    setRunId((r) => r + 1);
  };

  const toggleReaction = (emoji: string) => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // ignore
    }
    setReactions((prev) =>
      prev.map((r) =>
        r.emoji === emoji
          ? { ...r, reacted: !r.reacted, count: r.reacted ? r.count - 1 : r.count + 1 }
          : r,
      ),
    );
  };

  const sendReply = (textInput?: string) => {
    const text = (textInput ?? draftReply).trim();
    if (!text) return;
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // ignore
    }
    setExtraReplies((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        sender: 'Vous',
        text,
        time: heure,
        outgoing: true,
        kind: 'text',
      },
    ]);
    setDraftReply('');
  };

  const sendVoiceNote = () => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // ignore
    }
    setExtraReplies((prev) => [
      ...prev,
      {
        id: `v-${Date.now()}`,
        sender: 'Vous',
        time: heure,
        outgoing: true,
        kind: 'voice',
        voiceDuration: '0:14',
      },
    ]);
    showToast('Vocal d’anniversaire envoyé dans la simulation', { icon: 'mic', tone: 'success' });
  };

  const sendCardBubble = (themeId?: Exclude<CarteThemeId, 'perso'>) => {
    const targetId =
      themeId ??
      (selectedCardTheme !== 'perso' ? selectedCardTheme : 'fleurie');
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // ignore
    }
    setExtraReplies((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        sender: 'Vous',
        text: `Carte « ${resolveCardVisual(targetId).label} » pour ${personne.prenom} 🎂`,
        time: heure,
        outgoing: true,
        kind: 'card',
        cardThemeId: targetId,
      },
    ]);
    setConfettiCount((c) => c + 1);
  };

  const handleSelectCardTheme = (themeId: Exclude<CarteThemeId, 'perso'>) => {
    setSelectedCardTheme(themeId);
    updatePersonne(personne.id, {
      carte: {
        ...(personne.carte ?? { showPhoto: true }),
        theme: themeId,
        fondPersoUri: undefined,
      },
    });
    const label = CARTE_FONDS.find((c) => c.id === themeId)?.label ?? 'Carte';
    showToast(`Carte « ${label} » appliquée à l’envoi`, { icon: 'image', tone: 'success' });
  };

  const confirmAndMarkSent = () => {
    onMarkSent?.(personne.id);
    showToast(
      isGroupe
        ? `Souhait confirmé dans le groupe « ${chatNom} »`
        : `Souhait confirmé pour ${personne.prenom} sur WhatsApp`,
      { icon: 'send', tone: 'success' },
    );
    onClose();
  };

  const statusText =
    phase === 0
      ? `Déclenchement automatique prévu à ${heure}`
      : phase === 1
        ? isGroupe
          ? `Publication automatique dans « ${chatNom} »`
          : `Envoi direct vers ${chatNom}`
        : phase === 2
          ? 'Message livré automatiquement · Double coche'
          : phase === 3
            ? isGroupe
              ? 'Vu par 6 membres · Lucas est en train d’écrire'
              : `Vu par ${personne.prenom} · En train d’écrire`
            : isGroupe
              ? 'Envoyé avec succès · Le groupe réagit en direct'
              : `Envoyé avec succès · ${personne.prenom} a répondu`;

  const progressPct = phase === 0 ? 18 : phase === 1 ? 45 : phase === 2 ? 72 : phase === 3 ? 88 : 100;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: theme.background, borderColor: theme.border },
          ]}>
          {/* WhatsApp Header */}
          <View style={styles.waHeader}>
            <View style={styles.waAvatar}>
              <AppIcon name={isGroupe ? 'users' : 'user'} size={18} color="#075E54" />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text numberOfLines={1} style={[styles.waChatName, { fontFamily: Fonts.bold }]}>
                {chatNom}
              </Text>
              <Text numberOfLines={1} style={[styles.waChatSub, { fontFamily: Fonts.regular }]}>
                {phase === 3
                  ? isGroupe
                    ? 'Lucas est en train d’écrire…'
                    : `${personne.prenom} est en train d’écrire…`
                  : isGroupe
                    ? `Sarah, Lucas, ${personne.prenom}, Marc, Vous`
                    : 'En ligne · WhatsApp direct'}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              accessibilityLabel="Fermer la simulation"
              style={styles.waCloseBtn}>
              <AppIcon name="x" size={16} color="#FFFFFF" />
            </Pressable>
          </View>

          {/* Auto-send status bar */}
          <View
            style={[
              styles.statusBar,
              { backgroundColor: theme.backgroundElement, borderBottomColor: theme.border },
            ]}>
            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusIcon,
                  { backgroundColor: phase >= 2 ? theme.successSoft : theme.goldSoft },
                ]}>
                <AppIcon
                  name={phase >= 2 ? 'check' : 'send'}
                  size={12}
                  color={phase >= 2 ? theme.success : theme.accentGold}
                />
              </View>
              <Text
                numberOfLines={1}
                style={[styles.statusLabel, { color: theme.text, fontFamily: Fonts.semibold }]}>
                {statusText}
              </Text>
              <Text
                style={[
                  styles.simTag,
                  { color: theme.textSecondary, fontFamily: Fonts.medium },
                ]}>
                Simulation
              </Text>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: theme.surfaceMuted }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progressPct}%`,
                    backgroundColor: phase >= 2 ? theme.success : theme.primary,
                  },
                ]}
              />
            </View>
          </View>

          {/* WhatsApp Chat Thread */}
          <ScrollView
            ref={scrollRef}
            style={styles.chatArea}
            contentContainerStyle={styles.chatContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <View style={styles.datePill}>
              <Text style={[styles.datePillText, { fontFamily: Fonts.semibold }]}>
                Aujourd’hui · {dateLabel}
              </Text>
            </View>

            {/* Prior group context message */}
            <View style={styles.incomingBubble}>
              {isGroupe ? (
                <Text style={[styles.senderName, { color: '#C05621', fontFamily: Fonts.bold }]}>
                  Sarah
                </Text>
              ) : null}
              <Text style={[styles.bubbleText, { fontFamily: Fonts.regular }]}>
                {isGroupe
                  ? `Coucou tout le monde ! On n’oublie pas la grande journée de ${personne.prenom} aujourd’hui`
                  : `Coucou ! Merci d’avance pour la journée, on se voit très vite`}
              </Text>
              <Text style={[styles.bubbleTime, { fontFamily: Fonts.regular }]}>07:48</Text>
            </View>

            {/* Automatic scheduled message sent by Souhait */}
            {phase >= 1 ? (
              <Animated.View
                entering={FadeInUp.duration(260).reduceMotion(ReduceMotion.Never)}
                style={styles.outgoingWrap}>
                <View style={styles.autoOriginRow}>
                  <AppIcon name="send" size={11} color="#1A8256" />
                  <Text style={[styles.autoOriginText, { fontFamily: Fonts.semibold }]}>
                    Envoyé automatiquement à {heure}
                  </Text>
                </View>

                <View style={styles.outgoingBubble}>
                  {inclureCarte ? (
                    <View style={styles.illustratedCard}>
                      <Image
                        source={mainCard.image}
                        style={StyleSheet.absoluteFill}
                        contentFit="cover"
                      />
                      <View style={styles.illustratedCardVeil} />
                      <View style={styles.illustratedCardBody}>
                        <Text
                          style={[
                            styles.illustratedCardKicker,
                            { color: mainCard.accent, fontFamily: Fonts.bold },
                          ]}>
                          Joyeux anniversaire
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.illustratedCardName,
                            { color: mainCard.text, fontFamily: Fonts.extraBold },
                          ]}>
                          {personne.prenom} !
                        </Text>
                        <View style={styles.illustratedCardDatePill}>
                          <Text
                            style={[
                              styles.illustratedCardDate,
                              { color: mainCard.muted, fontFamily: Fonts.semibold },
                            ]}>
                            {dateLabel} · {mainCard.label}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ) : null}

                  <Text style={[styles.bubbleText, { fontFamily: Fonts.regular }]}>
                    {messageText}
                  </Text>

                  <View style={styles.outgoingMeta}>
                    <Text style={[styles.bubbleTime, { fontFamily: Fonts.regular }]}>{heure}</Text>
                    <Text
                      style={[
                        styles.ticks,
                        {
                          color: phase >= 3 ? '#1D9BF0' : '#667781',
                          fontFamily: Fonts.bold,
                        },
                      ]}>
                      {phase === 1 ? '✓' : '✓✓'}
                    </Text>
                  </View>
                </View>

                {phase >= 3 ? (
                  <Animated.View
                    entering={FadeInUp.duration(200).reduceMotion(ReduceMotion.Never)}
                    style={styles.reactionsRow}>
                    {reactions.map((r) => (
                      <Pressable
                        key={r.emoji}
                        onPress={() => toggleReaction(r.emoji)}
                        style={[
                          styles.reactionChip,
                          r.reacted && styles.reactionChipActive,
                        ]}>
                        <Text style={styles.reactionEmoji}>{r.emoji}</Text>
                        <Text
                          style={[
                            styles.reactionCount,
                            {
                              color: r.reacted ? '#1A8256' : '#3B4A54',
                              fontFamily: Fonts.semibold,
                            },
                          ]}>
                          {r.count}
                        </Text>
                      </Pressable>
                    ))}
                  </Animated.View>
                ) : null}
              </Animated.View>
            ) : (
              <View style={styles.pendingBanner}>
                <AppIcon name="clock" size={14} color="#667781" />
                <Text style={[styles.pendingText, { fontFamily: Fonts.medium }]}>
                  Préparation de l’envoi automatique pour {heure}
                </Text>
              </View>
            )}

            {/* Typing indicator */}
            {phase === 3 ? (
              <Animated.View
                entering={FadeInUp.duration(180).reduceMotion(ReduceMotion.Never)}
                style={styles.typingBubble}>
                <Text style={[styles.typingText, { fontFamily: Fonts.medium }]}>
                  {isGroupe
                    ? 'Lucas est en train d’écrire…'
                    : `${personne.prenom} est en train d’écrire…`}
                </Text>
              </Animated.View>
            ) : null}

            {/* Live group / recipient reactions */}
            {phase >= 4 ? (
              <>
                {isGroupe ? (
                  <Animated.View
                    entering={FadeInUp.duration(240).reduceMotion(ReduceMotion.Never)}
                    style={styles.incomingBubble}>
                    <Text style={[styles.senderName, { color: '#1F6FEB', fontFamily: Fonts.bold }]}>
                      Lucas
                    </Text>
                    <Text style={[styles.bubbleText, { fontFamily: Fonts.regular }]}>
                      Joyeux anniversaire {personne.prenom} !! 🎉🥂 Toujours les premiers ici !
                    </Text>
                    <Text style={[styles.bubbleTime, { fontFamily: Fonts.regular }]}>08:01</Text>
                  </Animated.View>
                ) : null}

                <Animated.View
                  entering={FadeInUp.delay(140).duration(240).reduceMotion(ReduceMotion.Never)}
                  style={styles.incomingBubble}>
                  {isGroupe ? (
                    <Text style={[styles.senderName, { color: '#B4235A', fontFamily: Fonts.bold }]}>
                      {personne.prenom}
                    </Text>
                  ) : null}
                  <Text style={[styles.bubbleText, { fontFamily: Fonts.regular }]}>
                    {isGroupe
                      ? 'Oh merci beaucoup à vous tous, la carte est trop belle !! 🎂❤️'
                      : 'Oh merci beaucoup pour ce beau message et cette magnifique carte ! 🎂❤️'}
                  </Text>
                  <Text style={[styles.bubbleTime, { fontFamily: Fonts.regular }]}>08:02</Text>
                </Animated.View>
              </>
            ) : null}

            {/* User interactive replies (text, voice note, or extra card) */}
            {extraReplies.map((msg) => {
              const isPlaying = playingVoiceId === msg.id;
              const extraCard = msg.cardThemeId ? resolveCardVisual(msg.cardThemeId) : null;
              return (
                <Animated.View
                  key={msg.id}
                  entering={FadeInUp.duration(180).reduceMotion(ReduceMotion.Never)}
                  style={styles.outgoingWrap}>
                  <View style={styles.outgoingBubble}>
                    {msg.kind === 'voice' ? (
                      <View style={styles.voiceRow}>
                        <Pressable
                          onPress={() =>
                            setPlayingVoiceId((cur) => (cur === msg.id ? null : msg.id))
                          }
                          style={styles.voicePlayBtn}>
                          <AppIcon
                            name={isPlaying ? 'pause' : 'play'}
                            size={14}
                            color="#FFFFFF"
                          />
                        </Pressable>
                        <View style={styles.voiceWave}>
                          {WAVE_BARS.map((h, idx) => (
                            <View
                              key={idx}
                              style={[
                                styles.voiceBar,
                                {
                                  height: h,
                                  backgroundColor:
                                    isPlaying && idx % 2 === 0 ? '#00A884' : '#7C9B85',
                                },
                              ]}
                            />
                          ))}
                        </View>
                        <Text style={[styles.voiceDuration, { fontFamily: Fonts.medium }]}>
                          {msg.voiceDuration ?? '0:14'}
                        </Text>
                      </View>
                    ) : null}

                    {msg.kind === 'card' && extraCard ? (
                      <View style={[styles.illustratedCard, { minHeight: 112 }]}>
                        <Image
                          source={extraCard.image}
                          style={StyleSheet.absoluteFill}
                          contentFit="cover"
                        />
                        <View style={styles.illustratedCardVeil} />
                        <View style={styles.illustratedCardBody}>
                          <Text
                            style={[
                              styles.illustratedCardKicker,
                              { color: extraCard.accent, fontFamily: Fonts.bold },
                            ]}>
                            Joyeux anniversaire
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.illustratedCardName,
                              { color: extraCard.text, fontFamily: Fonts.extraBold },
                            ]}>
                            {personne.prenom} !
                          </Text>
                        </View>
                      </View>
                    ) : null}

                    {msg.text ? (
                      <Text style={[styles.bubbleText, { fontFamily: Fonts.regular }]}>
                        {msg.text}
                      </Text>
                    ) : null}

                    <View style={styles.outgoingMeta}>
                      <Text style={[styles.bubbleTime, { fontFamily: Fonts.regular }]}>
                        {msg.time}
                      </Text>
                      <Text style={[styles.ticks, { color: '#1D9BF0', fontFamily: Fonts.bold }]}>
                        ✓✓
                      </Text>
                    </View>
                  </View>
                </Animated.View>
              );
            })}
          </ScrollView>

          {/* Interactive quick replies + authentic WhatsApp Composer */}
          <View
            style={[
              styles.composerBlock,
              { backgroundColor: '#EFEAE2', borderTopColor: '#DDD5CA' },
            ]}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickRow}>
              {QUICK_REPLIES.map((qr) => (
                <Pressable
                  key={qr}
                  onPress={() => sendReply(qr)}
                  style={({ pressed }) => [
                    styles.quickChip,
                    {
                      backgroundColor: '#FFFFFF',
                      borderColor: '#DDD6CE',
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}>
                  <Text style={[styles.quickText, { color: '#111B21', fontFamily: Fonts.medium }]}>
                    {qr}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <WhatsAppComposer
              value={draftReply}
              onChangeText={setDraftReply}
              placeholder="Message"
              onSubmit={() => sendReply()}
              onPressMic={sendVoiceNote}
              onPressCamera={() => sendCardBubble()}
              onSelectCardTheme={handleSelectCardTheme}
              selectedCardTheme={selectedCardTheme}
              multiline={false}
              surfaceTint="whatsapp"
            />

            <View style={styles.footerBtns}>
              <BoutonPrincipal
                label="Rejouer"
                variant="secondary"
                size="sm"
                onPress={replay}
                style={{ flex: 0.72 }}
              />
              {onMarkSent && personne.statut !== 'envoye' ? (
                <BoutonPrincipal
                  label="Marquer comme envoyé"
                  iconNode={<AppIcon name="check" size={14} color="#FFFFFF" />}
                  variant="success"
                  size="sm"
                  onPress={confirmAndMarkSent}
                  style={{ flex: 1.4 }}
                />
              ) : (
                <BoutonPrincipal
                  label="Fermer"
                  size="sm"
                  onPress={onClose}
                  style={{ flex: 1.4 }}
                />
              )}
            </View>
          </View>
        </View>
      </View>

      <ConfettisBurst trigger={confettiCount} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 20, 0.48)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: MaxContentWidth,
    height: '90%',
    maxHeight: '95%',
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
  },
  waHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#075E54',
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
  },
  waAvatar: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: '#D9FDD3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  waChatName: {
    color: '#FFFFFF',
    fontSize: 15.5,
  },
  waChatSub: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 12,
    marginTop: 1,
  },
  waCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBar: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 9,
    borderBottomWidth: 1,
    gap: 7,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusIcon: {
    width: 22,
    height: 22,
    borderRadius: Radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusLabel: {
    flex: 1,
    fontSize: 12.5,
  },
  simTag: {
    fontSize: 11,
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  chatArea: {
    flex: 1,
    minHeight: 0,
    backgroundColor: '#EFEAE2',
  },
  chatContent: {
    padding: 12,
    gap: 9,
    paddingBottom: 18,
  },
  datePill: {
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    marginBottom: 2,
  },
  datePillText: {
    fontSize: 11,
    color: '#54656F',
  },
  incomingBubble: {
    alignSelf: 'flex-start',
    maxWidth: '84%',
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderTopLeftRadius: 2,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 2,
  },
  senderName: {
    fontSize: 12,
  },
  outgoingWrap: {
    alignSelf: 'flex-end',
    maxWidth: '88%',
    alignItems: 'flex-end',
    gap: 4,
  },
  autoOriginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  autoOriginText: {
    fontSize: 11,
    color: '#1A8256',
  },
  outgoingBubble: {
    backgroundColor: '#D9FDD3',
    borderRadius: Radius.md,
    borderTopRightRadius: 2,
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 7,
    minWidth: 168,
  },
  illustratedCard: {
    width: '100%',
    minWidth: 224,
    minHeight: 136,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAF8F5',
  },
  illustratedCardVeil: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  illustratedCardBody: {
    paddingHorizontal: 22,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    zIndex: 2,
  },
  illustratedCardKicker: {
    fontSize: 11.5,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  illustratedCardName: {
    fontSize: 20,
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  illustratedCardDatePill: {
    marginTop: 2,
    backgroundColor: 'rgba(255,255,255,0.82)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radius.xs,
  },
  illustratedCardDate: {
    fontSize: 10.5,
  },
  bubbleText: {
    fontSize: 13.5,
    lineHeight: 19,
    color: '#111B21',
    paddingHorizontal: 2,
  },
  voiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 4,
    paddingHorizontal: 2,
    minWidth: 204,
  },
  voicePlayBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#00A884',
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceWave: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2.5,
    height: 24,
  },
  voiceBar: {
    width: 3,
    borderRadius: 2,
  },
  voiceDuration: {
    fontSize: 11,
    color: '#54656F',
    fontVariant: ['tabular-nums'],
  },
  outgoingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  bubbleTime: {
    fontSize: 10.5,
    color: '#667781',
    alignSelf: 'flex-end',
    fontVariant: ['tabular-nums'],
  },
  ticks: {
    fontSize: 11.5,
  },
  reactionsRow: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 1,
  },
  reactionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDD6CE',
    borderRadius: Radius.sm,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  reactionChipActive: {
    backgroundColor: '#ECF8F2',
    borderColor: '#1A8256',
  },
  reactionEmoji: {
    fontSize: 12.5,
  },
  reactionCount: {
    fontSize: 11.5,
    fontVariant: ['tabular-nums'],
  },
  pendingBanner: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  pendingText: {
    fontSize: 12,
    color: '#54656F',
  },
  typingBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  typingText: {
    fontSize: 12,
    color: '#667781',
    fontStyle: 'italic',
  },
  composerBlock: {
    borderTopWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 8,
  },
  quickRow: {
    gap: 6,
  },
  quickChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  quickText: {
    fontSize: 12,
  },
  footerBtns: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
});

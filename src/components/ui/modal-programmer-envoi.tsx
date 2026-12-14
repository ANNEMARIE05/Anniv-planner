import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { ModalConnexionWhatsApp } from '@/components/ui/modal-connexion-whatsapp';
import { ModalSimulationWhatsApp } from '@/components/ui/modal-simulation-whatsapp';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import {
  MOCK_WHATSAPP_CONTACTS,
  MOCK_WHATSAPP_GROUPES,
  defaultWhatsAppChatFor,
} from '@/data/mock-whatsapp';
import { useTheme } from '@/hooks/use-theme';
import {
  daysUntil,
  formatDateAnniv,
  labelCountdown,
  labelDestination,
} from '@/lib/labels';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import {
  DESTINATIONS,
  type DestinationId,
  type EnvoiProgramme,
  type Personne,
  type WhatsAppChat,
} from '@/types/anniversaire';

const HEURES_ENVOI = [
  { id: '00:01', label: '00:01', sub: 'Dès minuit' },
  { id: '07:30', label: '07:30', sub: 'Tôt matin' },
  { id: '08:00', label: '08:00', sub: 'Matin' },
  { id: '09:00', label: '09:00', sub: 'Classique' },
  { id: '12:00', label: '12:00', sub: 'Midi' },
  { id: '18:00', label: '18:00', sub: 'Soirée' },
] as const;

type Props = {
  visible: boolean;
  personne: Personne;
  message: string;
  onClose: () => void;
  onConfirm: (config: Omit<EnvoiProgramme, 'actif' | 'programmeLe'>) => void;
  onCancelSchedule?: () => void;
};

export function ModalProgrammerEnvoi(props: Props) {
  if (!props.visible) return null;

  return (
    <ModalProgrammerEnvoiInner
      key={`${props.personne.id}-${props.personne.envoiProgramme?.programmeLe ?? 'new'}`}
      {...props}
    />
  );
}

function ModalProgrammerEnvoiInner({
  personne,
  message,
  onClose,
  onConfirm,
  onCancelSchedule,
}: Props) {
  const theme = useTheme();
  const whatsapp = useAnniversaireStore((s) => s.preferences.whatsapp);
  const setStatut = useAnniversaireStore((s) => s.setStatut);
  const existing = personne.envoiProgramme;

  const initialCanal: DestinationId = existing?.canal || personne.destination;

  const resolveInitialChat = (targetCanal: DestinationId): WhatsAppChat => {
    if (existing?.whatsappChatId && existing?.whatsappChatNom && existing?.whatsappChatType) {
      const pool =
        existing.whatsappChatType === 'groupe' ? MOCK_WHATSAPP_GROUPES : MOCK_WHATSAPP_CONTACTS;
      const match = pool.find((c) => c.id === existing.whatsappChatId);
      if (match) return match;
      return {
        id: existing.whatsappChatId,
        nom: existing.whatsappChatNom,
        type: existing.whatsappChatType,
        detail: existing.whatsappChatType === 'groupe' ? 'Groupe WhatsApp' : 'Contact WhatsApp',
      };
    }
    return defaultWhatsAppChatFor(personne, targetCanal);
  };

  const [heure, setHeure] = useState(existing?.heure || personne.rappels.heure || '08:00');
  const [canal, setCanal] = useState<DestinationId>(initialCanal);
  const [selectedChat, setSelectedChat] = useState<WhatsAppChat>(() =>
    resolveInitialChat(initialCanal),
  );
  const [envoiAutomatique, setEnvoiAutomatique] = useState(existing?.envoiAutomatique ?? true);
  const [inclureCarte, setInclureCarte] = useState(existing?.inclureCarte ?? true);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [showSimulation, setShowSimulation] = useState(false);

  const isWhatsAppCanal = canal === 'whatsapp_prive' || canal === 'groupe_whatsapp';
  const waConnecte = !!whatsapp?.connecte;

  const chatChoices = useMemo(() => {
    if (canal === 'groupe_whatsapp') return MOCK_WHATSAPP_GROUPES;
    const direct = defaultWhatsAppChatFor(personne, 'whatsapp_prive');
    const others = MOCK_WHATSAPP_CONTACTS.filter((c) => c.id !== direct.id).slice(0, 3);
    return [direct, ...others];
  }, [canal, personne]);

  const handleSelectCanal = (nextCanal: DestinationId) => {
    setCanal(nextCanal);
    if (nextCanal === 'groupe_whatsapp' || nextCanal === 'whatsapp_prive') {
      setSelectedChat(defaultWhatsAppChatFor(personne, nextCanal));
    }
  };

  const days = daysUntil(personne.jour, personne.mois);
  const dateLabel = formatDateAnniv(personne.jour, personne.mois);
  const dejaProgramme = !!personne.envoiProgramme?.actif;

  const handleSave = () => {
    onConfirm({
      heure,
      canal,
      inclureCarte,
      whatsappChatId: isWhatsAppCanal ? selectedChat.id : undefined,
      whatsappChatNom: isWhatsAppCanal ? selectedChat.nom : undefined,
      whatsappChatType: isWhatsAppCanal ? selectedChat.type : undefined,
      envoiAutomatique: isWhatsAppCanal ? envoiAutomatique && waConnecte : envoiAutomatique,
    });
    onClose();
  };

  const handleCancel = () => {
    onCancelSchedule?.();
    onClose();
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: theme.background, borderColor: theme.border },
          ]}>
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.bold }]}>
                Envoi automatique le jour J
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.sub, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                Pour {personne.prenom} {personne.nom} · {dateLabel}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={[
                styles.closeBtn,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <AppIcon name="x" size={16} color={theme.text} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled>
            <Pressable
              onPress={() => setShowWhatsAppModal(true)}
              style={[
                styles.waBanner,
                {
                  backgroundColor: waConnecte ? theme.successSoft : theme.primarySoft,
                  borderColor: waConnecte ? `${theme.success}40` : `${theme.primary}40`,
                },
              ]}>
              <View style={[styles.waIconBox, { backgroundColor: theme.backgroundElement }]}>
                <AppIcon
                  name={waConnecte ? 'check' : 'message'}
                  size={15}
                  color={waConnecte ? theme.success : theme.primary}
                />
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.waTitle,
                    {
                      color: waConnecte ? theme.success : theme.primary,
                      fontFamily: Fonts.bold,
                    },
                  ]}>
                  {waConnecte ? 'WhatsApp connecté' : 'Connecter votre WhatsApp'}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.waSub,
                    { color: theme.textSecondary, fontFamily: Fonts.regular },
                  ]}>
                  {waConnecte
                    ? `${whatsapp?.numero} · Envoi direct sans intervention`
                    : 'Requis pour envoyer automatiquement dans un groupe ou en privé'}
                </Text>
              </View>
              <Text
                style={[
                  styles.waAction,
                  {
                    color: waConnecte ? theme.success : theme.primary,
                    fontFamily: Fonts.semibold,
                  },
                ]}>
                {waConnecte ? 'Gérer' : 'Relier'}
              </Text>
            </Pressable>

            <View
              style={[
                styles.recapCard,
                {
                  backgroundColor: theme.goldSoft,
                  borderColor: `${theme.accentGold}45`,
                },
              ]}>
              <View style={[styles.recapIcon, { backgroundColor: theme.backgroundElement }]}>
                <AppIcon name="clock" size={16} color={theme.accentGold} />
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Text style={[styles.recapTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                  Départ prévu le {dateLabel} à {heure}
                </Text>
                <Text
                  style={[
                    styles.recapSub,
                    { color: theme.textSecondary, fontFamily: Fonts.regular },
                  ]}>
                  {labelCountdown(days)} ·{' '}
                  {isWhatsAppCanal
                    ? selectedChat.type === 'groupe'
                      ? `Groupe « ${selectedChat.nom} »`
                      : `WhatsApp privé · ${selectedChat.nom}`
                    : labelDestination(canal)}
                  {inclureCarte ? ' · avec carte' : ''}
                </Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                Destination d’envoi
              </Text>
              <View style={styles.canalWrap}>
                {DESTINATIONS.filter((d) => d.id !== 'autre').map((d) => {
                  const active = canal === d.id;
                  const isWa = d.id === 'whatsapp_prive' || d.id === 'groupe_whatsapp';
                  const activeBg = isWa ? theme.successSoft : theme.primarySoft;
                  const activeBorder = isWa ? theme.success : theme.primary;
                  const activeColor = isWa ? theme.success : theme.primary;
                  return (
                    <Pressable
                      key={d.id}
                      onPress={() => handleSelectCanal(d.id)}
                      style={[
                        styles.canalChip,
                        {
                          backgroundColor: active ? activeBg : theme.backgroundElement,
                          borderColor: active ? activeBorder : theme.border,
                        },
                      ]}>
                      <AppIcon
                        name={d.icon}
                        size={13}
                        color={active ? activeColor : theme.textSecondary}
                      />
                      <Text
                        style={[
                          styles.canalText,
                          {
                            color: active ? activeColor : theme.text,
                            fontFamily: active ? Fonts.semibold : Fonts.medium,
                          },
                        ]}>
                        {d.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {isWhatsAppCanal ? (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                  {canal === 'groupe_whatsapp'
                    ? 'Choisir le groupe WhatsApp'
                    : 'Choisir le contact WhatsApp'}
                </Text>
                <Text
                  style={[
                    styles.sectionHint,
                    { color: theme.textSecondary, fontFamily: Fonts.regular },
                  ]}>
                  {canal === 'groupe_whatsapp'
                    ? 'Le souhait sera publié automatiquement dans ce groupe à l’heure prévue.'
                    : 'Le souhait sera envoyé directement dans cette conversation privée.'}
                </Text>
                <View
                  style={[
                    styles.chatList,
                    { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                  ]}>
                  {chatChoices.map((chat, idx) => {
                    const selected = selectedChat.id === chat.id;
                    return (
                      <Pressable
                        key={chat.id}
                        onPress={() => setSelectedChat(chat)}
                        style={[
                          styles.chatRow,
                          idx > 0 && { borderTopWidth: 1, borderTopColor: theme.border },
                          selected && { backgroundColor: theme.successSoft },
                        ]}>
                        <View
                          style={[
                            styles.chatAvatar,
                            {
                              backgroundColor: selected
                                ? theme.backgroundElement
                                : theme.surfaceMuted,
                              borderColor: selected ? `${theme.success}40` : theme.border,
                            },
                          ]}>
                          <AppIcon
                            name={chat.type === 'groupe' ? 'users' : 'user'}
                            size={14}
                            color={selected ? theme.success : theme.textSecondary}
                          />
                        </View>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.chatName,
                              {
                                color: theme.text,
                                fontFamily: selected ? Fonts.bold : Fonts.semibold,
                              },
                            ]}>
                            {chat.nom}
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.chatDetail,
                              { color: theme.textSecondary, fontFamily: Fonts.regular },
                            ]}>
                            {chat.detail}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.radioCircle,
                            {
                              borderColor: selected ? theme.success : theme.border,
                              backgroundColor: selected ? theme.success : 'transparent',
                            },
                          ]}>
                          {selected ? (
                            <AppIcon name="check" size={11} color="#FFFFFF" strokeWidth={2.5} />
                          ) : null}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                Heure d’envoi le jour J
              </Text>
              <View style={styles.timeGrid}>
                {HEURES_ENVOI.map((item) => {
                  const active = heure === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setHeure(item.id)}
                      style={[
                        styles.timeCard,
                        {
                          backgroundColor: active ? theme.primary : theme.backgroundElement,
                          borderColor: active ? theme.primary : theme.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.timeValue,
                          {
                            color: active ? theme.primaryText : theme.text,
                            fontFamily: Fonts.bold,
                          },
                        ]}>
                        {item.label}
                      </Text>
                      <Text
                        style={[
                          styles.timeSub,
                          {
                            color: active ? `${theme.primaryText}CC` : theme.textSecondary,
                            fontFamily: Fonts.medium,
                          },
                        ]}>
                        {item.sub}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View
              style={[
                styles.toggleRow,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.toggleTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                  Envoi direct sans intervention
                </Text>
                <Text
                  style={[
                    styles.toggleSub,
                    { color: theme.textSecondary, fontFamily: Fonts.regular },
                  ]}>
                  Part automatiquement le jour J sans avoir besoin de confirmer manuellement.
                </Text>
              </View>
              <Switch
                value={envoiAutomatique}
                onValueChange={setEnvoiAutomatique}
                trackColor={{ true: theme.success, false: theme.border }}
              />
            </View>

            <View
              style={[
                styles.toggleRow,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.toggleTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                  Joindre la carte d’anniversaire
                </Text>
                <Text
                  style={[
                    styles.toggleSub,
                    { color: theme.textSecondary, fontFamily: Fonts.regular },
                  ]}>
                  Envoie votre carte visuelle personnalisée avec le texte.
                </Text>
              </View>
              <Switch
                value={inclureCarte}
                onValueChange={setInclureCarte}
                trackColor={{ true: theme.primary, false: theme.border }}
              />
            </View>

            {message.trim() ? (
              <View style={styles.section}>
                <Text
                  style={[
                    styles.previewLabel,
                    { color: theme.textSecondary, fontFamily: Fonts.semibold },
                  ]}>
                  MESSAGE QUI SERA ENVOYÉ
                </Text>
                <View
                  style={[
                    styles.previewBox,
                    { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                  ]}>
                  <Text
                    numberOfLines={4}
                    style={[styles.previewText, { color: theme.text, fontFamily: Fonts.regular }]}>
                    {message}
                  </Text>
                </View>
              </View>
            ) : null}
          </ScrollView>

          <View
            style={[
              styles.footer,
              { backgroundColor: theme.background, borderTopColor: theme.border },
            ]}>
            <BoutonPrincipal
              label={
                dejaProgramme
                  ? `Mettre à jour (${dateLabel} · ${heure})`
                  : isWhatsAppCanal
                    ? `Programmer sur WhatsApp (${heure})`
                    : `Programmer pour le ${dateLabel} à ${heure}`
              }
              iconNode={<AppIcon name="send" size={15} color={theme.primaryText} />}
              onPress={handleSave}
            />
            {isWhatsAppCanal ? (
              <BoutonPrincipal
                label={
                  selectedChat.type === 'groupe'
                    ? `Simuler l’envoi dans « ${selectedChat.nom} »`
                    : `Simuler l’envoi à ${selectedChat.nom}`
                }
                iconNode={<AppIcon name="message" size={14} color={theme.success} />}
                variant="secondary"
                size="sm"
                onPress={() => setShowSimulation(true)}
              />
            ) : null}
            {dejaProgramme && onCancelSchedule ? (
              <BoutonPrincipal
                label="Annuler l’envoi programmé"
                variant="danger"
                size="sm"
                onPress={handleCancel}
              />
            ) : null}
          </View>
        </View>
      </View>

      <ModalConnexionWhatsApp
        visible={showWhatsAppModal}
        onClose={() => setShowWhatsAppModal(false)}
      />

      <ModalSimulationWhatsApp
        visible={showSimulation}
        personne={personne}
        messageOverride={message}
        chatNomOverride={selectedChat.nom}
        chatTypeOverride={selectedChat.type}
        heureOverride={heure}
        inclureCarteOverride={inclureCarte}
        onClose={() => setShowSimulation(false)}
        onMarkSent={(id) => {
          setStatut(id, 'envoye');
          setShowSimulation(false);
          onClose();
        }}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 20, 0.42)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: MaxContentWidth,
    maxHeight: '92%',
    height: '86%',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  title: { fontSize: 17, letterSpacing: -0.3 },
  sub: { fontSize: 12.5, marginTop: 2 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
    minHeight: 0,
  },
  scrollContent: {
    padding: Spacing.three,
    gap: 14,
    paddingBottom: 24,
  },
  waBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  waIconBox: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waTitle: { fontSize: 13 },
  waSub: { fontSize: 12 },
  waAction: { fontSize: 12.5, paddingLeft: 4 },
  recapCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  recapIcon: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recapTitle: { fontSize: 13.5, fontVariant: ['tabular-nums'] },
  recapSub: { fontSize: 12, lineHeight: 17 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 14.5 },
  sectionHint: { fontSize: 12.5, lineHeight: 17, marginTop: -4 },
  canalWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  canalChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  canalText: { fontSize: 12.5 },
  chatList: {
    borderRadius: Radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  chatAvatar: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatName: { fontSize: 13.5 },
  chatDetail: { fontSize: 12 },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: Radius.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeCard: {
    width: '31.2%',
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 2,
  },
  timeValue: { fontSize: 14.5, fontVariant: ['tabular-nums'] },
  timeSub: { fontSize: 11 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  toggleTitle: { fontSize: 13.5 },
  toggleSub: { fontSize: 12, lineHeight: 17 },
  previewLabel: { fontSize: 11, letterSpacing: 0.7 },
  previewBox: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 12,
  },
  previewText: { fontSize: 13.5, lineHeight: 20 },
  footer: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    borderTopWidth: 1,
    gap: 8,
  },
});

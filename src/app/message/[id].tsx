import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import { Screen } from '@/components/screen';
import { AppIcon } from '@/components/ui/app-icon';
import { AvatarPersonne } from '@/components/ui/avatar-personne';
import { BadgeStatut } from '@/components/ui/badge-statut';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import {
  CarteMessageAnniversaire,
  type CarteCaptureHandle,
} from '@/components/ui/carte-message-anniversaire';
import { ConfettisBurst } from '@/components/ui/confettis-burst';
import { LoaderIA } from '@/components/ui/loader-ia';
import {
  ModalConfirmation,
  type ConfirmationDialog,
} from '@/components/ui/modal-confirmation';
import { ModalPaywallCarte } from '@/components/ui/modal-paywall-carte';
import { ModalPersonnaliserCarte } from '@/components/ui/modal-personnaliser-carte';
import { ModalProgrammerEnvoi } from '@/components/ui/modal-programmer-envoi';
import { ModalSimulationWhatsApp } from '@/components/ui/modal-simulation-whatsapp';
import { PastilleQuota } from '@/components/ui/pastille-quota';
import { SkeletonCarteMessage } from '@/components/ui/skeleton';
import { WhatsAppComposer } from '@/components/ui/whatsapp-composer';
import { CARTE_FONDS, Fonts, Radius, Spacing, type CarteThemeId } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { MESSAGE } from '@/lib/guides';
import { formatDateAnniv, labelDestination, labelRelation, labelsStyles } from '@/lib/labels';
import { pickImageFromLibrary } from '@/lib/pick-image';
import { PRIX_PACK_FCFA } from '@/lib/quota-cartes';
import { telechargerCarte } from '@/lib/telecharger-carte';
import { iaService, type GenerationProgress } from '@/services/iaService';
import { partageService } from '@/services/partageService';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import { useToastStore } from '@/store/toast-store';
import type { CartePersonnalisation, EnvoiProgramme, MessageGenere } from '@/types/anniversaire';

const MODIFS = [
  { id: 'plus_naturel', label: 'Plus naturel' },
  { id: 'plus_court', label: 'Plus court' },
  { id: 'plus_emotion', label: 'Plus d’émotion' },
  { id: 'plus_spirituel', label: 'Touche spirituelle' },
  { id: 'plus_humour', label: 'Touche d’humour' },
  { id: 'sans_emojis', label: 'Sans emojis' },
];

export default function MessageScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const personne = useAnniversaireStore((s) => s.personnes.find((p) => p.id === id));
  const setMessage = useAnniversaireStore((s) => s.setMessage);
  const setStatut = useAnniversaireStore((s) => s.setStatut);
  const updatePersonne = useAnniversaireStore((s) => s.updatePersonne);
  const programmerEnvoi = useAnniversaireStore((s) => s.programmerEnvoi);
  const annulerEnvoiProgramme = useAnniversaireStore((s) => s.annulerEnvoiProgramme);
  const withEmojis = useAnniversaireStore((s) => s.preferences.emojis);
  const consommerCarte = useAnniversaireStore((s) => s.consommerCarte);
  const acheterPackCartes = useAnniversaireStore((s) => s.acheterPackCartes);
  const peutGenererCarteAujourdhui = useAnniversaireStore((s) => s.peutGenererCarteAujourdhui);

  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState<GenerationProgress[]>([]);
  const [variants, setVariants] = useState<MessageGenere[]>(personne?.messages ?? []);
  const [active, setActive] = useState(0);
  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState(personne?.messageActuel ?? '');
  const [copied, setCopied] = useState(false);
  const [showMods, setShowMods] = useState(false);
  const showToast = useToastStore((s) => s.show);
  const [showCarteEditor, setShowCarteEditor] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showSimulation, setShowSimulation] = useState(false);
  const [showPaywallCartes, setShowPaywallCartes] = useState(false);
  const [dialog, setDialog] = useState<ConfirmationDialog | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const carteRef = useRef<CarteCaptureHandle>(null);

  const restantes = useAnniversaireStore((s) => s.cartesRestantesAujourdhui());

  if (!personne) {
    return (
      <Screen title="Introuvable">
        <BoutonPrincipal label="Retour" onPress={() => router.back()} />
      </Screen>
    );
  }

  const currentText = editing ? draftText : variants[active]?.texte ?? draftText;

  const ouvrirPaywall = () => setShowPaywallCartes(true);

  const generer = async () => {
    if (!peutGenererCarteAujourdhui()) {
      ouvrirPaywall();
      return;
    }
    setLoading(true);
    setSteps([]);
    const messages = await iaService.genererMessage(personne, setSteps, { withEmojis });
    if (!consommerCarte()) {
      setLoading(false);
      ouvrirPaywall();
      return;
    }
    setVariants(messages);
    setActive(0);
    setDraftText(messages[0]?.texte ?? '');
    setMessage(personne.id, messages, messages[0]?.texte);
    setLoading(false);
  };

  const regenerer = async () => {
    if (!peutGenererCarteAujourdhui()) {
      ouvrirPaywall();
      return;
    }
    setLoading(true);
    const messages = await iaService.regenererMessage(personne, { withEmojis });
    if (!consommerCarte()) {
      setLoading(false);
      ouvrirPaywall();
      return;
    }
    setVariants(messages);
    setActive(0);
    setDraftText(messages[0]?.texte ?? '');
    setMessage(personne.id, messages, messages[0]?.texte);
    setLoading(false);
  };

  const modifier = async (instruction: string) => {
    setLoading(true);
    const texte = await iaService.modifierMessage(currentText, instruction);
    const updated = [...variants];
    if (updated[active]) {
      updated[active] = { ...updated[active], texte };
      setVariants(updated);
    }
    setDraftText(texte);
    setMessage(personne.id, updated.length ? updated : variants, texte);
    setShowMods(false);
    setLoading(false);
  };

  const copier = async () => {
    await Clipboard.setStringAsync(currentText);
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // ignore on unsupported platforms
    }
    setCopied(true);
    showToast('Texte du vœu copié', { icon: 'copy', tone: 'success' });
    setTimeout(() => setCopied(false), 1800);
  };

  const saveEdit = () => {
    setEditing(false);
    const updated = [...variants];
    if (updated[active]) updated[active] = { ...updated[active], texte: draftText };
    setVariants(updated);
    updatePersonne(personne.id, {
      messageActuel: draftText,
      messages: updated,
      statut: personne.envoiProgramme?.actif ? 'programme' : 'pret',
    });
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // ignore
    }
    showToast('Message mis à jour sur la carte', { icon: 'check', tone: 'success' });
  };

  const saveCarte = (carte: CartePersonnalisation) => {
    updatePersonne(personne.id, { carte });
  };

  const selectQuickCardTheme = (themeId: Exclude<CarteThemeId, 'perso'>) => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // ignore
    }
    updatePersonne(personne.id, {
      carte: {
        ...(personne.carte ?? { showPhoto: true }),
        theme: themeId,
        fondPersoUri: undefined,
      },
    });
    const label = CARTE_FONDS.find((c) => c.id === themeId)?.label ?? 'Carte';
    showToast(`Carte « ${label} » sélectionnée`, { icon: 'image', tone: 'success' });
  };

  const pickCardPhotoFromComposer = async () => {
    const uri = await pickImageFromLibrary();
    if (!uri) return;
    updatePersonne(personne.id, {
      carte: {
        ...(personne.carte ?? { theme: 'fleurie', showPhoto: true }),
        photoUri: uri,
        showPhoto: true,
      },
    });
    showToast('Photo ajoutée sur la carte', { icon: 'camera', tone: 'success' });
  };

  const downloadCarte = async () => {
    if (!peutGenererCarteAujourdhui()) {
      setShowPaywallCartes(true);
      return;
    }
    setDownloading(true);
    const uri = await carteRef.current?.capture();
    if (!uri) {
      setDownloading(false);
      setDialog({
        title: 'Erreur',
        message: 'Impossible de générer l’image de la carte.',
      });
      return;
    }
    const ok = consommerCarte();
    if (!ok) {
      setDownloading(false);
      setShowPaywallCartes(true);
      return;
    }
    const resultat = await telechargerCarte(uri, `Joyeux anniversaire ${personne.prenom}`);
    if (!resultat.ok && resultat.erreur) {
      setDialog(resultat.erreur);
    }
    setDownloading(false);
  };

  const marquerEnvoye = () => {
    setDialog({
      title: 'Message envoyé ?',
      message: `Confirmer que vous avez bien envoyé vos vœux à ${personne.prenom}.`,
      confirmLabel: 'Oui, c’est fait',
      cancelLabel: 'Pas encore',
      onConfirm: () => {
        setStatut(personne.id, 'envoye');
        setConfettiTrigger((c) => c + 1);
        try {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch {
          // ignore on unsupported platforms
        }
      },
    });
  };

  const confirmerProgrammation = (config: Omit<EnvoiProgramme, 'actif' | 'programmeLe'>) => {
    if (currentText && currentText !== personne.messageActuel) {
      updatePersonne(personne.id, { messageActuel: currentText });
    }
    programmerEnvoi(personne.id, config);
    setConfettiTrigger((c) => c + 1);
    showToast(
      config.whatsappChatNom
        ? `Envoi programmé vers « ${config.whatsappChatNom} » à ${config.heure}`
        : `Envoi programmé à ${config.heure}`,
      { icon: 'send', tone: 'success' },
    );
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // ignore on unsupported platforms
    }
  };

  const annulerProgrammation = () => {
    annulerEnvoiProgramme(personne.id);
  };

  const dejaEnvoye = personne.statut === 'envoye';
  const envoiProgramme = personne.envoiProgramme?.actif ? personne.envoiProgramme : null;
  const dateAnnivLabel = formatDateAnniv(personne.jour, personne.mois);

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            style={[
              styles.backBtn,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <AppIcon name="chevron-left" size={16} color={theme.text} />
            <Text style={[styles.backText, { color: theme.text, fontFamily: Fonts.semibold }]}>
              Retour
            </Text>
          </Pressable>
          <BadgeStatut statut={personne.statut} />
        </View>

        <View
          style={[
            styles.recipientCard,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <View style={styles.recipientRow}>
            <AvatarPersonne
              prenom={personne.prenom}
              nom={personne.nom}
              photoUri={personne.photoUri}
              size={46}
            />
            <View style={styles.recipientInfo}>
              <Text
                numberOfLines={1}
                style={[styles.name, { color: theme.text, fontFamily: Fonts.bold }]}>
                {personne.prenom} {personne.nom}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.meta, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                {labelRelation(personne.relation, personne.relationPersonnalisee)} ·{' '}
                {labelDestination(personne.destination)}
              </Text>
              {personne.styles.length > 0 ? (
                <Text
                  numberOfLines={1}
                  style={[styles.subMeta, { color: theme.textTertiary, fontFamily: Fonts.medium }]}>
                  {labelsStyles(personne.styles)}
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        <PastilleQuota />

        {dejaEnvoye ? (
          <View
            style={[
              styles.sentBanner,
              { backgroundColor: theme.successSoft, borderColor: `${theme.success}40` },
            ]}>
            <AppIcon name="check" size={16} color={theme.success} />
            <Text style={[styles.sentText, { color: theme.success, fontFamily: Fonts.semibold }]}>
              Souhait marqué comme envoyé
            </Text>
          </View>
        ) : envoiProgramme ? (
          <View
            style={[
              styles.scheduleBanner,
              {
                backgroundColor: envoiProgramme.envoiAutomatique ? theme.successSoft : theme.goldSoft,
                borderColor: envoiProgramme.envoiAutomatique
                  ? `${theme.success}40`
                  : `${theme.accentGold}50`,
              },
            ]}>
            <View style={styles.scheduleBannerTop}>
              <View style={[styles.scheduleIconBox, { backgroundColor: theme.backgroundElement }]}>
                <AppIcon
                  name={envoiProgramme.envoiAutomatique ? 'send' : 'clock'}
                  size={15}
                  color={envoiProgramme.envoiAutomatique ? theme.success : theme.accentGold}
                />
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Text style={[styles.scheduleTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                  {envoiProgramme.envoiAutomatique ? 'Envoi auto WhatsApp' : 'Envoi programmé'} ·{' '}
                  {dateAnnivLabel} à {envoiProgramme.heure}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.scheduleSub, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                  {envoiProgramme.whatsappChatNom
                    ? envoiProgramme.whatsappChatType === 'groupe'
                      ? `Dans le groupe « ${envoiProgramme.whatsappChatNom} »`
                      : `À ${envoiProgramme.whatsappChatNom} sur WhatsApp`
                    : `Via ${labelDestination(envoiProgramme.canal)}`}
                  {envoiProgramme.inclureCarte ? ' · avec carte' : ''}
                </Text>
              </View>
            </View>
            <View style={styles.scheduleBannerActions}>
              <Pressable
                onPress={() => setShowSimulation(true)}
                style={[
                  styles.scheduleSmallBtn,
                  { backgroundColor: theme.success, borderColor: theme.success },
                ]}>
                <Text style={[styles.scheduleSmallText, { color: '#FFFFFF', fontFamily: Fonts.semibold }]}>
                  Simuler l’envoi
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setShowScheduleModal(true)}
                style={[
                  styles.scheduleSmallBtn,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                ]}>
                <Text style={[styles.scheduleSmallText, { color: theme.text, fontFamily: Fonts.semibold }]}>
                  Modifier
                </Text>
              </Pressable>
              <Pressable
                onPress={annulerProgrammation}
                style={[
                  styles.scheduleSmallBtn,
                  { backgroundColor: theme.backgroundElement, borderColor: `${theme.danger}40` },
                ]}>
                <Text style={[styles.scheduleSmallText, { color: theme.danger, fontFamily: Fonts.semibold }]}>
                  Annuler
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {loading ? (
          <View style={{ gap: Spacing.three }}>
            <SkeletonCarteMessage />
            <LoaderIA steps={steps.length ? steps : [{ label: 'Rédaction en cours', done: false }]} />
          </View>
        ) : null}

        {!loading && variants.length === 0 && !personne.messageActuel ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <Text style={[styles.emptyTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
              Prêt à rédiger les vœux ?
            </Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
              {MESSAGE.avant}
            </Text>
            <BoutonPrincipal
              label="Préparer le message"
              iconNode={<AppIcon name="edit" size={15} color={theme.primaryText} />}
              onPress={generer}
            />
          </View>
        ) : null}

        {!loading && (variants.length > 0 || currentText) ? (
          <Animated.View entering={FadeIn.reduceMotion(ReduceMotion.Never)} style={{ gap: Spacing.three }}>
            <CarteMessageAnniversaire
              ref={carteRef}
              prenom={personne.prenom}
              nom={personne.nom}
              message={currentText}
              photoUri={personne.photoUri}
              personalisation={personne.carte}
              onCustomize={() => setShowCarteEditor(true)}
            />

            <View style={{ gap: 8 }}>
              <View style={styles.cardGalleryHead}>
                <Text
                  style={[
                    styles.sectionLabel,
                    { color: theme.textSecondary, fontFamily: Fonts.semibold },
                  ]}>
                  JOLIES CARTES À ENVOYER
                </Text>
                <Pressable onPress={() => setShowCarteEditor(true)} hitSlop={6}>
                  <Text style={[styles.galleryMore, { color: theme.primary, fontFamily: Fonts.semibold }]}>
                    Tout personnaliser
                  </Text>
                </Pressable>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.cardGalleryRow}>
                {CARTE_FONDS.map((card) => {
                  const activeTheme = personne.carte?.theme ?? 'fleurie';
                  const on = activeTheme === card.id;
                  return (
                    <Pressable
                      key={card.id}
                      onPress={() => selectQuickCardTheme(card.id)}
                      style={({ pressed }) => [
                        styles.cardGalleryItem,
                        {
                          backgroundColor: on ? theme.primarySoft : theme.backgroundElement,
                          borderColor: on ? theme.primary : theme.border,
                          opacity: pressed ? 0.85 : 1,
                        },
                      ]}>
                      <Image source={card.image} style={styles.cardGalleryThumb} contentFit="cover" />
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.cardGalleryLabel,
                          {
                            color: on ? theme.primary : theme.text,
                            fontFamily: on ? Fonts.bold : Fonts.medium,
                          },
                        ]}>
                        {card.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.cardActions}>
              <BoutonPrincipal
                label={downloading ? 'Préparation…' : 'Télécharger la carte'}
                iconNode={<AppIcon name="share" size={15} color={theme.primaryText} />}
                onPress={downloadCarte}
                disabled={downloading}
                style={{ flex: 1.3 }}
              />
              <BoutonPrincipal
                label="Personnaliser"
                iconNode={<AppIcon name="image" size={15} color={theme.text} />}
                variant="secondary"
                onPress={() => setShowCarteEditor(true)}
                style={{ flex: 1 }}
              />
            </View>

            {restantes <= 0 ? (
              <Text style={[styles.quotaNote, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                Quota atteint — rechargez un pack pour {PRIX_PACK_FCFA} FCFA.
              </Text>
            ) : (
              <Text style={[styles.quotaNote, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                {MESSAGE.apres}
              </Text>
            )}

            {variants.length > 1 ? (
              <View style={{ gap: 8 }}>
                <Text style={[styles.sectionLabel, { color: theme.textSecondary, fontFamily: Fonts.semibold }]}>
                  PROPOSITIONS
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.variantRow}>
                  {variants.map((v, i) => {
                    const on = i === active;
                    return (
                      <Pressable
                        key={v.id}
                        onPress={() => {
                          setActive(i);
                          setDraftText(v.texte);
                          setEditing(false);
                        }}
                        style={[
                          styles.variantTab,
                          {
                            backgroundColor: on ? theme.primary : theme.backgroundElement,
                            borderColor: on ? theme.primary : theme.border,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.variantText,
                            {
                              color: on ? theme.primaryText : theme.text,
                              fontFamily: on ? Fonts.semibold : Fonts.medium,
                            },
                          ]}>
                          {v.variante}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}

            <View
              style={[
                styles.waMessageBox,
                { borderColor: theme.border },
              ]}>
              <View style={styles.waBoxTop}>
                <View style={styles.waBoxHeaderLeft}>
                  <View style={styles.waMiniBadge}>
                    <AppIcon name="message" size={12} color="#FFFFFF" />
                  </View>
                  <Text style={[styles.waBoxTitle, { fontFamily: Fonts.semibold }]}>
                    Vœu WhatsApp · {personne.prenom}
                  </Text>
                </View>
                {copied ? (
                  <Text style={[styles.copiedBadge, { color: '#007A5E', fontFamily: Fonts.semibold }]}>
                    Copié ✓
                  </Text>
                ) : (
                  <Text style={[styles.waBoxHint, { fontFamily: Fonts.medium }]}>
                    Modifiable en direct
                  </Text>
                )}
              </View>

              <View style={styles.waPreviewBubble}>
                <Text style={[styles.waBubbleBody, { fontFamily: Fonts.regular }]}>
                  {currentText}
                </Text>
                <View style={styles.waBubbleFooter}>
                  <Text style={[styles.waBubbleTime, { fontFamily: Fonts.regular }]}>
                    {envoiProgramme?.heure ?? personne.rappels.heure ?? '08:00'}
                  </Text>
                  <Text style={[styles.waBubbleTicks, { fontFamily: Fonts.bold }]}>✓✓</Text>
                </View>
              </View>

              <WhatsAppComposer
                value={editing ? draftText : currentText}
                onChangeText={(txt) => {
                  if (!editing) setEditing(true);
                  setDraftText(txt);
                }}
                placeholder="Écrivez votre souhait d’anniversaire"
                onSubmit={saveEdit}
                onPressMic={() => {
                  showToast('Ouvrez « Simuler WhatsApp » pour tester un vocal festif', {
                    icon: 'mic',
                  });
                }}
                onPressCamera={() => {
                  void pickCardPhotoFromComposer();
                }}
                onSelectCardTheme={selectQuickCardTheme}
                selectedCardTheme={personne.carte?.theme ?? 'fleurie'}
                onPressCustomizeCard={() => setShowCarteEditor(true)}
                alwaysShowSend={editing}
                submitLabel="Enregistrer le message"
                surfaceTint="whatsapp"
              />
            </View>

            <View style={styles.actions}>
              {editing ? (
                <View style={styles.row}>
                  <BoutonPrincipal
                    label="Annuler"
                    variant="secondary"
                    style={{ flex: 1 }}
                    onPress={() => {
                      setDraftText(variants[active]?.texte ?? personne.messageActuel ?? '');
                      setEditing(false);
                    }}
                  />
                  <BoutonPrincipal label="Enregistrer" style={{ flex: 1.4 }} onPress={saveEdit} />
                </View>
              ) : (
                <>
                  {!dejaEnvoye ? (
                    <View
                      style={[
                        styles.scheduleCard,
                        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                      ]}>
                      <View style={styles.scheduleCardHead}>
                        <View
                          style={[
                            styles.scheduleIconBox,
                            { backgroundColor: envoiProgramme ? theme.goldSoft : theme.primarySoft },
                          ]}>
                          <AppIcon
                            name={envoiProgramme ? 'clock' : 'send'}
                            size={15}
                            color={envoiProgramme ? theme.accentGold : theme.primary}
                          />
                        </View>
                        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                          <Text
                            style={[
                              styles.scheduleCardTitle,
                              { color: theme.text, fontFamily: Fonts.semibold },
                            ]}>
                            {envoiProgramme
                              ? `Envoi auto · ${dateAnnivLabel} à ${envoiProgramme.heure}`
                              : 'Envoyer automatiquement sur WhatsApp le jour J'}
                          </Text>
                          <Text
                            style={[
                              styles.scheduleCardSub,
                              { color: theme.textSecondary, fontFamily: Fonts.regular },
                            ]}>
                            {envoiProgramme
                              ? envoiProgramme.whatsappChatNom
                                ? envoiProgramme.whatsappChatType === 'groupe'
                                  ? `Partira sans intervention dans le groupe « ${envoiProgramme.whatsappChatNom} ».`
                                  : `Partira sans intervention à ${envoiProgramme.whatsappChatNom} sur WhatsApp.`
                                : `Partira automatiquement via ${labelDestination(envoiProgramme.canal)}.`
                              : `Choisissez le contact ou groupe WhatsApp : le vœu partira seul le ${dateAnnivLabel}.`}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.row}>
                        <BoutonPrincipal
                          label={envoiProgramme ? 'Modifier' : 'Programmer'}
                          iconNode={
                            <AppIcon
                              name={envoiProgramme ? 'clock' : 'send'}
                              size={14}
                              color={envoiProgramme ? theme.text : theme.primaryText}
                            />
                          }
                          variant={envoiProgramme ? 'secondary' : 'primary'}
                          size="sm"
                          onPress={() => setShowScheduleModal(true)}
                          style={{ flex: 1 }}
                        />
                        <BoutonPrincipal
                          label="Simuler WhatsApp"
                          iconNode={<AppIcon name="message" size={14} color="#FFFFFF" />}
                          variant="success"
                          size="sm"
                          onPress={() => setShowSimulation(true)}
                          style={{ flex: 1.15 }}
                        />
                      </View>
                    </View>
                  ) : null}

                  <View style={styles.row}>
                    <BoutonPrincipal
                      label={copied ? 'Copié' : 'Copier le texte'}
                      iconNode={<AppIcon name="copy" size={15} color={theme.text} />}
                      variant="secondary"
                      style={{ flex: 1.2 }}
                      onPress={copier}
                    />
                    <BoutonPrincipal
                      label="Partager"
                      iconNode={<AppIcon name="share" size={15} color={theme.text} />}
                      variant="secondary"
                      style={{ flex: 1 }}
                      onPress={() => partageService.partagerMessage(currentText)}
                    />
                  </View>

                  <View style={styles.row}>
                    <BoutonPrincipal
                      label="Modifier"
                      iconNode={<AppIcon name="edit" size={14} color={theme.text} />}
                      variant="secondary"
                      size="sm"
                      style={{ flex: 1 }}
                      onPress={() => {
                        setDraftText(currentText);
                        setEditing(true);
                      }}
                    />
                    <BoutonPrincipal
                      label="Autre idée"
                      iconNode={<AppIcon name="message" size={14} color={theme.text} />}
                      variant="secondary"
                      size="sm"
                      style={{ flex: 1 }}
                      onPress={regenerer}
                    />
                    <BoutonPrincipal
                      label="Ajuster"
                      variant="ghost"
                      size="sm"
                      style={{ flex: 0.9 }}
                      onPress={() => setShowMods((v) => !v)}
                    />
                  </View>

                  {showMods ? (
                    <View
                      style={[
                        styles.modsBox,
                        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                      ]}>
                      <Text
                        style={[
                          styles.sectionLabel,
                          { color: theme.textSecondary, fontFamily: Fonts.semibold },
                        ]}>
                        AJUSTEMENTS RAPIDES
                      </Text>
                      <View style={styles.modsGrid}>
                        {MODIFS.map((m) => (
                          <Pressable
                            key={m.id}
                            onPress={() => modifier(m.id)}
                            style={[
                              styles.modChip,
                              { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                            ]}>
                            <Text style={[styles.modLabel, { color: theme.text, fontFamily: Fonts.medium }]}>
                              {m.label}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  ) : null}

                  {!dejaEnvoye ? (
                    <BoutonPrincipal
                      label="Marquer comme envoyé"
                      iconNode={<AppIcon name="check" size={15} color={theme.text} />}
                      variant="ghost"
                      onPress={marquerEnvoye}
                    />
                  ) : null}
                </>
              )}
            </View>
          </Animated.View>
        ) : null}

        {!loading && variants.length === 0 && personne.messageActuel ? (
          <BoutonPrincipal
            label="Proposer d’autres variantes"
            iconNode={<AppIcon name="message" size={15} color={theme.primaryText} />}
            onPress={generer}
          />
        ) : null}
      </ScrollView>

      <ModalPersonnaliserCarte
        visible={showCarteEditor}
        personne={personne}
        message={currentText}
        onClose={() => setShowCarteEditor(false)}
        onSave={saveCarte}
      />

      <ModalProgrammerEnvoi
        visible={showScheduleModal}
        personne={personne}
        message={currentText}
        onClose={() => setShowScheduleModal(false)}
        onConfirm={confirmerProgrammation}
        onCancelSchedule={annulerProgrammation}
      />

      <ModalPaywallCarte
        visible={showPaywallCartes}
        mode="cartes"
        onClose={() => setShowPaywallCartes(false)}
        onPayer={() => {
          acheterPackCartes();
          setShowPaywallCartes(false);
          void downloadCarte();
        }}
      />

      <ModalConfirmation
        visible={!!dialog}
        title={dialog?.title ?? ''}
        message={dialog?.message ?? ''}
        confirmLabel={dialog?.confirmLabel}
        cancelLabel={dialog?.cancelLabel}
        destructive={dialog?.destructive}
        onClose={() => setDialog(null)}
        onConfirm={dialog?.onConfirm}
      />

      <ModalSimulationWhatsApp
        visible={showSimulation}
        personne={personne}
        messageOverride={currentText}
        onClose={() => setShowSimulation(false)}
        onMarkSent={(pid) => {
          setStatut(pid, 'envoye');
          setConfettiTrigger((c) => c + 1);
        }}
      />

      <ConfettisBurst trigger={confettiTrigger} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 11, paddingBottom: Spacing.five },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  backText: { fontSize: 13.5 },
  recipientCard: {
    padding: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  recipientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  recipientInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  name: { fontSize: 16.5, letterSpacing: -0.25 },
  meta: { fontSize: 13 },
  subMeta: { fontSize: 12 },
  sentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  sentText: { fontSize: 13.5 },
  scheduleBanner: {
    padding: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 10,
  },
  scheduleBannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scheduleIconBox: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleTitle: { fontSize: 13.5, fontVariant: ['tabular-nums'] },
  scheduleSub: { fontSize: 12 },
  scheduleBannerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  scheduleSmallBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  scheduleSmallText: { fontSize: 12.5 },
  scheduleCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 12,
  },
  scheduleCardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scheduleCardTitle: { fontSize: 14, fontVariant: ['tabular-nums'] },
  scheduleCardSub: { fontSize: 12.5, lineHeight: 18 },
  emptyCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  emptyTitle: { fontSize: 18, letterSpacing: -0.3 },
  emptySub: { fontSize: 14, lineHeight: 20 },
  cardActions: { flexDirection: 'row', gap: Spacing.two },
  quotaNote: { fontSize: 12.5, lineHeight: 18, textAlign: 'center' },
  sectionLabel: { fontSize: 11, letterSpacing: 0.7 },
  variantRow: { gap: 8 },
  variantTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  variantText: { fontSize: 13 },
  cardGalleryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  galleryMore: { fontSize: 12.5 },
  cardGalleryRow: {
    gap: 8,
    paddingVertical: 2,
  },
  cardGalleryItem: {
    width: 96,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    padding: 5,
    gap: 5,
    alignItems: 'center',
  },
  cardGalleryThumb: {
    width: 84,
    height: 60,
    borderRadius: Radius.sm,
  },
  cardGalleryLabel: {
    fontSize: 11.5,
  },
  waMessageBox: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    backgroundColor: '#EFEAE2',
    padding: 12,
    gap: 10,
  },
  waBoxTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  waBoxHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  waMiniBadge: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: '#00A884',
    alignItems: 'center',
    justifyContent: 'center',
  },
  waBoxTitle: {
    fontSize: 12.5,
    color: '#111B21',
  },
  waBoxHint: {
    fontSize: 11,
    color: '#54656F',
  },
  waPreviewBubble: {
    alignSelf: 'flex-end',
    maxWidth: '94%',
    backgroundColor: '#D9FDD3',
    borderRadius: Radius.md,
    borderTopRightRadius: 2,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 4,
  },
  waBubbleBody: {
    fontSize: 14.5,
    lineHeight: 21.5,
    color: '#111B21',
  },
  waBubbleFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  waBubbleTime: {
    fontSize: 10.5,
    color: '#667781',
    fontVariant: ['tabular-nums'],
  },
  waBubbleTicks: {
    fontSize: 11,
    color: '#1D9BF0',
  },
  copiedBadge: { fontSize: 12.5 },
  actions: { gap: Spacing.two + 2 },
  row: { flexDirection: 'row', gap: Spacing.two },
  modsBox: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 10,
  },
  modsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modChip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  modLabel: { fontSize: 13 },
});

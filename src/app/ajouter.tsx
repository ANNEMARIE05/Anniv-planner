import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInRight, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/ui/app-icon';
import { AvatarPersonne } from '@/components/ui/avatar-personne';
import { BadgeRelation } from '@/components/ui/badge-relation';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { ChampTexte } from '@/components/ui/champ-texte';
import { IconBulle } from '@/components/ui/icon-bulle';
import {
  ModalConfirmation,
  type ConfirmationDialog,
} from '@/components/ui/modal-confirmation';
import { ProgressionEtapes } from '@/components/ui/progression-etapes';
import { SelecteurDate } from '@/components/ui/selecteur-date';
import { SelecteurOptions } from '@/components/ui/selecteur-options';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { AJOUT } from '@/lib/guides';
import {
  daysUntil,
  formatDateAnniv,
  inferContexte,
  inferTon,
  labelCountdown,
  labelDestination,
  labelLongueur,
  labelsStyles,
} from '@/lib/labels';
import { pickImageFromLibrary } from '@/lib/pick-image';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import {
  DESTINATIONS,
  LONGUEURS,
  RELATIONS,
  STYLES_MESSAGE,
  type DestinationId,
  type LongueurId,
  type PersonneDraft,
  type RelationId,
  type StyleMessageId,
} from '@/types/anniversaire';

const TOTAL = 4;

const emptyDraft: PersonneDraft = {
  prenom: '',
  nom: '',
  mois: new Date().getMonth() + 1,
  jour: new Date().getDate(),
  relation: 'ami_proche',
  destination: 'whatsapp_prive',
  contexte: 'ami_proche',
  description: '',
  styles: ['chaleureux'],
  ton: 'amical',
  longueur: 'moyen',
  rappels: { j7: true, j3: false, j1: true, j0: true, heure: '09:00' },
};

const RAPPEL_ITEMS = [
  { key: 'j7', label: '7 jours avant', short: 'J-7' },
  { key: 'j3', label: '3 jours avant', short: 'J-3' },
  { key: 'j1', label: '1 jour avant', short: 'J-1' },
  { key: 'j0', label: 'Le jour même', short: 'Jour J' },
] as const;

export default function AjouterScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const addPersonne = useAnniversaireStore((s) => s.addPersonne);
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<PersonneDraft>(emptyDraft);
  const [savedName, setSavedName] = useState('');
  const [dialog, setDialog] = useState<ConfirmationDialog | null>(null);

  const patch = (p: Partial<PersonneDraft>) => setDraft((d) => ({ ...d, ...p }));

  const canNext = useMemo(() => {
    if (step === 1) {
      return (
        draft.prenom.trim().length > 0 &&
        draft.jour >= 1 &&
        draft.jour <= 31 &&
        draft.mois >= 1 &&
        draft.mois <= 12
      );
    }
    if (step === 2) {
      return Boolean(draft.relation) && Boolean(draft.destination);
    }
    if (step === 3) {
      return draft.styles.length > 0;
    }
    return true;
  }, [step, draft]);

  const next = () => {
    if (!canNext) {
      if (step === 1 && !draft.prenom.trim()) {
        setDialog({
          title: 'Prénom requis',
          message: 'Veuillez saisir au moins le prénom de la personne.',
        });
        return;
      }
      if (step === 3 && draft.styles.length === 0) {
        setDialog({
          title: 'Ambiance requise',
          message: 'Choisissez au moins une ambiance pour vos vœux.',
        });
        return;
      }
      setDialog({
        title: 'Champs incomplets',
        message: 'Complétez les informations requises pour continuer.',
      });
      return;
    }
    if (step < TOTAL) setStep((s) => s + 1);
  };

  const back = () => {
    if (step === 1) router.back();
    else setStep((s) => s - 1);
  };

  const save = () => {
    const id = addPersonne(draft);
    setSavedName(draft.prenom.trim());
    setStep(TOTAL + 1);
    setTimeout(() => router.replace(`/personne/${id}`), 1100);
  };

  const days = daysUntil(draft.jour, draft.mois);

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: theme.background, paddingTop: insets.top + 8 }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.shell}>
        <View style={styles.top}>
          <View style={styles.topBar}>
            <Pressable
              onPress={back}
              hitSlop={8}
              style={[
                styles.backBtn,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <AppIcon name="chevron-left" size={16} color={theme.text} />
              <Text style={[styles.backText, { color: theme.text, fontFamily: Fonts.semibold }]}>
                {step === 1 ? 'Annuler' : 'Précédent'}
              </Text>
            </Pressable>
            {step <= TOTAL ? (
              <View style={styles.progressWrap}>
                <ProgressionEtapes step={step} total={TOTAL} />
              </View>
            ) : null}
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: 28 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Animated.View key={step} entering={FadeInRight.duration(220).reduceMotion(ReduceMotion.Never)}>
            {step === 1 && (
              <Step title="Qui fêtons-nous ?" subtitle={AJOUT.etape1}>
                <View
                  style={[
                    styles.card,
                    { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                  ]}>
                  <View style={styles.avatarRow}>
                    <Pressable
                      onPress={async () => {
                        const uri = await pickImageFromLibrary();
                        if (uri) patch({ photoUri: uri });
                      }}
                      style={styles.avatarPress}>
                      <AvatarPersonne
                        prenom={draft.prenom || 'A'}
                        nom={draft.nom || 'P'}
                        photoUri={draft.photoUri}
                        size={68}
                      />
                      <View
                        style={[
                          styles.cameraBadge,
                          { backgroundColor: theme.surfaceInverse, borderColor: theme.backgroundElement },
                        ]}>
                        <AppIcon name="camera" size={11} color={theme.textInverse} />
                      </View>
                    </Pressable>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[styles.photoTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                        {draft.photoUri ? 'Photo ajoutée' : 'Photo (facultative)'}
                      </Text>
                      <Text style={[styles.photoSub, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                        Touchez le cadre pour importer un portrait.
                      </Text>
                    </View>
                  </View>

                  <View style={styles.twoCol}>
                    <View style={{ flex: 1 }}>
                      <ChampTexte
                        label="Prénom *"
                        placeholder="Claire"
                        value={draft.prenom}
                        onChangeText={(prenom) => patch({ prenom })}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <ChampTexte
                        label="Nom"
                        placeholder="Moreau"
                        value={draft.nom}
                        onChangeText={(nom) => patch({ nom })}
                      />
                    </View>
                  </View>

                  <SelecteurDate
                    label="Date d’anniversaire *"
                    anneeFacultative
                    value={{ jour: draft.jour, mois: draft.mois, annee: draft.annee }}
                    onChange={({ jour, mois, annee }) => patch({ jour, mois, annee })}
                    hint="Le jour et le mois sont nécessaires. L’année est facultative."
                  />
                </View>
              </Step>
            )}

            {step === 2 && (
              <Step title="Relation et canal" subtitle={AJOUT.etape2}>
                <View style={styles.block}>
                  <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
                    Lien avec cette personne
                  </Text>
                  <SelecteurOptions
                    options={RELATIONS}
                    value={draft.relation}
                    onChange={(id) => {
                      const rel = id as RelationId;
                      patch({
                        relation: rel,
                        contexte: inferContexte(rel),
                        ton: inferTon(rel, draft.styles),
                      });
                    }}
                  />
                </View>

                <View style={styles.block}>
                  <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
                    Canal d’envoi privilégié
                  </Text>
                  <SelecteurOptions
                    layout="chips"
                    options={DESTINATIONS}
                    value={draft.destination}
                    onChange={(id) => patch({ destination: id as DestinationId })}
                  />
                </View>
              </Step>
            )}

            {step === 3 && (
              <Step title="Style du message" subtitle={AJOUT.etape3}>
                <View style={styles.block}>
                  <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
                    Ambiance souhaitée (au moins 1)
                  </Text>
                  <SelecteurOptions
                    multiple
                    layout="chips"
                    options={STYLES_MESSAGE}
                    value={draft.styles}
                    onChange={(id) => {
                      const style = id as StyleMessageId;
                      const nextStyles = draft.styles.includes(style)
                        ? draft.styles.filter((s) => s !== style)
                        : [...draft.styles, style];
                      patch({
                        styles: nextStyles,
                        ton: inferTon(draft.relation, nextStyles),
                      });
                    }}
                  />
                </View>

                <View style={styles.block}>
                  <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
                    Longueur
                  </Text>
                  <SelecteurOptions
                    layout="chips"
                    options={LONGUEURS}
                    value={draft.longueur}
                    onChange={(id) => patch({ longueur: id as LongueurId })}
                  />
                </View>

                <ChampTexte
                  label="Souvenir ou détail personnel (facultatif)"
                  multiline
                  placeholder="Passionnée d’architecture, vient de lancer son studio"
                  hint="Un détail concret rendra le message nettement plus personnel."
                  value={draft.description}
                  onChangeText={(description) => patch({ description })}
                />
              </Step>
            )}

            {step === 4 && (
              <Step title="Rappels et récapitulatif" subtitle={AJOUT.etape4}>
                <View style={styles.block}>
                  <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
                    Notifications
                  </Text>
                  <View style={styles.rappelGrid}>
                    {RAPPEL_ITEMS.map((item) => {
                      const active = draft.rappels[item.key];
                      return (
                        <Pressable
                          key={item.key}
                          onPress={() =>
                            patch({
                              rappels: { ...draft.rappels, [item.key]: !active },
                            })
                          }
                          style={[
                            styles.rappelCard,
                            {
                              backgroundColor: active ? theme.surfaceMuted : theme.backgroundElement,
                              borderColor: active ? theme.primary : theme.border,
                            },
                          ]}>
                          <View
                            style={[
                              styles.checkbox,
                              {
                                backgroundColor: active ? theme.primary : 'transparent',
                                borderColor: active ? theme.primary : theme.borderStrong,
                              },
                            ]}>
                            {active ? <AppIcon name="check" size={12} color={theme.primaryText} /> : null}
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text
                              style={[
                                styles.rappelShort,
                                { color: theme.text, fontFamily: Fonts.semibold },
                              ]}>
                              {item.short}
                            </Text>
                            <Text
                              style={[
                                styles.rappelLabel,
                                { color: theme.textSecondary, fontFamily: Fonts.regular },
                              ]}>
                              {item.label}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <ChampTexte
                  label="Heure du rappel"
                  placeholder="09:00"
                  value={draft.rappels.heure}
                  onChangeText={(heure) => patch({ rappels: { ...draft.rappels, heure } })}
                />

                <View
                  style={[
                    styles.recap,
                    { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                  ]}>
                  <View style={styles.recapHeader}>
                    <AvatarPersonne
                      prenom={draft.prenom || 'A'}
                      nom={draft.nom || 'P'}
                      photoUri={draft.photoUri}
                      size={48}
                    />
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={[styles.recapName, { color: theme.text, fontFamily: Fonts.bold }]}>
                        {draft.prenom} {draft.nom}
                      </Text>
                      <BadgeRelation relation={draft.relation} />
                    </View>
                  </View>

                  <View style={[styles.recapDivider, { backgroundColor: theme.border }]} />

                  <RecapRow
                    icon="calendar"
                    label="Date"
                    value={`${formatDateAnniv(draft.jour, draft.mois)}${draft.annee ? ` ${draft.annee}` : ''} · ${labelCountdown(days)}`}
                    theme={theme}
                  />
                  <RecapRow
                    icon="message"
                    label="Canal"
                    value={labelDestination(draft.destination)}
                    theme={theme}
                  />
                  <RecapRow
                    icon="sparkles"
                    label="Style"
                    value={`${labelsStyles(draft.styles)} · ${labelLongueur(draft.longueur)}`}
                    theme={theme}
                  />
                  <RecapRow
                    icon="bell"
                    label="Rappels"
                    value={`${
                      [
                        draft.rappels.j7 && 'J-7',
                        draft.rappels.j3 && 'J-3',
                        draft.rappels.j1 && 'J-1',
                        draft.rappels.j0 && 'Jour J',
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Aucun'
                    } à ${draft.rappels.heure || '09:00'}`}
                    theme={theme}
                  />
                  {draft.description.trim() ? (
                    <RecapRow
                      icon="edit"
                      label="Note"
                      value={`« ${draft.description.trim()} »`}
                      theme={theme}
                    />
                  ) : null}
                </View>
              </Step>
            )}

            {step > TOTAL && (
              <View style={styles.success}>
                <IconBulle name="check" size={56} variant="solid" />
                <Text style={[styles.successTitle, { color: theme.text, fontFamily: Fonts.extraBold }]}>
                  Fiche enregistrée
                </Text>
                <Text style={[styles.successSub, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                  {savedName} a été ajouté(e) à votre calendrier. Ouverture de la fiche…
                </Text>
              </View>
            )}
          </Animated.View>
        </ScrollView>

        {step <= TOTAL ? (
          <View
            style={[
              styles.footer,
              {
                paddingBottom: insets.bottom + 12,
                backgroundColor: theme.background,
                borderTopColor: theme.border,
              },
            ]}>
            <BoutonPrincipal
              label={step === TOTAL ? 'Enregistrer l’anniversaire' : 'Continuer'}
              iconNode={
                step === TOTAL ? (
                  <AppIcon name="check" size={16} color={theme.primaryText} />
                ) : undefined
              }
              onPress={step === TOTAL ? save : next}
              disabled={!canNext}
            />
          </View>
        ) : null}
      </View>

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
    </KeyboardAvoidingView>
  );
}

function Step({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={{ gap: Spacing.three }}>
      <View>
        <Text style={[styles.stepTitle, { color: theme.text, fontFamily: Fonts.extraBold }]}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.stepSubtitle, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

function RecapRow({
  icon,
  label,
  value,
  theme,
}: {
  icon: 'calendar' | 'message' | 'sparkles' | 'bell' | 'edit';
  label: string;
  value: string;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={styles.recapRow}>
      <View
        style={[
          styles.recapIcon,
          { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
        ]}>
        <AppIcon name={icon} size={14} color={theme.textSecondary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.recapLabel, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
          {label}
        </Text>
        <Text style={[styles.recapValue, { color: theme.text, fontFamily: Fonts.semibold }]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  top: { paddingHorizontal: Spacing.three + 2, paddingBottom: 8 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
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
  progressWrap: {
    flex: 1,
    maxWidth: 200,
  },
  content: { paddingHorizontal: Spacing.three + 2, paddingTop: Spacing.two },
  stepTitle: { fontSize: 24, letterSpacing: -0.6, lineHeight: 30 },
  stepSubtitle: { fontSize: 14, marginTop: 4, lineHeight: 20 },
  sectionTitle: { fontSize: 14.5, letterSpacing: -0.15 },
  block: { gap: 10 },
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.three + 2,
    gap: Spacing.three,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatarPress: { position: 'relative' },
  cameraBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 24,
    height: 24,
    borderRadius: Radius.sm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoTitle: { fontSize: 14 },
  photoSub: { fontSize: 12.5, lineHeight: 17 },
  twoCol: { flexDirection: 'row', gap: Spacing.two },
  rappelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rappelCard: {
    width: '48.4%',
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 11,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 19,
    height: 19,
    borderRadius: Radius.xs,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rappelShort: { fontSize: 13.5 },
  rappelLabel: { fontSize: 11.5 },
  recap: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.three + 2,
    gap: 12,
  },
  recapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  recapName: { fontSize: 17, letterSpacing: -0.3 },
  recapDivider: { height: 1 },
  recapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  recapIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recapLabel: { fontSize: 11.5 },
  recapValue: { fontSize: 13.5, lineHeight: 19 },
  footer: {
    paddingHorizontal: Spacing.three + 2,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  success: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingTop: 96,
    paddingHorizontal: Spacing.three,
  },
  successTitle: { fontSize: 24, letterSpacing: -0.5 },
  successSub: { textAlign: 'center', fontSize: 14.5, lineHeight: 22, maxWidth: 320 },
});

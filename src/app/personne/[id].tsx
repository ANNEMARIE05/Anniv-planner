import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { AppIcon } from '@/components/ui/app-icon';
import { AvatarPersonne } from '@/components/ui/avatar-personne';
import { BadgeRelation } from '@/components/ui/badge-relation';
import { BadgeStatut } from '@/components/ui/badge-statut';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { ChampTexte } from '@/components/ui/champ-texte';
import { FadeIn } from '@/components/ui/fade-in';
import {
  ModalConfirmation,
  type ConfirmationDialog,
} from '@/components/ui/modal-confirmation';
import { ModalProgrammerEnvoi } from '@/components/ui/modal-programmer-envoi';
import { ModalSimulationWhatsApp } from '@/components/ui/modal-simulation-whatsapp';
import { SelecteurDate } from '@/components/ui/selecteur-date';
import { SelecteurOptions } from '@/components/ui/selecteur-options';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { FICHE } from '@/lib/guides';
import {
  daysUntil,
  formatDateAnniv,
  labelContexte,
  labelCountdown,
  labelDestination,
  labelLongueur,
  labelTon,
  labelsStyles,
} from '@/lib/labels';
import { pickImageFromLibrary } from '@/lib/pick-image';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import { RELATIONS, type RelationId } from '@/types/anniversaire';

export default function PersonneDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const personne = useAnniversaireStore((s) => s.personnes.find((p) => p.id === id));
  const toggleFavori = useAnniversaireStore((s) => s.toggleFavori);
  const removePersonne = useAnniversaireStore((s) => s.removePersonne);
  const updatePersonne = useAnniversaireStore((s) => s.updatePersonne);
  const programmerEnvoi = useAnniversaireStore((s) => s.programmerEnvoi);
  const annulerEnvoiProgramme = useAnniversaireStore((s) => s.annulerEnvoiProgramme);
  const setStatut = useAnniversaireStore((s) => s.setStatut);

  const [editing, setEditing] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showSimulation, setShowSimulation] = useState(false);
  const [prenom, setPrenom] = useState(personne?.prenom ?? '');
  const [nom, setNom] = useState(personne?.nom ?? '');
  const [jour, setJour] = useState(personne?.jour ?? 1);
  const [mois, setMois] = useState(personne?.mois ?? 1);
  const [annee, setAnnee] = useState<number | undefined>(personne?.annee);
  const [description, setDescription] = useState(personne?.description ?? '');
  const [relation, setRelation] = useState<RelationId>(personne?.relation ?? 'ami_proche');
  const [dialog, setDialog] = useState<ConfirmationDialog | null>(null);

  const startEdit = () => {
    if (!personne) return;
    setPrenom(personne.prenom);
    setNom(personne.nom);
    setJour(personne.jour);
    setMois(personne.mois);
    setAnnee(personne.annee);
    setDescription(personne.description);
    setRelation(personne.relation);
    setEditing(true);
  };

  if (!personne) {
    return (
      <Screen title="Introuvable">
        <Text style={{ color: theme.textSecondary, fontFamily: Fonts.regular }}>
          Cette fiche n’existe plus.
        </Text>
        <BoutonPrincipal label="Retour" onPress={() => router.back()} style={{ marginTop: 16 }} />
      </Screen>
    );
  }

  const days = daysUntil(personne.jour, personne.mois);
  const age = personne.annee ? new Date().getFullYear() - personne.annee : null;
  const rappelsActifs = [
    personne.rappels.j7 && 'J-7',
    personne.rappels.j3 && 'J-3',
    personne.rappels.j1 && 'J-1',
    personne.rappels.j0 && 'Jour J',
  ]
    .filter(Boolean)
    .join(' · ');

  const saveEdit = () => {
    if (!prenom.trim()) {
      setDialog({ title: 'Prénom requis', message: 'Indiquez au moins un prénom.' });
      return;
    }
    if (!(jour >= 1 && jour <= 31 && mois >= 1 && mois <= 12)) {
      setDialog({
        title: 'Date invalide',
        message: 'Choisissez une date d’anniversaire valide.',
      });
      return;
    }
    updatePersonne(personne.id, {
      prenom: prenom.trim(),
      nom: nom.trim(),
      jour,
      mois,
      annee,
      description: description.trim(),
      relation,
    });
    setEditing(false);
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => (editing ? setEditing(false) : router.back())}
            hitSlop={8}
            style={[
              styles.backBtn,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <AppIcon name="chevron-left" size={16} color={theme.text} />
            <Text style={[styles.backText, { color: theme.text, fontFamily: Fonts.semibold }]}>
              {editing ? 'Annuler' : 'Retour'}
            </Text>
          </Pressable>

          {!editing ? (
            <View style={styles.topActions}>
              <Pressable
                onPress={() => toggleFavori(personne.id)}
                hitSlop={6}
                accessibilityLabel={personne.favori ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                style={[
                  styles.iconBtn,
                  {
                    backgroundColor: personne.favori ? theme.goldSoft : theme.backgroundElement,
                    borderColor: personne.favori ? `${theme.accentGold}60` : theme.border,
                  },
                ]}>
                <AppIcon
                  name="star"
                  size={15}
                  color={personne.favori ? theme.accentGold : theme.textSecondary}
                />
              </Pressable>
              <Pressable
                onPress={startEdit}
                style={[
                  styles.editBtn,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                ]}>
                <AppIcon name="edit" size={14} color={theme.text} />
                <Text style={[styles.editText, { color: theme.text, fontFamily: Fonts.semibold }]}>
                  Modifier
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        {editing ? (
          <FadeIn style={{ gap: Spacing.three }}>
            <View>
              <Text style={[styles.editTitle, { color: theme.text, fontFamily: Fonts.extraBold }]}>
                Modifier la fiche
              </Text>
              <Text style={[styles.editSub, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                Mettez à jour l’identité, la date ou la relation.
              </Text>
            </View>

            <View
              style={[
                styles.card,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border, gap: Spacing.three },
              ]}>
              <View style={styles.editRow}>
                <View style={{ flex: 1 }}>
                  <ChampTexte label="Prénom" value={prenom} onChangeText={setPrenom} />
                </View>
                <View style={{ flex: 1 }}>
                  <ChampTexte label="Nom" value={nom} onChangeText={setNom} />
                </View>
              </View>

              <SelecteurDate
                label="Date d’anniversaire"
                anneeFacultative
                value={{ jour, mois, annee }}
                onChange={(v) => {
                  setJour(v.jour);
                  setMois(v.mois);
                  setAnnee(v.annee);
                }}
              />

              <View style={{ gap: 8 }}>
                <Text style={[styles.fieldLabel, { color: theme.text, fontFamily: Fonts.semibold }]}>
                  Relation
                </Text>
                <SelecteurOptions
                  options={RELATIONS}
                  value={relation}
                  onChange={(rid) => setRelation(rid as RelationId)}
                />
              </View>

              <ChampTexte
                label="Notes et souvenirs"
                multiline
                value={description}
                onChangeText={setDescription}
              />
            </View>

            <View style={styles.editActions}>
              <BoutonPrincipal
                label="Annuler"
                variant="secondary"
                style={{ flex: 1 }}
                onPress={() => setEditing(false)}
              />
              <BoutonPrincipal label="Enregistrer" style={{ flex: 1.4 }} onPress={saveEdit} />
            </View>
          </FadeIn>
        ) : (
          <>
            <FadeIn>
              <View
                style={[
                  styles.heroCard,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                ]}>
                <View style={styles.heroTop}>
                  <Pressable
                    onPress={async () => {
                      const uri = await pickImageFromLibrary();
                      if (uri) updatePersonne(personne.id, { photoUri: uri });
                    }}
                    style={styles.avatarPress}>
                    <AvatarPersonne
                      prenom={personne.prenom}
                      nom={personne.nom}
                      photoUri={personne.photoUri}
                      size={72}
                    />
                    <View
                      style={[
                        styles.cameraBadge,
                        { backgroundColor: theme.primary, borderColor: theme.backgroundElement },
                      ]}>
                      <AppIcon name="camera" size={11} color={theme.primaryText} />
                    </View>
                  </Pressable>

                  <View style={styles.heroMeta}>
                    <View style={styles.heroStatusRow}>
                      <BadgeRelation
                        relation={personne.relation}
                        custom={personne.relationPersonnalisee}
                      />
                      <BadgeStatut statut={personne.statut} />
                    </View>
                    <Text style={[styles.name, { color: theme.text, fontFamily: Fonts.extraBold }]}>
                      {personne.prenom} {personne.nom}
                    </Text>
                    <Text
                      style={[
                        styles.dateMeta,
                        { color: theme.textSecondary, fontFamily: Fonts.medium },
                      ]}>
                      {formatDateAnniv(personne.jour, personne.mois)}
                      {age ? ` · ${age} ans` : ''} · {labelCountdown(days)}
                    </Text>
                  </View>
                </View>

                <View style={[styles.divider, { backgroundColor: theme.border }]} />

                <BoutonPrincipal
                  label={
                    personne.statut === 'envoye'
                      ? 'Voir le souhait envoyé'
                      : personne.statut === 'programme'
                        ? 'Ouvrir le vœu programmé'
                        : personne.statut === 'pret'
                          ? 'Ouvrir le studio de vœux'
                          : 'Préparer le message'
                  }
                  iconNode={<AppIcon name="message" size={15} color={theme.primaryText} />}
                  onPress={() => router.push(`/message/${personne.id}`)}
                />
              </View>
            </FadeIn>

            <FadeIn delay={50}>
              <View
                style={[
                  styles.card,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                ]}>
                <View style={styles.cardHeader}>
                  <Text style={[styles.cardTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
                    Message
                  </Text>
                  <Pressable onPress={() => router.push(`/message/${personne.id}`)} hitSlop={8}>
                    <Text style={[styles.link, { color: theme.primary, fontFamily: Fonts.semibold }]}>
                      {personne.messageActuel ? 'Éditer' : 'Rédiger'}
                    </Text>
                  </Pressable>
                </View>

                {personne.messageActuel ? (
                  <View
                    style={[
                      styles.messagePreview,
                      { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                    ]}>
                    <Text style={[styles.messageText, { color: theme.text, fontFamily: Fonts.regular }]}>
                      {personne.messageActuel}
                    </Text>
                  </View>
                ) : (
                  <Text style={[styles.emptyMessage, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                    {FICHE.messageVide}
                  </Text>
                )}

                {personne.statut !== 'envoye' ? (
                  <Pressable
                    onPress={() => {
                      if (personne.messageActuel) {
                        setShowScheduleModal(true);
                      } else {
                        router.push(`/message/${personne.id}`);
                      }
                    }}
                    style={[
                      styles.scheduleStrip,
                      {
                        backgroundColor: personne.envoiProgramme?.actif
                          ? personne.envoiProgramme.envoiAutomatique
                            ? theme.successSoft
                            : theme.goldSoft
                          : theme.surfaceMuted,
                        borderColor: personne.envoiProgramme?.actif
                          ? personne.envoiProgramme.envoiAutomatique
                            ? `${theme.success}40`
                            : `${theme.accentGold}50`
                          : theme.border,
                      },
                    ]}>
                    <AppIcon
                      name={personne.envoiProgramme?.actif ? 'send' : 'clock'}
                      size={15}
                      color={
                        personne.envoiProgramme?.actif
                          ? personne.envoiProgramme.envoiAutomatique
                            ? theme.success
                            : theme.accentGold
                          : theme.primary
                      }
                    />
                    <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
                      <Text
                        numberOfLines={1}
                        style={{ color: theme.text, fontFamily: Fonts.semibold, fontSize: 13 }}>
                        {personne.envoiProgramme?.actif
                          ? `Envoi auto le ${formatDateAnniv(personne.jour, personne.mois)} à ${personne.envoiProgramme.heure}`
                          : 'Programmer l’envoi WhatsApp le jour J'}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={{ color: theme.textSecondary, fontFamily: Fonts.regular, fontSize: 12 }}>
                        {personne.envoiProgramme?.actif
                          ? `${
                              personne.envoiProgramme.whatsappChatNom
                                ? personne.envoiProgramme.whatsappChatType === 'groupe'
                                  ? `Groupe « ${personne.envoiProgramme.whatsappChatNom} »`
                                  : `WhatsApp · ${personne.envoiProgramme.whatsappChatNom}`
                                : `Via ${labelDestination(personne.envoiProgramme.canal)}`
                            }${personne.envoiProgramme.inclureCarte ? ' · avec carte' : ''}`
                          : personne.messageActuel
                            ? 'Choisissez le contact ou groupe WhatsApp pour un envoi sans intervention.'
                            : 'Rédigez d’abord votre souhait dans le studio pour le programmer.'}
                      </Text>
                    </View>
                    <AppIcon name="chevron-right" size={14} color={theme.textTertiary} />
                  </Pressable>
                ) : null}

                <BoutonPrincipal
                  label="Simuler l’envoi sur WhatsApp"
                  iconNode={<AppIcon name="send" size={14} color="#FFFFFF" />}
                  variant="success"
                  size="sm"
                  onPress={() => setShowSimulation(true)}
                />
              </View>
            </FadeIn>

            <FadeIn delay={90}>
              <View
                style={[
                  styles.card,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                ]}>
                <Text style={[styles.cardTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
                  Préférences d’envoi
                </Text>
                <Text style={[styles.cardHint, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                  {FICHE.infos}
                </Text>

                <View style={styles.infoGrid}>
                  <InfoCell label="Canal" value={labelDestination(personne.destination)} theme={theme} />
                  <InfoCell label="Cadre" value={labelContexte(personne.contexte)} theme={theme} />
                  <InfoCell label="Ambiance" value={labelsStyles(personne.styles) || '—'} theme={theme} />
                  <InfoCell
                    label="Ton & format"
                    value={`${labelTon(personne.ton)} · ${labelLongueur(personne.longueur)}`}
                    theme={theme}
                  />
                </View>

                <View style={[styles.rappelStrip, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
                  <AppIcon name="bell" size={14} color={theme.textSecondary} />
                  <Text style={[styles.rappelText, { color: theme.text, fontFamily: Fonts.medium }]}>
                    Rappels : {rappelsActifs || 'Aucun'} · {personne.rappels.heure || '09:00'}
                  </Text>
                </View>
              </View>
            </FadeIn>

            {personne.description ? (
              <FadeIn delay={120}>
                <View
                  style={[
                    styles.card,
                    { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                  ]}>
                  <Text style={[styles.cardTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
                    Notes & souvenirs
                  </Text>
                  <Text style={[styles.noteText, { color: theme.text, fontFamily: Fonts.regular }]}>
                    {personne.description}
                  </Text>
                </View>
              </FadeIn>
            ) : null}

            <FadeIn delay={150} style={styles.dangerZone}>
              <BoutonPrincipal
                label="Supprimer cette fiche"
                variant="danger"
                onPress={() =>
                  setDialog({
                    title: 'Supprimer la fiche ?',
                    message: `Retirer ${personne.prenom} de vos anniversaires enregistrés ?`,
                    confirmLabel: 'Supprimer',
                    destructive: true,
                    onConfirm: () => {
                      removePersonne(personne.id);
                      router.back();
                    },
                  })
                }
              />
            </FadeIn>
          </>
        )}
      </ScrollView>

      <ModalProgrammerEnvoi
        visible={showScheduleModal}
        personne={personne}
        message={personne.messageActuel ?? ''}
        onClose={() => setShowScheduleModal(false)}
        onConfirm={(config) => programmerEnvoi(personne.id, config)}
        onCancelSchedule={() => annulerEnvoiProgramme(personne.id)}
      />

      <ModalSimulationWhatsApp
        visible={showSimulation}
        personne={personne}
        onClose={() => setShowSimulation(false)}
        onMarkSent={(pid) => setStatut(pid, 'envoye')}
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
    </Screen>
  );
}

function InfoCell({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={[styles.infoCell, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
      <Text style={[styles.infoLabel, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
        {label}
      </Text>
      <Text style={[styles.infoValue, { color: theme.text, fontFamily: Fonts.semibold }]}>
        {value}
      </Text>
    </View>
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
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  editText: { fontSize: 13.5 },
  editTitle: { fontSize: 24, letterSpacing: -0.6 },
  editSub: { fontSize: 14, marginTop: 4 },
  editRow: { flexDirection: 'row', gap: Spacing.two },
  editActions: { flexDirection: 'row', gap: Spacing.two },
  fieldLabel: { fontSize: 13 },
  heroCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three + 2,
    gap: Spacing.three,
  },
  heroTop: {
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
  heroMeta: { flex: 1, gap: 5 },
  heroStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  name: { fontSize: 22, letterSpacing: -0.5, lineHeight: 27 },
  dateMeta: { fontSize: 13, fontVariant: ['tabular-nums'] },
  divider: { height: 1 },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three + 2,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: { fontSize: 15.5, letterSpacing: -0.2 },
  cardHint: { fontSize: 13, lineHeight: 18, marginTop: -4 },
  link: { fontSize: 13 },
  messagePreview: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.three,
  },
  messageText: { fontSize: 14.5, lineHeight: 22 },
  emptyMessage: { fontSize: 13.5, lineHeight: 20 },
  scheduleStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginTop: 2,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  infoCell: {
    width: '48.4%',
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 3,
  },
  infoLabel: { fontSize: 11.5 },
  infoValue: { fontSize: 13.5, lineHeight: 18 },
  rappelStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  rappelText: { fontSize: 13, fontVariant: ['tabular-nums'], flex: 1 },
  noteText: { fontSize: 14.5, lineHeight: 22 },
  dangerZone: { marginTop: 4 },
});

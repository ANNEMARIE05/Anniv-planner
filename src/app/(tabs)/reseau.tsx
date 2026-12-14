import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { AppIcon } from '@/components/ui/app-icon';
import { AvatarPersonne } from '@/components/ui/avatar-personne';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { ConfettisBurst } from '@/components/ui/confettis-burst';
import { EmptyState } from '@/components/ui/empty-state';
import { FadeIn } from '@/components/ui/fade-in';
import {
  ModalConfirmation,
  type ConfirmationDialog,
} from '@/components/ui/modal-confirmation';
import { Pagination } from '@/components/ui/pagination';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, formatDateAnniv, isSameDay, labelCountdown } from '@/lib/labels';
import { useAuthStore } from '@/store/auth-store';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import { useReseauStore } from '@/store/reseau-store';
import { useToastStore } from '@/store/toast-store';
import type { UtilisateurReseau } from '@/types/reseau';

const PAGE_SIZE = 4;

type TabId = 'decouvrir' | 'invitations' | 'amis';

function dayDeltaBetween(j1: number, m1: number, j2: number, m2: number) {
  const d1 = new Date(2026, m1 - 1, j1).getTime();
  const d2 = new Date(2026, m2 - 1, j2).getTime();
  const diff = Math.abs(Math.round((d1 - d2) / 86400000));
  return Math.min(diff, 365 - diff);
}

export default function ReseauScreen() {
  const theme = useTheme();
  const mode = useAnniversaireStore((s) => s.preferences.theme);
  const dark = mode === 'sombre';
  const user = useAuthStore((s) => s.user);
  const addPersonne = useAnniversaireStore((s) => s.addPersonne);
  const personnes = useAnniversaireStore((s) => s.personnes);
  const utilisateurs = useReseauStore((s) => s.utilisateurs);
  const connexions = useReseauStore((s) => s.connexions);
  const envoyerDemande = useReseauStore((s) => s.envoyerDemande);
  const accepterDemande = useReseauStore((s) => s.accepterDemande);
  const refuserDemande = useReseauStore((s) => s.refuserDemande);
  const retirerConnexion = useReseauStore((s) => s.retirerConnexion);
  const statutPour = useReseauStore((s) => s.statutPour);
  const showToast = useToastStore((s) => s.show);
  const [tab, setTab] = useState<TabId>('decouvrir');
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<ConfirmationDialog | null>(null);
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  const hasBirthday = user?.jourNaissance != null && user?.moisNaissance != null;

  const sameDayUsers = useMemo(() => {
    if (!hasBirthday) return [];
    return utilisateurs.filter(
      (u) => u.jour === user!.jourNaissance && u.mois === user!.moisNaissance,
    );
  }, [hasBirthday, user, utilisateurs]);

  const aDecouvrir = useMemo(() => {
    return [...utilisateurs]
      .filter((u) => {
        const s = connexions.find((c) => c.userId === u.id)?.statut ?? 'aucune';
        return s === 'aucune' || s === 'en_attente';
      })
      .sort((a, b) => {
        if (hasBirthday) {
          const da = dayDeltaBetween(a.jour, a.mois, user!.jourNaissance!, user!.moisNaissance!);
          const db = dayDeltaBetween(b.jour, b.mois, user!.jourNaissance!, user!.moisNaissance!);
          if (da !== db) return da - db;
        }
        return daysUntil(a.jour, a.mois) - daysUntil(b.jour, b.mois);
      });
  }, [utilisateurs, connexions, hasBirthday, user]);

  const amis = useMemo(
    () =>
      utilisateurs.filter((u) =>
        connexions.some((c) => c.userId === u.id && c.statut === 'connecte'),
      ),
    [utilisateurs, connexions],
  );

  const invitations = useMemo(
    () =>
      utilisateurs.filter((u) =>
        connexions.some((c) => c.userId === u.id && c.statut === 'recu'),
      ),
    [utilisateurs, connexions],
  );

  const list = tab === 'amis' ? amis : tab === 'invitations' ? invitations : aDecouvrir;
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedList = list.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const dejaDansCalendrier = (u: UtilisateurReseau) =>
    personnes.some(
      (p) =>
        p.prenom.toLowerCase() === u.prenom.toLowerCase() &&
        p.nom.toLowerCase() === u.nom.toLowerCase() &&
        p.jour === u.jour &&
        p.mois === u.mois,
    );

  const ajouterAuCalendrier = (u: UtilisateurReseau) => {
    if (dejaDansCalendrier(u)) {
      setDialog({
        title: 'Déjà ajouté',
        message: `${u.prenom} figure déjà dans votre calendrier.`,
      });
      return;
    }
    addPersonne({
      prenom: u.prenom,
      nom: u.nom,
      jour: u.jour,
      mois: u.mois,
      annee: u.annee,
      relation: 'ami_proche',
      destination: 'whatsapp_prive',
      contexte: 'amis',
      description: `Via le réseau · ${u.ville}${u.bio ? ` — ${u.bio}` : ''}`,
      styles: ['chaleureux', 'festif'],
      ton: 'amical',
      longueur: 'moyen',
      rappels: { j7: true, j3: true, j1: true, j0: true, heure: '09:00' },
      photoUri: u.photoUri,
    });
    showToast(`${u.prenom} ${u.nom} ajouté(e) à votre calendrier`, {
      icon: 'calendar',
      tone: 'success',
    });
  };

  const proposerInvitation = (u: UtilisateurReseau) => {
    setDialog({
      title: `Inviter ${u.prenom} ?`,
      message: `Une invitation sera envoyée à ${u.prenom} ${u.nom}. Vous pourrez partager vos dates une fois acceptée.`,
      confirmLabel: 'Envoyer',
      onConfirm: () => {
        envoyerDemande(u.id);
        showToast(`Invitation envoyée à ${u.prenom}`, { icon: 'send', tone: 'primary' });
      },
    });
  };

  const accepterInvitation = (u: UtilisateurReseau) => {
    accepterDemande(u.id);
    setConfettiTrigger((c) => c + 1);
    setTab('amis');
    setPage(1);
    showToast(`${u.prenom} fait maintenant partie de vos amis`, {
      icon: 'check',
      tone: 'success',
    });
  };

  const matchLabelFor = (u: UtilisateurReseau) => {
    if (!hasBirthday) return null;
    const delta = dayDeltaBetween(u.jour, u.mois, user!.jourNaissance!, user!.moisNaissance!);
    if (delta === 0) return 'Même date que vous';
    if (delta <= 4) return `À ${delta} jour${delta > 1 ? 's' : ''} de votre date`;
    return null;
  };

  return (
    <Screen
      title="Réseau"
      subtitle="Matchs par date de naissance et cercle d’amis."
      tabSafe
      showProfile={false}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        {!hasBirthday ? (
          <View
            style={[
              styles.noticeCard,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[styles.noticeTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                Date de naissance requise
              </Text>
              <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 19, fontFamily: Fonts.regular }}>
                Ajoutez votre date dans Profil pour découvrir vos matchs d’anniversaire.
              </Text>
            </View>
            <BoutonPrincipal
              label="Compléter"
              variant="secondary"
              size="sm"
              onPress={() => router.push('/parametres')}
            />
          </View>
        ) : null}

        {sameDayUsers.length > 0 ? (
          <FadeIn delay={0}>
            <View
              style={[
                styles.matchBanner,
                {
                  borderColor: dark ? `${theme.primary}55` : theme.primary,
                },
              ]}>
              <LinearGradient
                colors={
                  dark
                    ? ['#24242C', '#1D2522']
                    : [theme.primary, theme.accentWarm]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.matchTop}>
                <View style={styles.matchKickerPill}>
                  <AppIcon name="cake" size={13} color="#FFFFFF" />
                  <Text
                    style={{
                      color: '#FFFFFF',
                      fontFamily: Fonts.bold,
                      fontSize: 12,
                      letterSpacing: 0.1,
                    }}>
                    Match exact · {formatDateAnniv(user!.jourNaissance!, user!.moisNaissance!)}
                  </Text>
                </View>
                <Text
                  style={{
                    color: 'rgba(255,255,255,0.9)',
                    fontFamily: Fonts.semibold,
                    fontSize: 12,
                    fontVariant: ['tabular-nums'],
                  }}>
                  {sameDayUsers.length} profil{sameDayUsers.length > 1 ? 's' : ''}
                </Text>
              </View>
              <Text style={[styles.matchTitle, { color: '#FFFFFF', fontFamily: Fonts.extraBold }]}>
                Né(e)s le même jour que vous
              </Text>
              <View style={styles.matchRows}>
                {sameDayUsers.map((m) => {
                  const st = statutPour(m.id);
                  return (
                    <View
                      key={m.id}
                      style={[
                        styles.matchRow,
                        {
                          borderColor: dark ? theme.border : 'rgba(255,255,255,0.28)',
                          backgroundColor: theme.backgroundElement,
                        },
                      ]}>
                      <AvatarPersonne prenom={m.prenom} nom={m.nom} photoUri={m.photoUri} size={36} />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text
                          numberOfLines={1}
                          style={{ color: theme.text, fontFamily: Fonts.semibold, fontSize: 14 }}>
                          {m.prenom} {m.nom}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={{ color: theme.textSecondary, fontFamily: Fonts.regular, fontSize: 12.5 }}>
                          {m.ville} · {m.interets.slice(0, 2).join(' · ')}
                        </Text>
                      </View>
                      {st === 'recu' ? (
                        <Pressable
                          onPress={() => accepterInvitation(m)}
                          style={({ pressed }) => [
                            styles.matchAction,
                            { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
                          ]}>
                          <Text style={{ color: theme.primaryText, fontFamily: Fonts.semibold, fontSize: 12 }}>
                            Accepter
                          </Text>
                        </Pressable>
                      ) : st === 'aucune' ? (
                        <Pressable
                          onPress={() => proposerInvitation(m)}
                          style={({ pressed }) => [
                            styles.matchAction,
                            { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
                          ]}>
                          <Text style={{ color: theme.primaryText, fontFamily: Fonts.semibold, fontSize: 12 }}>
                            Inviter
                          </Text>
                        </Pressable>
                      ) : (
                        <Text
                          style={{
                            color: st === 'connecte' ? theme.success : theme.textSecondary,
                            fontFamily: Fonts.semibold,
                            fontSize: 12,
                          }}>
                          {st === 'connecte' ? 'Connecté' : 'En attente'}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          </FadeIn>
        ) : null}

        <View
          style={[
            styles.segmentTrack,
            { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
          ]}>
          {(
            [
              { id: 'decouvrir' as const, label: `Découvrir (${aDecouvrir.length})` },
              { id: 'invitations' as const, label: `Invitations (${invitations.length})` },
              { id: 'amis' as const, label: `Amis (${amis.length})` },
            ] as const
          ).map((t) => {
            const on = tab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => {
                  setTab(t.id);
                  setPage(1);
                }}
                style={[
                  styles.segmentItem,
                  on && {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}>
                <Text
                  numberOfLines={1}
                  style={{
                    color: on ? theme.text : theme.textSecondary,
                    fontFamily: on ? Fonts.semibold : Fonts.medium,
                    fontSize: 12,
                    fontVariant: ['tabular-nums'],
                  }}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {list.length === 0 ? (
          <EmptyState
            icon="users"
            title={
              tab === 'amis'
                ? 'Aucun ami connecté'
                : tab === 'invitations'
                  ? 'Aucune invitation en attente'
                  : 'Plus de profils à découvrir'
            }
            subtitle={
              tab === 'amis'
                ? 'Envoyez une invitation dans Découvrir pour construire votre cercle.'
                : tab === 'invitations'
                  ? 'Les demandes reçues apparaîtront ici.'
                  : 'Tous les profils disponibles sont déjà connectés ou en attente.'
            }
          />
        ) : (
          <View style={styles.cards}>
            {paginatedList.map((u, idx) => {
              const statut = statutPour(u.id);
              const today = isSameDay(u.jour, u.mois);
              const inCal = dejaDansCalendrier(u);
              const matchNote = matchLabelFor(u);

              return (
                <FadeIn key={`${tab}-${safePage}-${u.id}`} delay={idx * 35}>
                  <View
                    style={[
                      styles.card,
                      {
                        backgroundColor: theme.backgroundElement,
                        borderColor: today ? theme.primary : theme.border,
                      },
                    ]}>
                  <View style={styles.cardTop}>
                    <AvatarPersonne prenom={u.prenom} nom={u.nom} photoUri={u.photoUri} size={46} />
                    <View style={{ flex: 1, gap: 3, minWidth: 0 }}>
                      <View style={styles.nameRow}>
                        <Text
                          numberOfLines={1}
                          style={[styles.name, { color: theme.text, fontFamily: Fonts.semibold }]}>
                          {u.prenom} {u.nom}
                        </Text>
                        {matchNote ? (
                          <View
                            style={[
                              styles.matchTag,
                              { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                            ]}>
                            <Text
                              style={{
                                color: theme.text,
                                fontFamily: Fonts.semibold,
                                fontSize: 11,
                              }}>
                              {matchNote}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <Text
                        numberOfLines={1}
                        style={{ color: theme.textSecondary, fontSize: 12.5, fontFamily: Fonts.medium }}>
                        {formatDateAnniv(u.jour, u.mois)} · {labelCountdown(daysUntil(u.jour, u.mois))}
                        {u.ville ? ` · ${u.ville}` : ''}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={{
                      color: theme.textSecondary,
                      fontSize: 13.5,
                      lineHeight: 19,
                      fontFamily: Fonts.regular,
                    }}>
                    {u.bio}
                  </Text>

                  {u.interets.length > 0 ? (
                    <Text
                      style={{
                        color: theme.textTertiary,
                        fontSize: 12,
                        fontFamily: Fonts.medium,
                      }}>
                      {u.interets.join(' · ')}
                    </Text>
                  ) : null}

                  <View style={[styles.cardActions, { borderTopColor: theme.border }]}>
                    {statut === 'aucune' ? (
                      <BoutonPrincipal
                        label="Envoyer une invitation"
                        size="sm"
                        iconNode={<AppIcon name="link" size={14} color={theme.primaryText} />}
                        onPress={() => proposerInvitation(u)}
                        style={{ flex: 1 }}
                      />
                    ) : null}

                    {statut === 'en_attente' ? (
                      <View
                        style={[
                          styles.statusRow,
                          { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                        ]}>
                        <AppIcon name="check" size={14} color={theme.textSecondary} />
                        <Text
                          style={{
                            color: theme.textSecondary,
                            fontFamily: Fonts.medium,
                            fontSize: 13,
                          }}>
                          Invitation envoyée · En attente de réponse
                        </Text>
                      </View>
                    ) : null}

                    {statut === 'recu' ? (
                      <>
                        <BoutonPrincipal
                          label="Accepter"
                          size="sm"
                          onPress={() => accepterInvitation(u)}
                          style={{ flex: 1 }}
                        />
                        <BoutonPrincipal
                          label="Refuser"
                          variant="ghost"
                          size="sm"
                          onPress={() => {
                            refuserDemande(u.id);
                          }}
                          style={{ flex: 1 }}
                        />
                      </>
                    ) : null}

                    {statut === 'connecte' ? (
                      <>
                        <BoutonPrincipal
                          label={inCal ? 'Dans mon calendrier' : 'Ajouter au calendrier'}
                          variant={inCal ? 'secondary' : 'primary'}
                          size="sm"
                          iconNode={
                            <AppIcon
                              name={inCal ? 'check' : 'calendar'}
                              size={14}
                              color={inCal ? theme.text : theme.primaryText}
                            />
                          }
                          onPress={() => ajouterAuCalendrier(u)}
                          style={{ flex: 1 }}
                        />
                        <Pressable
                          onPress={() => {
                            setDialog({
                              title: `Retirer ${u.prenom} ?`,
                              message: `Vous ne serez plus connecté(e) avec ${u.prenom} ${u.nom}.`,
                              confirmLabel: 'Retirer',
                              destructive: true,
                              onConfirm: () => retirerConnexion(u.id),
                            });
                          }}
                          accessibilityLabel="Retirer cet ami"
                          style={[
                            styles.iconBtn,
                            { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                          ]}>
                          <AppIcon name="x" size={15} color={theme.textSecondary} />
                        </Pressable>
                      </>
                    ) : null}
                  </View>
                </View>
                </FadeIn>
              );
            })}
            <Pagination
              page={safePage}
              totalPages={totalPages}
              totalItems={list.length}
              pageSize={PAGE_SIZE}
              itemLabel="profils"
              onChange={setPage}
            />
          </View>
        )}
      </ScrollView>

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

      <ConfettisBurst trigger={confettiTrigger} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 10, paddingBottom: 32 },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three,
  },
  noticeTitle: { fontSize: 15 },
  matchBanner: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three + 2,
    gap: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  matchTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  matchKickerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  matchTitle: {
    fontSize: 17,
    letterSpacing: -0.3,
  },
  matchRows: {
    gap: 8,
    marginTop: 2,
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  matchAction: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.sm,
  },
  segmentTrack: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cards: { gap: 8 },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  name: { fontSize: 15, flexShrink: 1 },
  matchTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
  },
  statusRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});

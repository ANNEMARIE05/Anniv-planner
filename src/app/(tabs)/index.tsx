import { router } from 'expo-router';
import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { AppIcon } from '@/components/ui/app-icon';
import { AvatarPersonne } from '@/components/ui/avatar-personne';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { BoutonProfil } from '@/components/ui/bouton-profil';
import { CarteAnniversaireDuJour } from '@/components/ui/carte-anniversaire-jour';
import { CartePersonne } from '@/components/ui/carte-personne';
import { ConfettisBurst } from '@/components/ui/confettis-burst';
import { EmptyState } from '@/components/ui/empty-state';
import { FadeIn } from '@/components/ui/fade-in';
import { ModalConnexionWhatsApp } from '@/components/ui/modal-connexion-whatsapp';
import { ModalSimulationWhatsApp } from '@/components/ui/modal-simulation-whatsapp';
import { Pagination } from '@/components/ui/pagination';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, formatDateAnniv, isSameDay, labelCountdown } from '@/lib/labels';
import { useAuthStore } from '@/store/auth-store';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import { useReseauStore } from '@/store/reseau-store';
import { useToastStore } from '@/store/toast-store';
import type { Personne } from '@/types/anniversaire';

const UPCOMING_PAGE_SIZE = 4;

export default function AccueilScreen() {
  const theme = useTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [confettiCount, setConfettiCount] = useState(0);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [simPersonne, setSimPersonne] = useState<Personne | null>(null);
  const [upcomingPage, setUpcomingPage] = useState(1);

  const personnes = useAnniversaireStore((s) => s.personnes);
  const whatsapp = useAnniversaireStore((s) => s.preferences.whatsapp);
  const chargerExemples = useAnniversaireStore((s) => s.chargerExemples);
  const toggleFavori = useAnniversaireStore((s) => s.toggleFavori);
  const setStatut = useAnniversaireStore((s) => s.setStatut);
  const showToast = useToastStore((s) => s.show);
  const user = useAuthStore((s) => s.user);
  const utilisateurs = useReseauStore((s) => s.utilisateurs);
  const connexions = useReseauStore((s) => s.connexions);

  const amis = utilisateurs.filter((u) =>
    connexions.some((c) => c.userId === u.id && c.statut === 'connecte'),
  );
  const demandesCount = connexions.filter((c) => c.statut === 'recu').length;

  const today = useMemo(
    () => personnes.filter((p) => isSameDay(p.jour, p.mois)),
    [personnes],
  );
  const allUpcoming = useMemo(
    () =>
      [...personnes]
        .filter((p) => !isSameDay(p.jour, p.mois))
        .sort((a, b) => daysUntil(a.jour, a.mois) - daysUntil(b.jour, b.mois)),
    [personnes],
  );

  const totalUpcomingPages = Math.max(1, Math.ceil(allUpcoming.length / UPCOMING_PAGE_SIZE));
  const safePage = Math.min(upcomingPage, totalUpcomingPages);
  const upcoming = allUpcoming.slice(
    (safePage - 1) * UPCOMING_PAGE_SIZE,
    safePage * UPCOMING_PAGE_SIZE,
  );

  const weekCount = personnes.filter((p) => {
    const d = daysUntil(p.jour, p.mois);
    return d >= 0 && d <= 7;
  }).length;
  const readyCount = personnes.filter(
    (p) => p.statut === 'pret' || p.statut === 'programme' || p.statut === 'envoye',
  ).length;
  const scheduledCount = personnes.filter(
    (p) => p.statut === 'programme' && !!p.envoiProgramme?.actif,
  ).length;
  const waConnecte = !!whatsapp?.connecte;

  const amisProches = [...amis]
    .sort((a, b) => daysUntil(a.jour, a.mois) - daysUntil(b.jour, b.mois))
    .slice(0, 3);

  const dateLabel = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const hello = user?.prenom ? `Bonjour ${user.prenom}` : 'Bonjour';
  const calendrierVide = allUpcoming.length === 0 && today.length === 0;

  useEffect(() => {
    if (today.length === 0) return;
    const t = setTimeout(() => setConfettiCount((c) => c + 1), 420);
    return () => clearTimeout(t);
  }, [today.length]);

  const handleToggleFav = (p: Personne) => {
    toggleFavori(p.id);
    showToast(
      p.favori ? `${p.prenom} retiré des favoris` : `${p.prenom} ajouté aux favoris`,
      { icon: 'star', tone: 'gold' },
    );
  };

  return (
    <Screen tabSafe>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <FadeIn delay={0}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <AppIcon
                  name={today.length > 0 ? 'cake' : 'calendar'}
                  size={13}
                  color={today.length > 0 ? theme.primary : theme.textSecondary}
                />
                <Text
                  style={[
                    styles.date,
                    {
                      color: today.length > 0 ? theme.primary : theme.textSecondary,
                      fontFamily: Fonts.semibold,
                    },
                  ]}>
                  {dateLabel}
                </Text>
              </View>
              <Text style={[styles.hello, { color: theme.text, fontFamily: Fonts.extraBold }]}>
                {hello}
              </Text>
            </View>
            <BoutonProfil />
          </View>
        </FadeIn>

        <FadeIn delay={60}>
          <View
            style={[
              styles.statsStrip,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <Pressable
              onPress={() => {
                if (today.length > 0) {
                  setConfettiCount((c) => c + 1);
                  showToast(`${today.length} anniversaire à fêter aujourd’hui !`, {
                    icon: 'cake',
                    tone: 'primary',
                  });
                } else {
                  router.push('/calendrier');
                }
              }}
              style={({ pressed }) => [styles.statCell, pressed && { opacity: 0.7 }]}>
              <View style={[styles.statIconWrap, { backgroundColor: theme.primarySoft }]}>
                <AppIcon name="cake" size={14} color={theme.primary} />
              </View>
              <Text
                style={[
                  styles.statValue,
                  { color: today.length > 0 ? theme.primary : theme.text, fontFamily: Fonts.bold },
                ]}>
                {today.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
                Aujourd’hui
              </Text>
            </Pressable>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <Pressable
              onPress={() => router.push('/personnes')}
              style={({ pressed }) => [styles.statCell, pressed && { opacity: 0.7 }]}>
              <View style={[styles.statIconWrap, { backgroundColor: theme.goldSoft }]}>
                <AppIcon name="calendar" size={14} color={theme.accentGold} />
              </View>
              <Text
                style={[
                  styles.statValue,
                  { color: weekCount > 0 ? theme.accentGold : theme.text, fontFamily: Fonts.bold },
                ]}>
                {weekCount}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
                7 prochains j.
              </Text>
            </Pressable>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <Pressable
              onPress={() => router.push('/assistant')}
              style={({ pressed }) => [styles.statCell, pressed && { opacity: 0.7 }]}>
              <View style={[styles.statIconWrap, { backgroundColor: theme.successSoft }]}>
                <AppIcon name="check" size={14} color={theme.success} />
              </View>
              <Text style={[styles.statValue, { color: theme.text, fontFamily: Fonts.bold }]}>
                {readyCount}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
                Vœux prêts
              </Text>
            </Pressable>
          </View>
        </FadeIn>

        <FadeIn delay={95}>
          <Pressable
            onPress={() => setShowWhatsAppModal(true)}
            style={({ pressed }) => [
              styles.waStrip,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: waConnecte ? `${theme.success}40` : theme.border,
              },
              pressed && { opacity: 0.85 },
            ]}>
            <View
              style={[
                styles.waIconBox,
                {
                  backgroundColor: waConnecte ? theme.successSoft : theme.primarySoft,
                },
              ]}>
              <AppIcon
                name={waConnecte ? 'send' : 'message'}
                size={14}
                color={waConnecte ? theme.success : theme.primary}
              />
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
              <Text
                numberOfLines={1}
                style={[styles.waTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                {waConnecte ? 'WhatsApp connecté · Envoi auto jour J' : 'Connecter votre WhatsApp'}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.waSub, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                {waConnecte
                  ? `${scheduledCount} envoi${scheduledCount > 1 ? 's' : ''} programmé${scheduledCount > 1 ? 's' : ''} · ${whatsapp?.numero}`
                  : 'Envoyez automatiquement vos vœux dans vos groupes et chats'}
              </Text>
            </View>
            <AppIcon name="chevron-right" size={15} color={theme.textTertiary} />
          </Pressable>
        </FadeIn>

        {today.map((p, idx) => (
          <FadeIn key={p.id} delay={120 + idx * 50}>
            <CarteAnniversaireDuJour
              personne={p}
              onPrepare={() => router.push(`/message/${p.id}`)}
              onCelebrate={() => setConfettiCount((c) => c + 1)}
              onSimulateSend={() => setSimPersonne(p)}
            />
          </FadeIn>
        ))}

        <FadeIn delay={170}>
          <View style={styles.actions}>
            <BoutonPrincipal
              label="Ouvrir le studio de vœux"
              iconNode={<AppIcon name="message" size={15} color={theme.text} />}
              variant="secondary"
              onPress={() => router.push('/assistant')}
              style={{ flex: 1 }}
            />
          </View>
        </FadeIn>

        <FadeIn delay={210} style={styles.sectionBlock}>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
              Prochains anniversaires
            </Text>
            {allUpcoming.length > 0 ? (
              <Pressable onPress={() => router.push('/personnes')} hitSlop={8}>
                <Text style={[styles.sectionLink, { color: theme.textSecondary, fontFamily: Fonts.semibold }]}>
                  Tout voir ({allUpcoming.length})
                </Text>
              </Pressable>
            ) : null}
          </View>

          {calendrierVide ? (
            <EmptyState
              icon="calendar"
              title="Aucune date enregistrée"
              subtitle="Ajoutez vos premiers proches pour suivre leurs anniversaires et préparer vos vœux."
              actionLabel="Ajouter une personne"
              onAction={() => router.push('/ajouter')}
              secondaryLabel="Charger des exemples"
              onSecondary={chargerExemples}
            />
          ) : (
            <View style={styles.upcoming}>
              {upcoming.map((p, i) => (
                <FadeIn key={`${safePage}-${p.id}`} delay={i * 35}>
                  <CartePersonne
                    personne={p}
                    onPress={() => router.push(`/personne/${p.id}`)}
                    onToggleFavori={() => handleToggleFav(p)}
                    onSimulateSend={() => setSimPersonne(p)}
                  />
                </FadeIn>
              ))}
              <Pagination
                page={safePage}
                totalPages={totalUpcomingPages}
                totalItems={allUpcoming.length}
                pageSize={UPCOMING_PAGE_SIZE}
                itemLabel="proches"
                onChange={(next) => setUpcomingPage(next)}
              />
            </View>
          )}
        </FadeIn>

        <View style={styles.sectionBlock}>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
              Cercle & réseau
            </Text>
            <Pressable onPress={() => router.push('/reseau' as never)} hitSlop={8}>
              <Text style={[styles.sectionLink, { color: theme.textSecondary, fontFamily: Fonts.semibold }]}>
                Ouvrir
              </Text>
            </Pressable>
          </View>

          <View
            style={[
              styles.networkPanel,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <Pressable
              onPress={() => router.push('/reseau' as never)}
              style={[styles.networkHeader, { borderBottomColor: theme.border }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.networkTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                  {demandesCount > 0
                    ? `${demandesCount} invitation${demandesCount > 1 ? 's' : ''} en attente`
                    : `${amis.length} ami${amis.length > 1 ? 's' : ''} connecté${amis.length > 1 ? 's' : ''}`}
                </Text>
                <Text style={{ color: theme.textSecondary, fontSize: 12.5, fontFamily: Fonts.regular }}>
                  {amis.length} ami{amis.length > 1 ? 's' : ''} · Matchs par date de naissance actifs
                </Text>
              </View>
              <AppIcon name="chevron-right" size={16} color={theme.textTertiary} />
            </Pressable>

            {amisProches.length > 0 ? (
              <View style={styles.amisList}>
                {amisProches.map((u, idx) => (
                  <Pressable
                    key={u.id}
                    onPress={() => router.push('/reseau' as never)}
                    style={[
                      styles.amiRow,
                      idx < amisProches.length - 1 && {
                        borderBottomWidth: 1,
                        borderBottomColor: theme.border,
                      },
                    ]}>
                    <AvatarPersonne prenom={u.prenom} nom={u.nom} photoUri={u.photoUri} size={34} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text
                        numberOfLines={1}
                        style={{ color: theme.text, fontSize: 14, fontFamily: Fonts.semibold }}>
                        {u.prenom} {u.nom}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={{ color: theme.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
                        {formatDateAnniv(u.jour, u.mois)} · {u.ville}
                      </Text>
                    </View>
                    <Text
                      style={{
                        color: theme.textSecondary,
                        fontSize: 12,
                        fontFamily: Fonts.medium,
                        fontVariant: ['tabular-nums'],
                      }}>
                      {labelCountdown(daysUntil(u.jour, u.mois))}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>

      <ModalConnexionWhatsApp
        visible={showWhatsAppModal}
        onClose={() => setShowWhatsAppModal(false)}
      />
      <ModalSimulationWhatsApp
        visible={!!simPersonne}
        personne={simPersonne}
        onClose={() => setSimPersonne(null)}
        onMarkSent={(id) => {
          setStatut(id, 'envoye');
          setConfettiCount((c) => c + 1);
        }}
      />
      <ConfettisBurst trigger={confettiCount} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 11,
    paddingBottom: 78,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  date: {
    fontSize: 13,
    textTransform: 'capitalize',
  },
  hello: {
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.6,
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingVertical: 11,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statIconWrap: {
    width: 24,
    height: 24,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 19,
    lineHeight: 23,
    letterSpacing: -0.4,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 11.5,
  },
  statDivider: {
    width: 1,
    height: 40,
  },
  waStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  waIconBox: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waTitle: { fontSize: 13.5 },
  waSub: { fontSize: 12, fontVariant: ['tabular-nums'] },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  sectionBlock: {
    gap: 8,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 15.5,
    letterSpacing: -0.2,
  },
  sectionLink: {
    fontSize: 12.5,
  },
  upcoming: {
    gap: 7,
  },
  networkPanel: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  networkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 10,
  },
  networkTitle: {
    fontSize: 14,
  },
  amisList: {
    paddingHorizontal: Spacing.three,
  },
  amiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
  },
});

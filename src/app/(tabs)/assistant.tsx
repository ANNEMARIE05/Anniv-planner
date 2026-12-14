import { router } from 'expo-router';
import { type ComponentRef, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { AppIcon } from '@/components/ui/app-icon';
import { AvatarPersonne } from '@/components/ui/avatar-personne';
import { BadgeStatut } from '@/components/ui/badge-statut';
import { EmptyState } from '@/components/ui/empty-state';
import { FadeIn } from '@/components/ui/fade-in';
import { ModalSimulationWhatsApp } from '@/components/ui/modal-simulation-whatsapp';
import { Pagination } from '@/components/ui/pagination';
import { PastilleQuota } from '@/components/ui/pastille-quota';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  daysUntil,
  formatDateAnniv,
  labelCountdown,
  labelDestination,
  labelsStyles,
} from '@/lib/labels';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import type { Personne } from '@/types/anniversaire';

type StatutTab = 'tous' | 'a_preparer' | 'programme' | 'pret' | 'envoye';

const PAGE_SIZE = 4;

export default function AssistantScreen() {
  const theme = useTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const personnes = useAnniversaireStore((s) => s.personnes);
  const setStatut = useAnniversaireStore((s) => s.setStatut);
  const [filter, setFilter] = useState<StatutTab>('tous');
  const [page, setPage] = useState(1);
  const [simPersonne, setSimPersonne] = useState<Personne | null>(null);

  const sorted = useMemo(
    () => [...personnes].sort((a, b) => daysUntil(a.jour, a.mois) - daysUntil(b.jour, b.mois)),
    [personnes],
  );

  const counts = useMemo(
    () => ({
      tous: sorted.length,
      a_preparer: sorted.filter((p) => p.statut === 'a_preparer').length,
      programme: sorted.filter((p) => p.statut === 'programme').length,
      pret: sorted.filter((p) => p.statut === 'pret').length,
      envoye: sorted.filter((p) => p.statut === 'envoye').length,
    }),
    [sorted],
  );

  const list = useMemo(
    () => (filter === 'tous' ? sorted : sorted.filter((p) => p.statut === filter)),
    [sorted, filter],
  );

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = list.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const tabs: { id: StatutTab; label: string; count: number }[] = [
    { id: 'tous', label: 'Tous', count: counts.tous },
    { id: 'programme', label: 'Programmés', count: counts.programme },
    { id: 'a_preparer', label: 'À faire', count: counts.a_preparer },
    { id: 'pret', label: 'Prêts', count: counts.pret },
    { id: 'envoye', label: 'Envoyés', count: counts.envoye },
  ];

  const handleFilter = (id: StatutTab) => {
    setFilter(id);
    setPage(1);
  };

  const handlePageChange = (next: number) => {
    setPage(next);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <Screen
      title="Studio de vœux"
      subtitle="Rédigez, personnalisez et simulez vos envois WhatsApp."
      tabSafe>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <PastilleQuota />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}>
          {tabs.map((t) => {
            const active = filter === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => handleFilter(t.id)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? theme.primary : theme.backgroundElement,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}>
                <Text
                  numberOfLines={1}
                  style={{
                    color: active ? theme.primaryText : theme.textSecondary,
                    fontFamily: active ? Fonts.semibold : Fonts.medium,
                    fontSize: 12.5,
                    fontVariant: ['tabular-nums'],
                  }}>
                  {t.label} ({t.count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {list.length === 0 ? (
          <EmptyState
            icon="message"
            title={personnes.length === 0 ? 'Personne à qui écrire' : 'Aucun vœu dans cet onglet'}
            subtitle={
              personnes.length === 0
                ? 'Ajoutez d’abord une date pour préparer vos messages et cartes.'
                : 'Changez de filtre pour voir vos autres anniversaires.'
            }
            actionLabel={personnes.length === 0 ? 'Ajouter une date' : 'Afficher tous les vœux'}
            onAction={() =>
              personnes.length === 0 ? router.push('/ajouter') : handleFilter('tous')
            }
          />
        ) : (
          <View style={styles.cards}>
            {paginated.map((p, idx) => {
              const days = daysUntil(p.jour, p.mois);
              const scheduled = p.statut === 'programme' && !!p.envoiProgramme?.actif;
              const isWhatsApp =
                p.destination === 'groupe_whatsapp' ||
                p.destination === 'whatsapp_prive' ||
                p.envoiProgramme?.canal === 'groupe_whatsapp' ||
                p.envoiProgramme?.canal === 'whatsapp_prive';

              const ctaText =
                p.statut === 'envoye'
                  ? 'Revoir'
                  : scheduled
                    ? 'Modifier'
                    : p.statut === 'pret'
                      ? 'Programmer'
                      : 'Préparer';

              return (
                <FadeIn key={`${filter}-${safePage}-${p.id}`} delay={idx * 35}>
                  <View
                    style={[
                      styles.card,
                      { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                    ]}>
                    <Pressable
                      onPress={() => router.push(`/personne/${p.id}`)}
                      style={styles.cardTop}>
                      <AvatarPersonne prenom={p.prenom} nom={p.nom} photoUri={p.photoUri} size={40} />
                      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                        <Text
                          numberOfLines={1}
                          style={{ color: theme.text, fontFamily: Fonts.semibold, fontSize: 14.5 }}>
                          {p.prenom} {p.nom}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={{ color: theme.textSecondary, fontFamily: Fonts.regular, fontSize: 12.5 }}>
                          {formatDateAnniv(p.jour, p.mois)} · {labelCountdown(days)}
                        </Text>
                      </View>
                      <BadgeStatut statut={p.statut} />
                    </Pressable>

                    {scheduled && p.envoiProgramme ? (
                      <Pressable
                        onPress={() => setSimPersonne(p)}
                        style={({ pressed }) => [
                          styles.scheduledRow,
                          {
                            backgroundColor: p.envoiProgramme?.envoiAutomatique
                              ? theme.successSoft
                              : theme.goldSoft,
                            borderColor: p.envoiProgramme?.envoiAutomatique
                              ? `${theme.success}40`
                              : `${theme.accentGold}45`,
                            opacity: pressed ? 0.82 : 1,
                          },
                        ]}>
                        <AppIcon
                          name={p.envoiProgramme.envoiAutomatique ? 'send' : 'clock'}
                          size={13}
                          color={p.envoiProgramme.envoiAutomatique ? theme.success : theme.accentGold}
                        />
                        <Text
                          numberOfLines={1}
                          style={{
                            color: theme.text,
                            fontFamily: Fonts.medium,
                            fontSize: 12,
                            flex: 1,
                            fontVariant: ['tabular-nums'],
                          }}>
                          {p.envoiProgramme.envoiAutomatique ? 'Envoi auto' : 'Programmé'} ·{' '}
                          {p.envoiProgramme.heure} ·{' '}
                          {p.envoiProgramme.whatsappChatNom
                            ? p.envoiProgramme.whatsappChatType === 'groupe'
                              ? `Groupe « ${p.envoiProgramme.whatsappChatNom} »`
                              : p.envoiProgramme.whatsappChatNom
                            : labelDestination(p.envoiProgramme.canal)}
                        </Text>
                      </Pressable>
                    ) : null}

                    {p.messageActuel ? (
                      <View
                        style={[
                          styles.quoteBox,
                          { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                        ]}>
                        <Text
                          numberOfLines={2}
                          style={{
                            color: theme.textSecondary,
                            fontFamily: Fonts.regular,
                            fontSize: 13,
                            lineHeight: 18,
                          }}>
                          {p.messageActuel.replace(/\n/g, ' ')}
                        </Text>
                      </View>
                    ) : null}

                    <View style={[styles.cardFooter, { borderTopColor: theme.border }]}>
                      <Text
                        numberOfLines={1}
                        style={{
                          color: theme.textTertiary,
                          fontFamily: Fonts.medium,
                          fontSize: 12,
                          flex: 1,
                        }}>
                        {labelDestination(p.destination)}
                        {p.styles.length > 0 ? ` · ${labelsStyles(p.styles)}` : ''}
                      </Text>

                      <View style={styles.footerBtns}>
                        {isWhatsApp ? (
                          <Pressable
                            onPress={() => setSimPersonne(p)}
                            style={[
                              styles.simBtn,
                              {
                                backgroundColor: theme.successSoft,
                                borderColor: `${theme.success}40`,
                              },
                            ]}>
                            <AppIcon name="send" size={12} color={theme.success} />
                            <Text
                              style={{
                                color: theme.success,
                                fontFamily: Fonts.semibold,
                                fontSize: 12,
                              }}>
                              Simuler
                            </Text>
                          </Pressable>
                        ) : null}

                        <Pressable
                          onPress={() => router.push(`/message/${p.id}`)}
                          style={[
                            styles.openBtn,
                            {
                              backgroundColor:
                                p.statut === 'a_preparer' ? theme.primary : theme.surfaceMuted,
                              borderColor: p.statut === 'a_preparer' ? theme.primary : theme.border,
                            },
                          ]}>
                          <Text
                            style={{
                              color: p.statut === 'a_preparer' ? theme.primaryText : theme.text,
                              fontFamily: Fonts.semibold,
                              fontSize: 12,
                            }}>
                            {ctaText}
                          </Text>
                          <AppIcon
                            name="chevron-right"
                            size={13}
                            color={p.statut === 'a_preparer' ? theme.primaryText : theme.text}
                          />
                        </Pressable>
                      </View>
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
              itemLabel="vœux"
              onChange={handlePageChange}
            />
          </View>
        )}
      </ScrollView>

      <ModalSimulationWhatsApp
        visible={!!simPersonne}
        personne={simPersonne}
        onClose={() => setSimPersonne(null)}
        onMarkSent={(id) => setStatut(id, 'envoye')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 10, paddingBottom: 78 },
  filterRow: {
    gap: 6,
    paddingVertical: 1,
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  cards: { gap: 8 },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.three,
    paddingTop: 11,
    paddingBottom: 9,
  },
  scheduledRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginHorizontal: Spacing.three,
    marginBottom: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  quoteBox: {
    marginHorizontal: Spacing.three,
    marginBottom: 9,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  footerBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  simBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  openBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
});

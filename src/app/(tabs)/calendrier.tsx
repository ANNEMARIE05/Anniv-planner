import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { AppIcon } from '@/components/ui/app-icon';
import { AvatarPersonne } from '@/components/ui/avatar-personne';
import { EmptyState } from '@/components/ui/empty-state';
import { FadeIn } from '@/components/ui/fade-in';
import { ModalSimulationWhatsApp } from '@/components/ui/modal-simulation-whatsapp';
import { Pagination } from '@/components/ui/pagination';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDateAnniv, labelRelation, monthLabel, statutLabel } from '@/lib/labels';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import type { Personne } from '@/types/anniversaire';

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'] as const;
const PAGE_SIZE = 4;

export default function CalendrierScreen() {
  const theme = useTheme();
  const personnes = useAnniversaireStore((s) => s.personnes);
  const setStatut = useAnniversaireStore((s) => s.setStatut);
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [simPersonne, setSimPersonne] = useState<Personne | null>(null);

  const daysInMonth = new Date(year, month, 0).getDate();
  const startWeekday = (new Date(year, month - 1, 1).getDay() + 6) % 7;

  const byDay = useMemo(() => {
    const map = new Map<number, typeof personnes>();
    personnes.forEach((p) => {
      if (p.mois === month) {
        const list = map.get(p.jour) ?? [];
        list.push(p);
        map.set(p.jour, list);
      }
    });
    return map;
  }, [personnes, month]);

  const selected = selectedDay ? byDay.get(selectedDay) ?? [] : [];
  const duMois = useMemo(
    () =>
      personnes
        .filter((p) => p.mois === month)
        .sort((a, b) => a.jour - b.jour),
    [personnes, month],
  );

  const isCurrentMonth = month === now.getMonth() + 1 && year === now.getFullYear();

  const prev = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
    setSelectedDay(null);
    setPage(1);
  };

  const next = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
    setSelectedDay(null);
    setPage(1);
  };

  const resetToday = () => {
    setMonth(now.getMonth() + 1);
    setYear(now.getFullYear());
    setSelectedDay(null);
    setPage(1);
  };

  const activeList = selectedDay ? selected : duMois;
  const totalPages = Math.max(1, Math.ceil(activeList.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedList = activeList.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const listHeading = selectedDay
    ? `${selectedDay} ${monthLabel(month)}`
    : duMois.length > 0
      ? `${duMois.length} anniversaire${duMois.length > 1 ? 's' : ''} en ${monthLabel(month)}`
      : `Aucun anniversaire en ${monthLabel(month)}`;

  return (
    <Screen
      title="Calendrier"
      subtitle="Vue mensuelle des dates enregistrées."
      tabSafe
      right={
        !isCurrentMonth || selectedDay != null ? (
          <Pressable
            onPress={resetToday}
            style={[
              styles.todayBtn,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <Text style={{ color: theme.text, fontFamily: Fonts.semibold, fontSize: 12.5 }}>
              Aujourd’hui
            </Text>
          </Pressable>
        ) : undefined
      }>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <FadeIn delay={0}>
          <View
            style={[
              styles.calendar,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
          <View style={[styles.nav, { borderBottomColor: theme.border }]}>
            <Pressable
              onPress={prev}
              accessibilityLabel="Mois précédent"
              style={[styles.navBtn, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
              <AppIcon name="chevron-left" size={17} color={theme.text} />
            </Pressable>
            <Text style={[styles.month, { color: theme.text, fontFamily: Fonts.bold }]}>
              {monthLabel(month)} {year}
            </Text>
            <Pressable
              onPress={next}
              accessibilityLabel="Mois suivant"
              style={[styles.navBtn, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
              <AppIcon name="chevron-right" size={17} color={theme.text} />
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((d) => (
              <Text
                key={d}
                style={[styles.weekDay, { color: theme.textTertiary, fontFamily: Fonts.semibold }]}>
                {d}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {Array.from({ length: startWeekday }).map((_, i) => (
              <View key={`e-${i}`} style={styles.cellSlot}>
                <View style={styles.cell} />
              </View>
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const has = byDay.has(day);
              const active = selectedDay === day;
              const isToday =
                day === now.getDate() && month === now.getMonth() + 1 && year === now.getFullYear();

              return (
                <View key={day} style={styles.cellSlot}>
                  <Pressable
                    onPress={() => setSelectedDay(active ? null : day)}
                    style={[
                      styles.cell,
                      active && { backgroundColor: theme.primary },
                      !active && has && { backgroundColor: theme.primarySoft },
                      !active && isToday && {
                        borderColor: theme.primary,
                        borderWidth: 1.25,
                      },
                    ]}>
                    <Text
                      style={{
                        color: active ? theme.primaryText : has ? theme.primary : theme.textSecondary,
                        fontFamily: active || has || isToday ? Fonts.bold : Fonts.regular,
                        fontSize: 13.5,
                        fontVariant: ['tabular-nums'],
                      }}>
                      {day}
                    </Text>
                    {has ? (
                      <AppIcon
                        name="cake"
                        size={11}
                        color={active ? theme.primaryText : theme.primary}
                        strokeWidth={2.1}
                      />
                    ) : (
                      <View style={styles.markerSpacer} />
                    )}
                  </Pressable>
                </View>
              );
            })}
          </View>

          {duMois.length > 0 ? (
            <View
              style={[
                styles.monthBanner,
                { backgroundColor: theme.goldSoft, borderColor: `${theme.accentGold}45` },
              ]}>
              <AppIcon name="cake" size={14} color={theme.accentGold} />
              <Text style={[styles.monthBannerText, { color: theme.text, fontFamily: Fonts.medium }]}>
                {duMois.length} fête{duMois.length > 1 ? 's' : ''} à célébrer en {monthLabel(month)}
              </Text>
            </View>
          ) : null}
        </View>
        </FadeIn>

        <FadeIn delay={90} style={styles.listSection}>
          <View style={styles.listHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Fonts.bold }]}>
              {listHeading}
            </Text>
            {selectedDay ? (
              <Pressable onPress={() => setSelectedDay(null)} hitSlop={8}>
                <Text style={{ color: theme.textSecondary, fontSize: 13, fontFamily: Fonts.semibold }}>
                  Voir le mois
                </Text>
              </Pressable>
            ) : null}
          </View>

          {personnes.length === 0 ? (
            <EmptyState
              icon="calendar"
              title="Aucun anniversaire"
              subtitle="Ajoutez une personne pour voir ses dates apparaître ici chaque année."
              actionLabel="Ajouter une personne"
              onAction={() => router.push('/ajouter')}
            />
          ) : activeList.length === 0 ? (
            <View
              style={[
                styles.emptyInline,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <Text style={{ color: theme.textSecondary, fontSize: 13.5, fontFamily: Fonts.regular }}>
                {selectedDay
                  ? 'Aucun anniversaire prévu ce jour-là.'
                  : 'Aucune date enregistrée pour ce mois. Naviguez vers un autre mois ou sélectionnez un jour marqué.'}
              </Text>
            </View>
          ) : (
            <View style={styles.rows}>
              {paginatedList.map((p, idx) => (
                <FadeIn key={`${month}-${selectedDay ?? 'all'}-${safePage}-${p.id}`} delay={idx * 35}>
                  <Pressable
                    onPress={() => router.push(`/personne/${p.id}`)}
                    style={[
                      styles.personCard,
                      { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                    ]}>
                    <AvatarPersonne prenom={p.prenom} nom={p.nom} photoUri={p.photoUri} size={40} />
                    <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
                      <Text
                        numberOfLines={1}
                        style={{ color: theme.text, fontFamily: Fonts.semibold, fontSize: 14.5 }}>
                        {p.prenom} {p.nom}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={{ color: theme.textSecondary, fontFamily: Fonts.regular, fontSize: 12.5 }}>
                        {formatDateAnniv(p.jour, p.mois)} ·{' '}
                        {labelRelation(p.relation, p.relationPersonnalisee)} · {statutLabel(p.statut)}
                      </Text>
                    </View>
                    {p.statut === 'programme' && p.envoiProgramme?.actif ? (
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          setSimPersonne(p);
                        }}
                        accessibilityLabel="Simuler l’envoi WhatsApp"
                        style={[
                          styles.simShortcut,
                          { backgroundColor: theme.successSoft, borderColor: `${theme.success}40` },
                        ]}>
                        <AppIcon name="send" size={12} color={theme.success} />
                      </Pressable>
                    ) : null}
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        router.push(`/message/${p.id}`);
                      }}
                      style={[
                        styles.wishShortcut,
                        { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                      ]}>
                      <Text style={{ color: theme.text, fontFamily: Fonts.semibold, fontSize: 12 }}>
                        Vœu
                      </Text>
                    </Pressable>
                  </Pressable>
                </FadeIn>
              ))}

              <Pagination
                page={safePage}
                totalPages={totalPages}
                totalItems={activeList.length}
                pageSize={PAGE_SIZE}
                itemLabel="dates"
                onChange={setPage}
              />
            </View>
          )}
        </FadeIn>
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
  content: { gap: 11, paddingBottom: 78 },
  todayBtn: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  calendar: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 10,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  month: {
    fontSize: 16,
    textTransform: 'capitalize',
    letterSpacing: -0.2,
  },
  weekRow: { flexDirection: 'row', paddingTop: 2 },
  weekDay: { width: `${100 / 7}%`, textAlign: 'center', fontSize: 11.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -3 },
  cellSlot: {
    width: `${100 / 7}%`,
    padding: 3.5,
  },
  cell: {
    width: '100%',
    aspectRatio: 0.96,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
    gap: 3,
  },
  marker: {
    width: 14,
    height: 2,
    borderRadius: 1,
  },
  markerSpacer: {
    height: 11,
  },
  monthBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginTop: 2,
  },
  monthBannerText: {
    fontSize: 12.5,
  },
  listSection: {
    gap: 8,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 15.5,
    letterSpacing: -0.2,
  },
  emptyInline: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three,
  },
  rows: {
    gap: 7,
  },
  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  simShortcut: {
    width: 30,
    height: 30,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wishShortcut: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
});

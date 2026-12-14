import { router } from 'expo-router';
import { type ComponentRef, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { AppIcon } from '@/components/ui/app-icon';
import { CartePersonne } from '@/components/ui/carte-personne';
import { ChampTexte } from '@/components/ui/champ-texte';
import { EmptyState } from '@/components/ui/empty-state';
import { FadeIn } from '@/components/ui/fade-in';
import { ModalSimulationWhatsApp } from '@/components/ui/modal-simulation-whatsapp';
import { Pagination } from '@/components/ui/pagination';
import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, isSameDay, labelRelation } from '@/lib/labels';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import { useToastStore } from '@/store/toast-store';
import type { Personne } from '@/types/anniversaire';

const FILTERS = [
  { id: 'tous', label: 'Tous' },
  { id: 'aujourd_hui', label: "Aujourd'hui" },
  { id: 'semaine', label: '7 jours' },
  { id: 'mois', label: 'Ce mois' },
  { id: 'favoris', label: 'Favoris' },
  { id: 'famille', label: 'Famille' },
  { id: 'amis', label: 'Amis' },
  { id: 'travail', label: 'Travail' },
  { id: 'communaute', label: 'Communauté' },
] as const;

const PAGE_SIZE = 5;

export default function PersonnesScreen() {
  const theme = useTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const personnes = useAnniversaireStore((s) => s.personnes);
  const toggleFavori = useAnniversaireStore((s) => s.toggleFavori);
  const setStatut = useAnniversaireStore((s) => s.setStatut);
  const showToast = useToastStore((s) => s.show);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('tous');
  const [page, setPage] = useState(1);
  const [simPersonne, setSimPersonne] = useState<Personne | null>(null);

  const favorisCount = useMemo(() => personnes.filter((p) => p.favori).length, [personnes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...personnes]
      .filter((p) => {
        if (q) {
          const hay = `${p.prenom} ${p.nom} ${labelRelation(p.relation, p.relationPersonnalisee)}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        const d = daysUntil(p.jour, p.mois);
        switch (filter) {
          case 'favoris':
            return p.favori;
          case 'aujourd_hui':
            return isSameDay(p.jour, p.mois);
          case 'semaine':
            return d <= 7;
          case 'mois':
            return p.mois === new Date().getMonth() + 1;
          case 'famille':
            return p.relation === 'famille';
          case 'amis':
            return p.relation === 'ami_proche' || p.relation === 'connaissance' || p.relation === 'partenaire';
          case 'travail':
            return p.relation === 'collegue' || p.relation === 'responsable';
          case 'communaute':
            return p.relation === 'communaute_chretienne' || p.relation === 'groupe';
          default:
            return true;
        }
      })
      .sort((a, b) => daysUntil(a.jour, a.mois) - daysUntil(b.jour, b.mois));
  }, [personnes, query, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleChangeFilter = (next: (typeof FILTERS)[number]['id']) => {
    setFilter(next);
    setPage(1);
  };

  const handleChangeQuery = (text: string) => {
    setQuery(text);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <Screen
      title="Proches"
      subtitle={`${personnes.length} date${personnes.length > 1 ? 's' : ''} suivie${personnes.length > 1 ? 's' : ''} · ${favorisCount} favori${favorisCount > 1 ? 's' : ''}`}
      tabSafe
      showProfile={false}>
      <View style={styles.controls}>
        <ChampTexte
          placeholder="Rechercher un nom ou une relation"
          value={query}
          onChangeText={handleChangeQuery}
          leftIcon={<AppIcon name="search" size={16} color={theme.textTertiary} />}
          rightElement={
            query.length > 0 ? (
              <Pressable onPress={() => handleChangeQuery('')} hitSlop={8}>
                <AppIcon name="x" size={15} color={theme.textSecondary} />
              </Pressable>
            ) : undefined
          }
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          style={styles.chipsScroll}>
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <Pressable
                key={f.id}
                onPress={() => handleChangeFilter(f.id)}
                style={[
                  styles.chip,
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
                  }}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        style={styles.listScroll}>
        {filtered.length === 0 ? (
          personnes.length === 0 ? (
            <EmptyState
              icon="users"
              title="Votre carnet est vide"
              subtitle="Chaque proche ajouté apparaît ici, dans le calendrier et dans le studio de vœux."
              actionLabel="Ajouter une personne"
              onAction={() => router.push('/ajouter')}
            />
          ) : (
            <EmptyState
              icon="search"
              title="Aucun résultat"
              subtitle="Aucun proche ne correspond à ce filtre ou à cette recherche."
              actionLabel="Réinitialiser les filtres"
              onAction={() => {
                setQuery('');
                setFilter('tous');
                setPage(1);
              }}
            />
          )
        ) : (
          <>
            {paginated.map((p, idx) => (
              <FadeIn key={`${filter}-${safePage}-${p.id}`} delay={idx * 35}>
                <CartePersonne
                  personne={p}
                  onPress={() => router.push(`/personne/${p.id}`)}
                  onToggleFavori={() => {
                    toggleFavori(p.id);
                    showToast(
                      p.favori ? `${p.prenom} retiré des favoris` : `${p.prenom} ajouté aux favoris`,
                      { icon: 'star', tone: 'gold' },
                    );
                  }}
                  onSimulateSend={() => setSimPersonne(p)}
                />
              </FadeIn>
            ))}

            <Pagination
              page={safePage}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              itemLabel="proches"
              onChange={handlePageChange}
            />
          </>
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
  controls: {
    gap: 8,
    marginBottom: 10,
  },
  chipsScroll: { flexGrow: 0 },
  chips: { alignItems: 'center', gap: 6, paddingRight: 8 },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listScroll: { flex: 1 },
  list: { gap: 7, paddingBottom: 78, flexGrow: 1 },
});

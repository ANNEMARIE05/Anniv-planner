import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { MOCK_PERSONNES } from '@/data/mock-personnes';
import type { GuideId } from '@/lib/guides';
import { STORAGE_APP } from '@/lib/brand';
import { uid } from '@/lib/labels';
import {
  CREDITS_GRATUITS_PAR_JOUR,
  CREDITS_PAR_PACK,
  FONDS_PAR_PACK,
  cartesRestantes,
  peutGenererCarte,
  quotaDuJour,
  type QuotaCartesJour,
} from '@/lib/quota-cartes';
import { safeStorage } from '@/lib/safe-storage';
import type {
  EnvoiProgramme,
  MessageGenere,
  MessageStatut,
  Personne,
  PersonneDraft,
  Preferences,
  WhatsAppConnexion,
} from '@/types/anniversaire';

type AnniversaireState = {
  hydrated: boolean;
  onboardingDone: boolean;
  onboardingVersion: number;
  personnes: Personne[];
  preferences: Preferences;
  guidesVus: Partial<Record<GuideId, boolean>>;
  setHydrated: (v: boolean) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  marquerGuideVu: (id: GuideId) => void;
  chargerExemples: () => void;
  addPersonne: (draft: PersonneDraft) => string;
  updatePersonne: (id: string, patch: Partial<Personne>) => void;
  removePersonne: (id: string) => void;
  toggleFavori: (id: string) => void;
  setMessage: (id: string, messages: MessageGenere[], actuel?: string) => void;
  setStatut: (id: string, statut: MessageStatut) => void;
  programmerEnvoi: (id: string, config: Omit<EnvoiProgramme, 'actif' | 'programmeLe'>) => void;
  annulerEnvoiProgramme: (id: string) => void;
  connecterWhatsApp: (numero: string, appareil?: string) => void;
  deconnecterWhatsApp: () => void;
  toggleEnvoiAutoWhatsApp: (actif: boolean) => void;
  updatePreferences: (patch: Partial<Preferences>) => void;
  getQuotaCartes: () => QuotaCartesJour;
  cartesRestantesAujourdhui: () => number;
  peutGenererCarteAujourdhui: () => boolean;
  consommerCarte: () => boolean;
  acheterPackCartes: () => void;
  acheterFondPerso: () => void;
  ajouterFondPersoUri: (uri: string) => void;
  clearData: () => void;
  exportData: () => string;
};

const defaultWhatsApp: WhatsAppConnexion = {
  connecte: true,
  numero: '+33 6 12 48 90 34',
  appareil: 'WhatsApp · iPhone de Camille',
  envoiAutoActif: true,
  connecteLe: '2026-12-01T09:00:00.000Z',
};

const defaultPreferences: Preferences = {
  notificationsActivees: true,
  heureDefaut: '09:00',
  tonPrefere: 'amical',
  longueurPreferee: 'moyen',
  emojis: false,
  theme: 'clair',
  accentPalette: 'corail',
  whatsapp: defaultWhatsApp,
};

const defaultGuidesVus: Partial<Record<GuideId, boolean>> = {
  accueil: true,
  calendrier: true,
  personnes: true,
  reseau: true,
  messages: true,
  parametres: true,
  exemples: true,
};

export const useAnniversaireStore = create<AnniversaireState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      onboardingDone: false,
      onboardingVersion: 2,
      personnes: MOCK_PERSONNES,
      preferences: defaultPreferences,
      guidesVus: defaultGuidesVus,
      setHydrated: (v) => set({ hydrated: v }),
      completeOnboarding: () => set({ onboardingDone: true, onboardingVersion: 2 }),
      resetOnboarding: () => set({ onboardingDone: false }),
      marquerGuideVu: (id) =>
        set({ guidesVus: { ...get().guidesVus, [id]: true } }),
      chargerExemples: () => {
        const existing = new Set(get().personnes.map((p) => p.id));
        const toAdd = MOCK_PERSONNES.filter((p) => !existing.has(p.id));
        if (toAdd.length) set({ personnes: [...get().personnes, ...toAdd] });
      },
      addPersonne: (draft) => {
        const id = uid();
        const personne: Personne = {
          ...draft,
          id,
          favori: false,
          statut: 'a_preparer',
          messages: [],
          createdAt: new Date().toISOString(),
        };
        set({ personnes: [personne, ...get().personnes] });
        return id;
      },
      updatePersonne: (id, patch) =>
        set({
          personnes: get().personnes.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        }),
      removePersonne: (id) =>
        set({ personnes: get().personnes.filter((p) => p.id !== id) }),
      toggleFavori: (id) =>
        set({
          personnes: get().personnes.map((p) =>
            p.id === id ? { ...p, favori: !p.favori } : p,
          ),
        }),
      setMessage: (id, messages, actuel) =>
        set({
          personnes: get().personnes.map((p) =>
            p.id === id
              ? {
                  ...p,
                  messages,
                  messageActuel: actuel ?? messages[0]?.texte,
                  statut: p.envoiProgramme?.actif ? ('programme' as MessageStatut) : ('pret' as MessageStatut),
                }
              : p,
          ),
        }),
      setStatut: (id, statut) =>
        set({
          personnes: get().personnes.map((p) =>
            p.id === id
              ? {
                  ...p,
                  statut,
                  envoiProgramme:
                    statut === 'envoye' && p.envoiProgramme
                      ? { ...p.envoiProgramme, actif: false }
                      : p.envoiProgramme,
                }
              : p,
          ),
        }),
      programmerEnvoi: (id, config) =>
        set({
          personnes: get().personnes.map((p) =>
            p.id === id
              ? {
                  ...p,
                  statut: 'programme' as MessageStatut,
                  envoiProgramme: {
                    ...config,
                    actif: true,
                    programmeLe: new Date().toISOString(),
                  },
                }
              : p,
          ),
        }),
      annulerEnvoiProgramme: (id) =>
        set({
          personnes: get().personnes.map((p) =>
            p.id === id
              ? {
                  ...p,
                  statut: (p.messageActuel ? 'pret' : 'a_preparer') as MessageStatut,
                  envoiProgramme: p.envoiProgramme
                    ? { ...p.envoiProgramme, actif: false }
                    : undefined,
                }
              : p,
          ),
        }),
      connecterWhatsApp: (numero, appareil) => {
        const prefs = get().preferences;
        const current = prefs.whatsapp ?? defaultWhatsApp;
        set({
          preferences: {
            ...prefs,
            whatsapp: {
              ...current,
              connecte: true,
              numero: numero.trim() || current.numero,
              appareil: appareil?.trim() || current.appareil || 'WhatsApp connecté',
              envoiAutoActif: true,
              connecteLe: new Date().toISOString(),
            },
          },
        });
      },
      deconnecterWhatsApp: () => {
        const prefs = get().preferences;
        const current = prefs.whatsapp ?? defaultWhatsApp;
        set({
          preferences: {
            ...prefs,
            whatsapp: {
              ...current,
              connecte: false,
              envoiAutoActif: false,
            },
          },
        });
      },
      toggleEnvoiAutoWhatsApp: (actif) => {
        const prefs = get().preferences;
        const current = prefs.whatsapp ?? defaultWhatsApp;
        set({
          preferences: {
            ...prefs,
            whatsapp: {
              ...current,
              envoiAutoActif: actif,
            },
          },
        });
      },
      updatePreferences: (patch) =>
        set({ preferences: { ...get().preferences, ...patch } }),
      getQuotaCartes: () => quotaDuJour(get().preferences.quotaCartes),
      cartesRestantesAujourdhui: () => cartesRestantes(get().preferences.quotaCartes),
      peutGenererCarteAujourdhui: () => peutGenererCarte(get().preferences.quotaCartes),
      consommerCarte: () => {
        const cur = quotaDuJour(get().preferences.quotaCartes);
        if (!peutGenererCarte(cur)) return false;
        let next: QuotaCartesJour;
        if (cur.utilisees < CREDITS_GRATUITS_PAR_JOUR) {
          next = { ...cur, utilisees: cur.utilisees + 1 };
        } else {
          next = { ...cur, utilisees: cur.utilisees + 1, bonusRestants: Math.max(0, cur.bonusRestants - 1) };
        }
        set({ preferences: { ...get().preferences, quotaCartes: next } });
        return true;
      },
      acheterPackCartes: () => {
        const cur = quotaDuJour(get().preferences.quotaCartes);
        set({
          preferences: {
            ...get().preferences,
            quotaCartes: {
              ...cur,
              bonusRestants: cur.bonusRestants + CREDITS_PAR_PACK,
            },
          },
        });
      },
      acheterFondPerso: () => {
        const prefs = get().preferences;
        set({
          preferences: {
            ...prefs,
            fondsPersoDebloques: (prefs.fondsPersoDebloques ?? 0) + FONDS_PAR_PACK,
          },
        });
      },
      ajouterFondPersoUri: (uri) => {
        const prefs = get().preferences;
        const list = prefs.fondsPersoUris ?? [];
        if (list.includes(uri)) return;
        set({
          preferences: {
            ...prefs,
            fondsPersoUris: [...list, uri],
          },
        });
      },
      clearData: () =>
        set({
          personnes: [],
          preferences: defaultPreferences,
          guidesVus: defaultGuidesVus,
        }),
      exportData: () =>
        JSON.stringify(
          { personnes: get().personnes, preferences: get().preferences },
          null,
          2,
        ),
    }),
    {
      name: STORAGE_APP,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        onboardingDone: state.onboardingDone,
        onboardingVersion: state.onboardingVersion,
        personnes: state.personnes,
        preferences: state.preferences,
        guidesVus: state.guidesVus,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AnniversaireState>;
        const seenLatestOnboarding = p.onboardingVersion === 2 && !!p.onboardingDone;
        return {
          ...current,
          ...p,
          onboardingDone: seenLatestOnboarding,
          onboardingVersion: 2,
          preferences: {
            ...defaultPreferences,
            ...p.preferences,
            theme: p.preferences?.theme === 'sombre' ? 'sombre' : 'clair',
            accentPalette: p.preferences?.accentPalette ?? defaultPreferences.accentPalette,
            whatsapp: {
              ...defaultWhatsApp,
              ...p.preferences?.whatsapp,
            },
          },
          personnes: Array.isArray(p.personnes) ? p.personnes : current.personnes,
          guidesVus: { ...current.guidesVus, ...p.guidesVus },
        };
      },
    },
  ),
);

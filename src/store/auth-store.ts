import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEMO_USER_BIRTHDAY } from '@/data/mock-reseau';
import { STORAGE_AUTH } from '@/lib/brand';
import { safeStorage } from '@/lib/safe-storage';

export type GenreUtilisateur = 'femme' | 'homme';

export type AuthUser = {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  genre?: GenreUtilisateur;
  /** Date de naissance — utilisée pour le match de dates dans le réseau */
  jourNaissance?: number;
  moisNaissance?: number;
  anneeNaissance?: number;
  photoUri?: string;
  bio?: string;
};

export const DEMO_USER: AuthUser = {
  id: 'u_demo_camille',
  prenom: 'Camille',
  nom: 'Laurent',
  email: 'camille.laurent@souhait.app',
  genre: 'femme',
  jourNaissance: DEMO_USER_BIRTHDAY.jour,
  moisNaissance: DEMO_USER_BIRTHDAY.mois,
  anneeNaissance: 1996,
  bio: 'Toujours ravie de marquer les dates qui comptent avec des mots justes.',
};

type AuthState = {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  loginDemo: () => void;
  register: (data: {
    prenom: string;
    nom: string;
    email: string;
    password: string;
    genre?: GenreUtilisateur;
    jourNaissance: number;
    moisNaissance: number;
    anneeNaissance?: number;
  }) => Promise<{ ok: true } | { ok: false; error: string }>;
  updateProfile: (patch: Partial<Omit<AuthUser, 'id'>>) => void;
  logout: () => void;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: DEMO_USER,
      loginDemo: () => set({ user: DEMO_USER }),
      login: async (email, password) => {
        const e = normalizeEmail(email);
        if (!e.includes('@') || password.trim().length < 4) {
          return { ok: false, error: 'Email ou mot de passe invalide.' };
        }
        const existing = get().user;
        if (existing && existing.email === e) {
          return { ok: true };
        }
        const localName = e.split('@')[0] || 'Utilisateur';
        const formattedName = localName.charAt(0).toUpperCase() + localName.slice(1);
        set({
          user: {
            id: `u_${Date.now()}`,
            prenom: existing?.email === e ? existing.prenom : formattedName,
            nom: existing?.email === e ? existing.nom : '',
            email: e,
            jourNaissance: existing?.email === e ? existing.jourNaissance : DEMO_USER_BIRTHDAY.jour,
            moisNaissance: existing?.email === e ? existing.moisNaissance : DEMO_USER_BIRTHDAY.mois,
            anneeNaissance: existing?.email === e ? existing.anneeNaissance : 1996,
            photoUri: existing?.email === e ? existing.photoUri : undefined,
            bio: existing?.email === e ? existing.bio : undefined,
          },
        });
        return { ok: true };
      },
      register: async ({
        prenom,
        nom,
        email,
        password,
        genre,
        jourNaissance,
        moisNaissance,
        anneeNaissance,
      }) => {
        const e = normalizeEmail(email);
        if (!prenom.trim()) return { ok: false, error: 'Le prénom est requis.' };
        if (!e.includes('@')) return { ok: false, error: 'Adresse email invalide.' };
        if (password.trim().length < 6) {
          return { ok: false, error: 'Le mot de passe doit contenir au moins 6 caractères.' };
        }
        if (
          !Number.isFinite(jourNaissance) ||
          jourNaissance < 1 ||
          jourNaissance > 31 ||
          !Number.isFinite(moisNaissance) ||
          moisNaissance < 1 ||
          moisNaissance > 12
        ) {
          return { ok: false, error: 'Indiquez une date de naissance valide.' };
        }
        set({
          user: {
            id: `u_${Date.now()}`,
            prenom: prenom.trim(),
            nom: nom.trim(),
            email: e,
            genre: genre ?? 'femme',
            jourNaissance,
            moisNaissance,
            anneeNaissance,
          },
        });
        return { ok: true };
      },
      updateProfile: (patch) => {
        const user = get().user;
        if (!user) return;
        set({
          user: {
            ...user,
            ...patch,
            email: patch.email ? normalizeEmail(patch.email) : user.email,
          },
        });
      },
      logout: () => set({ user: null }),
    }),
    {
      name: STORAGE_AUTH,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({ user: state.user }),
    },
  ),
);

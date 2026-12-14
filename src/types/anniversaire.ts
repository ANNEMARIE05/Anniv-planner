import type { IconName } from '@/components/ui/app-icon';
import type { PictogrammeId } from '@/components/ui/pictogramme';
import type {
  AccentPaletteId,
  CarteFormeId,
  CarteStickerId,
  CarteThemeId,
  PhotoFormeId,
} from '@/constants/theme';
import type { QuotaCartesJour } from '@/lib/quota-cartes';

export type { QuotaCartesJour, AccentPaletteId, PhotoFormeId, CarteFormeId };

export const RELATIONS = [
  { id: 'ami_proche', label: 'Ami proche', icon: 'heart' as IconName, sticker: 'heart' as PictogrammeId },
  { id: 'famille', label: 'Famille', icon: 'home' as IconName, sticker: 'home' as PictogrammeId },
  { id: 'communaute_chretienne', label: 'Communauté chrétienne', icon: 'sparkles' as IconName, sticker: 'sparkle' as PictogrammeId },
  { id: 'collegue', label: 'Collègue', icon: 'user' as IconName, sticker: 'star' as PictogrammeId },
  { id: 'connaissance', label: 'Connaissance', icon: 'users' as IconName, sticker: 'butterfly' as PictogrammeId },
  { id: 'responsable', label: 'Responsable', icon: 'star' as IconName, sticker: 'crown' as PictogrammeId },
  { id: 'partenaire', label: 'Partenaire', icon: 'heart' as IconName, sticker: 'ribbon' as PictogrammeId },
  { id: 'groupe', label: 'Groupe', icon: 'users' as IconName, sticker: 'balloon' as PictogrammeId },
  { id: 'autre', label: 'Autre', icon: 'sparkles' as IconName, sticker: 'flower' as PictogrammeId },
] as const;

export const DESTINATIONS = [
  { id: 'whatsapp_prive', label: 'WhatsApp privé', icon: 'message' as IconName, sticker: 'message' as PictogrammeId },
  { id: 'groupe_whatsapp', label: 'Groupe WhatsApp', icon: 'users' as IconName, sticker: 'users' as PictogrammeId },
  { id: 'sms', label: 'SMS', icon: 'message' as IconName, sticker: 'message' as PictogrammeId },
  { id: 'messenger', label: 'Messenger', icon: 'message' as IconName, sticker: 'message' as PictogrammeId },
  { id: 'email', label: 'Email', icon: 'mail' as IconName, sticker: 'mail' as PictogrammeId },
  { id: 'autre', label: 'Autre', icon: 'link' as IconName, sticker: 'link' as PictogrammeId },
] as const;

export const CONTEXTES = [
  { id: 'groupe_chretien', label: 'Groupe chrétien', icon: 'sparkles' as IconName, sticker: 'sparkle' as PictogrammeId },
  { id: 'groupe_familial', label: 'Groupe familial', icon: 'home' as IconName, sticker: 'home' as PictogrammeId },
  { id: 'ami_proche', label: 'Ami proche', icon: 'heart' as IconName, sticker: 'heart' as PictogrammeId },
  { id: 'groupe_pro', label: 'Groupe professionnel', icon: 'user' as IconName, sticker: 'star' as PictogrammeId },
  { id: 'etudiants', label: "Groupe d'étudiants", icon: 'star' as IconName, sticker: 'crown' as PictogrammeId },
  { id: 'amis', label: "Groupe d'amis", icon: 'balloon' as IconName, sticker: 'balloon' as PictogrammeId },
  { id: 'autre', label: 'Autre', icon: 'sparkles' as IconName, sticker: 'flower' as PictogrammeId },
] as const;

export const STYLES_MESSAGE = [
  { id: 'affectueux', label: 'Affectueux', icon: 'heart' as IconName, sticker: 'heart' as PictogrammeId },
  { id: 'chaleureux', label: 'Chaleureux', icon: 'star' as IconName, sticker: 'star' as PictogrammeId },
  { id: 'emotionnel', label: 'Émotionnel', icon: 'heart' as IconName, sticker: 'flower' as PictogrammeId },
  { id: 'spirituel', label: 'Spirituel', icon: 'sparkles' as IconName, sticker: 'sparkle' as PictogrammeId },
  { id: 'drole', label: 'Drôle', icon: 'balloon' as IconName, sticker: 'balloon' as PictogrammeId },
  { id: 'elegant', label: 'Élégant', icon: 'sparkles' as IconName, sticker: 'crown' as PictogrammeId },
  { id: 'festif', label: 'Festif', icon: 'cake' as IconName, sticker: 'cake' as PictogrammeId },
  { id: 'naturel', label: 'Naturel', icon: 'message' as IconName, sticker: 'butterfly' as PictogrammeId },
] as const;

export const TONS = [
  { id: 'tres_naturel', label: 'Très naturel' },
  { id: 'amical', label: 'Amical' },
  { id: 'affectueux', label: 'Affectueux' },
  { id: 'respectueux', label: 'Respectueux' },
  { id: 'formel', label: 'Formel' },
  { id: 'familier', label: 'Familier' },
] as const;

export const LONGUEURS = [
  { id: 'tres_court', label: 'Très court' },
  { id: 'court', label: 'Court' },
  { id: 'moyen', label: 'Moyen' },
  { id: 'long', label: 'Long' },
] as const;

export type RelationId = (typeof RELATIONS)[number]['id'];
export type DestinationId = (typeof DESTINATIONS)[number]['id'];
export type ContexteId = (typeof CONTEXTES)[number]['id'];
export type StyleMessageId = (typeof STYLES_MESSAGE)[number]['id'];
export type TonId = (typeof TONS)[number]['id'];
export type LongueurId = (typeof LONGUEURS)[number]['id'];

export type { CarteStickerId, CarteThemeId };

export type MessageStatut = 'a_preparer' | 'pret' | 'programme' | 'envoye';

export type WhatsAppChatType = 'groupe' | 'contact';

export type WhatsAppChat = {
  id: string;
  nom: string;
  type: WhatsAppChatType;
  detail: string;
  membres?: number;
  personneId?: string;
};

export type WhatsAppConnexion = {
  connecte: boolean;
  numero: string;
  appareil: string;
  envoiAutoActif: boolean;
  connecteLe?: string;
};

export type EnvoiProgramme = {
  actif: boolean;
  heure: string;
  canal: DestinationId;
  inclureCarte: boolean;
  whatsappChatId?: string;
  whatsappChatNom?: string;
  whatsappChatType?: WhatsAppChatType;
  envoiAutomatique?: boolean;
  programmeLe?: string;
};

export type CartePersonnalisation = {
  theme: CarteThemeId | 'perso';
  messagePerso?: string;
  photoUri?: string;
  showPhoto: boolean;
  /** Forme du cadre de la carte (défaut : arrondie). */
  carteForme?: CarteFormeId;
  /** Forme du masque photo centrale (défaut : cercle). */
  photoForme?: PhotoFormeId;
  /** Forme des photos aux coins (défaut : cercle). */
  photoStickersForme?: PhotoFormeId;
  /** Stickers choisis (aucun par défaut). */
  stickers?: CarteStickerId[];
  /** Photos importées aux 4 coins (remplacent ou complètent les stickers). */
  photoStickers?: (string | null)[];
  /** Fond personnalisé (photo importée) — thème `perso`. */
  fondPersoUri?: string;
  /** Titre libre. Vide = masqué. Absent = « Joyeux anniversaire ». */
  titre?: string;
  /** Signature personnelle (optionnelle). */
  signature?: string;
  couleurTitre?: string;
  couleurNom?: string;
  couleurMessage?: string;
  couleurSignature?: string;
  titreGras?: boolean;
  messageGras?: boolean;
};

export type Rappels = {
  j7: boolean;
  j3: boolean;
  j1: boolean;
  j0: boolean;
  heure: string;
};

export type MessageGenere = {
  id: string;
  texte: string;
  variante: string;
  createdAt: string;
};

export type Personne = {
  id: string;
  prenom: string;
  nom: string;
  photoUri?: string;
  mois: number;
  jour: number;
  annee?: number;
  relation: RelationId;
  relationPersonnalisee?: string;
  destination: DestinationId;
  contexte: ContexteId;
  description: string;
  styles: StyleMessageId[];
  ton: TonId;
  longueur: LongueurId;
  rappels: Rappels;
  favori: boolean;
  statut: MessageStatut;
  messages: MessageGenere[];
  messageActuel?: string;
  carte?: CartePersonnalisation;
  envoiProgramme?: EnvoiProgramme;
  createdAt: string;
};

export type Preferences = {
  notificationsActivees: boolean;
  heureDefaut: string;
  tonPrefere: TonId;
  longueurPreferee: LongueurId;
  emojis: boolean;
  theme: 'clair' | 'sombre';
  /** Palette de couleurs d’accent de l’app */
  accentPalette?: AccentPaletteId;
  /** Quota journalier de souhaits (message IA ou carte) */
  quotaCartes?: QuotaCartesJour;
  /** Slots de cartes perso achetés (en plus de l’offre gratuite) */
  fondsPersoDebloques?: number;
  /** Galerie de fonds photo importés */
  fondsPersoUris?: string[];
  /** Connexion directe au compte WhatsApp pour l’envoi automatique jour J */
  whatsapp?: WhatsAppConnexion;
};

export type PersonneDraft = Omit<Personne, 'id' | 'createdAt' | 'messages' | 'statut' | 'favori' | 'messageActuel'>;

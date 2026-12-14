import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#18181D',
    textSecondary: '#585863',
    textTertiary: '#868692',
    background: '#FAF9FB',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#F2F1F5',
    surfaceMuted: '#F4F3F6',
    surfaceInverse: '#1D1D22',
    textInverse: '#FFFFFF',
    primary: '#E14B5A',
    primaryDark: '#C93848',
    primarySoft: '#FFF3F4',
    border: '#E8E7EC',
    borderStrong: '#D5D4DC',
    input: '#FFFFFF',
    nav: '#18181D',
    navMuted: '#787885',
    overlay: 'rgba(24, 24, 29, 0.36)',
    success: '#1A8256',
    successSoft: '#ECF8F2',
    warning: '#B56B14',
    warningSoft: '#FFF7EA',
    danger: '#CF3A45',
    dangerSoft: '#FFF0F1',
    gradientTop: '#FAF9FB',
    gradientMid: '#FAF9FB',
    gradientBottom: '#FAF9FB',
    gradientBlob: 'rgba(225, 75, 90, 0.03)',
    gradientBlobWarm: 'rgba(225, 75, 90, 0.02)',
    gradientBlobGold: 'rgba(201, 146, 36, 0.02)',
    cardGradientStart: '#FFFFFF',
    cardGradientEnd: '#FFFFFF',
    skeletonBase: '#EFEFF3',
    skeletonHighlight: '#F7F7FA',
    accentWarm: '#E86954',
    accentGold: '#B6811C',
    goldSoft: '#FFF9EC',
  },
  dark: {
    text: '#F4F4F6',
    textSecondary: '#9B9BA6',
    textTertiary: '#6F6F7A',
    background: '#0D0D0F',
    backgroundElement: '#161619',
    backgroundSelected: '#222227',
    surfaceMuted: '#1B1B20',
    surfaceInverse: '#F4F4F6',
    textInverse: '#111113',
    primary: '#F4F4F6',
    primaryDark: '#FFFFFF',
    primarySoft: '#222227',
    border: '#26262C',
    borderStrong: '#383840',
    input: '#121215',
    nav: '#0A0A0C',
    navMuted: '#82828D',
    overlay: 'rgba(0, 0, 0, 0.68)',
    success: '#3EB480',
    successSoft: '#14271F',
    warning: '#E09A42',
    warningSoft: '#2A2013',
    danger: '#E35B64',
    dangerSoft: '#2B1618',
    gradientTop: '#0D0D0F',
    gradientMid: '#0D0D0F',
    gradientBottom: '#0D0D0F',
    gradientBlob: 'rgba(255, 255, 255, 0.02)',
    gradientBlobWarm: 'rgba(255, 255, 255, 0.02)',
    gradientBlobGold: 'rgba(255, 255, 255, 0.02)',
    cardGradientStart: '#161619',
    cardGradientEnd: '#161619',
    skeletonBase: '#202026',
    skeletonHighlight: '#2B2B33',
    accentWarm: '#F0836E',
    accentGold: '#E2B456',
    goldSoft: '#251F14',
  },
} as const;

/** Fonds de cartes d’anniversaire */
export const CARTE_FONDS = [
  {
    id: 'fleurie',
    label: 'Fleurs chic',
    image: require('../assets/images/carte_fleurie_chic_1797240778317.jpg'),
    text: '#2B2226',
    muted: '#5D4E55',
    accent: '#C94E5C',
  },
  {
    id: 'confettis',
    label: 'Confettis or',
    image: require('../assets/images/carte_confettis_dore_1797240778580.jpg'),
    text: '#26242A',
    muted: '#58535E',
    accent: '#C7584A',
  },
  {
    id: 'guirlande',
    label: 'Fête pastel',
    image: require('../assets/images/carte_gateau_aquarelle_1797240779426.jpg'),
    text: '#25262B',
    muted: '#565963',
    accent: '#B9545E',
  },
  {
    id: 'soleil',
    label: 'Soleil doux',
    image: require('../assets/images/carte_soleil_fete_1797240779372.jpg'),
    text: '#2D241E',
    muted: '#615145',
    accent: '#B36B2C',
  },
  {
    id: 'pastel',
    label: 'Pastel chic',
    image: require('../../assets/images/cartes/cadre-pastel.png'),
    text: '#2B2629',
    muted: '#5E555B',
    accent: '#C84B55',
  },
  {
    id: 'aquarelle',
    label: 'Aquarelle',
    image: require('../../assets/images/cartes/aquarelle.png'),
    text: '#2D2723',
    muted: '#61574F',
    accent: '#B86248',
  },
  {
    id: 'doodle',
    label: 'Motifs fête',
    image: require('../../assets/images/cartes/motif-doodle.png'),
    text: '#1C1C1F',
    muted: '#52525B',
    accent: '#18181B',
  },
] as const;

export type CarteThemeId = (typeof CARTE_FONDS)[number]['id'] | 'perso';

/** Stickers décoratifs (optionnels). */
export const CARTE_STICKERS = [
  { id: 'cake', label: 'Gâteau' },
  { id: 'gift', label: 'Cadeau' },
  { id: 'balloon', label: 'Ballon' },
  { id: 'hat', label: 'Fête' },
  { id: 'star', label: 'Étoile' },
  { id: 'heart', label: 'Cœur' },
  { id: 'flower', label: 'Fleur' },
  { id: 'champagne', label: 'Flûte' },
  { id: 'sparkle', label: 'Éclat' },
  { id: 'crown', label: 'Couronne' },
  { id: 'butterfly', label: 'Papillon' },
  { id: 'ribbon', label: 'Ruban' },
] as const;

export type CarteStickerId = (typeof CARTE_STICKERS)[number]['id'];

export const STICKERS_PAR_THEME: Record<Exclude<CarteThemeId, 'perso'>, readonly CarteStickerId[]> = {
  fleurie: ['flower', 'heart', 'sparkle'],
  confettis: ['star', 'champagne', 'balloon'],
  guirlande: ['cake', 'gift', 'hat'],
  soleil: ['flower', 'butterfly', 'star'],
  pastel: ['heart', 'star', 'gift'],
  aquarelle: ['balloon', 'gift', 'cake'],
  doodle: ['cake', 'hat', 'star', 'balloon'],
};

export const STICKER_SLOTS = [
  { left: '5%' as const, top: '10%' as const, rotate: -10 },
  { right: '5%' as const, top: '12%' as const, rotate: 10 },
  { left: '6%' as const, bottom: '12%' as const, rotate: 6 },
  { right: '6%' as const, bottom: '14%' as const, rotate: -8 },
] as const;

/** @deprecated — utiliser CARTE_FONDS */
export const CARTE_THEMES = CARTE_FONDS;

export function resolveCarteStickers(
  _themeId?: CarteThemeId | string | null,
  stickers?: readonly CarteStickerId[] | null,
): CarteStickerId[] {
  if (Array.isArray(stickers)) {
    return stickers.slice(0, STICKER_SLOTS.length);
  }
  return [];
}

/** Couleurs de texte pour personnaliser la carte. */
export const CARTE_TEXT_COLORS = [
  { id: 'encre', label: 'Encre', hex: '#18181B' },
  { id: 'bordeaux', label: 'Bordeaux', hex: '#7A3040' },
  { id: 'or', label: 'Bronze', hex: '#9A7228' },
  { id: 'rose', label: 'Corail', hex: '#C84B55' },
  { id: 'nuit', label: 'Ardoise', hex: '#334155' },
  { id: 'sauge', label: 'Sauge', hex: '#3F6251' },
  { id: 'ivoire', label: 'Ivoire', hex: '#F4EFE8' },
  { id: 'blanc', label: 'Blanc', hex: '#FFFFFF' },
] as const;

export type CarteTextColorId = (typeof CARTE_TEXT_COLORS)[number]['id'];

export const EMOJIS_CARTE = [
  '🎂',
  '🎉',
  '🥳',
  '💐',
  '🥂',
  '✨',
  '💖',
  '🌟',
  '🎁',
  '🦋',
  '🌸',
  '💌',
  '🕊️',
  '🌙',
  '👑',
  '💎',
] as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export type ThemeColors = {
  [K in ThemeColor]: string;
} & {
  primaryText: string;
};

/** Formes de masque pour les photos sur la carte */
export const PHOTO_FORMES = [
  { id: 'carre', label: 'Carré' },
  { id: 'arrondi', label: 'Rectiligne' },
  { id: 'cercle', label: 'Cercle' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'losange', label: 'Losange' },
  { id: 'hexagone', label: 'Hexagone' },
] as const;

export type PhotoFormeId = (typeof PHOTO_FORMES)[number]['id'];

/** Formes du cadre de la carte d’anniversaire */
export const CARTE_FORMES = [
  { id: 'rectangulaire', label: 'Rectangulaire', radius: 6 },
  { id: 'carree', label: 'Angles nets', radius: 0 },
  { id: 'arrondie', label: 'Doux', radius: 14 },
  { id: 'douce', label: 'Arrondi', radius: 22 },
] as const;

export type CarteFormeId = (typeof CARTE_FORMES)[number]['id'];

export function resolveCarteRadius(forme?: CarteFormeId | string | null): number {
  const found = CARTE_FORMES.find((f) => f.id === forme);
  return found?.radius ?? CARTE_FORMES[0].radius;
}

/** Palettes d’accent minimalistes (surfaces et bordures restent neutres en nuances de gris). */
export const ACCENT_PALETTES = [
  {
    id: 'corail',
    label: 'Corail festif',
    primaryLight: '#E14B5A',
    primaryDark: '#F26B7A',
    primaryTextLight: '#FFFFFF',
    primaryTextDark: '#111113',
    primarySoftLight: '#FFF3F4',
    primarySoftDark: '#2E181B',
    accentWarm: '#E86954',
    accentGold: '#B6811C',
  },
  {
    id: 'graphite',
    label: 'Graphite',
    primaryLight: '#18181B',
    primaryDark: '#F4F4F6',
    primaryTextLight: '#FFFFFF',
    primaryTextDark: '#111113',
    primarySoftLight: '#ECECF0',
    primarySoftDark: '#232329',
    accentWarm: '#3F3F46',
    accentGold: '#C58F28',
  },
  {
    id: 'bleu',
    label: 'Ardoise',
    primaryLight: '#2557A7',
    primaryDark: '#6A9BF0',
    primaryTextLight: '#FFFFFF',
    primaryTextDark: '#0D111A',
    primarySoftLight: '#EBF1FA',
    primarySoftDark: '#192233',
    accentWarm: '#4B74C4',
    accentGold: '#B89B5E',
  },
  {
    id: 'vert',
    label: 'Forêt',
    primaryLight: '#1F7A53',
    primaryDark: '#4CC28E',
    primaryTextLight: '#FFFFFF',
    primaryTextDark: '#0B1A13',
    primarySoftLight: '#E9F5EF',
    primarySoftDark: '#162820',
    accentWarm: '#3D966E',
    accentGold: '#BFA243',
  },
  {
    id: 'violet',
    label: 'Prune',
    primaryLight: '#6B4EAE',
    primaryDark: '#A38AE0',
    primaryTextLight: '#FFFFFF',
    primaryTextDark: '#130F1D',
    primarySoftLight: '#F1EEF9',
    primarySoftDark: '#221C30',
    accentWarm: '#866BC4',
    accentGold: '#C79F4B',
  },
  {
    id: 'orange',
    label: 'Ambre',
    primaryLight: '#B8621B',
    primaryDark: '#E3924B',
    primaryTextLight: '#FFFFFF',
    primaryTextDark: '#1A1109',
    primarySoftLight: '#FAF0E6',
    primarySoftDark: '#2B1F15',
    accentWarm: '#CF7E38',
    accentGold: '#C9A140',
  },
] as const;

export type AccentPaletteId = (typeof ACCENT_PALETTES)[number]['id'];

export function getAccentPalette(id?: AccentPaletteId | string | null) {
  return ACCENT_PALETTES.find((p) => p.id === id) ?? ACCENT_PALETTES[0];
}

/** Applique une palette d’accent tout en préservant les surfaces et bordures en gris neutres. */
export function resolveThemeColors(
  mode: 'clair' | 'sombre',
  accentId?: AccentPaletteId | string | null,
): ThemeColors {
  const base = mode === 'sombre' ? Colors.dark : Colors.light;
  const accent = getAccentPalette(accentId);
  const isDark = mode === 'sombre';
  const primary = isDark ? accent.primaryDark : accent.primaryLight;

  return {
    ...base,
    primary,
    primaryDark: isDark ? accent.primaryDark : accent.primaryLight,
    primaryText: isDark ? accent.primaryTextDark : accent.primaryTextLight,
    primarySoft: isDark ? accent.primarySoftDark : accent.primarySoftLight,
    accentWarm: accent.accentWarm,
    accentGold: accent.accentGold,
    gradientBlob: hexToRgba(primary, 0.04),
    gradientBlobWarm: hexToRgba(accent.accentWarm, 0.03),
    gradientBlobGold: hexToRgba(accent.accentGold, 0.03),
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const n = hex.replace('#', '');
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Plus Jakarta Sans — typographie cohérente avec fallback sans-serif sur Web. */
export const Fonts = Platform.select({
  web: {
    regular: "'PlusJakartaSans_400Regular', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    medium: "'PlusJakartaSans_500Medium', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    semibold: "'PlusJakartaSans_600SemiBold', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    bold: "'PlusJakartaSans_700Bold', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    extraBold: "'PlusJakartaSans_800ExtraBold', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  default: {
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semibold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
    extraBold: 'PlusJakartaSans_800ExtraBold',
  },
})!;

export const FontsLegacy = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 56,
} as const;

/** Géométrie équilibrée — angles légèrement adoucis et précis. */
export const Radius = {
  xs: 3,
  sm: 5,
  md: 7,
  lg: 9,
  xl: 12,
  button: 7,
  pill: 8,
} as const;

export const BottomTabInset = 12;
export const MaxContentWidth = 430;

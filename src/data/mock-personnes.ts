import type { Personne } from '@/types/anniversaire';

function offsetDayMonth(daysFromToday: number) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return { jour: d.getDate(), mois: d.getMonth() + 1 };
}

const d0 = offsetDayMonth(0);
const d1 = offsetDayMonth(1);
const d3 = offsetDayMonth(3);
const d5 = offsetDayMonth(5);
const d10 = offsetDayMonth(10);
const d16 = offsetDayMonth(16);
const d24 = offsetDayMonth(24);
const d41 = offsetDayMonth(41);
const d67 = offsetDayMonth(67);
const d104 = offsetDayMonth(104);

export const MOCK_PERSONNES: Personne[] = [
  {
    id: 'claire-001',
    prenom: 'Claire',
    nom: 'Moreau',
    jour: d0.jour,
    mois: d0.mois,
    annee: 1996,
    relation: 'ami_proche',
    destination: 'whatsapp_prive',
    contexte: 'ami_proche',
    description:
      'Amie proche depuis nos études à Lyon. Elle aime les attentions simples, les bons livres et les messages sincères sans exagération.',
    styles: ['chaleureux', 'emotionnel'],
    ton: 'affectueux',
    longueur: 'moyen',
    rappels: { j7: true, j3: true, j1: true, j0: true, heure: '09:00' },
    favori: true,
    statut: 'pret',
    messageActuel:
      'Joyeux anniversaire Claire.\nMerci pour ta présence toujours juste et nos discussions qui font du bien. Je te souhaite une année lumineuse, douce et pleine de beaux projets.',
    messages: [
      {
        id: 'msg-claire-1',
        texte:
          'Joyeux anniversaire Claire.\nMerci pour ta présence toujours juste et nos discussions qui font du bien. Je te souhaite une année lumineuse, douce et pleine de beaux projets.',
        variante: 'Chaleureux',
        createdAt: '2026-12-09T18:30:00.000Z',
      },
      {
        id: 'msg-claire-2',
        texte:
          'Très bel anniversaire Claire.\nUne année de plus pour continuer d’explorer, créer et profiter de ce qui compte vraiment. On fête ça très vite autour d’un café.',
        variante: 'Élégant',
        createdAt: '2026-12-09T18:30:00.000Z',
      },
      {
        id: 'msg-claire-3',
        texte:
          'Joyeux anniversaire Claire !\nPasse une très belle journée, tu mérites tout ce qui arrive de beau cette année.',
        variante: 'Court',
        createdAt: '2026-12-09T18:30:00.000Z',
      },
    ],
    carte: {
      theme: 'pastel',
      carteForme: 'rectangulaire',
      photoForme: 'arrondi',
      showPhoto: false,
      titre: 'Joyeux anniversaire',
      signature: 'Avec toute mon amitié, Camille',
    },
    createdAt: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 'lucas-002',
    prenom: 'Lucas',
    nom: 'Bernard',
    jour: d1.jour,
    mois: d1.mois,
    annee: 1992,
    relation: 'famille',
    destination: 'whatsapp_prive',
    contexte: 'groupe_familial',
    description:
      'Grand frère passionné d’architecture et de cyclisme. Toujours partant pour un message sobre avec une touche d’humour.',
    styles: ['naturel', 'drole'],
    ton: 'familier',
    longueur: 'court',
    rappels: { j7: true, j3: true, j1: true, j0: true, heure: '08:30' },
    favori: true,
    statut: 'a_preparer',
    messages: [],
    createdAt: '2026-01-14T10:00:00.000Z',
  },
  {
    id: 'aminata-003',
    prenom: 'Aminata',
    nom: 'Koné',
    jour: d3.jour,
    mois: d3.mois,
    annee: 1994,
    relation: 'collegue',
    destination: 'groupe_whatsapp',
    contexte: 'groupe_pro',
    description:
      'Lead produit dans l’équipe. Très appréciée pour son calme et sa clarté. Ton amical et soigné pour le groupe équipe.',
    styles: ['elegant', 'chaleureux'],
    ton: 'amical',
    longueur: 'court',
    rappels: { j7: false, j3: true, j1: true, j0: true, heure: '09:00' },
    favori: false,
    statut: 'programme',
    envoiProgramme: {
      actif: true,
      heure: '08:00',
      canal: 'groupe_whatsapp',
      inclureCarte: true,
      whatsappChatId: 'wa-grp-equipe',
      whatsappChatNom: 'Équipe Produit',
      whatsappChatType: 'groupe',
      envoiAutomatique: true,
      programmeLe: '2026-12-09T14:00:00.000Z',
    },
    messageActuel:
      'Joyeux anniversaire Aminata !\nToute l’équipe te souhaite une très belle journée et une année riche en réussites et en beaux moments.',
    messages: [
      {
        id: 'msg-aminata-1',
        texte:
          'Joyeux anniversaire Aminata !\nToute l’équipe te souhaite une très belle journée et une année riche en réussites et en beaux moments.',
        variante: 'Groupe',
        createdAt: '2026-12-08T11:00:00.000Z',
      },
      {
        id: 'msg-aminata-2',
        texte:
          'Très bon anniversaire Aminata. Merci pour ton énergie et ta rigueur au quotidien — profite pleinement de ta journée.',
        variante: 'Élégant',
        createdAt: '2026-12-08T11:00:00.000Z',
      },
    ],
    createdAt: '2026-02-01T10:00:00.000Z',
  },
  {
    id: 'esther-004',
    prenom: 'Esther',
    nom: 'Mbala',
    jour: d5.jour,
    mois: d5.mois,
    annee: 1991,
    relation: 'communaute_chretienne',
    destination: 'groupe_whatsapp',
    contexte: 'groupe_chretien',
    description:
      'Sœur de la communauté. Elle apprécie les messages encourageants, empreints de gratitude et de paix.',
    styles: ['spirituel', 'chaleureux'],
    ton: 'respectueux',
    longueur: 'moyen',
    rappels: { j7: true, j3: false, j1: true, j0: true, heure: '07:30' },
    favori: true,
    statut: 'envoye',
    messageActuel:
      'Joyeux anniversaire Esther.\nQue cette nouvelle année soit comblée de paix, de joie et de nouvelles grâces. Merci pour ta présence précieuse au sein de notre communauté.',
    messages: [
      {
        id: 'msg-esther-1',
        texte:
          'Joyeux anniversaire Esther.\nQue cette nouvelle année soit comblée de paix, de joie et de nouvelles grâces. Merci pour ta présence précieuse au sein de notre communauté.',
        variante: 'Spirituel',
        createdAt: '2026-12-05T08:00:00.000Z',
      },
    ],
    createdAt: '2026-03-12T10:00:00.000Z',
  },
  {
    id: 'sarah-005',
    prenom: 'Sarah',
    nom: 'Nguyen',
    jour: d10.jour,
    mois: d10.mois,
    annee: 1999,
    relation: 'famille',
    destination: 'whatsapp_prive',
    contexte: 'groupe_familial',
    description:
      'Cousine très proche. On partage beaucoup de souvenirs d’été et de voyages en famille.',
    styles: ['affectueux', 'festif'],
    ton: 'familier',
    longueur: 'moyen',
    rappels: { j7: true, j3: true, j1: true, j0: true, heure: '09:00' },
    favori: true,
    statut: 'a_preparer',
    messages: [],
    createdAt: '2026-04-05T10:00:00.000Z',
  },
  {
    id: 'julien-006',
    prenom: 'Julien',
    nom: 'Lefèvre',
    jour: d16.jour,
    mois: d16.mois,
    annee: 1986,
    relation: 'responsable',
    destination: 'email',
    contexte: 'groupe_pro',
    description:
      'Directeur studio. Relation professionnelle respectueuse et bienveillante.',
    styles: ['elegant', 'naturel'],
    ton: 'respectueux',
    longueur: 'court',
    rappels: { j7: false, j3: false, j1: true, j0: true, heure: '08:00' },
    favori: false,
    statut: 'a_preparer',
    messages: [],
    createdAt: '2026-05-02T10:00:00.000Z',
  },
  {
    id: 'nadia-007',
    prenom: 'Nadia',
    nom: 'Benali',
    jour: d24.jour,
    mois: d24.mois,
    annee: 1995,
    relation: 'ami_proche',
    destination: 'whatsapp_prive',
    contexte: 'amis',
    description:
      'Rencontrée au club photo. Aime les cartes soignées et les mots délicats.',
    styles: ['chaleureux', 'elegant'],
    ton: 'amical',
    longueur: 'moyen',
    rappels: { j7: true, j3: false, j1: true, j0: true, heure: '10:00' },
    favori: true,
    statut: 'programme',
    envoiProgramme: {
      actif: true,
      heure: '00:01',
      canal: 'whatsapp_prive',
      inclureCarte: true,
      whatsappChatId: 'wa-contact-nadia-007',
      whatsappChatNom: 'Nadia Benali',
      whatsappChatType: 'contact',
      envoiAutomatique: true,
      programmeLe: '2026-12-08T19:15:00.000Z',
    },
    messageActuel:
      'Très bel anniversaire Nadia.\nJe te souhaite une année remplie de lumière, de belles rencontres et de projets inspirants.',
    messages: [
      {
        id: 'msg-nadia-1',
        texte:
          'Très bel anniversaire Nadia.\nJe te souhaite une année remplie de lumière, de belles rencontres et de projets inspirants.',
        variante: 'Élégant',
        createdAt: '2026-12-01T14:20:00.000Z',
      },
    ],
    createdAt: '2026-05-18T10:00:00.000Z',
  },
  {
    id: 'david-008',
    prenom: 'David',
    nom: 'Kouassi',
    jour: d41.jour,
    mois: d41.mois,
    annee: 1993,
    relation: 'collegue',
    destination: 'groupe_whatsapp',
    contexte: 'groupe_pro',
    description: 'Développeur mobile sur le même projet. Relation simple et dynamique.',
    styles: ['naturel', 'festif'],
    ton: 'amical',
    longueur: 'court',
    rappels: { j7: false, j3: true, j1: true, j0: true, heure: '09:00' },
    favori: false,
    statut: 'a_preparer',
    messages: [],
    createdAt: '2026-06-08T10:00:00.000Z',
  },
  {
    id: 'sophie-009',
    prenom: 'Sophie',
    nom: 'Vidal',
    jour: d67.jour,
    mois: d67.mois,
    annee: 1997,
    relation: 'partenaire',
    destination: 'whatsapp_prive',
    contexte: 'ami_proche',
    description: 'Journée spéciale à préparer avec soin et carte personnalisée.',
    styles: ['affectueux', 'emotionnel'],
    ton: 'affectueux',
    longueur: 'long',
    rappels: { j7: true, j3: true, j1: true, j0: true, heure: '08:00' },
    favori: true,
    statut: 'a_preparer',
    messages: [],
    createdAt: '2026-07-01T10:00:00.000Z',
  },
  {
    id: 'marc-010',
    prenom: 'Marc',
    nom: 'Diop',
    jour: d104.jour,
    mois: d104.mois,
    annee: 1990,
    relation: 'connaissance',
    destination: 'sms',
    contexte: 'autre',
    description: 'Ancien camarade de master, on s’écrit chaque année pour nos anniversaires.',
    styles: ['naturel'],
    ton: 'tres_naturel',
    longueur: 'tres_court',
    rappels: { j7: false, j3: false, j1: true, j0: true, heure: '10:00' },
    favori: false,
    statut: 'a_preparer',
    messages: [],
    createdAt: '2026-07-22T10:00:00.000Z',
  },
];

export const IDS_EXEMPLES = MOCK_PERSONNES.map((p) => p.id);

export function sontExemples(personnes: { id: string }[]) {
  if (personnes.length === 0) return false;
  const ids = new Set(IDS_EXEMPLES);
  return personnes.every((p) => ids.has(p.id));
}

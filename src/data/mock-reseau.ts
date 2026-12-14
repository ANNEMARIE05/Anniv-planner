import type { UtilisateurReseau } from '@/types/reseau';

function offsetDayMonth(daysFromToday: number) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return { jour: d.getDate(), mois: d.getMonth() + 1 };
}

/** Date de naissance du profil démo par défaut (+14 jours) pour illustrer le match de date. */
export const DEMO_USER_BIRTHDAY = offsetDayMonth(14);

const sameDay = DEMO_USER_BIRTHDAY;
const nearMatch1 = offsetDayMonth(12);
const nearMatch2 = offsetDayMonth(16);
const d2 = offsetDayMonth(2);
const d5 = offsetDayMonth(5);
const d9 = offsetDayMonth(9);
const d21 = offsetDayMonth(21);
const d34 = offsetDayMonth(34);
const d52 = offsetDayMonth(52);

/** Utilisateurs représentatifs du réseau (match par date de naissance et proximité de calendrier). */
export const MOCK_RESEAU: UtilisateurReseau[] = [
  {
    id: 'net-noah',
    prenom: 'Noah',
    nom: 'Mercier',
    jour: sameDay.jour,
    mois: sameDay.mois,
    annee: 1996,
    bio: 'Designer produit à Paris. J’aime les cartes sobres et les petites attentions bien pensées.',
    ville: 'Paris',
    interets: ['design', 'café', 'architecture'],
  },
  {
    id: 'net-ines',
    prenom: 'Inès',
    nom: 'Chevalier',
    jour: sameDay.jour,
    mois: sameDay.mois,
    annee: 1997,
    bio: 'Photographe indépendante. Toujours ravie de découvrir des jumeaux de date.',
    ville: 'Lyon',
    interets: ['photo', 'livres', 'voyages'],
  },
  {
    id: 'net-aisha',
    prenom: 'Aïsha',
    nom: 'Diallo',
    jour: d5.jour,
    mois: d5.mois,
    annee: 1999,
    bio: 'Organise des dîners entre amis et garde chaque date importante à portée de main.',
    ville: 'Abidjan',
    interets: ['cuisine', 'mode', 'musique'],
  },
  {
    id: 'net-thomas',
    prenom: 'Thomas',
    nom: 'Garnier',
    jour: d2.jour,
    mois: d2.mois,
    annee: 1995,
    bio: 'Toujours présent pour un mot sincère le matin du jour J.',
    ville: 'Paris',
    interets: ['musique', 'running', 'cuisine'],
  },
  {
    id: 'net-lea',
    prenom: 'Léa',
    nom: 'Fontaine',
    jour: d9.jour,
    mois: d9.mois,
    annee: 1998,
    bio: 'Collectionne les belles papeteries et les cartes d’anniversaire personnalisées.',
    ville: 'Bordeaux',
    interets: ['papeterie', 'cinéma', 'café'],
  },
  {
    id: 'net-kevin',
    prenom: 'Kévin',
    nom: 'N’Guessan',
    jour: d21.jour,
    mois: d21.mois,
    annee: 1994,
    bio: 'Le cercle simple pour ne plus manquer une seule date autour de soi.',
    ville: 'Dakar',
    interets: ['tech', 'football', 'voyages'],
  },
  {
    id: 'net-hugo',
    prenom: 'Hugo',
    nom: 'Pelletier',
    jour: nearMatch1.jour,
    mois: nearMatch1.mois,
    annee: 1993,
    bio: 'Adepte des messages courts, drôles et directs.',
    ville: 'Nantes',
    interets: ['humour', 'cinéma', 'vélo'],
  },
  {
    id: 'net-maya',
    prenom: 'Maya',
    nom: 'Girard',
    jour: nearMatch2.jour,
    mois: nearMatch2.mois,
    annee: 1998,
    bio: 'Étudiante en urbanisme, fan de brunchs et de beaux carnets.',
    ville: 'Toulouse',
    interets: ['art', 'voyage', 'lecture'],
  },
  {
    id: 'net-yanis',
    prenom: 'Yanis',
    nom: 'Haddad',
    jour: d34.jour,
    mois: d34.mois,
    annee: 1995,
    bio: 'Musicien et amateur de cafés filtre.',
    ville: 'Marseille',
    interets: ['piano', 'café', 'randonnée'],
  },
  {
    id: 'net-elena',
    prenom: 'Elena',
    nom: 'Rossi',
    jour: d52.jour,
    mois: d52.mois,
    annee: 1996,
    bio: 'Illustratrice, aime créer des cartes uniques pour ses proches.',
    ville: 'Bruxelles',
    interets: ['illustration', 'design', 'thé'],
  },
];

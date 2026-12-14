import type { DestinationId, Personne, WhatsAppChat } from '@/types/anniversaire';

export const MOCK_WHATSAPP_GROUPES: WhatsAppChat[] = [
  {
    id: 'wa-grp-equipe',
    nom: 'Équipe Produit',
    type: 'groupe',
    detail: '14 membres · Groupe pro',
    membres: 14,
  },
  {
    id: 'wa-grp-famille',
    nom: 'Famille Laurent',
    type: 'groupe',
    detail: '9 membres · Groupe familial',
    membres: 9,
  },
  {
    id: 'wa-grp-communaute',
    nom: 'Communauté Grâce & Paix',
    type: 'groupe',
    detail: '38 membres · Communauté',
    membres: 38,
  },
  {
    id: 'wa-grp-amis-lyon',
    nom: 'Amis de Lyon',
    type: 'groupe',
    detail: '11 membres · Amis',
    membres: 11,
  },
  {
    id: 'wa-grp-club-photo',
    nom: 'Club Photo Paris',
    type: 'groupe',
    detail: '16 membres · Loisirs',
    membres: 16,
  },
];

export const MOCK_WHATSAPP_CONTACTS: WhatsAppChat[] = [
  {
    id: 'wa-contact-claire-001',
    nom: 'Claire Moreau',
    type: 'contact',
    detail: '+33 6 42 18 77 09 · Discussion directe',
    personneId: 'claire-001',
  },
  {
    id: 'wa-contact-lucas-002',
    nom: 'Lucas Bernard',
    type: 'contact',
    detail: '+33 6 58 91 20 44 · Discussion directe',
    personneId: 'lucas-002',
  },
  {
    id: 'wa-contact-aminata-003',
    nom: 'Aminata Koné',
    type: 'contact',
    detail: '+33 6 77 34 15 82 · Discussion directe',
    personneId: 'aminata-003',
  },
  {
    id: 'wa-contact-esther-004',
    nom: 'Esther Mbala',
    type: 'contact',
    detail: '+33 6 21 63 89 10 · Discussion directe',
    personneId: 'esther-004',
  },
  {
    id: 'wa-contact-sarah-005',
    nom: 'Sarah Nguyen',
    type: 'contact',
    detail: '+33 6 89 45 12 37 · Discussion directe',
    personneId: 'sarah-005',
  },
  {
    id: 'wa-contact-julien-006',
    nom: 'Julien Lefèvre',
    type: 'contact',
    detail: '+33 6 33 10 92 61 · Discussion directe',
    personneId: 'julien-006',
  },
  {
    id: 'wa-contact-nadia-007',
    nom: 'Nadia Benali',
    type: 'contact',
    detail: '+33 6 64 28 51 90 · Discussion directe',
    personneId: 'nadia-007',
  },
  {
    id: 'wa-contact-david-008',
    nom: 'David Kouassi',
    type: 'contact',
    detail: '+33 6 71 04 38 25 · Discussion directe',
    personneId: 'david-008',
  },
  {
    id: 'wa-contact-sophie-009',
    nom: 'Sophie Vidal',
    type: 'contact',
    detail: '+33 6 19 84 62 11 · Discussion directe',
    personneId: 'sophie-009',
  },
  {
    id: 'wa-contact-marc-010',
    nom: 'Marc Diop',
    type: 'contact',
    detail: '+33 6 95 27 40 68 · Discussion directe',
    personneId: 'marc-010',
  },
];

export function defaultWhatsAppChatFor(
  personne: Personne,
  canal: DestinationId,
): WhatsAppChat {
  if (canal === 'groupe_whatsapp') {
    if (personne.contexte === 'groupe_pro') return MOCK_WHATSAPP_GROUPES[0];
    if (personne.contexte === 'groupe_familial') return MOCK_WHATSAPP_GROUPES[1];
    if (personne.contexte === 'groupe_chretien') return MOCK_WHATSAPP_GROUPES[2];
    if (personne.description.toLowerCase().includes('photo')) return MOCK_WHATSAPP_GROUPES[4];
    return MOCK_WHATSAPP_GROUPES[3];
  }

  const found = MOCK_WHATSAPP_CONTACTS.find((c) => c.personneId === personne.id);
  if (found) return found;

  return {
    id: `wa-contact-${personne.id}`,
    nom: `${personne.prenom} ${personne.nom}`.trim(),
    type: 'contact',
    detail: 'Discussion directe WhatsApp',
    personneId: personne.id,
  };
}

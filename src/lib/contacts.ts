// 72 contacts (3 par agence × 24 agences) — générés depuis AGENCES.

import { AGENCES, CONSEILLERS } from './agences'

export type ContactType = 'acquereur' | 'proprietaire' | 'rapprochement'

export interface Contact {
  id: string
  type: ContactType
  prenom: string
  nom: string
  email: string
  telephone: string
  ville: string
  codePostal: string
  dateAjout: string // YYYY-MM-DD
  agencyId?: string
  conseillerId?: string
  // Acquéreur
  budgetMin?: number
  budgetMax?: number
  surfaceMin?: number
  typeBienRecherche?: 'Maison' | 'Appartement' | 'Terrain' | 'Local commercial'
  // Propriétaire
  adresseBien?: string
  surfaceBien?: number
  prixEstime?: number
  typeBien?: 'Maison' | 'Appartement' | 'Terrain' | 'Local commercial'
  // Rapprochement
  matchAvec?: string
  scoreMatch?: number
}

export const CONTACT_TYPE_LABELS: Record<ContactType, string> = {
  acquereur: 'Acquéreur',
  proprietaire: 'Propriétaire',
  rapprochement: 'Rapprochement',
}

// ====================== Helpers ======================

const PRENOMS_F = [
  'Sophie', 'Camille', 'Sarah', 'Emma', 'Léa', 'Manon', 'Marie', 'Clara',
  'Pauline', 'Audrey', 'Marion', 'Chloé', 'Lucie', 'Anaïs', 'Inès', 'Jade',
  'Romane', 'Margaux', 'Caroline', 'Charlotte', 'Justine', 'Christine',
  'Isabelle', 'Nathalie',
]
const PRENOMS_M = [
  'Lucas', 'Théo', 'Hugo', 'Antoine', 'Maxime', 'Nathan', 'Bastien', 'Romain',
  'Vincent', 'Pierre', 'Christophe', 'François', 'Olivier', 'Patrick',
  'Bernard', 'Jean', 'Philippe', 'Henri', 'Adrien', 'Quentin', 'Damien',
  'Cédric', 'Florian', 'Mathieu',
]
const NOMS = [
  'Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit',
  'Durand', 'Leroy', 'Moreau', 'Simon', 'Laurent', 'Lefebvre', 'Michel',
  'Garcia', 'David', 'Bertrand', 'Roux', 'Vincent', 'Fournier', 'Morel',
  'Girard', 'André', 'Lefèvre', 'Mercier', 'Dupont', 'Lambert', 'Bonnet',
]
const STREETS = [
  'Rue Victor Hugo', 'Rue Émile Zola', 'Avenue Gambetta', 'Boulevard Pasteur',
  'Rue Jean Jaurès', 'Place de la République', 'Rue de la Gare',
  'Avenue du Maréchal Foch', 'Rue des Lilas', 'Rue des Acacias',
  'Chemin du Bois', 'Rue Nationale', 'Rue Saint-Aubert',
  'Rue Léon Gambetta', 'Boulevard de la Mer', 'Rue des Roses',
  'Place du Marché', 'Avenue de Verdun', 'Rue Pierre Mauroy',
  'Rue du 11 Novembre',
]
const TYPES_BIEN: Contact['typeBien'][] = [
  'Maison', 'Maison', 'Maison', 'Appartement', 'Appartement', 'Terrain',
]

function titleCase(s: string): string {
  return s
    .split(/([-\s])/)
    .map((part) =>
      part === '-' || part === ' '
        ? part
        : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase(),
    )
    .join('')
}

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length]
}

function phone(seed: number, mobile: boolean): string {
  const prefix = mobile ? '06' : '03'
  const n = Math.abs(seed * 31) % 100_000_000
  const s = String(n).padStart(8, '0')
  return `${prefix} ${s.slice(0, 2)} ${s.slice(2, 4)} ${s.slice(4, 6)} ${s.slice(6, 8)}`
}

function makeDate(seed: number): string {
  // Date entre 2026-01-01 et 2026-06-15
  const dayOffset = Math.abs(seed * 13) % 165
  const start = new Date(2026, 0, 1)
  start.setDate(start.getDate() + dayOffset)
  return start.toISOString().slice(0, 10)
}

// ====================== Génération ======================
// Plusieurs contacts par conseiller pour rendre le dashboard plus riche.
// Cible : ~12 contacts / conseiller = ~864 contacts au total.

function buildAcquereur(
  c: (typeof CONSEILLERS)[number],
  ag: (typeof AGENCES)[number],
  seed: number,
  villeTitle: string,
  idx: number,
): Contact {
  const isF = seed % 2 === 0
  const prenom = pick(isF ? PRENOMS_F : PRENOMS_M, seed)
  const nom = pick(NOMS, seed + 2)
  const budgetMin = 80_000 + ((seed * 3) % 12) * 20_000
  const budgetMax = budgetMin + 30_000 + ((seed * 5) % 7) * 10_000
  return {
    id: `a${idx}-${c.id}`,
    type: 'acquereur',
    prenom,
    nom,
    email: `${prenom.toLowerCase()}.${nom.toLowerCase().replace(/[^a-z]/g, '')}${seed}@email.fr`,
    telephone: phone(seed, true),
    ville: villeTitle,
    codePostal: ag.codePostal,
    dateAjout: makeDate(seed),
    agencyId: ag.id,
    conseillerId: c.id,
    budgetMin,
    budgetMax,
    surfaceMin: 50 + ((seed * 7) % 10) * 10,
    typeBienRecherche: pick(['Maison', 'Appartement'], seed + 1) as 'Maison' | 'Appartement',
  }
}

function buildProprietaire(
  c: (typeof CONSEILLERS)[number],
  ag: (typeof AGENCES)[number],
  seed: number,
  villeTitle: string,
  idx: number,
): Contact {
  const isF = seed % 2 === 1
  const prenom = pick(isF ? PRENOMS_F : PRENOMS_M, seed + 11)
  const nom = pick(NOMS, seed + 13)
  const adresseBien = `${1 + ((seed * 3) % 90)} ${pick(STREETS, seed + 17)}`
  const typeBien = pick(TYPES_BIEN, seed + 19) as Contact['typeBien']
  const surfaceBien = 60 + ((seed * 5) % 18) * 10
  const prixEstime = 90_000 + ((seed * 7) % 25) * 15_000
  return {
    id: `p${idx}-${c.id}`,
    type: 'proprietaire',
    prenom,
    nom,
    email: `${prenom.toLowerCase()}.${nom.toLowerCase().replace(/[^a-z]/g, '')}${seed}@email.fr`,
    telephone: phone(seed + 41, false),
    ville: villeTitle,
    codePostal: ag.codePostal,
    dateAjout: makeDate(seed + 7),
    agencyId: ag.id,
    conseillerId: c.id,
    adresseBien,
    surfaceBien,
    prixEstime,
    typeBien,
  }
}

function buildContactsForConseiller(
  c: (typeof CONSEILLERS)[number],
  cIdx: number,
): Contact[] {
  const ag = AGENCES.find((a) => a.id === c.agencyId)!
  const villeTitle = titleCase(ag.ville)
  const base = cIdx * 17 + 5
  const out: Contact[] = []

  // 5-8 acquéreurs
  const nbAcq = 5 + (base % 4)
  for (let i = 0; i < nbAcq; i++) {
    out.push(buildAcquereur(c, ag, base + i * 31, villeTitle, i + 1))
  }

  // 3-5 propriétaires
  const nbProp = 3 + (base % 3)
  const propStarts: Contact[] = []
  for (let i = 0; i < nbProp; i++) {
    const prop = buildProprietaire(c, ag, base + i * 47, villeTitle, i + 1)
    out.push(prop)
    propStarts.push(prop)
  }

  // 2-4 rapprochements (match les premiers acquéreurs avec les propriétaires)
  const nbRap = 2 + (base % 3)
  for (let i = 0; i < nbRap; i++) {
    const acqSrc = out[i] // un des acquéreurs créés au-dessus
    const prop = propStarts[i % propStarts.length]
    out.push({
      ...acqSrc,
      id: `r${i + 1}-${c.id}`,
      type: 'rapprochement',
      dateAjout: makeDate(base + 23 + i * 13),
      matchAvec: `${prop.prenom} ${prop.nom.toUpperCase()} — ${prop.adresseBien}, ${villeTitle}`,
      scoreMatch: 60 + ((base + i * 11) % 40),
      budgetMin: undefined,
      budgetMax: undefined,
      surfaceMin: undefined,
      typeBienRecherche: undefined,
    })
  }

  return out
}

export const CONTACTS: Contact[] = CONSEILLERS.flatMap((c, idx) =>
  buildContactsForConseiller(c, idx),
)

// Données mockées de 28 biens immobiliers.

export type DealType = 'vente' | 'location'
export type BienType = 'maison' | 'appartement' | 'terrain' | 'local'
export type StatusKey =
  | 'mandat-signe'
  | 'compromis-en-cours'
  | 'compromis-valide'
  | 'archive'
  | 'disponible'

export interface Bien {
  id: string
  ref: string
  title: string
  type: BienType
  subType?: string
  price: number // € (pour location : loyer mensuel)
  dealType: DealType
  address: string
  postalCode: string
  city: string
  surface: number // m²
  rooms?: number // p (pièces)
  bedrooms: number // ch
  dpe?: string // A → G
  ges?: string // A → G
  visits: number
  status: StatusKey
  tags?: string[]
  negotiators: string[]
  conseillerId?: string // id du conseiller responsable (assigné après création)
  imageSeed: string // utilisé pour picsum
}

export const STATUS_LABELS: Record<StatusKey, string> = {
  'mandat-signe': 'Mandat signé',
  'compromis-en-cours': 'Compromis en cours',
  'compromis-valide': 'Compromis validé',
  archive: 'Archivé',
  disponible: 'DISPONIBLE',
}

const MANUAL_BIENS: Bien[] = [
  {
    id: 'b01', ref: 'siege18031',
    title: 'Bien à vendre à Flines-lez-Raches',
    type: 'maison', subType: 'maison de village',
    price: 230000, dealType: 'vente',
    address: '1 Rue De Montreuil', postalCode: '59148', city: 'Flines-Lez-Raches',
    surface: 208, rooms: 10, bedrooms: 5,
    dpe: 'E', ges: 'C', visits: 0,
    status: 'compromis-en-cours', tags: ['Exclusif'],
    negotiators: ['Aurélie CODET'], imageSeed: 'bien01',
  },
  {
    id: 'b02', ref: 'siege17866',
    title: 'Maison coup de cœur sans travaux — 3 chambres avec jardin',
    type: 'maison', subType: 'maison de ville',
    price: 317900, dealType: 'vente',
    address: '19 Rue Du Haut Vinage', postalCode: '59290', city: 'Wasquehal',
    surface: 106, bedrooms: 3,
    dpe: 'C', ges: 'C', visits: 0,
    status: 'compromis-valide', tags: ['Simple'],
    negotiators: ['Aurélie CODET'], imageSeed: 'bien02',
  },
  {
    id: 'b03', ref: 'siege16257',
    title: 'Maison de 75 m² à découvrir sans tarder !',
    type: 'maison', subType: 'pavillon',
    price: 159900, dealType: 'vente',
    address: '37 Avenue Du Maréchal Foch', postalCode: '62390', city: 'Auxi-Le-Château',
    surface: 75, rooms: 5, bedrooms: 2,
    dpe: 'E', visits: 0,
    status: 'archive', tags: ['Oxycom'],
    negotiators: ['Marion BOUBERT', 'Charles-Henri BOUBERT'], imageSeed: 'bien03',
  },
  {
    id: 'b04', ref: 'siege17971',
    title: 'Semi-individuelle, garage — Gondecourt',
    type: 'maison',
    price: 174900, dealType: 'vente',
    address: '26bis Rue Du Marais', postalCode: '59147', city: 'Gondecourt',
    surface: 77.3, rooms: 4, bedrooms: 2,
    dpe: 'E', ges: 'E', visits: 0,
    status: 'mandat-signe', tags: ['Oxycom'],
    negotiators: ['Lucas PANTE', 'Delphine MAGRY'], imageSeed: 'bien04',
  },
  {
    id: 'b05', ref: 'g0400-1',
    title: 'À louer appartement type 2 bis à Lens',
    type: 'appartement', subType: 't2',
    price: 530, dealType: 'location',
    address: '208bis Route De La Bassée, BAT A APT 1 RDC', postalCode: '62300', city: 'Lens',
    surface: 42.8, rooms: 2, bedrooms: 1,
    dpe: 'D', ges: 'B', visits: 3,
    status: 'disponible', tags: ['Simple', 'Gestion'],
    negotiators: ['Sylvie MARTOUGIN', 'Loïc BLONDEL'], imageSeed: 'bien05',
  },
  {
    id: 'b06', ref: 'f1rf17249',
    title: 'Opportunité à saisir : 2 maisons + hangar 150 m² + dépendances + jardin',
    type: 'maison',
    price: 283000, dealType: 'vente',
    address: '146 Boulevard Des Alliés', postalCode: '59148', city: 'Flines-Lez-Raches',
    surface: 241.49, rooms: 12, bedrooms: 6,
    dpe: 'E', visits: 13,
    status: 'mandat-signe', tags: ['Oxyrenov'],
    negotiators: ['Aurélie CODET'], imageSeed: 'bien06',
  },
  {
    id: 'b07', ref: 'siege18045',
    title: 'Maison contemporaine avec piscine',
    type: 'maison', subType: 'contemporaine',
    price: 495000, dealType: 'vente',
    address: '14 Allée des Tilleuls', postalCode: '62223', city: 'Saint-Nicolas-lez-Arras',
    surface: 180, rooms: 7, bedrooms: 4,
    dpe: 'B', ges: 'A', visits: 8,
    status: 'mandat-signe', tags: ['Exclusif'],
    negotiators: ['Aurélie CODET'], imageSeed: 'bien07',
  },
  {
    id: 'b08', ref: 'siege18102',
    title: 'Appartement T3 lumineux centre-ville',
    type: 'appartement', subType: 't3',
    price: 189000, dealType: 'vente',
    address: '23 Rue Saint-Aubert', postalCode: '62000', city: 'Arras',
    surface: 78, rooms: 3, bedrooms: 2,
    dpe: 'D', ges: 'C', visits: 5,
    status: 'disponible',
    negotiators: ['Marion BOUBERT'], imageSeed: 'bien08',
  },
  {
    id: 'b09', ref: 'g0411-2',
    title: 'À louer T3 rénové avec balcon',
    type: 'appartement', subType: 't3',
    price: 720, dealType: 'location',
    address: '47 Boulevard Pasteur', postalCode: '62100', city: 'Calais',
    surface: 65, rooms: 3, bedrooms: 2,
    dpe: 'C', ges: 'B', visits: 2,
    status: 'disponible', tags: ['Gestion'],
    negotiators: ['Loïc BLONDEL'], imageSeed: 'bien09',
  },
  {
    id: 'b10', ref: 'siege18067',
    title: 'Maison familiale 5 chambres avec jardin',
    type: 'maison',
    price: 268000, dealType: 'vente',
    address: '12 Rue des Acacias', postalCode: '62110', city: 'Hénin-Beaumont',
    surface: 145, rooms: 7, bedrooms: 5,
    dpe: 'D', ges: 'C', visits: 4,
    status: 'compromis-en-cours',
    negotiators: ['Lucas PANTE'], imageSeed: 'bien10',
  },
  {
    id: 'b11', ref: 'siege18078',
    title: 'Charmante longère rénovée',
    type: 'maison', subType: 'longère',
    price: 215000, dealType: 'vente',
    address: '5 Chemin du Bois', postalCode: '62300', city: 'Lens',
    surface: 132, rooms: 6, bedrooms: 4,
    dpe: 'D', ges: 'D', visits: 7,
    status: 'mandat-signe', tags: ['Oxyrenov'],
    negotiators: ['Charles-Henri BOUBERT'], imageSeed: 'bien11',
  },
  {
    id: 'b12', ref: 'siege18089',
    title: 'Pavillon récent proche commodités',
    type: 'maison', subType: 'pavillon',
    price: 198500, dealType: 'vente',
    address: '34 Rue Émile Zola', postalCode: '62400', city: 'Béthune',
    surface: 95, rooms: 5, bedrooms: 3,
    dpe: 'C', ges: 'B', visits: 11,
    status: 'compromis-valide',
    negotiators: ['Marion BOUBERT'], imageSeed: 'bien12',
  },
  {
    id: 'b13', ref: 'g0422-3',
    title: 'Studio meublé proche gare',
    type: 'appartement', subType: 'studio',
    price: 410, dealType: 'location',
    address: '8 Place Victor Hugo', postalCode: '59500', city: 'Douai',
    surface: 24, rooms: 1, bedrooms: 1,
    dpe: 'E', ges: 'D', visits: 1,
    status: 'disponible', tags: ['Simple', 'Gestion'],
    negotiators: ['Sylvie MARTOUGIN'], imageSeed: 'bien13',
  },
  {
    id: 'b14', ref: 'siege18110',
    title: 'Maison de maître à rénover',
    type: 'maison', subType: 'maison de maître',
    price: 385000, dealType: 'vente',
    address: '17 Rue Nationale', postalCode: '59000', city: 'Lille',
    surface: 220, rooms: 9, bedrooms: 5,
    dpe: 'F', ges: 'F', visits: 6,
    status: 'mandat-signe', tags: ['Exclusif', 'Oxyrenov'],
    negotiators: ['Aurélie CODET'], imageSeed: 'bien14',
  },
  {
    id: 'b15', ref: 'siege18121',
    title: 'Belle propriété avec dépendances',
    type: 'maison',
    price: 549000, dealType: 'vente',
    address: '1 Route de Béthune', postalCode: '62500', city: 'Saint-Omer',
    surface: 285, rooms: 11, bedrooms: 6,
    dpe: 'D', ges: 'E', visits: 9,
    status: 'compromis-en-cours', tags: ['Exclusif'],
    negotiators: ['Lucas PANTE', 'Delphine MAGRY'], imageSeed: 'bien15',
  },
  {
    id: 'b16', ref: 'g0433-4',
    title: 'Maison à louer avec jardin',
    type: 'maison',
    price: 950, dealType: 'location',
    address: '22 Avenue Gambetta', postalCode: '59200', city: 'Tourcoing',
    surface: 110, rooms: 5, bedrooms: 3,
    dpe: 'C', ges: 'C', visits: 4,
    status: 'disponible', tags: ['Gestion'],
    negotiators: ['Loïc BLONDEL'], imageSeed: 'bien16',
  },
  {
    id: 'b17', ref: 'siege18142',
    title: 'Magnifique appartement vue mer',
    type: 'appartement', subType: 't4',
    price: 485000, dealType: 'vente',
    address: '8 Boulevard de la Mer', postalCode: '62520', city: 'Le Touquet-Paris-Plage',
    surface: 92, rooms: 4, bedrooms: 3,
    dpe: 'B', ges: 'A', visits: 15,
    status: 'mandat-signe', tags: ['Exclusif'],
    negotiators: ['Charles-Henri BOUBERT'], imageSeed: 'bien17',
  },
  {
    id: 'b18', ref: 'siege18154',
    title: 'Terrain constructible viabilisé',
    type: 'terrain',
    price: 68000, dealType: 'vente',
    address: 'Rue des Vergers', postalCode: '59140', city: 'Dunkerque',
    surface: 750, bedrooms: 0,
    visits: 2,
    status: 'disponible',
    negotiators: ['Marion BOUBERT'], imageSeed: 'bien18',
  },
  {
    id: 'b19', ref: 'siege18167',
    title: 'Maison neuve passive avec garage double',
    type: 'maison',
    price: 359000, dealType: 'vente',
    address: '14 Rue des Lilas', postalCode: '62200', city: 'Boulogne-sur-Mer',
    surface: 138, rooms: 6, bedrooms: 4,
    dpe: 'A', ges: 'A', visits: 12,
    status: 'compromis-valide', tags: ['Oxycom'],
    negotiators: ['Aurélie CODET'], imageSeed: 'bien19',
  },
  {
    id: 'b20', ref: 'g0444-5',
    title: 'Bel appartement T2 proche universités',
    type: 'appartement', subType: 't2',
    price: 620, dealType: 'location',
    address: '54 Rue Jean Jaurès', postalCode: '59100', city: 'Roubaix',
    surface: 48, rooms: 2, bedrooms: 1,
    dpe: 'D', ges: 'C', visits: 6,
    status: 'disponible', tags: ['Simple', 'Gestion'],
    negotiators: ['Sylvie MARTOUGIN'], imageSeed: 'bien20',
  },
  {
    id: 'b21', ref: 'siege18180',
    title: 'Maison de plain-pied avec terrain',
    type: 'maison', subType: 'plain-pied',
    price: 169000, dealType: 'vente',
    address: '3 Rue du 11 Novembre', postalCode: '59400', city: 'Cambrai',
    surface: 102, rooms: 5, bedrooms: 3,
    dpe: 'D', ges: 'D', visits: 3,
    status: 'mandat-signe',
    negotiators: ['Marion BOUBERT'], imageSeed: 'bien21',
  },
  {
    id: 'b22', ref: 'siege18193',
    title: 'Loft industriel rénové',
    type: 'appartement', subType: 'loft',
    price: 272000, dealType: 'vente',
    address: '88 Rue Léon Gambetta', postalCode: '59000', city: 'Lille',
    surface: 115, rooms: 4, bedrooms: 2,
    dpe: 'C', ges: 'B', visits: 14,
    status: 'compromis-en-cours', tags: ['Exclusif'],
    negotiators: ['Aurélie CODET', 'Charles-Henri BOUBERT'], imageSeed: 'bien22',
  },
  {
    id: 'b23', ref: 'siege18205',
    title: 'Maison de campagne charme et authenticité',
    type: 'maison',
    price: 224500, dealType: 'vente',
    address: '6 Rue des Champs', postalCode: '62600', city: 'Berck',
    surface: 165, rooms: 7, bedrooms: 4,
    dpe: 'E', ges: 'E', visits: 5,
    status: 'mandat-signe',
    negotiators: ['Lucas PANTE'], imageSeed: 'bien23',
  },
  {
    id: 'b24', ref: 'g0455-6',
    title: 'Studio rénové cœur de Lille',
    type: 'appartement', subType: 'studio',
    price: 495, dealType: 'location',
    address: '12 Rue Pierre Mauroy', postalCode: '59000', city: 'Lille',
    surface: 26, rooms: 1, bedrooms: 1,
    dpe: 'D', ges: 'C', visits: 8,
    status: 'disponible', tags: ['Gestion'],
    negotiators: ['Loïc BLONDEL'], imageSeed: 'bien24',
  },
  {
    id: 'b25', ref: 'siege18219',
    title: 'Bel ensemble à investir — 4 logements',
    type: 'maison',
    price: 410000, dealType: 'vente',
    address: '29 Rue des Frères Carlin', postalCode: '59300', city: 'Valenciennes',
    surface: 320, rooms: 16, bedrooms: 8,
    dpe: 'E', ges: 'E', visits: 11,
    status: 'mandat-signe', tags: ['Exclusif'],
    negotiators: ['Aurélie CODET'], imageSeed: 'bien25',
  },
  {
    id: 'b26', ref: 'siege18231',
    title: 'Maison rénovée — quartier calme',
    type: 'maison',
    price: 178000, dealType: 'vente',
    address: '7 Rue des Roses', postalCode: '62000', city: 'Arras',
    surface: 88, rooms: 4, bedrooms: 3,
    dpe: 'C', ges: 'B', visits: 6,
    status: 'compromis-valide',
    negotiators: ['Marion BOUBERT'], imageSeed: 'bien26',
  },
  {
    id: 'b27', ref: 'siege18244',
    title: 'Local commercial — emplacement n°1',
    type: 'local',
    price: 145000, dealType: 'vente',
    address: '54 Place du Marché', postalCode: '59100', city: 'Roubaix',
    surface: 85, bedrooms: 0,
    visits: 4,
    status: 'disponible', tags: ['Exclusif'],
    negotiators: ['Charles-Henri BOUBERT'], imageSeed: 'bien27',
  },
  {
    id: 'b28', ref: 'siege18256',
    title: 'Splendide villa familiale avec piscine',
    type: 'maison', subType: 'villa',
    price: 695000, dealType: 'vente',
    address: '1 Avenue de Verdun', postalCode: '62520', city: 'Le Touquet-Paris-Plage',
    surface: 245, rooms: 9, bedrooms: 5,
    dpe: 'A', ges: 'A', visits: 22,
    status: 'compromis-en-cours', tags: ['Exclusif'],
    negotiators: ['Aurélie CODET'], imageSeed: 'bien28',
  },
]

// ===== Générateur pseudo-aléatoire pour gonfler le catalogue =====
// Tirage déterministe basé sur l'index pour que les données soient stables
// entre rechargements et que les vignettes picsum restent les mêmes.

const EXTRA_COUNT = 572 // pour atteindre ~600 biens au total (~8 par conseiller)

const VENTE_TITLES = [
  'Maison de ville rénovée',
  'Pavillon avec jardin clos',
  'Charmant cottage',
  'Bel ensemble bourgeois',
  "Maison d'architecte",
  'Lumineuse demeure',
  'Maison familiale 4 chambres',
  'Pavillon récent — calme assuré',
  'Maison de caractère à rénover',
  'Belle longère pleine de charme',
  'Appartement T2 lumineux',
  'Appartement T3 traversant',
  'Grand T4 avec terrasse',
  'Duplex moderne',
  'Studio rénové centre-ville',
  'Loft atypique',
  'Penthouse vue dégagée',
  'Terrain constructible plat',
  'Local commercial avec vitrine',
  'Maison récente clé en main',
  'Pavillon des années 80',
  'Appartement avec balcon',
  'Maison sur sous-sol total',
  'Bel investissement locatif',
  "Maison atypique d'artiste",
]

const LOCATION_TITLES = [
  'À louer T2 proche commerces',
  'Location T3 avec balcon',
  'À louer studio meublé',
  'Maison à louer avec jardin',
  'Bel appartement à louer',
  'T1 lumineux à louer',
  'Location T4 familial',
  'Studio rénové à louer',
  'À louer maison de ville',
  "T2 à louer cœur de ville",
]

const TYPES: { type: BienType; subTypes: string[] }[] = [
  { type: 'maison', subTypes: ['maison de ville', 'pavillon', 'longère', 'plain-pied', 'maison de maître', 'villa', 'contemporaine', 'maison de village'] },
  { type: 'appartement', subTypes: ['t1', 't2', 't3', 't4', 't5', 'studio', 'loft', 'duplex'] },
  { type: 'terrain', subTypes: ['constructible', 'à bâtir', 'agricole'] },
  { type: 'local', subTypes: ['commercial', 'professionnel', 'entrepôt'] },
]

const CITIES: { name: string; cp: string }[] = [
  { name: 'Arras', cp: '62000' },
  { name: 'Lille', cp: '59000' },
  { name: 'Lens', cp: '62300' },
  { name: 'Béthune', cp: '62400' },
  { name: 'Douai', cp: '59500' },
  { name: 'Calais', cp: '62100' },
  { name: 'Roubaix', cp: '59100' },
  { name: 'Tourcoing', cp: '59200' },
  { name: 'Valenciennes', cp: '59300' },
  { name: 'Cambrai', cp: '59400' },
  { name: 'Saint-Omer', cp: '62500' },
  { name: 'Boulogne-sur-Mer', cp: '62200' },
  { name: 'Dunkerque', cp: '59140' },
  { name: 'Hénin-Beaumont', cp: '62110' },
  { name: 'Le Touquet-Paris-Plage', cp: '62520' },
  { name: 'Berck', cp: '62600' },
  { name: 'Abbeville', cp: '80100' },
  { name: 'Maubeuge', cp: '59600' },
  { name: 'Saint-Nicolas-lez-Arras', cp: '62223' },
  { name: 'Wasquehal', cp: '59290' },
  { name: 'Gondecourt', cp: '59147' },
  { name: 'Flines-Lez-Raches', cp: '59148' },
  { name: 'Auxi-Le-Château', cp: '62390' },
]

const STREETS = [
  'Rue Victor Hugo', 'Rue Émile Zola', 'Avenue Gambetta', 'Boulevard Pasteur',
  'Rue Jean Jaurès', 'Place de la République', 'Rue de la Gare', 'Avenue du Maréchal Foch',
  'Rue des Lilas', 'Rue des Acacias', 'Chemin du Bois', 'Rue Nationale',
  'Rue Saint-Aubert', 'Rue Léon Gambetta', 'Boulevard de la Mer', 'Rue des Roses',
  'Place du Marché', 'Avenue de Verdun', 'Rue Pierre Mauroy', 'Rue du 11 Novembre',
  'Rue des Frères Carlin', 'Route de Béthune', 'Rue des Vergers', 'Rue Lafayette',
  'Rue des Champs', 'Allée des Tilleuls', 'Avenue de la Liberté', 'Rue de la Paix',
]

const STATUSES: StatusKey[] = [
  'mandat-signe', 'mandat-signe', 'mandat-signe', // pondéré : plus de mandats signés
  'compromis-en-cours', 'compromis-en-cours',
  'compromis-valide',
  'disponible', 'disponible',
  'archive',
]

const TAG_POOLS = [
  [], [], // 30% sans tag
  ['Exclusif'], ['Simple'], ['Oxycom'], ['Oxyrenov'], ['Gestion'],
  ['Exclusif', 'Oxyrenov'], ['Simple', 'Gestion'],
]

const STAFF = [
  'Aurélie CODET', 'Marion BOUBERT', 'Charles-Henri BOUBERT',
  'Lucas PANTE', 'Delphine MAGRY', 'Sylvie MARTOUGIN', 'Loïc BLONDEL',
]

const DPE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G']

// PRNG déterministe (mulberry32) → données stables
function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function generateExtraBiens(): Bien[] {
  const out: Bien[] = []
  for (let i = 0; i < EXTRA_COUNT; i++) {
    const r = rng(1000 + i * 73)
    const idx = 29 + i
    const isLocation = r() < 0.18 // 18 % de locations
    const dealType: DealType = isLocation ? 'location' : 'vente'

    const typePool = isLocation
      ? [TYPES[0], TYPES[1], TYPES[1], TYPES[1]] // surtout appart en location
      : TYPES
    const typeChoice = typePool[Math.floor(r() * typePool.length)]
    const type = typeChoice.type
    const subType = typeChoice.subTypes[Math.floor(r() * typeChoice.subTypes.length)]

    const city = CITIES[Math.floor(r() * CITIES.length)]
    const street = STREETS[Math.floor(r() * STREETS.length)]
    const num = 1 + Math.floor(r() * 250)

    let price: number
    let surface: number
    let rooms: number | undefined
    let bedrooms: number

    if (type === 'terrain') {
      price = isLocation ? 0 : 30_000 + Math.floor(r() * 200_000)
      surface = 200 + Math.floor(r() * 2000)
      rooms = undefined
      bedrooms = 0
    } else if (type === 'local') {
      price = isLocation ? 800 + Math.floor(r() * 4000) : 80_000 + Math.floor(r() * 600_000)
      surface = 30 + Math.floor(r() * 350)
      rooms = undefined
      bedrooms = 0
    } else if (type === 'appartement') {
      if (isLocation) {
        price = 380 + Math.floor(r() * 1400)
      } else {
        price = 80_000 + Math.floor(r() * 500_000)
      }
      surface = 18 + Math.floor(r() * 130)
      rooms = 1 + Math.floor(r() * 5)
      bedrooms = Math.max(0, rooms - 1)
    } else {
      // maison
      if (isLocation) {
        price = 600 + Math.floor(r() * 1600)
      } else {
        price = 120_000 + Math.floor(r() * 600_000)
      }
      surface = 60 + Math.floor(r() * 220)
      rooms = 3 + Math.floor(r() * 9)
      bedrooms = Math.max(1, rooms - 2)
    }

    const titles = isLocation ? LOCATION_TITLES : VENTE_TITLES
    const title = titles[Math.floor(r() * titles.length)] + ' — ' + city.name

    const dpe = type !== 'terrain' ? DPE_LETTERS[Math.floor(r() * 7)] : undefined
    const ges = type !== 'terrain' && r() > 0.3 ? DPE_LETTERS[Math.floor(r() * 7)] : undefined

    const status: StatusKey = isLocation
      ? 'disponible'
      : STATUSES[Math.floor(r() * STATUSES.length)]

    const tags = TAG_POOLS[Math.floor(r() * TAG_POOLS.length)]

    const negCount = r() < 0.35 ? 2 : 1
    const negs: string[] = []
    while (negs.length < negCount) {
      const n = STAFF[Math.floor(r() * STAFF.length)]
      if (!negs.includes(n)) negs.push(n)
    }

    const visits = Math.floor(r() * 25)

    const refPrefix = isLocation ? 'g' : 'siege'
    const ref = `${refPrefix}${18300 + idx}`

    out.push({
      id: `b${String(idx).padStart(3, '0')}`,
      ref,
      title,
      type,
      subType: subType,
      price,
      dealType,
      address: `${num} ${street}`,
      postalCode: city.cp,
      city: city.name,
      surface,
      rooms,
      bedrooms,
      dpe,
      ges,
      visits,
      status,
      tags: tags && tags.length > 0 ? [...tags] : undefined,
      negotiators: negs,
      imageSeed: `bien${idx}`,
    })
  }
  return out
}

// Import différé pour éviter une dépendance circulaire avec agences.ts
import { findAgencyForCity, getConseillersForAgency } from './agences'

// Assigne chaque bien à un conseiller de son agence (déterministe par id)
function assignConseiller(bien: Bien, idx: number): Bien {
  const agency = findAgencyForCity(bien.city)
  const conseillers = getConseillersForAgency(agency.id)
  const c = conseillers[idx % conseillers.length]
  return {
    ...bien,
    conseillerId: c.id,
    // On garde les anciens négociateurs ET on ajoute le conseiller en premier
    negotiators: bien.negotiators.includes(c.nom)
      ? bien.negotiators
      : [c.nom, ...bien.negotiators].slice(0, 2),
  }
}

export const BIENS: Bien[] = [...MANUAL_BIENS, ...generateExtraBiens()].map(
  (b, i) => assignConseiller(b, i),
)

// Les 24 agences du réseau Pulp Immobilier

export interface Agence {
  id: string
  nom: string
  ville: string
  codePostal: string
  adresse: string
  tel?: string
}

export interface Conseiller {
  id: string
  nom: string
  agencyId: string
}

// Pool de prénoms / noms pour générer les conseillers
const PRENOMS = [
  'Aurélie', 'Marion', 'Charles-Henri', 'Lucas', 'Delphine', 'Sylvie', 'Loïc',
  'Sophie', 'Julien', 'Camille', 'Thomas', 'Émilie', 'Nicolas', 'Manon',
  'Antoine', 'Léa', 'Romain', 'Pauline', 'Mathieu', 'Inès', 'Quentin',
  'Jade', 'Alexandre', 'Louise',
]
const NOMS = [
  'CODET', 'BOUBERT', 'PANTE', 'MAGRY', 'MARTOUGIN', 'BLONDEL', 'DUBOIS',
  'LEFEVRE', 'MARTIN', 'MOREAU', 'ROUX', 'GIRARD', 'FOURNIER', 'LAURENT',
  'SIMON', 'RICHARD', 'PETIT', 'DURAND', 'LEROY', 'BERNARD', 'THOMAS',
  'ROBERT', 'GARCIA', 'LAMBERT',
]

export const AGENCES: Agence[] = [
  { id: 'arras', nom: 'PULP IMMOBILIER ARRAS', ville: 'ARRAS', codePostal: '62000', adresse: '1 Boulevard Robert Schuman', tel: '03 74 04 12 34' },
  { id: 'bethune', nom: 'PULP IMMOBILIER BÉTHUNE', ville: 'BÉTHUNE', codePostal: '62400', adresse: '26 Rue des Treilles', tel: '03 74 04 12 34' },
  { id: 'biache', nom: 'PULP IMMOBILIER BIACHE', ville: 'BIACHE', codePostal: '62118', adresse: '12 Rue du Mal Foch, Biache-Saint-Vaast', tel: '03 74 04 12 34' },
  { id: 'billy-berclau', nom: 'PULP IMMOBILIER BILLY-BERCLAU', ville: 'BILLY-BERCLAU', codePostal: '62138', adresse: '2b rue du 11 Novembre', tel: '03 74 04 12 34' },
  { id: 'boulogne', nom: 'PULP IMMOBILIER BOULOGNE-SUR-MER', ville: 'BOULOGNE-SUR-MER', codePostal: '62200', adresse: '80 rue Nationale', tel: '07 45 10 76 56' },
  { id: 'carvin', nom: 'PULP IMMOBILIER CARVIN', ville: 'CARVIN', codePostal: '62220', adresse: '46 rue Edouard Plachez', tel: '03 74 04 12 34' },
  { id: 'divion', nom: 'PULP IMMOBILIER DIVION', ville: 'DIVION', codePostal: '62460', adresse: '2 rue Pasteur', tel: '03 74 04 12 34' },
  { id: 'douai', nom: 'PULP IMMOBILIER DOUAI', ville: 'DOUAI', codePostal: '59500', adresse: '433 rue de Paris', tel: '03 74 04 12 34' },
  { id: 'estaires', nom: 'PULP IMMOBILIER ESTAIRES', ville: 'ESTAIRES', codePostal: '59940', adresse: '20 rue du Général De Gaulle', tel: '03 74 04 12 34' },
  { id: 'flines', nom: 'PULP IMMOBILIER FLINES-LEZ-RACHES', ville: 'FLINES-LEZ-RACHES', codePostal: '59148', adresse: '6 rue des résistants' },
  { id: 'halluin', nom: 'PULP IMMOBILIER HALLUIN', ville: 'HALLUIN', codePostal: '59250', adresse: '77 bis rue de Lille' },
  { id: 'hazebrouck', nom: 'PULP IMMOBILIER HAZEBROUCK', ville: 'HAZEBROUCK', codePostal: '59190', adresse: "24 Rue de l'Église", tel: '03 74 04 12 34' },
  { id: 'haubourdin', nom: 'PULP IMMOBILIER HAUBOURDIN', ville: 'HAUBOURDIN', codePostal: '59320', adresse: '242 Rue Sadi Carnot', tel: '03 74 04 12 34' },
  { id: 'henin', nom: 'PULP IMMOBILIER HÉNIN-BEAUMONT', ville: 'HÉNIN-BEAUMONT', codePostal: '62110', adresse: '160 rue Elie Gruyelle', tel: '03 74 04 12 34' },
  { id: 'hesdin', nom: 'PULP IMMOBILIER HESDIN-LA-FORÊT', ville: 'HESDIN-LA-FORÊT', codePostal: '62140', adresse: '14 Rue Daniel Lereuil', tel: '03 74 04 12 34' },
  { id: 'isbergues', nom: 'PULP IMMOBILIER ISBERGUES', ville: 'ISBERGUES', codePostal: '62330', adresse: '69 Rue Roger Salengro', tel: '03 74 04 12 34' },
  { id: 'lamadeleine', nom: 'PULP IMMOBILIER LA MADELEINE', ville: 'LA MADELEINE', codePostal: '59110', adresse: '140 Avenue Saint-Maur' },
  { id: 'larochelle', nom: 'PULP IMMOBILIER LA ROCHELLE', ville: 'LA ROCHELLE', codePostal: '17000', adresse: '54 Av. des Cordeliers', tel: '03 74 04 12 34' },
  { id: 'lens', nom: 'PULP IMMOBILIER LENS', ville: 'LENS', codePostal: '62300', adresse: "1 route d'Arras", tel: '03 74 04 12 34' },
  { id: 'lievin', nom: 'PULP IMMOBILIER LIÉVIN', ville: 'LIÉVIN', codePostal: '62800', adresse: '80 Rue Jean-Baptiste Défernez', tel: '03 74 04 12 34' },
  { id: 'nantes', nom: 'PULP IMMOBILIER NANTES', ville: 'NANTES', codePostal: '44000', adresse: "11 All. de l'Île Gloriette" },
  { id: 'sains', nom: 'PULP IMMOBILIER SAINS-EN-GOHELLE', ville: 'SAINS-EN-GOHELLE', codePostal: '62114', adresse: '177 Av François Mitterrand', tel: '03 74 04 12 34' },
  { id: 'seclin', nom: 'PULP IMMOBILIER SECLIN', ville: 'SECLIN', codePostal: '59113', adresse: 'à venir', tel: '06 48 26 23 85' },
  { id: 'somain', nom: 'PULP IMMOBILIER SOMAIN', ville: 'SOMAIN', codePostal: '59490', adresse: '13 place Jean Jaurès', tel: '03 74 04 12 34' },
]

// Mapping ville (normalisée) → id agence pour les biens des villes voisines.
// Si une ville n'a pas d'agence directe, on rattache à l'agence la plus proche.
const CITY_TO_AGENCY: Record<string, string> = {
  // Match direct (ville Pulp)
  'arras': 'arras',
  'béthune': 'bethune',
  'biache': 'biache',
  'billy-berclau': 'billy-berclau',
  'boulogne-sur-mer': 'boulogne',
  'carvin': 'carvin',
  'divion': 'divion',
  'douai': 'douai',
  'estaires': 'estaires',
  'flines-lez-raches': 'flines',
  'halluin': 'halluin',
  'hazebrouck': 'hazebrouck',
  'haubourdin': 'haubourdin',
  'hénin-beaumont': 'henin',
  'hesdin-la-forêt': 'hesdin',
  'isbergues': 'isbergues',
  'la madeleine': 'lamadeleine',
  'la rochelle': 'larochelle',
  'lens': 'lens',
  'liévin': 'lievin',
  'nantes': 'nantes',
  'sains-en-gohelle': 'sains',
  'seclin': 'seclin',
  'somain': 'somain',
  // Mappings villes voisines → agence la plus proche
  'saint-nicolas-lez-arras': 'arras',
  'auxi-le-château': 'hesdin',
  'wasquehal': 'lamadeleine',
  'gondecourt': 'seclin',
  'lille': 'lamadeleine',
  'roubaix': 'halluin',
  'tourcoing': 'halluin',
  'valenciennes': 'douai',
  'cambrai': 'douai',
  'saint-omer': 'bethune',
  'calais': 'boulogne',
  'dunkerque': 'estaires',
  'le touquet-paris-plage': 'boulogne',
  'berck': 'hesdin',
  'abbeville': 'hesdin',
  'maubeuge': 'douai',
}

export function findAgencyForCity(city: string): Agence {
  const key = city.trim().toLowerCase()
  const id = CITY_TO_AGENCY[key] ?? 'arras' // défaut Arras
  return AGENCES.find((a) => a.id === id) ?? AGENCES[0]
}

// 3 conseillers par agence — déterministe (basé sur l'index de l'agence)
export const CONSEILLERS: Conseiller[] = AGENCES.flatMap((ag, agIdx) => {
  return Array.from({ length: 3 }, (_, i) => {
    const seed = agIdx * 7 + i * 3
    return {
      id: `${ag.id}-c${i + 1}`,
      nom: `${PRENOMS[seed % PRENOMS.length]} ${NOMS[(seed * 5) % NOMS.length]}`,
      agencyId: ag.id,
    }
  })
})

export function getConseillersForAgency(agencyId: string): Conseiller[] {
  return CONSEILLERS.filter((c) => c.agencyId === agencyId)
}

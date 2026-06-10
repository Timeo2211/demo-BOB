// Types des donnees renvoyees par l'API.
// Synchronisees avec la structure du mock (mock-server/data/*.json).

export interface Agence {
  id: string
  nom: string
  ville: string
  codePostal: string
  responsable: string
  telephone: string
}

export interface Conseiller {
  id: string
  nom: string
  agenceId: string
  email: string
  telephone: string
  dateEntree: string
  noteOpinionSysteme: number
  scale: number
}

export type DashboardScope = 'conseiller' | 'agence' | 'global'

export interface DashboardMeta {
  conseiller: string | null
  conseillerId: string | null
  agence: string | null
  agenceId: string | null
  periode: { debut: string; fin: string }
  noteOpinionSysteme: number | null
  devise: string
  scope: DashboardScope
  nbAgences?: number
  nbConseillers?: number
}

export interface KpiProprietaires {
  actionCo: number
  contacts: number
  estimations: number
  estimationsObjectif: number
  tauxTransformation: number
  mandats: number
  mandatsObjectif: number
}

export interface KpiAcquereurs {
  actionCo: number
  contacts: number
  visites: number
  tauxTransformation: number
  offres: number
  ventes: number
}

export interface LabelValeur {
  label: string
  valeur: number
}
export interface TypeValeur {
  type: string
  valeur: number
}
export interface SourceValeur {
  source: string
  valeur: number
}
export interface SourceMontant {
  source: string
  montant: number
}
export interface TrancheValeur {
  tranche: string
  valeur: number
}
export interface AgenceValeur {
  agence: string
  valeur: number
}
export interface MotifValeur {
  motif: string
  valeur: number
}
export interface EtapeValeur {
  etape: string
  valeur: number
}

export interface RecapRow {
  estimations: number
  mandats: number
  ventes: number
  nbConseillers: number
}

export interface Dashboard {
  meta: DashboardMeta
  periode: { debut: string; fin: string }
  ca: {
    enregistreHT: number
    annuleHT: number
    reelHT: number
    previsionnelHT: number
    encaisseHT: number
    aEncaisserHT: number
    objectifHT: number
  }
  kpi: {
    proprietaires: KpiProprietaires
    acquereurs: KpiAcquereurs
  }
  actionCommerciale: {
    prospection: LabelValeur[]
    proprietaires: LabelValeur[]
    acquereurs: LabelValeur[]
    locataires: LabelValeur[]
  }
  contacts: {
    proprietaires: SourceValeur[]
    acquereurs: SourceValeur[]
  }
  estimationProvenance: TypeValeur[]
  rapportEstimationMandat: {
    parMois: { mois: string; estimation: number; mandat: number }[]
    tauxTransformation: number
  }
  mandats: {
    parType: TypeValeur[]
    autres: TypeValeur[]
    honorairesPotentielsHT: number
  }
  ancienneteMandats: {
    enCours: TrancheValeur[]
    vendus: TrancheValeur[]
  }
  rapportVisiteMandat: {
    parMois: { mois: string; mandat: number; visite: number }[]
    moyenneVisiteParMandat: number
  }
  compromis: {
    position: TypeValeur[]
    interAgence: AgenceValeur[]
  }
  sourceCA: SourceMontant[]
  bonVisiteQuestionnaire: {
    visites: number
    bonDeVisite: number
    questionnaire: number
    tauxBonVisite: number
    tauxQuestionnaire: number
  }
  affaires: {
    signees: number
    annulees: number
    conditionsLevees: number
    encaissees: number
    baux: number
  }
  affairesAnnuleesMotif: MotifValeur[]
  funnelCommercial: EtapeValeur[]
  recap: {
    conseiller: RecapRow | null
    agence: RecapRow | null
    reseaux: RecapRow
  }
}

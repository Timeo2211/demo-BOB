// ============================================================
// Mock API "in-browser" — réplique la logique du serveur Express
// dans le bundle React pour permettre un déploiement 100% statique
// (Vercel/Netlify/Cloudflare Pages sans backend).
//
// Quand `VITE_API_URL` est définie, `api/client.ts` utilise fetch
// vers la vraie API. Sinon, il bascule ici.
// ============================================================

import agencesData from '../../mock-server/data/agences.json'
import conseillersData from '../../mock-server/data/conseillers.json'
import templateData from '../../mock-server/data/dashboard-template.json'
import type { Agence, Conseiller, Dashboard } from '../types'

const AGENCES = agencesData as Agence[]
const CONSEILLERS = conseillersData as Conseiller[]
const TEMPLATE = templateData as unknown as Record<string, unknown>

// ---------- Helpers numériques ----------

const pct = (num: number, denom: number): number =>
  denom > 0 ? Math.round((num / denom) * 100) : 0
const round100 = (n: number): number => Math.round(n / 100) * 100
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x))

const DATA_YEAR = 2026
const MONTH_NUM: Record<string, number> = {
  janvier: 1,
  février: 2,
  fevrier: 2,
  mars: 3,
  avril: 4,
  mai: 5,
  juin: 6,
  juillet: 7,
  août: 8,
  aout: 8,
  septembre: 9,
  octobre: 10,
  novembre: 11,
  décembre: 12,
  decembre: 12,
}

function parseISODate(s: string | null | undefined): Date | null {
  if (!s) return null
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? null : d
}

// ---------- Logique principale (portée depuis server.js) ----------
// Les types `any` sont assumés ici : ces fonctions manipulent des objets
// dont la forme est garantie par le template JSON et par les tests E2E.
// Le type strict est appliqué en sortie via `Dashboard`.

/* eslint-disable @typescript-eslint/no-explicit-any */

function scaleDashboard(template: any, conseiller: Conseiller, agence: Agence | undefined): any {
  const scale = conseiller.scale ?? 1
  const sci = (n: number) => Math.round((n || 0) * scale)
  const sc100 = (n: number) => round100((n || 0) * scale)
  const scaleArr = (arr: any[]) => arr.map((x) => ({ ...x, valeur: sci(x.valeur) }))

  const d = clone(template)
  delete d._note

  d.meta = {
    ...d.meta,
    conseiller: conseiller.nom,
    conseillerId: conseiller.id,
    agence: agence?.nom ?? null,
    agenceId: conseiller.agenceId,
    noteOpinionSysteme: conseiller.noteOpinionSysteme ?? null,
  }

  for (const k of Object.keys(d.ca)) d.ca[k] = sc100(d.ca[k])

  for (const cat of ['proprietaires', 'acquereurs']) {
    for (const k of Object.keys(d.kpi[cat])) {
      if (k !== 'tauxTransformation') d.kpi[cat][k] = sci(d.kpi[cat][k])
    }
  }
  d.kpi.proprietaires.tauxTransformation = pct(
    d.kpi.proprietaires.mandats,
    d.kpi.proprietaires.estimations,
  )
  d.kpi.acquereurs.tauxTransformation = pct(
    d.kpi.acquereurs.ventes,
    d.kpi.acquereurs.visites,
  )

  for (const cat of Object.keys(d.actionCommerciale)) {
    d.actionCommerciale[cat] = scaleArr(d.actionCommerciale[cat])
  }
  for (const cat of Object.keys(d.contacts)) {
    d.contacts[cat] = scaleArr(d.contacts[cat])
  }
  d.estimationProvenance = scaleArr(d.estimationProvenance)

  d.rapportEstimationMandat.parMois = d.rapportEstimationMandat.parMois.map((x: any) => ({
    mois: x.mois,
    estimation: sci(x.estimation),
    mandat: sci(x.mandat),
  }))
  const e = d.rapportEstimationMandat.parMois.reduce((s: number, x: any) => s + x.estimation, 0)
  const m = d.rapportEstimationMandat.parMois.reduce((s: number, x: any) => s + x.mandat, 0)
  d.rapportEstimationMandat.tauxTransformation = pct(m, e)

  d.mandats.parType = scaleArr(d.mandats.parType)
  d.mandats.autres = scaleArr(d.mandats.autres)
  d.mandats.honorairesPotentielsHT = sc100(d.mandats.honorairesPotentielsHT)

  d.ancienneteMandats.enCours = scaleArr(d.ancienneteMandats.enCours)
  d.ancienneteMandats.vendus = scaleArr(d.ancienneteMandats.vendus)

  d.rapportVisiteMandat.parMois = d.rapportVisiteMandat.parMois.map((x: any) => ({
    mois: x.mois,
    mandat: sci(x.mandat),
    visite: sci(x.visite),
  }))
  const m2 = d.rapportVisiteMandat.parMois.reduce((s: number, x: any) => s + x.mandat, 0)
  const v = d.rapportVisiteMandat.parMois.reduce((s: number, x: any) => s + x.visite, 0)
  d.rapportVisiteMandat.moyenneVisiteParMandat =
    m2 > 0 ? Math.round((v / m2) * 10) / 10 : 0

  d.compromis.position = scaleArr(d.compromis.position)
  d.compromis.interAgence = scaleArr(d.compromis.interAgence)

  d.sourceCA = d.sourceCA.map((x: any) => ({ source: x.source, montant: sc100(x.montant) }))

  d.bonVisiteQuestionnaire.visites = sci(d.bonVisiteQuestionnaire.visites)
  d.bonVisiteQuestionnaire.bonDeVisite = sci(d.bonVisiteQuestionnaire.bonDeVisite)
  d.bonVisiteQuestionnaire.questionnaire = sci(d.bonVisiteQuestionnaire.questionnaire)
  d.bonVisiteQuestionnaire.tauxBonVisite = pct(
    d.bonVisiteQuestionnaire.bonDeVisite,
    d.bonVisiteQuestionnaire.visites,
  )
  d.bonVisiteQuestionnaire.tauxQuestionnaire = pct(
    d.bonVisiteQuestionnaire.questionnaire,
    d.bonVisiteQuestionnaire.visites,
  )

  for (const k of Object.keys(d.affaires)) d.affaires[k] = sci(d.affaires[k])
  d.affairesAnnuleesMotif = scaleArr(d.affairesAnnuleesMotif)
  d.funnelCommercial = scaleArr(d.funnelCommercial)

  return d
}

function aggregateDashboards(list: any[], meta: any): any {
  if (list.length === 0) return null
  if (list.length === 1) return { ...list[0], meta }

  const sumKey = (arrs: any[][], keyField: string, valField = 'valeur'): any[] => {
    const map = new Map<string, number>()
    for (const arr of arrs) {
      for (const item of arr) {
        const k = item[keyField]
        map.set(k, (map.get(k) || 0) + (item[valField] || 0))
      }
    }
    return Array.from(map.entries()).map(([k, v]) => ({ [keyField]: k, [valField]: v }))
  }

  const out: any = { meta, periode: list[0].periode }

  out.ca = {}
  for (const k of Object.keys(list[0].ca)) {
    out.ca[k] = list.reduce((s: number, x: any) => s + (x.ca[k] || 0), 0)
  }

  out.kpi = { proprietaires: {}, acquereurs: {} }
  for (const cat of ['proprietaires', 'acquereurs']) {
    for (const k of Object.keys(list[0].kpi[cat])) {
      if (k !== 'tauxTransformation') {
        out.kpi[cat][k] = list.reduce((s: number, x: any) => s + x.kpi[cat][k], 0)
      }
    }
  }
  out.kpi.proprietaires.tauxTransformation = pct(
    out.kpi.proprietaires.mandats,
    out.kpi.proprietaires.estimations,
  )
  out.kpi.acquereurs.tauxTransformation = pct(
    out.kpi.acquereurs.ventes,
    out.kpi.acquereurs.visites,
  )

  out.actionCommerciale = {}
  for (const cat of Object.keys(list[0].actionCommerciale)) {
    out.actionCommerciale[cat] = sumKey(
      list.map((x) => x.actionCommerciale[cat]),
      'label',
    )
  }

  out.contacts = {
    proprietaires: sumKey(list.map((x) => x.contacts.proprietaires), 'source'),
    acquereurs: sumKey(list.map((x) => x.contacts.acquereurs), 'source'),
  }

  out.estimationProvenance = sumKey(list.map((x) => x.estimationProvenance), 'type')

  const moisList = list[0].rapportEstimationMandat.parMois.map((x: any) => x.mois)
  out.rapportEstimationMandat = {
    parMois: moisList.map((mois: string) => ({
      mois,
      estimation: list.reduce(
        (s: number, x: any) =>
          s + (x.rapportEstimationMandat.parMois.find((p: any) => p.mois === mois)?.estimation || 0),
        0,
      ),
      mandat: list.reduce(
        (s: number, x: any) =>
          s + (x.rapportEstimationMandat.parMois.find((p: any) => p.mois === mois)?.mandat || 0),
        0,
      ),
    })),
  }
  const totalE = out.rapportEstimationMandat.parMois.reduce((s: number, x: any) => s + x.estimation, 0)
  const totalM = out.rapportEstimationMandat.parMois.reduce((s: number, x: any) => s + x.mandat, 0)
  out.rapportEstimationMandat.tauxTransformation = pct(totalM, totalE)

  out.mandats = {
    parType: sumKey(list.map((x) => x.mandats.parType), 'type'),
    autres: sumKey(list.map((x) => x.mandats.autres), 'type'),
    honorairesPotentielsHT: list.reduce(
      (s: number, x: any) => s + x.mandats.honorairesPotentielsHT,
      0,
    ),
  }

  out.ancienneteMandats = {
    enCours: sumKey(list.map((x) => x.ancienneteMandats.enCours), 'tranche'),
    vendus: sumKey(list.map((x) => x.ancienneteMandats.vendus), 'tranche'),
  }

  const moisList2 = list[0].rapportVisiteMandat.parMois.map((x: any) => x.mois)
  out.rapportVisiteMandat = {
    parMois: moisList2.map((mois: string) => ({
      mois,
      mandat: list.reduce(
        (s: number, x: any) =>
          s + (x.rapportVisiteMandat.parMois.find((p: any) => p.mois === mois)?.mandat || 0),
        0,
      ),
      visite: list.reduce(
        (s: number, x: any) =>
          s + (x.rapportVisiteMandat.parMois.find((p: any) => p.mois === mois)?.visite || 0),
        0,
      ),
    })),
  }
  const totM = out.rapportVisiteMandat.parMois.reduce((s: number, x: any) => s + x.mandat, 0)
  const totV = out.rapportVisiteMandat.parMois.reduce((s: number, x: any) => s + x.visite, 0)
  out.rapportVisiteMandat.moyenneVisiteParMandat =
    totM > 0 ? Math.round((totV / totM) * 10) / 10 : 0

  out.compromis = {
    position: sumKey(list.map((x) => x.compromis.position), 'type'),
    interAgence: sumKey(list.map((x) => x.compromis.interAgence), 'agence'),
  }

  out.sourceCA = sumKey(list.map((x) => x.sourceCA), 'source', 'montant')

  out.bonVisiteQuestionnaire = {
    visites: list.reduce((s: number, x: any) => s + x.bonVisiteQuestionnaire.visites, 0),
    bonDeVisite: list.reduce((s: number, x: any) => s + x.bonVisiteQuestionnaire.bonDeVisite, 0),
    questionnaire: list.reduce(
      (s: number, x: any) => s + x.bonVisiteQuestionnaire.questionnaire,
      0,
    ),
  }
  out.bonVisiteQuestionnaire.tauxBonVisite = pct(
    out.bonVisiteQuestionnaire.bonDeVisite,
    out.bonVisiteQuestionnaire.visites,
  )
  out.bonVisiteQuestionnaire.tauxQuestionnaire = pct(
    out.bonVisiteQuestionnaire.questionnaire,
    out.bonVisiteQuestionnaire.visites,
  )

  out.affaires = {}
  for (const k of Object.keys(list[0].affaires)) {
    out.affaires[k] = list.reduce((s: number, x: any) => s + x.affaires[k], 0)
  }
  out.affairesAnnuleesMotif = sumKey(list.map((x) => x.affairesAnnuleesMotif), 'motif')
  out.funnelCommercial = sumKey(list.map((x) => x.funnelCommercial), 'etape')

  return out
}

function applyDateFilter(dashboard: any, dateDebut?: string, dateFin?: string): any {
  const debut = parseISODate(dateDebut)
  const fin = parseISODate(dateFin)
  if (!debut && !fin) return dashboard

  const monthInRange = (monthName: string): boolean => {
    const m = MONTH_NUM[String(monthName).toLowerCase().trim()]
    if (!m) return true
    const monthStart = new Date(DATA_YEAR, m - 1, 1)
    const monthEnd = new Date(DATA_YEAR, m, 0)
    if (debut && monthEnd < debut) return false
    if (fin && monthStart > fin) return false
    return true
  }

  const filteredEstim = dashboard.rapportEstimationMandat.parMois.filter((x: any) =>
    monthInRange(x.mois),
  )
  const filteredVisite = dashboard.rapportVisiteMandat.parMois.filter((x: any) =>
    monthInRange(x.mois),
  )

  const totalMonths = dashboard.rapportEstimationMandat.parMois.length
  const keptMonths = filteredEstim.length
  const factor = totalMonths > 0 ? keptMonths / totalMonths : 0

  const out = clone(dashboard)
  out.meta.periode = {
    debut: dateDebut || out.meta.periode.debut,
    fin: dateFin || out.meta.periode.fin,
  }
  out.meta.dateFilterFactor = Number(factor.toFixed(2))

  if (factor >= 1) return out

  const sci = (n: number) => Math.round((n || 0) * factor)
  const sc100 = (n: number) => Math.round(((n || 0) * factor) / 100) * 100
  const scaleArr = (arr: any[]) => arr.map((x) => ({ ...x, valeur: sci(x.valeur) }))

  out.rapportEstimationMandat.parMois = filteredEstim
  const totalE2 = filteredEstim.reduce((s: number, x: any) => s + x.estimation, 0)
  const totalM2 = filteredEstim.reduce((s: number, x: any) => s + x.mandat, 0)
  out.rapportEstimationMandat.tauxTransformation = pct(totalM2, totalE2)

  out.rapportVisiteMandat.parMois = filteredVisite
  const tm = filteredVisite.reduce((s: number, x: any) => s + x.mandat, 0)
  const tv = filteredVisite.reduce((s: number, x: any) => s + x.visite, 0)
  out.rapportVisiteMandat.moyenneVisiteParMandat =
    tm > 0 ? Math.round((tv / tm) * 10) / 10 : 0

  for (const k of Object.keys(out.ca)) out.ca[k] = sc100(out.ca[k])

  for (const cat of ['proprietaires', 'acquereurs']) {
    for (const k of Object.keys(out.kpi[cat])) {
      if (k !== 'tauxTransformation') out.kpi[cat][k] = sci(out.kpi[cat][k])
    }
  }
  out.kpi.proprietaires.tauxTransformation = pct(
    out.kpi.proprietaires.mandats,
    out.kpi.proprietaires.estimations,
  )
  out.kpi.acquereurs.tauxTransformation = pct(
    out.kpi.acquereurs.ventes,
    out.kpi.acquereurs.visites,
  )

  for (const cat of Object.keys(out.actionCommerciale)) {
    out.actionCommerciale[cat] = scaleArr(out.actionCommerciale[cat])
  }
  for (const cat of Object.keys(out.contacts)) {
    out.contacts[cat] = scaleArr(out.contacts[cat])
  }
  out.estimationProvenance = scaleArr(out.estimationProvenance)

  out.mandats.parType = scaleArr(out.mandats.parType)
  out.mandats.autres = scaleArr(out.mandats.autres)
  out.mandats.honorairesPotentielsHT = sc100(out.mandats.honorairesPotentielsHT)

  out.ancienneteMandats.enCours = scaleArr(out.ancienneteMandats.enCours)
  out.ancienneteMandats.vendus = scaleArr(out.ancienneteMandats.vendus)

  out.compromis.position = scaleArr(out.compromis.position)
  out.compromis.interAgence = scaleArr(out.compromis.interAgence)

  out.sourceCA = out.sourceCA.map((x: any) => ({
    source: x.source,
    montant: sc100(x.montant),
  }))

  out.bonVisiteQuestionnaire.visites = sci(out.bonVisiteQuestionnaire.visites)
  out.bonVisiteQuestionnaire.bonDeVisite = sci(out.bonVisiteQuestionnaire.bonDeVisite)
  out.bonVisiteQuestionnaire.questionnaire = sci(out.bonVisiteQuestionnaire.questionnaire)
  out.bonVisiteQuestionnaire.tauxBonVisite = pct(
    out.bonVisiteQuestionnaire.bonDeVisite,
    out.bonVisiteQuestionnaire.visites,
  )
  out.bonVisiteQuestionnaire.tauxQuestionnaire = pct(
    out.bonVisiteQuestionnaire.questionnaire,
    out.bonVisiteQuestionnaire.visites,
  )

  for (const k of Object.keys(out.affaires)) out.affaires[k] = sci(out.affaires[k])
  out.affairesAnnuleesMotif = scaleArr(out.affairesAnnuleesMotif)
  out.funnelCommercial = scaleArr(out.funnelCommercial)

  if (out.recap) {
    for (const key of ['conseiller', 'agence', 'generale']) {
      if (out.recap[key]) {
        out.recap[key] = {
          estimations: sci(out.recap[key].estimations),
          mandats: sci(out.recap[key].mandats),
          ventes: sci(out.recap[key].ventes),
          ca: sc100(out.recap[key].ca),
        }
      }
    }
  }

  return out
}

function getAllDashboards(): any[] {
  return CONSEILLERS.map((c) =>
    scaleDashboard(TEMPLATE, c, AGENCES.find((a) => a.id === c.agenceId)),
  )
}

function buildRecap(allDashboards: any[], dashboard: any, scope: any): any {
  const summarize = (d: any) => ({
    estimations: d.kpi.proprietaires.estimations,
    mandats: d.kpi.proprietaires.mandats,
    ventes: d.kpi.acquereurs.ventes,
  })

  const globalAgg = aggregateDashboards(allDashboards, { scope: 'global' })
  const reseaux = {
    ...summarize(globalAgg),
    nbConseillers: allDashboards.length,
  }

  if (scope.scope === 'conseiller') {
    const agenceList = allDashboards.filter(
      (d) => d.meta.agenceId === dashboard.meta.agenceId,
    )
    const agenceAgg = aggregateDashboards(agenceList, { scope: 'agence' })
    return {
      conseiller: { ...summarize(dashboard), nbConseillers: 1 },
      agence: { ...summarize(agenceAgg), nbConseillers: agenceList.length },
      reseaux,
    }
  }
  if (scope.scope === 'agence') {
    const agenceList = allDashboards.filter(
      (d) => d.meta.agenceId === dashboard.meta.agenceId,
    )
    return {
      conseiller: null,
      agence: { ...summarize(dashboard), nbConseillers: agenceList.length },
      reseaux,
    }
  }
  return {
    conseiller: null,
    agence: null,
    reseaux,
  }
}

// ---------- API publique ----------

interface DashboardOpts {
  conseillerId?: string
  agenceId?: string
  dateDebut?: string
  dateFin?: string
}

function getDashboard(opts: DashboardOpts): Dashboard {
  const all = getAllDashboards()

  let dashboard: any
  let scope: any

  if (opts.conseillerId) {
    dashboard = all.find((d) => d.meta.conseillerId === opts.conseillerId)
    if (!dashboard) throw new Error('Conseiller non trouvé')
    scope = {
      scope: 'conseiller',
      conseillerId: opts.conseillerId,
      conseiller: dashboard.meta.conseiller,
    }
    dashboard = { ...dashboard, meta: { ...dashboard.meta, ...scope } }
  } else if (opts.agenceId) {
    const selected = all.filter((d) => d.meta.agenceId === opts.agenceId)
    if (selected.length === 0) throw new Error('Agence non trouvée')
    const ag = AGENCES.find((a) => a.id === opts.agenceId)
    scope = {
      scope: 'agence',
      agenceId: opts.agenceId,
      agence: ag?.nom,
      nbConseillers: selected.length,
    }
    // On efface explicitement le nom du conseiller pour ne pas hériter du premier de l'agence.
    dashboard = aggregateDashboards(selected, {
      ...selected[0].meta,
      conseiller: null,
      conseillerId: null,
      noteOpinionSysteme: null,
      ...scope,
    })
  } else {
    scope = {
      scope: 'global',
      nbAgences: AGENCES.length,
      nbConseillers: all.length,
    }
    // Pareil : on remet tout à null pour la vue globale.
    dashboard = aggregateDashboards(all, {
      ...all[0].meta,
      conseiller: null,
      conseillerId: null,
      agence: null,
      agenceId: null,
      noteOpinionSysteme: null,
      ...scope,
    })
  }

  dashboard.recap = buildRecap(all, dashboard, scope)
  dashboard = applyDateFilter(dashboard, opts.dateDebut, opts.dateFin)
  return dashboard as Dashboard
}

// Dispatcher générique : reproduit le routage des endpoints du serveur Express.
// `endpoint` est de la forme "/dashboard?conseillerId=c001&dateDebut=…".
export async function mockApiGet<T>(endpoint: string): Promise<T> {
  // Petit délai artificiel pour mimer un appel réseau (rend les transitions UI plus naturelles).
  await new Promise((r) => setTimeout(r, 30))

  const [path, query] = endpoint.split('?')
  const params = new URLSearchParams(query || '')

  if (path === '/agences') return AGENCES as unknown as T
  if (path === '/conseillers') {
    const agenceId = params.get('agenceId')
    return (agenceId
      ? CONSEILLERS.filter((c) => c.agenceId === agenceId)
      : CONSEILLERS) as unknown as T
  }
  if (path === '/dashboard') {
    return getDashboard({
      conseillerId: params.get('conseillerId') || undefined,
      agenceId: params.get('agenceId') || undefined,
      dateDebut: params.get('dateDebut') || undefined,
      dateFin: params.get('dateFin') || undefined,
    }) as unknown as T
  }

  throw new Error(`Endpoint mock non trouvé : ${path}`)
}

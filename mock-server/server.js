// Fausse API locale pour developper le tableau de bord sans la vraie API.
//
// Quand tu auras la vraie API :
//   1. Adapte les donnees dans `data/*.json` au format exact de ton API.
//   2. Ou stoppe ce serveur et change `VITE_API_URL` dans `.env`
//      vers l'URL de prod (ex: https://bobcrm.com/api).
//
// Lancement : `npm run mock` (port 4001 par defaut)

import express from 'express'
import cors from 'cors'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = process.env.MOCK_PORT || 4001

const app = express()
app.use(cors())
app.use(express.json())

// Lit un fichier JSON du dossier data/ a chaque appel (pratique : on peut
// modifier le JSON et rafraichir la page sans relancer le serveur).
function loadData(name) {
  const file = path.join(__dirname, 'data', `${name}.json`)
  return JSON.parse(fs.readFileSync(file, 'utf-8'))
}

// Log compact des requetes entrantes.
app.use((req, _res, next) => {
  console.log(`  ${req.method} ${req.url}`)
  next()
})

// ---------- Helpers : scaling et agregation des dashboards ----------

const pct = (num, denom) => (denom > 0 ? Math.round((num / denom) * 100) : 0)
const round100 = (n) => Math.round(n / 100) * 100
const clone = (x) => JSON.parse(JSON.stringify(x))

// Donnees mensuelles : annee de reference pour mapper "janvier" -> 2026-01.
const DATA_YEAR = 2026

const MONTH_NUM = {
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

function parseISODate(s) {
  if (!s) return null
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? null : d
}

// Construit le dashboard d'un conseiller en appliquant son facteur d'echelle
// au template, et en injectant ses infos (nom, agence, note...).
function scaleDashboard(template, conseiller, agence) {
  const scale = conseiller.scale ?? 1
  const sci = (n) => Math.round((n || 0) * scale)
  const sc100 = (n) => round100((n || 0) * scale)
  const scaleArr = (arr) => arr.map((x) => ({ ...x, valeur: sci(x.valeur) }))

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

  d.rapportEstimationMandat.parMois = d.rapportEstimationMandat.parMois.map((x) => ({
    mois: x.mois,
    estimation: sci(x.estimation),
    mandat: sci(x.mandat),
  }))
  const e = d.rapportEstimationMandat.parMois.reduce((s, x) => s + x.estimation, 0)
  const m = d.rapportEstimationMandat.parMois.reduce((s, x) => s + x.mandat, 0)
  d.rapportEstimationMandat.tauxTransformation = pct(m, e)

  d.mandats.parType = scaleArr(d.mandats.parType)
  d.mandats.autres = scaleArr(d.mandats.autres)
  d.mandats.honorairesPotentielsHT = sc100(d.mandats.honorairesPotentielsHT)

  d.ancienneteMandats.enCours = scaleArr(d.ancienneteMandats.enCours)
  d.ancienneteMandats.vendus = scaleArr(d.ancienneteMandats.vendus)

  d.rapportVisiteMandat.parMois = d.rapportVisiteMandat.parMois.map((x) => ({
    mois: x.mois,
    mandat: sci(x.mandat),
    visite: sci(x.visite),
  }))
  const m2 = d.rapportVisiteMandat.parMois.reduce((s, x) => s + x.mandat, 0)
  const v = d.rapportVisiteMandat.parMois.reduce((s, x) => s + x.visite, 0)
  d.rapportVisiteMandat.moyenneVisiteParMandat =
    m2 > 0 ? Math.round((v / m2) * 10) / 10 : 0

  d.compromis.position = scaleArr(d.compromis.position)
  d.compromis.interAgence = scaleArr(d.compromis.interAgence)

  d.sourceCA = d.sourceCA.map((x) => ({ source: x.source, montant: sc100(x.montant) }))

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

// Agrege N dashboards en un seul (somme + ratios recalcules).
function aggregateDashboards(list, meta) {
  if (list.length === 0) return null
  if (list.length === 1) return { ...list[0], meta }

  const sumKey = (arrs, keyField, valField = 'valeur') => {
    const map = new Map()
    for (const arr of arrs) {
      for (const item of arr) {
        const k = item[keyField]
        map.set(k, (map.get(k) || 0) + (item[valField] || 0))
      }
    }
    return Array.from(map.entries()).map(([k, v]) => ({ [keyField]: k, [valField]: v }))
  }

  const out = { meta, periode: list[0].periode }

  out.ca = {}
  for (const k of Object.keys(list[0].ca)) {
    out.ca[k] = list.reduce((s, x) => s + (x.ca[k] || 0), 0)
  }

  out.kpi = { proprietaires: {}, acquereurs: {} }
  for (const cat of ['proprietaires', 'acquereurs']) {
    for (const k of Object.keys(list[0].kpi[cat])) {
      if (k !== 'tauxTransformation') {
        out.kpi[cat][k] = list.reduce((s, x) => s + x.kpi[cat][k], 0)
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

  const moisList = list[0].rapportEstimationMandat.parMois.map((x) => x.mois)
  out.rapportEstimationMandat = {
    parMois: moisList.map((mois) => ({
      mois,
      estimation: list.reduce(
        (s, x) => s + (x.rapportEstimationMandat.parMois.find((p) => p.mois === mois)?.estimation || 0),
        0,
      ),
      mandat: list.reduce(
        (s, x) => s + (x.rapportEstimationMandat.parMois.find((p) => p.mois === mois)?.mandat || 0),
        0,
      ),
    })),
  }
  const totalE = out.rapportEstimationMandat.parMois.reduce((s, x) => s + x.estimation, 0)
  const totalM = out.rapportEstimationMandat.parMois.reduce((s, x) => s + x.mandat, 0)
  out.rapportEstimationMandat.tauxTransformation = pct(totalM, totalE)

  out.mandats = {
    parType: sumKey(list.map((x) => x.mandats.parType), 'type'),
    autres: sumKey(list.map((x) => x.mandats.autres), 'type'),
    honorairesPotentielsHT: list.reduce((s, x) => s + x.mandats.honorairesPotentielsHT, 0),
  }

  out.ancienneteMandats = {
    enCours: sumKey(list.map((x) => x.ancienneteMandats.enCours), 'tranche'),
    vendus: sumKey(list.map((x) => x.ancienneteMandats.vendus), 'tranche'),
  }

  const moisList2 = list[0].rapportVisiteMandat.parMois.map((x) => x.mois)
  out.rapportVisiteMandat = {
    parMois: moisList2.map((mois) => ({
      mois,
      mandat: list.reduce(
        (s, x) => s + (x.rapportVisiteMandat.parMois.find((p) => p.mois === mois)?.mandat || 0),
        0,
      ),
      visite: list.reduce(
        (s, x) => s + (x.rapportVisiteMandat.parMois.find((p) => p.mois === mois)?.visite || 0),
        0,
      ),
    })),
  }
  const totM = out.rapportVisiteMandat.parMois.reduce((s, x) => s + x.mandat, 0)
  const totV = out.rapportVisiteMandat.parMois.reduce((s, x) => s + x.visite, 0)
  out.rapportVisiteMandat.moyenneVisiteParMandat =
    totM > 0 ? Math.round((totV / totM) * 10) / 10 : 0

  out.compromis = {
    position: sumKey(list.map((x) => x.compromis.position), 'type'),
    interAgence: sumKey(list.map((x) => x.compromis.interAgence), 'agence'),
  }

  out.sourceCA = sumKey(list.map((x) => x.sourceCA), 'source', 'montant')

  out.bonVisiteQuestionnaire = {
    visites: list.reduce((s, x) => s + x.bonVisiteQuestionnaire.visites, 0),
    bonDeVisite: list.reduce((s, x) => s + x.bonVisiteQuestionnaire.bonDeVisite, 0),
    questionnaire: list.reduce((s, x) => s + x.bonVisiteQuestionnaire.questionnaire, 0),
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
    out.affaires[k] = list.reduce((s, x) => s + x.affaires[k], 0)
  }
  out.affairesAnnuleesMotif = sumKey(list.map((x) => x.affairesAnnuleesMotif), 'motif')
  out.funnelCommercial = sumKey(list.map((x) => x.funnelCommercial), 'etape')

  return out
}

// Applique un filtre de dates sur un dashboard deja construit :
//  - filtre les series mensuelles (rapports par mois) sur la plage
//  - applique un pro-rata (mois gardes / mois totaux) sur les agregats
//  - recalcule les ratios et le recap
function applyDateFilter(dashboard, dateDebut, dateFin) {
  const debut = parseISODate(dateDebut)
  const fin = parseISODate(dateFin)
  if (!debut && !fin) return dashboard

  const monthInRange = (monthName) => {
    const m = MONTH_NUM[String(monthName).toLowerCase().trim()]
    if (!m) return true
    const monthStart = new Date(DATA_YEAR, m - 1, 1)
    const monthEnd = new Date(DATA_YEAR, m, 0)
    if (debut && monthEnd < debut) return false
    if (fin && monthStart > fin) return false
    return true
  }

  const filteredEstim = dashboard.rapportEstimationMandat.parMois.filter((x) =>
    monthInRange(x.mois),
  )
  const filteredVisite = dashboard.rapportVisiteMandat.parMois.filter((x) =>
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

  // Si tous les mois sont conserves : pas de scaling, juste les bornes mises a jour.
  if (factor >= 1) return out

  const sci = (n) => Math.round((n || 0) * factor)
  const sc100 = (n) => Math.round(((n || 0) * factor) / 100) * 100
  const scaleArr = (arr) => arr.map((x) => ({ ...x, valeur: sci(x.valeur) }))

  // Series mensuelles : on remplace par les arrays filtres + recompute des ratios.
  out.rapportEstimationMandat.parMois = filteredEstim
  const totalE = filteredEstim.reduce((s, x) => s + x.estimation, 0)
  const totalM = filteredEstim.reduce((s, x) => s + x.mandat, 0)
  out.rapportEstimationMandat.tauxTransformation = pct(totalM, totalE)

  out.rapportVisiteMandat.parMois = filteredVisite
  const tm = filteredVisite.reduce((s, x) => s + x.mandat, 0)
  const tv = filteredVisite.reduce((s, x) => s + x.visite, 0)
  out.rapportVisiteMandat.moyenneVisiteParMandat =
    tm > 0 ? Math.round((tv / tm) * 10) / 10 : 0

  // CA
  for (const k of Object.keys(out.ca)) out.ca[k] = sc100(out.ca[k])

  // KPI numeric (recompute ratios apres scaling)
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

  out.sourceCA = out.sourceCA.map((x) => ({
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

  // Recap : scale chacune des 3 lignes presentes.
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

// Construit la liste de tous les dashboards (un par conseiller).
function getAllDashboards() {
  const template = loadData('dashboard-template')
  const conseillers = loadData('conseillers')
  const agences = loadData('agences')
  return conseillers.map((c) =>
    scaleDashboard(template, c, agences.find((a) => a.id === c.agenceId)),
  )
}

// Construit le bloc "recap" (conseiller / agence / generale) selon le scope.
function buildRecap(allDashboards, dashboard, scope) {
  const summarize = (d) => ({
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
    const agenceList = allDashboards.filter((d) => d.meta.agenceId === dashboard.meta.agenceId)
    const agenceAgg = aggregateDashboards(agenceList, { scope: 'agence' })
    return {
      conseiller: { ...summarize(dashboard), nbConseillers: 1 },
      agence: { ...summarize(agenceAgg), nbConseillers: agenceList.length },
      reseaux,
    }
  }
  if (scope.scope === 'agence') {
    const agenceList = allDashboards.filter((d) => d.meta.agenceId === dashboard.meta.agenceId)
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

// ---------- Endpoints ----------

app.get('/api', (_req, res) => {
  res.json({
    name: 'Bob Mock API',
    endpoints: [
      'GET /api/agences',
      'GET /api/conseillers (?agenceId=)',
      'GET /api/dashboard (?conseillerId= | ?agenceId=)',
      'GET /api/stats',
      'GET /api/customers',
      'GET /api/customers/:id',
      'GET /api/contracts',
      'GET /api/activities',
    ],
  })
})

app.get('/api/agences', (_req, res) => {
  res.json(loadData('agences'))
})

app.get('/api/conseillers', (req, res) => {
  const { agenceId } = req.query
  let list = loadData('conseillers')
  if (agenceId) list = list.filter((c) => c.agenceId === agenceId)
  res.json(list)
})

// Endpoint principal du tableau de bord immobilier.
// Filtres optionnels :
//   ?conseillerId=c001       -> dashboard d'un seul conseiller
//   ?agenceId=arras          -> dashboards de l'agence agreges
//   (aucun)                  -> agregation globale
//   ?dateDebut=2026-02-01    -> filtre par plage de dates (cumulatif avec les autres)
//   ?dateFin=2026-04-30
app.get('/api/dashboard', (req, res) => {
  const { conseillerId, agenceId, dateDebut, dateFin } = req.query
  const all = getAllDashboards()
  const agences = loadData('agences')

  let dashboard
  let scope

  if (conseillerId) {
    dashboard = all.find((d) => d.meta.conseillerId === conseillerId)
    if (!dashboard) return res.status(404).json({ error: 'Conseiller non trouve' })
    scope = { scope: 'conseiller', conseillerId, conseiller: dashboard.meta.conseiller }
    dashboard = { ...dashboard, meta: { ...dashboard.meta, ...scope } }
  } else if (agenceId) {
    const selected = all.filter((d) => d.meta.agenceId === agenceId)
    if (selected.length === 0) {
      return res.status(404).json({ error: 'Agence non trouvee ou sans conseillers' })
    }
    const ag = agences.find((a) => a.id === agenceId)
    scope = {
      scope: 'agence',
      agenceId,
      agence: ag?.nom,
      nbConseillers: selected.length,
    }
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
      nbAgences: agences.length,
      nbConseillers: all.length,
    }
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

  // Filtre par dates : on l'applique APRES le recap pour que tout soit cohérent.
  dashboard = applyDateFilter(dashboard, dateDebut, dateFin)

  res.json(dashboard)
})

// ---------- Anciens endpoints (peuvent etre supprimes une fois la maquette finie) ----------

app.get('/api/stats', (_req, res) => {
  res.json(loadData('stats'))
})

app.get('/api/customers', (_req, res) => {
  res.json(loadData('customers'))
})

app.get('/api/customers/:id', (req, res) => {
  const customer = loadData('customers').find(
    (c) => String(c.id) === req.params.id,
  )
  if (!customer) return res.status(404).json({ error: 'Customer not found' })
  res.json(customer)
})

app.get('/api/contracts', (_req, res) => {
  res.json(loadData('contracts'))
})

app.get('/api/activities', (_req, res) => {
  res.json(loadData('activities'))
})

app.listen(PORT, () => {
  console.log(`\n  Mock API prete sur http://localhost:${PORT}/api\n`)
})

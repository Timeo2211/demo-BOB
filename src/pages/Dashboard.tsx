import { useMemo, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Loader2 } from 'lucide-react'
import { useFetch } from '../hooks/useFetch'
import type { Agence, Conseiller, Dashboard } from '../types'
import { formatPct } from '../lib/format'
import {
  AGENCES as PULP_AGENCES,
  CONSEILLERS as PULP_CONSEILLERS,
  findAgencyForCity,
} from '../lib/agences'
import { BIENS } from '../lib/biens'
import { CONTACTS } from '../lib/contacts'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import KpiGrid from '../components/dashboard/KpiGrid'
import FunnelCommercial from '../components/dashboard/FunnelCommercial'
import ChartSlot, {
  type ChartKey,
  type ChartShape,
} from '../components/dashboard/ChartSlot'
import RecapTables from '../components/dashboard/RecapTables'
import AnnotationSynthesis from '../components/dashboard/AnnotationSynthesis'
import KpiDetailModal, {
  type KpiKey,
} from '../components/dashboard/KpiDetailModal'

export default function DashboardPage() {
  const [agenceId, setAgenceId] = useState<string>('')
  const [conseillerId, setConseillerId] = useState<string>('')
  const [dateDebut, setDateDebut] = useState<string>('')
  const [dateFin, setDateFin] = useState<string>('')
  const [openKpi, setOpenKpi] = useState<KpiKey | null>(null)
  const [openKpiIcon, setOpenKpiIcon] = useState<LucideIcon | null>(null)

  // Trois slots de graphiques configurables individuellement (data + forme).
  const [chartA, setChartA] = useState<ChartKey>('estimation-mandat')
  const [chartB, setChartB] = useState<ChartKey>('type-mandat')
  const [chartC, setChartC] = useState<ChartKey>('source-ca')
  const [shapeA, setShapeA] = useState<ChartShape>('donut')
  const [shapeB, setShapeB] = useState<ChartShape>('pie')
  const [shapeC, setShapeC] = useState<ChartShape>('radial')

  const handleKpiSelect = (key: KpiKey, icon: LucideIcon) => {
    setOpenKpi(key)
    setOpenKpiIcon(icon)
  }

  const handleReset = () => {
    setAgenceId('')
    setConseillerId('')
    setDateDebut('')
    setDateFin('')
  }

  // ATTENTION : on n'envoie PAS agenceId/conseillerId à l'API
  // car le mock ne connaît pas les IDs Pulp. On garde la donnée globale
  // et on adapte juste les méta-informations côté front.
  const dashboardUrl = useMemo(() => {
    const params = new URLSearchParams()
    if (dateDebut) params.set('dateDebut', dateDebut)
    if (dateFin) params.set('dateFin', dateFin)
    const qs = params.toString()
    return `/dashboard${qs ? '?' + qs : ''}`
  }, [dateDebut, dateFin])

  const dashboard = useFetch<Dashboard>(dashboardUrl)

  // ====== Agences Pulp (24) + leurs 3 conseillers ======
  // On adapte au type attendu par DashboardHeader / FilterBar.
  const pulpAgencesAdapted: Agence[] = useMemo(
    () =>
      PULP_AGENCES.map((a) => ({
        id: a.id,
        nom: a.nom,
        ville: a.ville,
        codePostal: a.codePostal,
        responsable: '—',
        telephone: a.tel ?? '—',
      })),
    [],
  )
  const pulpConseillersAdapted: Conseiller[] = useMemo(
    () =>
      PULP_CONSEILLERS.map((c) => ({
        id: c.id,
        nom: c.nom,
        agenceId: c.agencyId,
        email: `${c.nom.toLowerCase().replace(/\s+/g, '.').replace(/[^a-z.]/g, '')}@pulp-immobilier.fr`,
        telephone: '03 74 04 12 34',
        dateEntree: '2024-01-01',
        noteOpinionSysteme: 0,
        scale: 1,
      })),
    [],
  )
  const agences = { data: pulpAgencesAdapted, loading: false, error: null }
  const conseillers = { data: pulpConseillersAdapted, loading: false, error: null }

  const handleAgenceChange = (id: string) => {
    setAgenceId(id)
    if (id && conseillerId) {
      const c = conseillers.data.find((x) => x.id === conseillerId)
      if (!c || c.agenceId !== id) setConseillerId('')
    }
  }

  const handleConseillerChange = (id: string) => {
    setConseillerId(id)
    if (id) {
      const c = conseillers.data.find((x) => x.id === id)
      if (c) setAgenceId(c.agenceId)
    }
  }

  const loading = dashboard.loading
  const error = dashboard.error

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 shadow-sm">
          ⚠️ Impossible de charger les données : {error}
          <br />
          Vérifie que la fausse API tourne (<code>npm run mock</code>) ou que{' '}
          <code>VITE_API_URL</code> dans <code>.env</code> est correcte.
        </div>
      </div>
    )
  }

  if (loading || !dashboard.data || !agences.data || !conseillers.data) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin" />
          <p className="text-sm">Chargement du tableau de bord…</p>
        </div>
      </div>
    )
  }

  // ====== Calcul réel des KPIs selon le filtre ======
  const baseD = dashboard.data
  const selectedAgence = pulpAgencesAdapted.find((a) => a.id === agenceId)
  const selectedConseiller = pulpConseillersAdapted.find((c) => c.id === conseillerId)

  // 1. On filtre les biens et contacts selon le scope (conseiller > agence > global)
  const filteredBiens = selectedConseiller
    ? BIENS.filter((b) => b.conseillerId === selectedConseiller.id)
    : selectedAgence
      ? BIENS.filter((b) => findAgencyForCity(b.city).id === selectedAgence.id)
      : BIENS
  const filteredContacts = selectedConseiller
    ? CONTACTS.filter((c) => c.conseillerId === selectedConseiller.id)
    : selectedAgence
      ? CONTACTS.filter((c) => c.agencyId === selectedAgence.id)
      : CONTACTS

  const round = (n: number) => Math.round(n)
  const scale = (n: number) => n // pas de scaling : on a la vraie donnée

  // 3. Compteurs réels
  const nbProp = scale(filteredContacts.filter((c) => c.type === 'proprietaire').length)
  const nbAcq = scale(filteredContacts.filter((c) => c.type === 'acquereur').length)
  const nbMandats = scale(filteredBiens.filter((b) => b.status === 'mandat-signe').length)
  const nbCompromisEC = scale(filteredBiens.filter((b) => b.status === 'compromis-en-cours').length)
  const nbCompromisV = scale(filteredBiens.filter((b) => b.status === 'compromis-valide').length)
  const totalVisites = scale(filteredBiens.reduce((s, b) => s + b.visits, 0))
  const nbEstimations = nbProp
  const tauxProp = nbEstimations > 0 ? round((nbMandats / nbEstimations) * 100) : 0
  const tauxAcq = totalVisites > 0 ? round((nbCompromisV / totalVisites) * 100) : 0

  // CA = commission 5 % sur le prix des ventes
  const caHT = scale(
    Math.round(
      filteredBiens
        .filter((b) => b.dealType === 'vente')
        .reduce((s, b) => s + b.price, 0) * 0.05,
    ),
  )
  const caObjectif = Math.max(round(caHT * 1.2), caHT + 1)

  // 4. Scale global pour les valeurs mock qu'on n'a pas recalculées (action co, funnel, etc.)
  const globalScale = filteredBiens.length / Math.max(1, BIENS.length)
  const scaleMock = (n: number) => round(n * globalScale)

  // Helper : rescale un tableau {valeur: number} pour que sa somme = target
  function scaleArr<T extends { valeur: number }>(arr: T[], target: number): T[] {
    const total = arr.reduce((s, x) => s + x.valeur, 0)
    if (total <= 0 || target <= 0) return arr.map((x) => ({ ...x, valeur: 0 }))
    const ratio = target / total
    return arr.map((x) => ({ ...x, valeur: Math.max(0, Math.round(x.valeur * ratio)) }))
  }

  const d: Dashboard = {
    ...baseD,
    meta: {
      ...baseD.meta,
      nbAgences: pulpAgencesAdapted.length,
      nbConseillers: selectedAgence ? 3 : pulpConseillersAdapted.length,
      scope: selectedConseiller ? 'conseiller' : selectedAgence ? 'agence' : 'global',
      agence: selectedAgence?.nom ?? null,
      conseiller: selectedConseiller?.nom ?? null,
    },
    kpi: {
      proprietaires: {
        ...baseD.kpi.proprietaires,
        actionCo: scaleMock(baseD.kpi.proprietaires.actionCo),
        contacts: nbProp,
        estimations: nbEstimations,
        estimationsObjectif: round(nbEstimations * 1.2),
        mandats: nbMandats,
        mandatsObjectif: round(nbMandats * 1.25),
        tauxTransformation: tauxProp,
      },
      acquereurs: {
        ...baseD.kpi.acquereurs,
        actionCo: scaleMock(baseD.kpi.acquereurs.actionCo),
        contacts: nbAcq,
        visites: totalVisites,
        offres: nbCompromisEC + nbCompromisV,
        ventes: nbCompromisV,
        tauxTransformation: tauxAcq,
      },
    },
    ca: {
      ...baseD.ca,
      enregistreHT: caHT,
      objectifHT: caObjectif,
    },
    funnelCommercial: baseD.funnelCommercial.map((e) => ({
      ...e,
      valeur: scaleMock(e.valeur),
    })),
    contacts: {
      proprietaires: scaleArr(baseD.contacts.proprietaires, nbProp),
      acquereurs: scaleArr(baseD.contacts.acquereurs, nbAcq),
    },
    actionCommerciale: {
      ...baseD.actionCommerciale,
      proprietaires: scaleArr(
        baseD.actionCommerciale.proprietaires,
        scaleMock(baseD.kpi.proprietaires.actionCo),
      ),
      acquereurs: scaleArr(
        baseD.actionCommerciale.acquereurs,
        scaleMock(baseD.kpi.acquereurs.actionCo),
      ),
    },
    estimationProvenance: scaleArr(baseD.estimationProvenance, nbEstimations),
    mandats: {
      ...baseD.mandats,
      parType: scaleArr(baseD.mandats.parType, nbMandats),
      autres: scaleArr(baseD.mandats.autres, scaleMock(baseD.mandats.autres.reduce((s, x) => s + x.valeur, 0))),
      honorairesPotentielsHT: scaleMock(baseD.mandats.honorairesPotentielsHT),
    },
  }

  return (
    <div className="space-y-5 p-6">
      <DashboardHeader
        dashboard={d}
        agences={agences.data}
        conseillers={conseillers.data}
        selectedAgenceId={agenceId}
        selectedConseillerId={conseillerId}
        dateDebut={dateDebut}
        dateFin={dateFin}
        onAgenceChange={handleAgenceChange}
        onConseillerChange={handleConseillerChange}
        onDateDebutChange={setDateDebut}
        onDateFinChange={setDateFin}
        onReset={handleReset}
      />

      {/* Section : KPIs (2/3) + Funnel (1/3) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <KpiGrid dashboard={d} onSelect={handleKpiSelect} />
        </div>
        <div className="lg:col-span-1">
          <FunnelCommercial data={d.funnelCommercial} />
        </div>
      </div>

      {/* Section : 3 graphiques circulaires configurables (data + forme) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <ChartSlot
          dashboard={d}
          selected={chartA}
          shape={shapeA}
          onChange={setChartA}
          onShapeChange={setShapeA}
        />
        <ChartSlot
          dashboard={d}
          selected={chartB}
          shape={shapeB}
          onChange={setChartB}
          onShapeChange={setShapeB}
        />
        <ChartSlot
          dashboard={d}
          selected={chartC}
          shape={shapeC}
          onChange={setChartC}
          onShapeChange={setShapeC}
        />
      </div>

      {/* Section : récap multi-niveaux */}
      <RecapTables recap={d.recap} />

      {/* Bandeau bas synthèse */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Indicateurs qualité
          </span>
          <span>
            <span className="font-bold text-slate-900">
              {d.rapportVisiteMandat.moyenneVisiteParMandat}
            </span>{' '}
            <span className="text-slate-500">visites / mandat signé</span>
          </span>
          <span>
            <span className="font-bold text-slate-900">
              {formatPct(d.bonVisiteQuestionnaire.tauxBonVisite)}
            </span>{' '}
            <span className="text-slate-500">bon de visite</span>
          </span>
          <span>
            <span className="font-bold text-slate-900">
              {formatPct(d.bonVisiteQuestionnaire.tauxQuestionnaire)}
            </span>{' '}
            <span className="text-slate-500">questionnaire</span>
          </span>
        </div>
      </div>

      {/* Synthèse des annotations + génération de rapport */}
      <AnnotationSynthesis />

      <KpiDetailModal
        kpiKey={openKpi}
        icon={openKpiIcon}
        dashboard={d}
        onClose={() => setOpenKpi(null)}
      />

    </div>
  )
}

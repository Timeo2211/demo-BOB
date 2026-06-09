import { useMemo, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Loader2 } from 'lucide-react'
import { useFetch } from '../hooks/useFetch'
import type { Agence, Conseiller, Dashboard } from '../types'
import { formatPct } from '../lib/format'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import KpiGrid from '../components/dashboard/KpiGrid'
import FunnelCommercial from '../components/dashboard/FunnelCommercial'
import ChartSlot, {
  type ChartKey,
  type ChartShape,
} from '../components/dashboard/ChartSlot'
import RecapTables from '../components/dashboard/RecapTables'
import KpiDetailModal, {
  type KpiKey,
} from '../components/dashboard/KpiDetailModal'
import CaDetailModal from '../components/dashboard/CaDetailModal'

export default function DashboardPage() {
  const [agenceId, setAgenceId] = useState<string>('')
  const [conseillerId, setConseillerId] = useState<string>('')
  const [dateDebut, setDateDebut] = useState<string>('')
  const [dateFin, setDateFin] = useState<string>('')
  const [openKpi, setOpenKpi] = useState<KpiKey | null>(null)
  const [openKpiIcon, setOpenKpiIcon] = useState<LucideIcon | null>(null)
  const [caDetailOpen, setCaDetailOpen] = useState(false)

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

  const dashboardUrl = useMemo(() => {
    const params = new URLSearchParams()
    if (conseillerId) params.set('conseillerId', conseillerId)
    else if (agenceId) params.set('agenceId', agenceId)
    if (dateDebut) params.set('dateDebut', dateDebut)
    if (dateFin) params.set('dateFin', dateFin)
    const qs = params.toString()
    return `/dashboard${qs ? '?' + qs : ''}`
  }, [agenceId, conseillerId, dateDebut, dateFin])

  const agences = useFetch<Agence[]>('/agences')
  const conseillers = useFetch<Conseiller[]>('/conseillers')
  const dashboard = useFetch<Dashboard>(dashboardUrl)

  const handleAgenceChange = (id: string) => {
    setAgenceId(id)
    if (id && conseillerId) {
      const c = conseillers.data?.find((x) => x.id === conseillerId)
      if (!c || c.agenceId !== id) setConseillerId('')
    }
  }

  const handleConseillerChange = (id: string) => {
    setConseillerId(id)
    if (id) {
      const c = conseillers.data?.find((x) => x.id === id)
      if (c) setAgenceId(c.agenceId)
    }
  }

  const loading = agences.loading || conseillers.loading || dashboard.loading
  const error = agences.error || conseillers.error || dashboard.error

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

  const d = dashboard.data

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
          <KpiGrid
            dashboard={d}
            onSelect={handleKpiSelect}
            onCaDetail={() => setCaDetailOpen(true)}
          />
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

      <KpiDetailModal
        kpiKey={openKpi}
        icon={openKpiIcon}
        dashboard={d}
        onClose={() => setOpenKpi(null)}
      />

      <CaDetailModal
        open={caDetailOpen}
        dashboard={d}
        onClose={() => setCaDetailOpen(false)}
      />
    </div>
  )
}

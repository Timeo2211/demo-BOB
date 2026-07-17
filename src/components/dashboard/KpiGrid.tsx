import type { LucideIcon } from 'lucide-react'
import {
  ArrowDownUp,
  ArrowUpRight,
  Eye,
  FileSignature,
  HandCoins,
  Home,
  Megaphone,
  Sparkles,
  Target,
  UserSearch,
} from 'lucide-react'
import type { Dashboard } from '../../types'
import { formatNumber, formatPct } from '../../lib/format'
import type { KpiKey } from './KpiDetailModal'
import AnnotationBadge from './AnnotationBadge'

type Tone = 'indigo' | 'emerald' | 'sky' | 'amber' | 'rose' | 'fuchsia'

interface Kpi {
  key: KpiKey
  icon: LucideIcon
  label: string
  value: number
  tone: Tone
  isPercent?: boolean
  subline?: string
  // Jauge d'objectif optionnelle : affiche une mini barre + % d'atteinte
  objectif?: number
}

const TONE_BG: Record<Tone, string> = {
  indigo: 'bg-indigo-50 text-indigo-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  sky: 'bg-sky-50 text-sky-600',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
  fuchsia: 'bg-fuchsia-50 text-fuchsia-600',
}

interface Props {
  dashboard: Dashboard
  onSelect: (key: KpiKey, icon: LucideIcon) => void
}

function KpiCard({ kpi, onClick }: { kpi: Kpi; onClick: () => void }) {
  const Icon = kpi.icon
  const objectifPct = kpi.objectif
    ? Math.min(100, Math.round((kpi.value / kpi.objectif) * 100))
    : null

  return (
    <button
      onClick={onClick}
      className="group relative flex w-full flex-col overflow-hidden rounded-xl bg-white p-3 text-left shadow-sm ring-1 ring-slate-900/5 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-400"
      title="Cliquer pour voir le détail"
    >
      <div className="flex items-start justify-between">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${TONE_BG[kpi.tone]}`}
        >
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="flex items-center gap-1">
          <AnnotationBadge annotationKey={`kpi:${kpi.key}`} label={kpi.label} compact />
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition-all group-hover:scale-110 group-hover:bg-indigo-500 group-hover:text-white">
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </div>

      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
        {kpi.isPercent ? formatPct(kpi.value) : formatNumber(kpi.value)}
      </p>
      <p className="text-[12px] font-medium leading-tight text-slate-500">
        {kpi.label}
      </p>
      {kpi.subline && (
        <p className="mt-0.5 text-[10px] leading-tight text-slate-400">
          {kpi.subline}
        </p>
      )}

      {/* Jauge d'objectif : si la KPI a un objectif défini */}
      {objectifPct !== null && kpi.objectif !== undefined && (
        <div className="mt-2">
          <div className="mb-0.5 flex items-center justify-between text-[9px] font-semibold uppercase tracking-wider">
            <span className="text-slate-400">
              Objectif {kpi.objectif}
            </span>
            <span
              className={
                objectifPct >= 100
                  ? 'text-emerald-600'
                  : objectifPct >= 70
                    ? 'text-amber-600'
                    : 'text-rose-600'
              }
            >
              {objectifPct}%
            </span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${
                objectifPct >= 100
                  ? 'bg-emerald-500'
                  : objectifPct >= 70
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
              }`}
              style={{ width: `${objectifPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Jauge de taux pour les KPI en % (taux de transfo) */}
      {kpi.isPercent && (
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              kpi.value >= 50
                ? 'bg-emerald-500'
                : kpi.value >= 25
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
            }`}
            style={{ width: `${Math.min(100, kpi.value)}%` }}
          />
        </div>
      )}
    </button>
  )
}

function Section({
  title,
  kpis,
  onSelect,
}: {
  title: string
  kpis: Kpi[]
  onSelect: (key: KpiKey, icon: LucideIcon) => void
}) {
  return (
    <div>
      <h2 className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
        <span className="h-0.5 w-5 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500" />
        {title}
      </h2>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-5">
        {kpis.map((k) => (
          <KpiCard key={k.key} kpi={k} onClick={() => onSelect(k.key, k.icon)} />
        ))}
      </div>
    </div>
  )
}

export default function KpiGrid({ dashboard, onSelect }: Props) {
  // Ordre demandé : Bailleur (contacts) → Action commerciale → Mandat de location → Mandat de gestion → Mandats signés
  const proprietaires: Kpi[] = [
    { key: 'prop-contacts', icon: Home, label: 'Bailleur', value: dashboard.kpi.proprietaires.contacts, tone: 'sky' },
    { key: 'prop-actionCo', icon: Megaphone, label: 'Action commerciale', value: dashboard.kpi.proprietaires.actionCo, tone: 'indigo' },
    {
      key: 'prop-estimations',
      icon: Target,
      label: 'Mandat de location',
      value: dashboard.kpi.proprietaires.estimations,
      tone: 'amber',
      objectif: dashboard.kpi.proprietaires.estimationsObjectif,
    },
    { key: 'prop-taux', icon: ArrowDownUp, label: 'Mandat de gestion', value: dashboard.kpi.proprietaires.tauxTransformation, tone: 'emerald', isPercent: true },
    {
      key: 'prop-mandats',
      icon: FileSignature,
      label: 'Mandats signés',
      value: dashboard.kpi.proprietaires.mandats,
      tone: 'fuchsia',
      objectif: dashboard.kpi.proprietaires.mandatsObjectif,
    },
  ]

  // Ordre demandé : Locataire (contacts) → Action commerciale → Visites → % Transfo → Bail
  const acquereurs: Kpi[] = [
    { key: 'acq-contacts', icon: UserSearch, label: 'Locataire', value: dashboard.kpi.acquereurs.contacts, tone: 'sky' },
    { key: 'acq-actionCo', icon: Megaphone, label: 'Action commerciale', value: dashboard.kpi.acquereurs.actionCo, tone: 'indigo' },
    {
      key: 'acq-visites',
      icon: Eye,
      label: 'Visites',
      value: dashboard.kpi.acquereurs.visites,
      tone: 'amber',
      subline: `${dashboard.bonVisiteQuestionnaire.tauxBonVisite}% bon de visite · ${dashboard.bonVisiteQuestionnaire.tauxQuestionnaire}% quest.`,
    },
    { key: 'acq-taux', icon: ArrowDownUp, label: 'Taux de transformation', value: dashboard.kpi.acquereurs.tauxTransformation, tone: 'emerald', isPercent: true },
    { key: 'acq-offres', icon: HandCoins, label: 'Bail', value: dashboard.kpi.acquereurs.offres, tone: 'rose' },
  ]

  return (
    <div className="flex flex-col gap-4">
      {/* Grand titre de section */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-md shadow-indigo-500/30">
          <Sparkles className="h-3.5 w-3.5" />
        </div>
        <div>
          <h1 className="text-lg font-bold leading-tight tracking-tight text-slate-900">
            Exploitation
          </h1>
          <p className="text-[11px] leading-tight text-slate-500">
            Activité commerciale du conseiller, de l'agence et du réseau
          </p>
        </div>
      </div>

      <Section title="Bailleur" kpis={proprietaires} onSelect={onSelect} />
      <Section title="Locataire" kpis={acquereurs} onSelect={onSelect} />
    </div>
  )
}

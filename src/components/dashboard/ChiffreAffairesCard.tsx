import type { LucideIcon } from 'lucide-react'
import {
  ArrowRight,
  Ban,
  Banknote,
  Hourglass,
  Receipt,
  Wallet,
} from 'lucide-react'
import type { Dashboard } from '../../types'
import { formatEUR } from '../../lib/format'

type Tone = 'indigo' | 'emerald' | 'amber' | 'rose' | 'violet'

const TONE_BG: Record<Tone, string> = {
  indigo: 'bg-indigo-50 text-indigo-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
  violet: 'bg-violet-50 text-violet-600',
}

interface Props {
  dashboard: Dashboard
  onDetail: () => void
}

export default function ChiffreAffairesCard({ dashboard, onDetail }: Props) {
  const stats: Array<{
    icon: LucideIcon
    tone: Tone
    label: string
    value: number
    subline?: string
  }> = [
    {
      icon: Receipt,
      tone: 'indigo',
      label: 'CA enregistré',
      value: dashboard.ca.enregistreHT,
      subline: 'Compromis signés',
    },
    {
      icon: Ban,
      tone: 'rose',
      label: 'Annulé',
      value: dashboard.ca.annuleHT,
    },
    {
      icon: Wallet,
      tone: 'violet',
      label: 'CA réel',
      value: dashboard.ca.reelHT,
      subline: 'Net des annulations',
    },
    {
      icon: Hourglass,
      tone: 'amber',
      label: 'Prévisionnel',
      value: dashboard.ca.previsionnelHT,
      subline: 'Conditions levées',
    },
    {
      icon: Banknote,
      tone: 'emerald',
      label: 'Encaissé',
      value: dashboard.ca.encaisseHT,
      subline: `${formatEUR(dashboard.ca.aEncaisserHT)} à encaisser`,
    },
  ]

  return (
    <div className="rounded-xl border border-slate-200/70 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 leading-tight">
            Chiffre d'affaires
          </h2>
          <p className="text-[11px] text-slate-500 leading-tight">
            Suivi du CA HT par état · {formatEUR(dashboard.ca.aEncaisserHT)} à encaisser
          </p>
        </div>
        <button
          onClick={onDetail}
          className="group flex items-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          <span>Voir le détail</span>
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <CaStat key={s.label} {...s} />
        ))}
      </div>
    </div>
  )
}

function CaStat({
  icon: Icon,
  tone,
  label,
  value,
  subline,
}: {
  icon: LucideIcon
  tone: Tone
  label: string
  value: number
  subline?: string
}) {
  return (
    <div className="rounded-lg bg-white p-2.5 shadow-sm ring-1 ring-slate-900/5">
      <div className="flex items-center gap-2">
        <div
          className={`flex h-7 w-7 items-center justify-center rounded-md ${TONE_BG[tone]}`}
        >
          <Icon className="h-3.5 w-3.5" />
        </div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 leading-tight">
          {label}
        </p>
      </div>
      <p className="mt-1.5 text-base font-bold tabular-nums text-slate-900">
        {formatEUR(value)}
      </p>
      {subline && (
        <p className="text-[10px] text-slate-400 leading-tight">{subline}</p>
      )}
    </div>
  )
}

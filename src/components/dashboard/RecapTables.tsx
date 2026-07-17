import type { LucideIcon } from 'lucide-react'
import {
  Building2,
  Globe2,
  TrendingDown,
  TrendingUp,
  User,
} from 'lucide-react'
import type { RecapRow } from '../../types'
import { formatNumber } from '../../lib/format'
import AnnotationBadge from './AnnotationBadge'

interface Props {
  recap: {
    conseiller: RecapRow | null
    agence: RecapRow | null
    reseaux: RecapRow
  }
}

// ---------- Logique de comparaison ----------
// On compare la performance par conseiller :
//   - Conseiller : sa valeur brute (= moyenne pour 1 conseiller)
//   - Agence     : agence.valeur / agence.nbConseillers
//   - Réseau     : reseaux.valeur / reseaux.nbConseillers
// Le code couleur du conseiller est par rapport à la moyenne du réseau.

function perConseiller(row: RecapRow | null, metric: keyof Omit<RecapRow, 'nbConseillers'>): number {
  if (!row || row.nbConseillers === 0) return 0
  return row[metric] / row.nbConseillers
}

function colorClass(value: number, reference: number): {
  bg: string
  text: string
  icon: LucideIcon
  label: string
} {
  if (reference === 0) {
    return { bg: 'bg-slate-50', text: 'text-slate-500', icon: TrendingUp, label: '—' }
  }
  const ratio = value / reference
  if (ratio >= 1) {
    return {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      icon: TrendingUp,
      label: `+${Math.round((ratio - 1) * 100)}%`,
    }
  }
  if (ratio >= 0.75) {
    return {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      icon: TrendingDown,
      label: `${Math.round((ratio - 1) * 100)}%`,
    }
  }
  return {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    icon: TrendingDown,
    label: `${Math.round((ratio - 1) * 100)}%`,
  }
}

const METRICS: { key: keyof Omit<RecapRow, 'nbConseillers'>; label: string }[] = [
  { key: 'estimations', label: 'Estimations' },
  { key: 'mandats', label: 'Mandats' },
  { key: 'ventes', label: 'Ventes' },
]

interface CardProps {
  title: string
  icon: LucideIcon
  gradient: string
  row: RecapRow | null
  reseauxRow: RecapRow
  showComparison: boolean
  annotationKey: string
}

function RecapCard({
  title,
  icon: Icon,
  gradient,
  row,
  reseauxRow,
  showComparison,
  annotationKey,
}: CardProps) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
      <div
        className={`flex items-center justify-between bg-gradient-to-r ${gradient} px-5 py-3 text-white`}
      >
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20">
            <Icon className="h-4 w-4" />
          </div>
          <h3 className="text-sm font-semibold uppercase tracking-wider">
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {row && (
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold">
              {row.nbConseillers} {row.nbConseillers === 1 ? 'conseiller' : 'conseillers'}
            </span>
          )}
          <AnnotationBadge annotationKey={annotationKey} label={title} />
        </div>
      </div>

      {row ? (
        <div className="grid grid-cols-3 gap-px bg-slate-100">
          {METRICS.map((m) => {
            const value = row[m.key]
            const valuePerConseiller = perConseiller(row, m.key)
            const reseauxPerConseiller = perConseiller(reseauxRow, m.key)
            const color = showComparison
              ? colorClass(valuePerConseiller, reseauxPerConseiller)
              : null
            return (
              <div key={m.key} className="relative bg-white px-3 py-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {m.label}
                </p>
                <p className="mt-0.5 text-xl font-bold tabular-nums text-slate-900">
                  {formatNumber(value)}
                </p>
                {color && (
                  <div
                    className={`mt-1 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${color.bg} ${color.text}`}
                    title={`vs moyenne réseau (${reseauxPerConseiller.toFixed(1)}/conseiller)`}
                  >
                    <color.icon className="h-2.5 w-2.5" />
                    {color.label}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <p className="px-5 py-8 text-center text-sm italic text-slate-400">
          Non applicable au scope actuel
        </p>
      )}
    </div>
  )
}

export default function RecapTables({ recap }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <RecapCard
        title="Conseiller"
        icon={User}
        gradient="from-indigo-600 to-indigo-500"
        row={recap.conseiller}
        reseauxRow={recap.reseaux}
        showComparison
        annotationKey="conseiller"
      />
      <RecapCard
        title="Agence"
        icon={Building2}
        gradient="from-emerald-600 to-emerald-500"
        row={recap.agence}
        reseauxRow={recap.reseaux}
        showComparison
        annotationKey="agence"
      />
      <RecapCard
        title="Réseau"
        icon={Globe2}
        gradient="from-amber-600 to-amber-500"
        row={recap.reseaux}
        reseauxRow={recap.reseaux}
        showComparison={false}
        annotationKey="reseau"
      />
    </div>
  )
}

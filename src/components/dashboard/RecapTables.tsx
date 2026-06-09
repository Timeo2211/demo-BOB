import type { LucideIcon } from 'lucide-react'
import { Building2, Globe2, User } from 'lucide-react'
import type { RecapRow } from '../../types'
import { formatEUR, formatNumber } from '../../lib/format'

interface Props {
  recap: {
    conseiller: RecapRow | null
    agence: RecapRow | null
    generale: RecapRow | null
  }
}

interface CardProps {
  title: string
  icon: LucideIcon
  gradient: string
  row: RecapRow | null
}

function RecapCard({ title, icon: Icon, gradient, row }: CardProps) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
      <div className={`flex items-center justify-between bg-gradient-to-r ${gradient} px-5 py-3 text-white`}>
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20">
            <Icon className="h-4 w-4" />
          </div>
          <h3 className="text-sm font-semibold uppercase tracking-wider">
            {title}
          </h3>
        </div>
      </div>

      {row ? (
        <div className="grid grid-cols-2 gap-px bg-slate-100">
          <Stat label="Estimations" value={formatNumber(row.estimations)} />
          <Stat label="Mandats" value={formatNumber(row.mandats)} />
          <Stat label="Ventes" value={formatNumber(row.ventes)} />
          <Stat label="CA" value={formatEUR(row.ca)} small />
        </div>
      ) : (
        <p className="px-5 py-8 text-center text-sm italic text-slate-400">
          Non applicable au scope actuel
        </p>
      )}
    </div>
  )
}

function Stat({
  label,
  value,
  small,
}: {
  label: string
  value: string
  small?: boolean
}) {
  return (
    <div className="bg-white px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p
        className={`mt-0.5 font-bold text-slate-900 ${small ? 'text-sm' : 'text-xl'}`}
      >
        {value}
      </p>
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
      />
      <RecapCard
        title="Agence"
        icon={Building2}
        gradient="from-emerald-600 to-emerald-500"
        row={recap.agence}
      />
      <RecapCard
        title="Global"
        icon={Globe2}
        gradient="from-amber-600 to-amber-500"
        row={recap.generale}
      />
    </div>
  )
}

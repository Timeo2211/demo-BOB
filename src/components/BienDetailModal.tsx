import { useEffect, useMemo } from 'react'
import {
  Calendar,
  Eye,
  Euro,
  MapPin,
  Square,
  TrendingUp,
  X,
} from 'lucide-react'
import { BIENS, STATUS_LABELS, type Bien, type StatusKey } from '../lib/biens'
import { findAgencyForCity } from '../lib/agences'

interface Props {
  bien: Bien | null
  onClose: () => void
}

const STATUS_STYLES: Record<StatusKey, string> = {
  'mandat-signe': 'bg-emerald-500 text-white',
  'compromis-en-cours': 'bg-amber-500 text-white',
  'compromis-valide': 'bg-blue-500 text-white',
  archive: 'bg-rose-500 text-white',
  disponible: 'bg-emerald-500 text-white',
}

const DPE_STYLES: Record<string, string> = {
  A: 'bg-emerald-500', B: 'bg-emerald-400', C: 'bg-lime-400',
  D: 'bg-yellow-400', E: 'bg-orange-400', F: 'bg-rose-500', G: 'bg-red-700',
}

const fmtEur = (n: number): string =>
  n.toLocaleString('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })

// Mock déterministe : jours en ligne basé sur l'id
function getDaysOnMarket(bien: Bien): number {
  const hash = (parseInt(bien.id.slice(1)) || 0) * 13
  return 5 + (hash % 180)
}

export default function BienDetailModal({ bien, onClose }: Props) {
  useEffect(() => {
    if (!bien) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [bien, onClose])

  const stats = useMemo(() => {
    if (!bien) return null
    const sameType = BIENS.filter(
      (b) => b.type === bien.type && b.dealType === bien.dealType,
    )
    const sameCity = BIENS.filter((b) => b.city === bien.city)
    const avgPriceType = sameType.length
      ? sameType.reduce((s, b) => s + b.price, 0) / sameType.length
      : 0
    const avgVisitsType = sameType.length
      ? sameType.reduce((s, b) => s + b.visits, 0) / sameType.length
      : 0
    const avgPriceCity = sameCity.filter((b) => b.dealType === 'vente').length
      ? sameCity.filter((b) => b.dealType === 'vente').reduce((s, b) => s + b.price, 0) /
        sameCity.filter((b) => b.dealType === 'vente').length
      : 0
    const pricePerSqm = bien.price / Math.max(1, bien.surface)
    const days = getDaysOnMarket(bien)
    // Position prix : combien de biens du même type ont un prix inférieur
    const sorted = [...sameType].sort((a, b) => a.price - b.price)
    const rank = sorted.findIndex((b) => b.id === bien.id) + 1
    const pricePercentile = sorted.length ? (rank / sorted.length) * 100 : 50
    // Visite rate : % de la moyenne du type
    const visitRate = avgVisitsType > 0 ? (bien.visits / avgVisitsType) * 100 : 0
    return {
      avgPriceType,
      avgVisitsType,
      avgPriceCity,
      pricePerSqm,
      days,
      pricePercentile,
      visitRate,
      sameTypeCount: sameType.length,
      sameCityCount: sameCity.length,
    }
  }, [bien])

  if (!bien || !stats) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl animate-pop overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-full bg-white/80 p-1.5 text-slate-400 backdrop-blur transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header avec image */}
        <div className="relative h-44 w-full overflow-hidden bg-slate-200">
          <img
            src={`https://picsum.photos/seed/${bien.imageSeed}/800/300`}
            alt={bien.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
            <div className="flex items-center gap-2">
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${STATUS_STYLES[bien.status]}`}
              >
                {STATUS_LABELS[bien.status]}
              </span>
              <span className="rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur">
                {bien.dealType}
              </span>
              {bien.tags?.map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-semibold backdrop-blur"
                >
                  {t}
                </span>
              ))}
            </div>
            <h2 className="mt-1 text-xl font-extrabold leading-tight">
              {bien.title}
            </h2>
            <p className="text-xs opacity-90">
              {bien.ref} · {bien.type}
              {bien.subType && ` · ${bien.subType}`}
            </p>
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-5">
          {/* Hero KPIs */}
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <KpiTile
              label="Prix"
              value={fmtEur(bien.price)}
              suffix={bien.dealType === 'location' ? '/mois' : ''}
              tint="emerald"
              icon={<Euro className="h-4 w-4" />}
            />
            <KpiTile
              label="Surface"
              value={`${bien.surface} m²`}
              tint="blue"
              icon={<Square className="h-4 w-4" />}
            />
            <KpiTile
              label="Prix / m²"
              value={fmtEur(Math.round(stats.pricePerSqm))}
              tint="violet"
              icon={<TrendingUp className="h-4 w-4" />}
            />
            <KpiTile
              label="Visites"
              value={bien.visits}
              tint="amber"
              icon={<Eye className="h-4 w-4" />}
            />
          </div>

          {/* Caractéristiques */}
          <Section title="Caractéristiques">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <MiniStat label="Pièces" value={bien.rooms ?? '—'} />
              <MiniStat label="Chambres" value={bien.bedrooms ?? '—'} />
              {bien.dpe && (
                <MiniStatColored
                  label="DPE"
                  value={bien.dpe}
                  color={DPE_STYLES[bien.dpe]}
                />
              )}
              {bien.ges && (
                <MiniStatColored
                  label="GES"
                  value={bien.ges}
                  color={DPE_STYLES[bien.ges]}
                />
              )}
            </div>
          </Section>

          {/* Adresse */}
          <Section title="Adresse">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <p className="flex items-center gap-2 text-sm text-slate-700">
                <MapPin className="h-4 w-4 text-blue-600" />
                {bien.address}, {bien.postalCode} {bien.city}
              </p>
            </div>
          </Section>

          {/* Performance commerciale */}
          <Section title="📈 Performance commerciale">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <BarStat
                label={`Visites vs moyenne ${bien.type}`}
                value={stats.visitRate}
                suffix="%"
                color="bg-violet-500"
                threshold={100}
              />
              <BarStat
                label={`Positionnement prix ${bien.type}`}
                value={stats.pricePercentile}
                suffix="ᵉ percentile"
                color="bg-blue-500"
                threshold={50}
              />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
              <MiniStat
                label="Jours en ligne"
                value={`${stats.days} j`}
                icon={<Calendar className="h-3 w-3 text-slate-400" />}
              />
              <MiniStat
                label={`Prix moyen ${bien.type}`}
                value={fmtEur(Math.round(stats.avgPriceType))}
              />
              <MiniStat
                label={`Prix moyen ${bien.city}`}
                value={
                  stats.avgPriceCity > 0
                    ? fmtEur(Math.round(stats.avgPriceCity))
                    : '—'
                }
              />
            </div>
          </Section>

          {/* Négociateurs */}
          <Section title="👥 Négociateurs assignés">
            <div className="space-y-1.5">
              {bien.negotiators.map((n) => (
                <div
                  key={n}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500 text-[10px] font-bold text-white">
                    {n
                      .split(' ')
                      .map((p) => p[0] ?? '')
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                  <span className="text-sm font-medium text-slate-800">{n}</span>
                  <span className="ml-auto rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                    {findAgencyForCity(bien.city).nom}
                  </span>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}

// ============== Sous-composants ==============
const TINT_BG: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  violet: 'bg-violet-100 text-violet-700',
  amber: 'bg-amber-100 text-amber-700',
}

function KpiTile({
  label,
  value,
  suffix,
  tint,
  icon,
}: {
  label: string
  value: string | number
  suffix?: string
  tint: string
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <div
        className={`mb-1 inline-flex h-7 w-7 items-center justify-center rounded-lg ${TINT_BG[tint]}`}
      >
        {icon}
      </div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="text-base font-extrabold text-slate-900 tabular-nums">
        {value}
        {suffix && <span className="text-xs text-slate-500">{suffix}</span>}
      </p>
    </div>
  )
}

function MiniStat({
  label,
  value,
  icon,
}: {
  label: string
  value: string | number
  icon?: React.ReactNode
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <p className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
        {icon}
        {label}
      </p>
      <p className="mt-0.5 text-sm font-bold text-slate-900">{value}</p>
    </div>
  )
}

function MiniStatColored({
  label,
  value,
  color,
}: {
  label: string
  value: string | number
  color: string
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <span
        className={`mt-1 inline-flex h-7 w-7 items-center justify-center rounded text-sm font-extrabold text-white ${color}`}
      >
        {value}
      </span>
    </div>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="mb-4">
      <h3 className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {title}
      </h3>
      {children}
    </section>
  )
}

function BarStat({
  label,
  value,
  suffix,
  color,
  threshold,
}: {
  label: string
  value: number
  suffix: string
  color: string
  threshold: number
}) {
  const display = Math.min(150, Math.max(0, value))
  const pct = Math.min(100, (display / 150) * 100)
  const isAbove = value >= threshold
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <div className="mt-2 flex items-end gap-2">
        <span
          className={`text-2xl font-extrabold tabular-nums ${isAbove ? 'text-emerald-700' : 'text-rose-700'}`}
        >
          {Math.round(value)}
        </span>
        <span className="pb-1 text-xs text-slate-500">{suffix}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

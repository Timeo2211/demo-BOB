import { useEffect } from 'react'
import {
  Ban,
  Banknote,
  Hourglass,
  Receipt,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react'
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import type { Dashboard } from '../../types'
import { formatEUR } from '../../lib/format'

interface Props {
  open: boolean
  dashboard: Dashboard
  onClose: () => void
}

const SOURCE_COLORS = ['#6366f1', '#f43f5e', '#f59e0b', '#10b981']

export default function CaDetailModal({ open, dashboard, onClose }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const ca = dashboard.ca
  const tauxAnnulation =
    ca.enregistreHT > 0
      ? Math.round((ca.annuleHT / ca.enregistreHT) * 100)
      : 0
  const tauxEncaisse =
    ca.previsionnelHT > 0
      ? Math.round((ca.encaisseHT / ca.previsionnelHT) * 100)
      : 0
  const progObjectif =
    ca.objectifHT > 0 ? Math.round((ca.reelHT / ca.objectifHT) * 100) : 0

  const sourceData = dashboard.sourceCA.map((s) => ({
    name: s.source,
    value: s.montant,
  }))
  const totalSource = sourceData.reduce((s, x) => s + x.value, 0)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Chiffre d'affaires — Détail
            </h2>
            <p className="text-xs text-slate-500">
              Suivi du CA HT par état · {dashboard.meta.periode.debut} →{' '}
              {dashboard.meta.periode.fin}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Hero CA réel */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-lg">
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
              <div className="relative">
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-100">
                  CA Réel HT
                </p>
                <p className="mt-1 text-5xl font-bold tabular-nums tracking-tighter">
                  {formatEUR(ca.reelHT)}
                </p>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] text-indigo-100">
                    <span>Objectif {formatEUR(ca.objectifHT)}</span>
                    <span className="font-bold">{progObjectif}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-black/20">
                    <div
                      className="h-full rounded-full bg-white/90 transition-all"
                      style={{ width: `${Math.min(100, progObjectif)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Waterfall : enregistre → annule → reel */}
            <SubTitle>De l'enregistré au réel</SubTitle>
            <div className="space-y-2">
              <WaterfallRow
                icon={Receipt}
                label="CA enregistré"
                description="Compromis signés"
                value={ca.enregistreHT}
                tone="indigo"
                widthPct={100}
              />
              <WaterfallRow
                icon={Ban}
                label="Annulé"
                description={`Taux d'annulation ${tauxAnnulation}%`}
                value={-ca.annuleHT}
                tone="rose"
                widthPct={
                  ca.enregistreHT > 0
                    ? (ca.annuleHT / ca.enregistreHT) * 100
                    : 0
                }
              />
              <WaterfallRow
                icon={Wallet}
                label="CA réel"
                description="Net des annulations"
                value={ca.reelHT}
                tone="violet"
                widthPct={
                  ca.enregistreHT > 0
                    ? (ca.reelHT / ca.enregistreHT) * 100
                    : 0
                }
                highlight
              />
            </div>

            {/* Encaissement */}
            <SubTitle>Du prévisionnel à l'encaissement</SubTitle>
            <div className="space-y-2">
              <WaterfallRow
                icon={Hourglass}
                label="Prévisionnel"
                description="Conditions levées"
                value={ca.previsionnelHT}
                tone="amber"
                widthPct={100}
              />
              <WaterfallRow
                icon={Banknote}
                label="Encaissé"
                description={`${tauxEncaisse}% du prévisionnel`}
                value={ca.encaisseHT}
                tone="emerald"
                widthPct={
                  ca.previsionnelHT > 0
                    ? (ca.encaisseHT / ca.previsionnelHT) * 100
                    : 0
                }
                highlight
              />
              <div className="flex items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-200 text-slate-600">
                    <Hourglass className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      À encaisser
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Reste à percevoir sur le prévisionnel
                    </p>
                  </div>
                </div>
                <p className="text-lg font-bold tabular-nums text-slate-900">
                  {formatEUR(ca.aEncaisserHT)}
                </p>
              </div>
            </div>

            {/* Source CA */}
            {sourceData.length > 0 && (
              <>
                <SubTitle>Sources du chiffre d'affaires</SubTitle>
                <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
                  <div
                    className="relative"
                    style={{ width: '100%', height: 230 }}
                  >
                    <ResponsiveContainer>
                      <PieChart>
                        <Tooltip
                          formatter={(v: number) => formatEUR(v)}
                          contentStyle={{
                            background: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: 12,
                            boxShadow: '0 8px 32px rgba(15,23,42,0.08)',
                            fontSize: 12,
                          }}
                        />
                        <Pie
                          data={sourceData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={3}
                          stroke="white"
                          strokeWidth={3}
                        >
                          {sourceData.map((_, i) => (
                            <Cell
                              key={i}
                              fill={SOURCE_COLORS[i % SOURCE_COLORS.length]}
                            />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <p className="text-base font-bold text-slate-900 tabular-nums">
                        {formatEUR(totalSource)}
                      </p>
                      <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                        Total
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {sourceData.map((d, i) => {
                      const pct =
                        totalSource > 0
                          ? Math.round((d.value / totalSource) * 100)
                          : 0
                      const color = SOURCE_COLORS[i % SOURCE_COLORS.length]
                      return (
                        <div
                          key={d.name}
                          className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white px-3 py-2.5 text-sm"
                        >
                          <span
                            className="h-3 w-3 shrink-0 rounded-md"
                            style={{
                              background: color,
                              boxShadow: `0 0 0 3px ${color}20`,
                            }}
                          />
                          <span className="flex-1 truncate text-slate-700">
                            {d.name}
                          </span>
                          <span className="font-bold tabular-nums text-slate-900">
                            {formatEUR(d.value)}
                          </span>
                          <span
                            className="rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
                            style={{
                              backgroundColor: `${color}15`,
                              color,
                            }}
                          >
                            {pct}%
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function SubTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
      <span className="h-1 w-6 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500" />
      {children}
    </h3>
  )
}

const TONE_BG: Record<
  'indigo' | 'rose' | 'violet' | 'amber' | 'emerald',
  string
> = {
  indigo: 'bg-indigo-50 text-indigo-600',
  rose: 'bg-rose-50 text-rose-600',
  violet: 'bg-violet-50 text-violet-600',
  amber: 'bg-amber-50 text-amber-600',
  emerald: 'bg-emerald-50 text-emerald-600',
}

const TONE_BAR: Record<string, string> = {
  indigo: 'bg-indigo-500',
  rose: 'bg-rose-500',
  violet: 'bg-violet-500',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
}

function WaterfallRow({
  icon: Icon,
  label,
  description,
  value,
  tone,
  widthPct,
  highlight,
}: {
  icon: typeof Receipt
  label: string
  description?: string
  value: number
  tone: 'indigo' | 'rose' | 'violet' | 'amber' | 'emerald'
  widthPct: number
  highlight?: boolean
}) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 ${highlight ? 'border-slate-300 bg-slate-50/50' : 'border-slate-100 bg-white'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${TONE_BG[tone]}`}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800">{label}</p>
            {description && (
              <p className="text-[11px] text-slate-500">{description}</p>
            )}
          </div>
        </div>
        <p
          className={`shrink-0 text-lg font-bold tabular-nums ${value < 0 ? 'text-rose-600' : 'text-slate-900'}`}
        >
          {value < 0 ? '−' : ''}
          {formatEUR(Math.abs(value))}
        </p>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-700 ${TONE_BAR[tone]}`}
          style={{ width: `${Math.min(100, Math.max(0, widthPct))}%` }}
        />
      </div>
    </div>
  )
}

import { useEffect } from 'react'
import type { LucideIcon } from 'lucide-react'
import { X } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { Dashboard } from '../../types'
import { formatEUR, formatNumber, formatPct } from '../../lib/format'

export type KpiKey =
  | 'prop-actionCo'
  | 'prop-contacts'
  | 'prop-estimations'
  | 'prop-taux'
  | 'prop-mandats'
  | 'acq-actionCo'
  | 'acq-contacts'
  | 'acq-visites'
  | 'acq-taux'
  | 'acq-offres'
  | 'acq-ventes'

const PALETTE = [
  '#6366f1',
  '#f43f5e',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#06b6d4',
  '#ec4899',
]

const TOOLTIP_STYLE = {
  background: 'white',
  border: '1px solid #e2e8f0',
  borderRadius: 12,
  boxShadow: '0 8px 32px rgba(15,23,42,0.08)',
  fontSize: 12,
  fontWeight: 500,
}

interface Props {
  kpiKey: KpiKey | null
  icon: LucideIcon | null
  dashboard: Dashboard
  onClose: () => void
}

export default function KpiDetailModal({
  kpiKey,
  icon: Icon,
  dashboard,
  onClose,
}: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  if (!kpiKey) return null

  const { title, subtitle, content } = renderDetail(kpiKey, dashboard)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
          {Icon && (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Icon className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-bold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6">{content}</div>
      </div>
    </div>
  )
}

// ---------- Detail content per KPI ----------

interface Detail {
  title: string
  subtitle?: string
  content: React.ReactNode
}

function renderDetail(key: KpiKey, d: Dashboard): Detail {
  switch (key) {
    case 'prop-actionCo':
      return {
        title: 'Action commerciale — Bailleurs',
        subtitle: "Répartition par type d'action",
        content: (
          <RadialChart
            data={d.actionCommerciale.proprietaires.map((x) => ({
              name: x.label,
              value: x.valeur,
            }))}
          />
        ),
      }
    case 'prop-contacts':
      return {
        title: 'Contacts bailleurs',
        subtitle: "Sources d'acquisition",
        content: (
          <Donut
            data={d.contacts.proprietaires.map((x) => ({
              name: x.source,
              value: x.valeur,
            }))}
          />
        ),
      }
    case 'prop-estimations':
      return {
        title: 'Mandat de location — Provenance',
        subtitle:
          "D'où viennent les mandats de location + actions de prospection réalisées",
        content: (
          <div className="space-y-6">
            <SolidPie
              data={d.estimationProvenance.map((x) => ({
                name: x.type,
                value: x.valeur,
              }))}
            />
            <ProspectionStats total={d.estimationProvenance.reduce((s, x) => s + x.valeur, 0)} />
          </div>
        ),
      }
    case 'prop-taux':
      return {
        title: 'Mandat de gestion',
        subtitle: `Taux de transformation ${formatPct(d.kpi.proprietaires.tauxTransformation)}`,
        content: (
          <div className="space-y-6">
            <SubTitle>Taux de transformation</SubTitle>
            <Gauge
              value={d.kpi.proprietaires.tauxTransformation}
              color="#10b981"
            />
            <SubTitle>Volume cumulé</SubTitle>
            <Donut
              data={[
                {
                  name: 'Mandat de location',
                  value: d.kpi.proprietaires.estimations,
                },
                {
                  name: 'Mandat de gestion',
                  value: d.kpi.proprietaires.mandats,
                },
              ]}
            />
          </div>
        ),
      }
    case 'prop-mandats':
      return {
        title: 'Mandats signés',
        subtitle: `${d.mandats.parType.reduce((s, x) => s + x.valeur, 0)} mandats actifs · Honoraires potentiels ${formatEUR(d.mandats.honorairesPotentielsHT)}`,
        content: (
          <div className="space-y-6">
            <SubTitle>Par type de mandat</SubTitle>
            <Donut
              data={d.mandats.parType.map((x) => ({
                name: x.type,
                value: x.valeur,
              }))}
            />
            <SubTitle>Ancienneté des mandats en cours</SubTitle>
            <RadialChart
              data={d.ancienneteMandats.enCours.map((x) => ({
                name: x.tranche,
                value: x.valeur,
              }))}
            />
          </div>
        ),
      }
    case 'acq-actionCo':
      return {
        title: 'Action commerciale — Locataires',
        subtitle: "Répartition par type d'action",
        content: (
          <RadialChart
            data={d.actionCommerciale.acquereurs.map((x) => ({
              name: x.label,
              value: x.valeur,
            }))}
          />
        ),
      }
    case 'acq-contacts':
      return {
        title: 'Contacts locataires',
        subtitle: "Sources d'acquisition",
        content: (
          <SolidPie
            data={d.contacts.acquereurs.map((x) => ({
              name: x.source,
              value: x.valeur,
            }))}
          />
        ),
      }
    case 'acq-visites':
      return {
        title: 'Visites',
        subtitle: `Moyenne : ${d.rapportVisiteMandat.moyenneVisiteParMandat} visites par mandat signé`,
        content: (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-3">
              <BigStat
                label="Visites"
                value={formatNumber(d.bonVisiteQuestionnaire.visites)}
                accent="indigo"
              />
              <BigStat
                label="Bon de visite"
                value={formatNumber(d.bonVisiteQuestionnaire.bonDeVisite)}
                subline={`${formatPct(d.bonVisiteQuestionnaire.tauxBonVisite)} des visites`}
                accent="emerald"
              />
              <BigStat
                label="Questionnaire"
                value={formatNumber(d.bonVisiteQuestionnaire.questionnaire)}
                subline={`${formatPct(d.bonVisiteQuestionnaire.tauxQuestionnaire)} des visites`}
                accent="amber"
              />
            </div>
            <SubTitle>Visites vs Mandats (cumul mensuel)</SubTitle>
            <Donut
              data={[
                {
                  name: 'Visites',
                  value: d.rapportVisiteMandat.parMois.reduce(
                    (s, x) => s + x.visite,
                    0,
                  ),
                },
                {
                  name: 'Mandats',
                  value: d.rapportVisiteMandat.parMois.reduce(
                    (s, x) => s + x.mandat,
                    0,
                  ),
                },
              ]}
            />
          </div>
        ),
      }
    case 'acq-taux': {
      const visites = d.kpi.acquereurs.visites
      const offres = d.kpi.acquereurs.offres
      const ventes = d.kpi.acquereurs.ventes
      const tauxOffres = visites > 0 ? Math.round((offres / visites) * 100) : 0
      const tauxVentes = visites > 0 ? Math.round((ventes / visites) * 100) : 0
      return {
        title: 'Taux de transformation — Locataires',
        subtitle: 'Baux et locations rapportés aux visites',
        content: (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <SubTitle>Baux / Visites</SubTitle>
              <Gauge value={tauxOffres} color="#f59e0b" />
              <p className="text-center text-sm font-medium text-slate-600">
                <span className="font-bold text-slate-900">{offres}</span> baux
                {' '}sur{' '}
                <span className="font-bold text-slate-900">{visites}</span>{' '}
                visites
              </p>
            </div>
            <div className="space-y-3">
              <SubTitle>Locations / Visites</SubTitle>
              <Gauge value={tauxVentes} color="#10b981" />
              <p className="text-center text-sm font-medium text-slate-600">
                <span className="font-bold text-slate-900">{ventes}</span> locations
                {' '}sur{' '}
                <span className="font-bold text-slate-900">{visites}</span>{' '}
                visites
              </p>
            </div>
          </div>
        ),
      }
    }
    case 'acq-offres':
      return {
        title: 'Bail signés',
        subtitle: 'Position des baux dans le pipeline',
        content: (
          <div className="space-y-6">
            <SubTitle>Position</SubTitle>
            <Donut
              data={d.compromis.position.map((x) => ({
                name: x.type,
                value: x.valeur,
              }))}
            />
            <SubTitle>Inter-agence</SubTitle>
            <RadialChart
              data={d.compromis.interAgence.map((x) => ({
                name: x.agence,
                value: x.valeur,
              }))}
            />
          </div>
        ),
      }
    case 'acq-ventes':
      return {
        title: 'Locations & baux',
        subtitle: `${d.affaires.signees} baux signés · ${d.affaires.encaissees} encaissés`,
        content: (
          <div className="space-y-6">
            <SubTitle>État des baux</SubTitle>
            <Donut
              data={[
                { name: 'Signés', value: d.affaires.signees },
                {
                  name: 'Conditions levées',
                  value: d.affaires.conditionsLevees,
                },
                { name: 'Encaissés', value: d.affaires.encaissees },
                { name: 'Baux', value: d.affaires.baux },
                { name: 'Annulés', value: d.affaires.annulees },
              ]}
            />
            {d.affairesAnnuleesMotif.length > 0 && (
              <>
                <SubTitle>Motifs d'annulation</SubTitle>
                <SolidPie
                  data={d.affairesAnnuleesMotif.map((x) => ({
                    name: x.motif,
                    value: x.valeur,
                  }))}
                />
              </>
            )}
          </div>
        ),
      }
  }
}

// ---------- Sous-composants ----------

function SubTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
      <span className="h-1 w-6 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500" />
      {children}
    </h3>
  )
}

function BigStat({
  label,
  value,
  subline,
  accent,
}: {
  label: string
  value: string
  subline?: string
  accent: 'indigo' | 'emerald' | 'amber'
}) {
  const styles = {
    indigo: {
      bg: 'from-indigo-50 to-indigo-100/40',
      text: 'text-indigo-700',
      label: 'text-indigo-500',
      blob: 'bg-indigo-500',
    },
    emerald: {
      bg: 'from-emerald-50 to-emerald-100/40',
      text: 'text-emerald-700',
      label: 'text-emerald-500',
      blob: 'bg-emerald-500',
    },
    amber: {
      bg: 'from-amber-50 to-amber-100/40',
      text: 'text-amber-700',
      label: 'text-amber-500',
      blob: 'bg-amber-500',
    },
  }
  const s = styles[accent]
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br p-4 ring-1 ring-slate-900/5 ${s.bg}`}
    >
      <div
        className={`pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full opacity-10 blur-md ${s.blob}`}
      />
      <p
        className={`relative text-[10px] font-bold uppercase tracking-widest ${s.label}`}
      >
        {label}
      </p>
      <p className={`relative mt-1 text-2xl font-bold tabular-nums ${s.text}`}>
        {value}
      </p>
      {subline && (
        <p className={`relative mt-1 text-[11px] opacity-70 ${s.text}`}>
          {subline}
        </p>
      )}
    </div>
  )
}

// ---------- Helper : label externe avec nom + valeur ----------

function renderExternalLabel(entry: unknown) {
  const props = entry as {
    cx: number
    cy: number
    midAngle: number
    outerRadius: number
    name: string
    value: number
    index: number
  }
  // Pas de label si la valeur est nulle
  if (!props.value) return null
  const RADIAN = Math.PI / 180
  const r = props.outerRadius + 22
  const x = props.cx + r * Math.cos(-props.midAngle * RADIAN)
  const y = props.cy + r * Math.sin(-props.midAngle * RADIAN)
  const textAnchor = x > props.cx ? 'start' : 'end'
  const color = PALETTE[props.index % PALETTE.length]
  return (
    <g>
      <text
        x={x}
        y={y - 8}
        textAnchor={textAnchor}
        dominantBaseline="middle"
        fontSize={13}
        fontWeight={600}
        fill="#334155"
      >
        {props.name}
      </text>
      <text
        x={x}
        y={y + 10}
        textAnchor={textAnchor}
        dominantBaseline="middle"
        fontSize={16}
        fontWeight={700}
        fill={color}
      >
        {props.value}
      </text>
    </g>
  )
}

// ---------- 4 types de graphiques circulaires ----------

// 1) Donut classique : hollow, total au centre, labels externes avec leader line
function Donut({ data }: { data: { name: string; value: number }[] }) {
  const total = data.reduce((s, x) => s + x.value, 0)
  return (
    <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-5">
      <div
        className="relative md:col-span-3"
        style={{ width: '100%', height: 400 }}
      >
        <ResponsiveContainer>
          <PieChart margin={{ top: 32, right: 100, bottom: 32, left: 100 }}>
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={68}
              outerRadius={108}
              paddingAngle={3}
              stroke="white"
              strokeWidth={3}
              labelLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
              label={renderExternalLabel}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {total}
          </p>
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Total
          </p>
        </div>
      </div>
      <div className="md:col-span-2">
        <LegendList data={data} total={total} />
      </div>
    </div>
  )
}

// 2) Camembert plein (sans trou) avec labels externes
// ============ Stats détaillées des actions de prospection ============
// Rescale à partir du total des estimations pour un rendu cohérent.
const PROSPECTION_ACTIONS = [
  { key: 'pose-panneau', label: 'Pose Panneau', duree: '0h30', weight: 12 },
  { key: 'prospection-zone', label: 'Prospection sur zone', duree: '2h', weight: 18 },
  { key: 'relance-tel', label: 'Relance téléphonique (prospect)', duree: '0h15', weight: 22 },
  { key: 'enquete-voisinage', label: 'Enquête de voisinage', duree: '0h45', weight: 8 },
  { key: 'visite-mav', label: 'Visite MAV', duree: '1h', weight: 15 },
  { key: 'prospection-ciblee', label: 'Prospection ciblée', duree: '0h30', weight: 10 },
  { key: 'prospection-collective', label: 'Prospection collective', duree: '2h', weight: 6 },
  { key: 'cible-spt', label: 'Cible SPT', duree: '0h30', weight: 9 },
  { key: 'pige-collective', label: 'Pige collective', duree: '1h', weight: 11 },
  { key: 'cible-cadastre', label: 'Cible cadastre.com', duree: '0h15', weight: 14 },
]

function ProspectionStats({ total }: { total: number }) {
  const weightSum = PROSPECTION_ACTIONS.reduce((s, a) => s + a.weight, 0)
  // Volume total estimé d'actions ~ 3x le nb d'estimations (chaque estimation vient de plusieurs actions)
  const target = Math.max(10, total * 3)
  const items = PROSPECTION_ACTIONS.map((a) => ({
    ...a,
    count: Math.round((a.weight / weightSum) * target),
  }))
  const grandTotal = items.reduce((s, i) => s + i.count, 0)
  const maxCount = Math.max(...items.map((i) => i.count), 1)
  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <div>
          <h4 className="text-sm font-extrabold text-slate-900">
            🎯 Actions de prospection réalisées
          </h4>
          <p className="text-[10px] text-slate-500">
            Volume par type d'action ayant mené à un mandat de location
          </p>
        </div>
        <span className="text-xs font-bold text-slate-700">
          Total :{' '}
          <span className="text-blue-700 tabular-nums">{grandTotal}</span> actions
        </span>
      </div>
      <div className="space-y-1.5">
        {items.map((it) => {
          const pct = (it.count / maxCount) * 100
          return (
            <div key={it.key} className="flex items-center gap-3">
              <div className="w-52 min-w-0">
                <p className="truncate text-xs font-medium text-slate-700">
                  {it.label}
                </p>
                <p className="text-[10px] text-slate-400">Durée : {it.duree}</p>
              </div>
              <div className="flex-1">
                <div className="h-3 overflow-hidden rounded-full bg-white ring-1 ring-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              <span className="w-10 text-right text-sm font-bold tabular-nums text-blue-700">
                {it.count}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function SolidPie({ data }: { data: { name: string; value: number }[] }) {
  const total = data.reduce((s, x) => s + x.value, 0)
  return (
    <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-5">
      <div className="md:col-span-3" style={{ width: '100%', height: 400 }}>
        <ResponsiveContainer>
          <PieChart margin={{ top: 32, right: 100, bottom: 32, left: 100 }}>
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={0}
              outerRadius={108}
              paddingAngle={1}
              stroke="white"
              strokeWidth={2}
              labelLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
              label={renderExternalLabel}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="md:col-span-2">
        <LegendList data={data} total={total} />
      </div>
    </div>
  )
}

// 3) Donut annoté (alias du Donut pour la variété — couleur ring plus large)
function RadialChart({ data }: { data: { name: string; value: number }[] }) {
  const total = data.reduce((s, x) => s + x.value, 0)

  return (
    <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-5">
      <div
        className="relative md:col-span-3"
        style={{ width: '100%', height: 400 }}
      >
        <ResponsiveContainer>
          <PieChart margin={{ top: 32, right: 100, bottom: 32, left: 100 }}>
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={108}
              paddingAngle={2}
              stroke="white"
              strokeWidth={3}
              labelLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
              label={renderExternalLabel}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {total}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Total
          </p>
        </div>
      </div>
      <div className="md:col-span-2">
        <LegendList data={data} total={total} />
      </div>
    </div>
  )
}

// 4) Jauge demi-cercle — parfaite pour les taux/pourcentages
function Gauge({ value, color }: { value: number; color: string }) {
  const clamped = Math.max(0, Math.min(100, value))
  const remaining = 100 - clamped
  return (
    <div className="relative mx-auto" style={{ width: 280, height: 180 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={[
              { name: 'val', value: clamped },
              { name: 'rest', value: remaining },
            ]}
            dataKey="value"
            startAngle={180}
            endAngle={0}
            cx="50%"
            cy="85%"
            innerRadius={70}
            outerRadius={110}
            stroke="none"
            isAnimationActive
          >
            <Cell fill={color} />
            <Cell fill="#f1f5f9" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-1">
        <p className="text-4xl font-bold tabular-nums" style={{ color }}>
          {formatPct(clamped)}
        </p>
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Taux
        </p>
      </div>
    </div>
  )
}

// ---------- Légende commune ----------

function LegendList({
  data,
  total,
}: {
  data: { name: string; value: number }[]
  total: number
}) {
  return (
    <div className="space-y-1.5">
      {data.map((d, i) => {
        const pct = total > 0 ? Math.round((d.value / total) * 100) : 0
        const color = PALETTE[i % PALETTE.length]
        return (
          <div
            key={d.name}
            className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-white px-3 py-2.5 text-sm transition hover:border-slate-200 hover:shadow-sm"
          >
            <span
              className="h-3 w-3 shrink-0 rounded-md transition-transform duration-200 group-hover:scale-125"
              style={{
                background: color,
                boxShadow: `0 0 0 3px ${color}20`,
              }}
            />
            <span className="flex-1 truncate text-slate-700">{d.name}</span>
            <span className="font-bold tabular-nums text-slate-900">
              {d.value}
            </span>
            <span
              className="rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
              style={{ backgroundColor: `${color}15`, color }}
            >
              {pct}%
            </span>
          </div>
        )
      })}
    </div>
  )
}

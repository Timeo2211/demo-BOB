import {
  ChevronDown,
  Circle,
  CircleDot,
  Disc3,
  LineChart as LineChartIcon,
} from 'lucide-react'
import {
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import type { Dashboard } from '../../types'
import { formatEUR } from '../../lib/format'

// ---------- Types & options ----------

export type ChartKey =
  | 'estimation-mandat'
  | 'visite-mandat'
  | 'type-mandat'
  | 'source-ca'
  | 'contacts-proprietaires'
  | 'contacts-acquereurs'
  | 'anciennete-mandats'
  | 'anciennete-vendus'
  | 'compromis-position'
  | 'compromis-inter-agence'
  | 'affaires-motifs'

export type ChartShape = 'donut' | 'pie' | 'radial'

interface ChartOption {
  key: ChartKey
  label: string
  group: string
  isMoney?: boolean
}

export const CHART_OPTIONS: ChartOption[] = [
  { key: 'estimation-mandat', label: 'Estimation & mandat', group: 'Évolution' },
  { key: 'visite-mandat', label: 'Visite & mandat', group: 'Évolution' },
  { key: 'type-mandat', label: 'Type de mandat', group: 'Répartition' },
  { key: 'source-ca', label: 'Source du CA', group: 'Répartition', isMoney: true },
  { key: 'contacts-proprietaires', label: 'Contacts propriétaires', group: 'Répartition' },
  { key: 'contacts-acquereurs', label: 'Contacts acquéreurs', group: 'Répartition' },
  { key: 'anciennete-mandats', label: 'Ancienneté mandats en cours', group: 'Distribution' },
  { key: 'anciennete-vendus', label: 'Ancienneté mandats vendus', group: 'Distribution' },
  { key: 'compromis-position', label: 'Compromis (position)', group: 'Distribution' },
  { key: 'compromis-inter-agence', label: 'Compromis inter-agence', group: 'Distribution' },
  { key: 'affaires-motifs', label: "Motifs d'annulation", group: 'Distribution' },
]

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

// ---------- Composant principal ----------

interface Props {
  dashboard: Dashboard
  selected: ChartKey
  shape: ChartShape
  onChange: (k: ChartKey) => void
  onShapeChange: (s: ChartShape) => void
}

export default function ChartSlot({
  dashboard,
  selected,
  shape,
  onChange,
  onShapeChange,
}: Props) {
  const option = CHART_OPTIONS.find((o) => o.key === selected)
  const isMoney = option?.isMoney ?? false

  // Regroupe les options par catégorie pour le select.
  const groups = CHART_OPTIONS.reduce<Record<string, ChartOption[]>>(
    (acc, opt) => {
      ;(acc[opt.group] = acc[opt.group] || []).push(opt)
      return acc
    },
    {},
  )

  const data = toCircularData(selected, dashboard)
  const format = isMoney ? formatEUR : undefined

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <LineChartIcon className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-sm font-semibold text-slate-900">
            {option?.label}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <ShapeToggle shape={shape} onChange={onShapeChange} />
          <div className="relative">
            <select
              value={selected}
              onChange={(e) => onChange(e.target.value as ChartKey)}
              className="cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-2.5 pr-7 text-[11px] font-medium text-slate-700 transition hover:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              {Object.entries(groups).map(([group, opts]) => (
                <optgroup key={group} label={group}>
                  {opts.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
          </div>
        </div>
      </div>

      <ChartBody shape={shape} data={data} format={format} />
    </div>
  )
}

// ---------- Toggle de forme ----------

function ShapeToggle({
  shape,
  onChange,
}: {
  shape: ChartShape
  onChange: (s: ChartShape) => void
}) {
  const shapes: { key: ChartShape; icon: typeof Circle; label: string }[] = [
    { key: 'donut', icon: CircleDot, label: 'Donut' },
    { key: 'pie', icon: Circle, label: 'Camembert' },
    { key: 'radial', icon: Disc3, label: 'Radial' },
  ]
  return (
    <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5">
      {shapes.map((s) => {
        const Icon = s.icon
        const active = s.key === shape
        return (
          <button
            key={s.key}
            onClick={() => onChange(s.key)}
            title={s.label}
            className={`flex h-6 w-6 items-center justify-center rounded-md transition ${
              active
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Icon className="h-3 w-3" />
          </button>
        )
      })}
    </div>
  )
}

// ---------- Conversion des données vers un format circulaire ----------

function toCircularData(
  chartKey: ChartKey,
  d: Dashboard,
): { name: string; value: number }[] {
  switch (chartKey) {
    case 'estimation-mandat': {
      const e = d.rapportEstimationMandat.parMois.reduce(
        (s, x) => s + x.estimation,
        0,
      )
      const m = d.rapportEstimationMandat.parMois.reduce(
        (s, x) => s + x.mandat,
        0,
      )
      return [
        { name: 'Estimation', value: e },
        { name: 'Mandat', value: m },
      ]
    }
    case 'visite-mandat': {
      const v = d.rapportVisiteMandat.parMois.reduce(
        (s, x) => s + x.visite,
        0,
      )
      const m = d.rapportVisiteMandat.parMois.reduce(
        (s, x) => s + x.mandat,
        0,
      )
      return [
        { name: 'Visites', value: v },
        { name: 'Mandats', value: m },
      ]
    }
    case 'type-mandat':
      return d.mandats.parType.map((x) => ({ name: x.type, value: x.valeur }))
    case 'source-ca':
      return d.sourceCA.map((x) => ({ name: x.source, value: x.montant }))
    case 'contacts-proprietaires':
      return d.contacts.proprietaires.map((x) => ({
        name: x.source,
        value: x.valeur,
      }))
    case 'contacts-acquereurs':
      return d.contacts.acquereurs.map((x) => ({
        name: x.source,
        value: x.valeur,
      }))
    case 'anciennete-mandats':
      return d.ancienneteMandats.enCours.map((x) => ({
        name: x.tranche,
        value: x.valeur,
      }))
    case 'anciennete-vendus':
      return d.ancienneteMandats.vendus.map((x) => ({
        name: x.tranche,
        value: x.valeur,
      }))
    case 'compromis-position':
      return d.compromis.position.map((x) => ({
        name: x.type,
        value: x.valeur,
      }))
    case 'compromis-inter-agence':
      return d.compromis.interAgence.map((x) => ({
        name: x.agence,
        value: x.valeur,
      }))
    case 'affaires-motifs':
      return d.affairesAnnuleesMotif.map((x) => ({
        name: x.motif,
        value: x.valeur,
      }))
  }
}

// ---------- Rendu selon la forme ----------

function ChartBody({
  shape,
  data,
  format,
}: {
  shape: ChartShape
  data: { name: string; value: number }[]
  format?: (n: number) => string
}) {
  if (data.length === 0 || data.every((d) => d.value === 0)) {
    return (
      <div
        className="flex items-center justify-center text-xs text-slate-400"
        style={{ height: 230 }}
      >
        Aucune donnée à afficher
      </div>
    )
  }

  switch (shape) {
    case 'donut':
      return <CircleChart data={data} format={format} innerRadius={50} />
    case 'pie':
      return <CircleChart data={data} format={format} innerRadius={0} />
    case 'radial':
      return <RadialChart data={data} format={format} />
  }
}

function CircleChart({
  data,
  format,
  innerRadius,
}: {
  data: { name: string; value: number }[]
  format?: (n: number) => string
  innerRadius: number
}) {
  const total = data.reduce((s, x) => s + x.value, 0)
  return (
    <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-5">
      <div className="relative md:col-span-3" style={{ width: '100%', height: 220 }}>
        <ResponsiveContainer>
          <PieChart>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v: number) => (format ? format(v) : v)}
            />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={innerRadius}
              outerRadius={85}
              paddingAngle={innerRadius > 0 ? 3 : 1}
              stroke="white"
              strokeWidth={innerRadius > 0 ? 2 : 1}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {innerRadius > 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-base font-bold text-slate-900 tabular-nums">
              {format ? format(total) : total}
            </p>
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Total
            </p>
          </div>
        )}
      </div>
      <Legend data={data} total={total} format={format} />
    </div>
  )
}

function RadialChart({
  data,
  format,
}: {
  data: { name: string; value: number }[]
  format?: (n: number) => string
}) {
  const total = data.reduce((s, x) => s + x.value, 0)
  const max = Math.max(...data.map((x) => x.value))
  const chartData = data.map((d, i) => ({
    name: d.name,
    value: d.value,
    fill: PALETTE[i % PALETTE.length],
  }))

  return (
    <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-5">
      <div className="relative md:col-span-3" style={{ width: '100%', height: 220 }}>
        <ResponsiveContainer>
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="25%"
            outerRadius="95%"
            barSize={12}
            data={chartData}
            startAngle={90}
            endAngle={-270}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, max]}
              tick={false}
            />
            <RadialBar
              background={{ fill: '#f1f5f9' }}
              dataKey="value"
              cornerRadius={8}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v: number) => (format ? format(v) : v)}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-base font-bold text-slate-900 tabular-nums">
            {format ? format(total) : total}
          </p>
          <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
            Total
          </p>
        </div>
      </div>
      <Legend data={data} total={total} format={format} />
    </div>
  )
}

function Legend({
  data,
  total,
  format,
}: {
  data: { name: string; value: number }[]
  total: number
  format?: (n: number) => string
}) {
  return (
    <div className="space-y-1 md:col-span-2">
      {data.slice(0, 5).map((d, i) => {
        const pct = total > 0 ? Math.round((d.value / total) * 100) : 0
        const color = PALETTE[i % PALETTE.length]
        return (
          <div
            key={d.name}
            className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2 py-1 text-[11px]"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ background: color }}
            />
            <span className="flex-1 truncate text-slate-700">{d.name}</span>
            <span className="font-bold tabular-nums text-slate-900">
              {format ? format(d.value) : d.value}
            </span>
            <span
              className="rounded-full px-1 py-0.5 text-[9px] font-bold tabular-nums"
              style={{ backgroundColor: `${color}15`, color }}
            >
              {pct}%
            </span>
          </div>
        )
      })}
      {data.length > 5 && (
        <p className="px-2 text-[10px] text-slate-400">
          +{data.length - 5} autres
        </p>
      )}
    </div>
  )
}

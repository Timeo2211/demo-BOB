import { Filter } from 'lucide-react'
import type { EtapeValeur } from '../../types'

interface Props {
  data: EtapeValeur[]
}

export default function FunnelCommercial({ data }: Props) {
  const sorted = [...data].sort((a, b) => b.valeur - a.valeur)
  const max = sorted[0]?.valeur ?? 1
  const first = sorted[0]
  const last = sorted[sorted.length - 1]
  const tauxBoutEnBout =
    first && first.valeur > 0 && last
      ? Math.round((last.valeur / first.valeur) * 100)
      : 0

  // Géométrie SVG
  const W = 400
  const FUNNEL_MAX_W = 320
  const CX = W / 2
  const MIN_RATIO = 0.36
  const H = 38
  const N = sorted.length
  const totalH = N * H

  const widthOf = (val: number) =>
    Math.max(MIN_RATIO, val / max) * FUNNEL_MAX_W

  // Largeurs aux frontières (top de chaque étape + bottom du dernier)
  const stageWidths = sorted.map((s) => widthOf(s.valeur))
  const lastBottom = stageWidths[N - 1] * 0.62
  const widthAt = (i: number) =>
    i <= N - 1 ? stageWidths[i] : lastBottom

  // Construction du tracé continu de l'entonnoir
  const r = 6 // rayon des coins externes
  let path = `M ${CX - stageWidths[0] / 2 + r},0 `
  path += `L ${CX + stageWidths[0] / 2 - r},0 `
  path += `Q ${CX + stageWidths[0] / 2},0 ${CX + stageWidths[0] / 2},${r} `
  for (let i = 1; i <= N; i++) {
    path += `L ${CX + widthAt(i) / 2},${i * H} `
  }
  path += `L ${CX - lastBottom / 2},${N * H} `
  for (let i = N - 1; i >= 1; i--) {
    path += `L ${CX - stageWidths[i] / 2},${i * H} `
  }
  path += `L ${CX - stageWidths[0] / 2},${r} `
  path += `Q ${CX - stageWidths[0] / 2},0 ${CX - stageWidths[0] / 2 + r},0 `
  path += 'Z'

  return (
    <div className="flex h-full flex-col rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
      {/* Header */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Filter className="h-3.5 w-3.5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Funnel commercial
            </h2>
            <p className="text-[10px] text-slate-500">
              Du plus grand au plus petit volume
            </p>
          </div>
        </div>
        <div className="rounded-full bg-gradient-to-r from-indigo-100 via-fuchsia-100 to-pink-100 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-700">
          {tauxBoutEnBout}% bout-en-bout
        </div>
      </div>

      {/* Funnel SVG */}
      <div className="flex flex-1 items-center justify-center">
        <svg
          viewBox={`0 0 ${W} ${totalH + 4}`}
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full"
          style={{ maxHeight: 340 }}
        >
          <defs>
            {/* Dégradé maître : continuum indigo → violet → fuchsia → rose */}
            <linearGradient id="fnl-master" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4338ca" />
              <stop offset="25%" stopColor="#6366f1" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="75%" stopColor="#d946ef" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>

            {/* Highlight subtil sur le tiers supérieur (effet de lumière) */}
            <linearGradient id="fnl-shine" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="white" stopOpacity="0.22" />
              <stop offset="35%" stopColor="white" stopOpacity="0" />
            </linearGradient>

            {/* Drop shadow douce */}
            <filter
              id="fnl-glow"
              x="-15%"
              y="-15%"
              width="130%"
              height="130%"
            >
              <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
              <feOffset dx="0" dy="3" />
              <feComponentTransfer>
                <feFuncA type="linear" slope="0.18" />
              </feComponentTransfer>
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Forme principale unique avec le dégradé maître */}
          <path d={path} fill="url(#fnl-master)" filter="url(#fnl-glow)" />

          {/* Voile lumineux sur la partie haute (effet glossy) */}
          <path d={path} fill="url(#fnl-shine)" />

          {/* Séparateurs blancs très fins entre les étapes */}
          {sorted.slice(0, -1).map((_, idx) => {
            const i = idx + 1
            const w = stageWidths[i]
            const y = i * H
            return (
              <line
                key={i}
                x1={CX - w / 2}
                y1={y}
                x2={CX + w / 2}
                y2={y}
                stroke="white"
                strokeWidth="1"
                strokeLinecap="round"
                opacity="0.55"
              />
            )
          })}

          {/* Labels nom + valeur centrés dans chaque étape */}
          {sorted.map((stage, i) => {
            const y = i * H + H / 2
            return (
              <g key={stage.etape}>
                <text
                  x={CX}
                  y={y - 6}
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="600"
                  fill="white"
                  opacity="0.88"
                  dominantBaseline="middle"
                >
                  {stage.etape}
                </text>
                <text
                  x={CX}
                  y={y + 8}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="800"
                  fill="white"
                  dominantBaseline="middle"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {stage.valeur}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

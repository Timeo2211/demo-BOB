import { Workflow } from 'lucide-react'
import { useId } from 'react'
import type { EtapeValeur } from '../../types'
import AnnotationBadge from './AnnotationBadge'

interface Props {
  data: EtapeValeur[]
}

// Palette froid → chaud pour les étapes.
const STAGE_COLORS: { fill: string; light: string; dark: string }[] = [
  { fill: '#6366f1', light: '#a5b4fc', dark: '#4338ca' }, // indigo
  { fill: '#3b82f6', light: '#93c5fd', dark: '#1d4ed8' }, // blue
  { fill: '#06b6d4', light: '#67e8f9', dark: '#0e7490' }, // cyan
  { fill: '#14b8a6', light: '#5eead4', dark: '#0f766e' }, // teal
  { fill: '#f59e0b', light: '#fcd34d', dark: '#b45309' }, // amber
  { fill: '#f97316', light: '#fdba74', dark: '#c2410c' }, // orange
  { fill: '#ef4444', light: '#fca5a5', dark: '#b91c1c' }, // red
]

export default function FunnelCommercial({ data }: Props) {
  // Identifiant unique pour le keyframes du SVG (permet de rejouer l'anim au re-render).
  const animId = useId().replace(/:/g, '')

  const stages = data
  const max = Math.max(...stages.map((s) => s.valeur), 1)
  const first = stages[0]
  const last = stages[stages.length - 1]
  const tauxBoutEnBout =
    first && first.valeur > 0 && last
      ? Math.round((last.valeur / first.valeur) * 100)
      : 0

  const N = stages.length
  const SECTION_H = 38
  const RIM_H = 28
  const BODY_TOTAL_H = N * SECTION_H
  // Plus d'espace en haut pour la pièce + son animation verticale
  const PADDING_TOP = 92
  const PADDING_BOTTOM = 8
  const H = RIM_H + BODY_TOTAL_H + PADDING_TOP + PADDING_BOTTOM

  const W = 320
  const PIPE_BODY_W = 200
  const PIPE_RIM_W = 248
  const CX = W / 2
  const BODY_LEFT = CX - PIPE_BODY_W / 2
  const BODY_RIGHT = CX + PIPE_BODY_W / 2
  const RIM_LEFT = CX - PIPE_RIM_W / 2
  const RIM_TOP = PADDING_TOP
  const BODY_TOP = RIM_TOP + RIM_H

  // Couleurs vertes Mario pour le rebord.
  const rimFill = '#16a34a'
  const rimHighlight = '#86efac'
  const rimShadow = '#15803d'
  const outline = '#0a4d2a'

  // La pièce est centrée horizontalement sur le tuyau, positionnée dans
  // l'espace du padding supérieur avec assez de marge pour son animation.
  const COIN_CX = CX
  const COIN_R = 32
  // Position basée sur le rayon + amplitude de l'animation (14px) + marge
  const COIN_CY = COIN_R + 18

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Workflow className="h-3.5 w-3.5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Pipeline commercial
            </h2>
            <p className="text-[10px] text-slate-500">
              De la prospection à la réitération
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
            🪙 {tauxBoutEnBout}% bout-en-bout
          </div>
          <AnnotationBadge annotationKey="funnel" label="Pipeline commercial" />
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full"
          style={{ maxHeight: 420 }}
        >
          {/* ============ Définitions ============ */}
          <defs>
            {/* Gradient or de face (NES-friendly : jaune éclatant) */}
            <radialGradient
              id={`coin-front-${animId}`}
              cx="0.4"
              cy="0.32"
              r="0.95"
            >
              <stop offset="0%" stopColor="#fff7c2" />
              <stop offset="30%" stopColor="#ffd83a" />
              <stop offset="70%" stopColor="#f0a000" />
              <stop offset="100%" stopColor="#b85c00" />
            </radialGradient>
            {/* Gradient or de tranche (vu de profil quand le scaleY est petit) */}
            <linearGradient
              id={`coin-edge-${animId}`}
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop offset="0%" stopColor="#b85c00" />
              <stop offset="50%" stopColor="#fbb019" />
              <stop offset="100%" stopColor="#b85c00" />
            </linearGradient>

            {/* Animation : la pièce monte et descend (flottement vertical) */}
            <style>{`
              @keyframes coin-spin-${animId} {
                0%, 100% { transform: translateY(0); }
                50%      { transform: translateY(-14px); }
              }
              .coin-spin-${animId} {
                animation: coin-spin-${animId} 1.8s ease-in-out infinite;
                transform-origin: ${COIN_CX}px ${COIN_CY}px;
                transform-box: view-box;
              }
            `}</style>
          </defs>

          {/* ============ REBORD vert Mario ============ */}
          <rect
            x={RIM_LEFT}
            y={RIM_TOP}
            width={PIPE_RIM_W}
            height={RIM_H}
            rx="3"
            fill={rimFill}
          />
          <rect
            x={RIM_LEFT + 4}
            y={RIM_TOP + 2}
            width="10"
            height={RIM_H - 4}
            rx="2"
            fill={rimHighlight}
          />
          <rect
            x={RIM_LEFT + PIPE_RIM_W - 14}
            y={RIM_TOP + 2}
            width="10"
            height={RIM_H - 4}
            rx="2"
            fill={rimShadow}
          />
          <rect
            x={RIM_LEFT}
            y={RIM_TOP}
            width={PIPE_RIM_W}
            height={RIM_H}
            rx="3"
            fill="none"
            stroke={outline}
            strokeWidth="1.5"
          />
          <rect
            x={BODY_LEFT}
            y={BODY_TOP - 2}
            width={PIPE_BODY_W}
            height="2"
            fill="rgba(0,0,0,0.25)"
          />

          {/* ============ Trou sombre dans le rebord (par où la pièce sort) ============ */}
          <ellipse
            cx={CX}
            cy={RIM_TOP + 5}
            rx="40"
            ry="3"
            fill="rgba(0,0,0,0.35)"
          />

          {/* ============ CORPS coloré par étape ============ */}
          {stages.map((stage, i) => {
            const color = STAGE_COLORS[i % STAGE_COLORS.length]
            const y = BODY_TOP + i * SECTION_H
            return (
              <rect
                key={`bg-${stage.etape}`}
                x={BODY_LEFT}
                y={y}
                width={PIPE_BODY_W}
                height={SECTION_H}
                fill={color.fill}
              />
            )
          })}

          {/* Highlight gauche / ombre droite sur tout le corps */}
          <rect
            x={BODY_LEFT + 4}
            y={BODY_TOP}
            width="10"
            height={BODY_TOTAL_H}
            fill="white"
            opacity="0.25"
          />
          <rect
            x={BODY_LEFT + PIPE_BODY_W - 14}
            y={BODY_TOP}
            width="10"
            height={BODY_TOTAL_H}
            fill="black"
            opacity="0.18"
          />

          {/* ============ Contenu de chaque section ============ */}
          {stages.map((stage, i) => {
            const color = STAGE_COLORS[i % STAGE_COLORS.length]
            const y = BODY_TOP + i * SECTION_H
            const widthPct = stage.valeur / max
            const sectionContentLeft = BODY_LEFT + 22
            const sectionContentRight = BODY_RIGHT - 16
            const barMaxW = sectionContentRight - sectionContentLeft - 38

            return (
              <g key={stage.etape}>
                {i > 0 && (
                  <line
                    x1={BODY_LEFT + 4}
                    y1={y}
                    x2={BODY_RIGHT - 4}
                    y2={y}
                    stroke="rgba(0,0,0,0.25)"
                    strokeWidth="0.8"
                  />
                )}
                <text
                  x={sectionContentLeft - 4}
                  y={y + SECTION_H / 2 + 1}
                  textAnchor="start"
                  fontSize="8"
                  fontWeight="800"
                  fill="rgba(255,255,255,0.7)"
                  dominantBaseline="middle"
                >
                  {i + 1}.
                </text>
                <text
                  x={sectionContentLeft + 8}
                  y={y + SECTION_H / 2 - 5}
                  textAnchor="start"
                  fontSize="10"
                  fontWeight="700"
                  fill="white"
                  dominantBaseline="middle"
                >
                  {stage.etape}
                </text>
                <rect
                  x={sectionContentLeft + 8}
                  y={y + SECTION_H / 2 + 4}
                  width={barMaxW}
                  height="3"
                  rx="1.5"
                  fill={color.dark}
                  opacity="0.5"
                />
                <rect
                  x={sectionContentLeft + 8}
                  y={y + SECTION_H / 2 + 4}
                  width={barMaxW * widthPct}
                  height="3"
                  rx="1.5"
                  fill={color.light}
                />
                <text
                  x={sectionContentRight - 2}
                  y={y + SECTION_H / 2 + 1}
                  textAnchor="end"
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

          <rect
            x={BODY_LEFT}
            y={BODY_TOP}
            width={PIPE_BODY_W}
            height={BODY_TOTAL_H}
            fill="none"
            stroke={outline}
            strokeWidth="1.5"
          />

          {/* ============ LA PIÈCE MARIO (fixe, centrée au-dessus du tuyau, spin continu) ============ */}
          {/* Ombre portée fixe (ne tourne pas avec la pièce) */}
          <ellipse
            cx={COIN_CX}
            cy={COIN_CY + COIN_R + 4}
            rx={COIN_R * 0.65}
            ry="3.5"
            fill="rgba(0,0,0,0.25)"
          />

          <g className={`coin-spin-${animId}`}>
            {/* Tranche extérieure visible quand le scaleX est petit (effet 3D) */}
            <rect
              x={COIN_CX - COIN_R}
              y={COIN_CY - COIN_R}
              width={COIN_R * 2}
              height={COIN_R * 2}
              rx={COIN_R}
              ry={COIN_R}
              fill={`url(#coin-edge-${animId})`}
            />

            {/* Face de la pièce */}
            <circle
              cx={COIN_CX}
              cy={COIN_CY}
              r={COIN_R}
              fill={`url(#coin-front-${animId})`}
              stroke="#7a3e00"
              strokeWidth="2"
            />

            {/* Anneau extérieur sombre (relief de bord) */}
            <circle
              cx={COIN_CX}
              cy={COIN_CY}
              r={COIN_R - 3}
              fill="none"
              stroke="#7a3e00"
              strokeWidth="1"
              opacity="0.55"
            />

            {/* Cercle clair de la zone centrale (la pièce Mario a une "creusure" claire au centre) */}
            <circle
              cx={COIN_CX}
              cy={COIN_CY}
              r={COIN_R - 9}
              fill="#fff2a8"
              opacity="0.55"
            />

            {/* Les 4 petits côtés "biseautés" en haut/bas/gauche/droite (signature de la pièce SMB) */}
            <rect
              x={COIN_CX - 1.5}
              y={COIN_CY - COIN_R + 5}
              width="3"
              height="4"
              rx="1"
              fill="#7a3e00"
              opacity="0.55"
            />
            <rect
              x={COIN_CX - 1.5}
              y={COIN_CY + COIN_R - 9}
              width="3"
              height="4"
              rx="1"
              fill="#7a3e00"
              opacity="0.55"
            />
            <rect
              x={COIN_CX - COIN_R + 5}
              y={COIN_CY - 1.5}
              width="4"
              height="3"
              rx="1"
              fill="#7a3e00"
              opacity="0.55"
            />
            <rect
              x={COIN_CX + COIN_R - 9}
              y={COIN_CY - 1.5}
              width="4"
              height="3"
              rx="1"
              fill="#7a3e00"
              opacity="0.55"
            />

            {/* Reflet brillant en haut à gauche */}
            <ellipse
              cx={COIN_CX - 8}
              cy={COIN_CY - 10}
              rx="7"
              ry="4"
              fill="white"
              opacity="0.55"
            />

            {/* Texte au centre : le bout-en-bout */}
            <text
              x={COIN_CX}
              y={COIN_CY + 2}
              textAnchor="middle"
              fontSize="14"
              fontWeight="900"
              fill="#5a2c00"
              dominantBaseline="middle"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {tauxBoutEnBout}%
            </text>
          </g>
        </svg>
      </div>
    </div>
  )
}

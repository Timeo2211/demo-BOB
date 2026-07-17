import { useMemo, useState } from 'react'
import { Download, FileText, Trash2 } from 'lucide-react'
import { RATING_CONFIG, useAnnotations } from '../../hooks/useAnnotations'

// Correspondance entre les clés d'annotation et un libellé humain
export const ANNOTATION_LABELS: Record<string, string> = {
  // KPIs bailleurs
  'kpi:prop-contacts': 'Bailleur',
  'kpi:prop-actionCo': 'Action commerciale bailleurs',
  'kpi:prop-estimations': 'Mandat de location',
  'kpi:prop-taux': 'Mandat de gestion',
  'kpi:prop-mandats': 'Mandats signés',
  // KPIs locataires
  'kpi:acq-contacts': 'Locataire',
  'kpi:acq-actionCo': 'Action commerciale locataires',
  'kpi:acq-visites': 'Visites',
  'kpi:acq-taux': 'Taux de transformation locataires',
  'kpi:acq-offres': 'Bail',
  // Funnel
  funnel: 'Pipeline commercial',
  // Recap
  conseiller: 'Récapitulatif conseiller',
  agence: 'Récapitulatif agence',
  reseau: 'Récapitulatif réseau',
}

export default function AnnotationSynthesis() {
  const {
    annotations,
    clearAll,
    setFinalObservation,
    getFinalObservation,
  } = useAnnotations()
  const [finalObs, setFinalObs] = useState(getFinalObservation())
  const entries = useMemo(() => Object.entries(annotations), [annotations])

  if (entries.length === 0) return null

  // Compteurs par rating
  const counts = entries.reduce<Record<string, number>>((acc, [, a]) => {
    acc[a.rating] = (acc[a.rating] || 0) + 1
    return acc
  }, {})

  const generateReport = () => {
    const now = new Date().toLocaleString('fr-FR')
    const lines: string[] = [
      `# Compte-rendu de tableau de bord`,
      `_Généré le ${now}_`,
      ``,
      `## Synthèse (${entries.length} annotation${entries.length > 1 ? 's' : ''})`,
      ``,
    ]
    for (const [key, ann] of entries) {
      const label = ANNOTATION_LABELS[key] ?? key
      const cfg = RATING_CONFIG[ann.rating]
      lines.push(`### ${cfg.emoji} ${label} — ${cfg.label}`)
      if (ann.observation) lines.push(ann.observation)
      lines.push(``)
    }
    if (finalObs.trim()) {
      lines.push(`## Observation finale`)
      lines.push(finalObs.trim())
      lines.push(``)
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tableau-de-bord-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 text-white shadow-md">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Synthèse des annotations
            </h2>
            <p className="text-xs text-slate-600">
              {entries.length} indicateur{entries.length > 1 ? 's' : ''} annoté
              {entries.length > 1 ? 's' : ''} — compte rendu de la période
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            if (confirm('Effacer toutes les annotations ?')) clearAll()
          }}
          className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-rose-600 shadow-sm transition hover:bg-rose-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Tout effacer
        </button>
      </div>

      {/* Distribution des ratings */}
      <div className="mb-4 flex flex-wrap gap-2">
        {Object.entries(counts).map(([r, n]) => {
          const c = RATING_CONFIG[r as keyof typeof RATING_CONFIG]
          return (
            <span
              key={r}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${c.bg} ${c.text}`}
            >
              <span>{c.emoji}</span>
              {c.label} · {n}
            </span>
          )
        })}
      </div>

      {/* Liste détaillée */}
      <div className="mb-4 space-y-2">
        {entries.map(([key, ann]) => {
          const c = RATING_CONFIG[ann.rating]
          const label = ANNOTATION_LABELS[key] ?? key
          return (
            <div
              key={key}
              className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-3"
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base ${c.bg}`}
              >
                {c.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-slate-900">{label}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${c.bg} ${c.text}`}
                  >
                    {c.label}
                  </span>
                </div>
                {ann.observation && (
                  <p className="mt-1 text-xs text-slate-600">{ann.observation}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Observation finale */}
      <div className="mb-4">
        <label className="text-[10px] font-bold uppercase tracking-widest text-blue-700">
          Observation finale
        </label>
        <textarea
          value={finalObs}
          onChange={(e) => {
            setFinalObs(e.target.value)
            setFinalObservation(e.target.value)
          }}
          rows={3}
          placeholder="Ajoute une observation finale qui apparaîtra dans le compte-rendu…"
          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-400"
        />
      </div>

      <button
        onClick={generateReport}
        className="flex items-center gap-2 rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-blue-500/30 transition hover:scale-105 hover:bg-blue-600"
      >
        <Download className="h-4 w-4" />
        Générer le compte-rendu
      </button>
    </section>
  )
}

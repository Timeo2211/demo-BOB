import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Pencil, X } from 'lucide-react'
import {
  RATING_CONFIG,
  RATING_ORDER,
  useAnnotations,
  type Rating,
} from '../../hooks/useAnnotations'

interface Props {
  annotationKey: string
  label: string
  compact?: boolean
}

export default function AnnotationBadge({ annotationKey, label, compact }: Props) {
  const { annotations, setAnnotation } = useAnnotations()
  const current = annotations[annotationKey]
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState<Rating | null>(current?.rating ?? null)
  const [observation, setObservation] = useState(current?.observation ?? '')

  // Reset formulaire quand on ouvre
  useEffect(() => {
    if (open) {
      setRating(current?.rating ?? null)
      setObservation(current?.observation ?? '')
    }
  }, [open, current])

  // Fermeture Esc
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const save = () => {
    if (!rating) return
    setAnnotation(annotationKey, {
      rating,
      observation: observation.trim() || undefined,
      updatedAt: new Date().toISOString(),
    })
    setOpen(false)
  }

  const clear = () => {
    setAnnotation(annotationKey, null)
    setOpen(false)
  }

  const dotClass = current ? RATING_CONFIG[current.rating].dot : ''

  // Utilise <span role="button"> pour pouvoir être imbriqué dans un <button>
  // (le KpiCard est déjà un <button>, un button imbriqué serait HTML invalide).
  const handleOpen = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation()
    e.preventDefault()
    setOpen(true)
  }

  return (
    <>
      <span
        role="button"
        tabIndex={0}
        onClick={handleOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleOpen(e)
        }}
        className={`relative inline-flex ${compact ? 'h-5 w-5' : 'h-6 w-6'} shrink-0 cursor-pointer items-center justify-center rounded-md border transition ${
          current
            ? `${RATING_CONFIG[current.rating].bg} ${RATING_CONFIG[current.rating].text} border-transparent`
            : 'border-slate-200 bg-white text-slate-400 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600'
        }`}
        title={
          current
            ? `${RATING_CONFIG[current.rating].label}${current.observation ? ` — ${current.observation}` : ''}`
            : 'Ajouter une annotation'
        }
      >
        <Pencil className={compact ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
        {current && (
          <span
            className={`absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ring-1 ring-white ${dotClass}`}
          />
        )}
      </span>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
            onClick={(e) => {
              e.stopPropagation()
              setOpen(false)
            }}
          >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-700">
                  Annoter
                </p>
                <h3 className="text-base font-extrabold text-slate-900">{label}</h3>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Choix du rating */}
            <div className="space-y-1.5">
              {RATING_ORDER.map((r) => {
                const c = RATING_CONFIG[r]
                const selected = rating === r
                return (
                  <button
                    key={r}
                    onClick={() => setRating(r)}
                    className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition ${
                      selected
                        ? `${c.bg} ${c.text} border-transparent ring-2 ${c.ring}`
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-base">{c.emoji}</span>
                    <span className="font-semibold">{c.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Observation */}
            <div className="mt-4">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Observation (facultatif)
              </label>
              <textarea
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                placeholder="Détaille ton observation…"
                rows={3}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-400 focus:bg-white"
              />
            </div>

            {/* Footer */}
            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                onClick={clear}
                disabled={!current}
                className="text-sm text-rose-500 hover:text-rose-700 disabled:opacity-30"
              >
                Supprimer
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Annuler
                </button>
                <button
                  onClick={save}
                  disabled={!rating}
                  className="rounded-lg bg-blue-500 px-4 py-1.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-600 disabled:opacity-40"
                >
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
          </div>,
          document.body,
        )}
    </>
  )
}


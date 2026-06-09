import { Building2, Star, TrendingUp } from 'lucide-react'
import type { Agence, Conseiller, Dashboard } from '../../types'
import { formatEUR } from '../../lib/format'
import FilterBar from './FilterBar'

interface Props {
  dashboard: Dashboard
  agences: Agence[]
  conseillers: Conseiller[]
  selectedAgenceId: string
  selectedConseillerId: string
  dateDebut: string
  dateFin: string
  onAgenceChange: (id: string) => void
  onConseillerChange: (id: string) => void
  onDateDebutChange: (d: string) => void
  onDateFinChange: (d: string) => void
  onReset: () => void
}

function initials(name: string | null): string {
  if (!name) return '?'
  const parts = name.split(' ').filter(Boolean)
  return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')
}

export default function DashboardHeader({
  dashboard,
  agences,
  conseillers,
  selectedAgenceId,
  selectedConseillerId,
  dateDebut,
  dateFin,
  onAgenceChange,
  onConseillerChange,
  onDateDebutChange,
  onDateFinChange,
  onReset,
}: Props) {
  const note = dashboard.meta.noteOpinionSysteme
  const progressionCA = Math.min(
    100,
    Math.round((dashboard.ca.enregistreHT / dashboard.ca.objectifHT) * 100),
  )

  const titre =
    dashboard.meta.conseiller ?? dashboard.meta.agence ?? 'Vue globale'
  const sousTitre = (() => {
    if (dashboard.meta.scope === 'conseiller')
      return `${dashboard.meta.agence} · Conseiller`
    if (dashboard.meta.scope === 'agence')
      return `Agence · ${dashboard.meta.nbConseillers} conseiller${dashboard.meta.nbConseillers === 1 ? '' : 's'}`
    return `${dashboard.meta.nbAgences} agences · ${dashboard.meta.nbConseillers} conseillers`
  })()

  return (
    <div className="space-y-4">
      {/* Bandeau du haut : profil + CA */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Carte profil */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 lg:col-span-2">
          <div className="flex items-start gap-4">
            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-lg font-bold text-white shadow-lg shadow-indigo-500/30">
                {initials(titre)}
              </div>
              {note !== null && (
                <div className="absolute -bottom-1 -right-1 flex items-center gap-0.5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
                  <Star className="h-2.5 w-2.5 fill-white" />
                  {note}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Tableau de bord
              </p>
              <h1 className="truncate text-2xl font-bold tracking-tight text-slate-900">
                {titre}
              </h1>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
                <Building2 className="h-3.5 w-3.5" />
                {sousTitre}
              </p>
            </div>
          </div>
        </div>

        {/* Carte CA */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-500 p-5 text-white shadow-lg shadow-indigo-600/20">
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-indigo-100">
                Chiffre d'affaires HT
              </p>
              <TrendingUp className="h-4 w-4 text-indigo-200" />
            </div>
            <p className="mt-2 text-3xl font-bold tracking-tight">
              {formatEUR(dashboard.ca.enregistreHT)}
            </p>
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] text-indigo-100">
                <span>Objectif {formatEUR(dashboard.ca.objectifHT)}</span>
                <span className="font-semibold">{progressionCA}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-indigo-700/40">
                <div
                  className="h-full rounded-full bg-white/90 transition-all"
                  style={{ width: `${progressionCA}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Barre de filtres */}
      <FilterBar
        agences={agences}
        conseillers={conseillers}
        selectedAgenceId={selectedAgenceId}
        selectedConseillerId={selectedConseillerId}
        dateDebut={dateDebut}
        dateFin={dateFin}
        onAgenceChange={onAgenceChange}
        onConseillerChange={onConseillerChange}
        onDateDebutChange={onDateDebutChange}
        onDateFinChange={onDateFinChange}
        onReset={onReset}
      />
    </div>
  )
}

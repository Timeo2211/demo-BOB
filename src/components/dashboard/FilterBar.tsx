import { useEffect, useState } from 'react'
import {
  Building2,
  CalendarDays,
  CalendarRange,
  ChevronDown,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react'
import type { Agence, Conseiller } from '../../types'

type PresetKey = 'all' | 'month' | 'quarter' | 'custom'

interface Preset {
  key: PresetKey
  label: string
  debut: string
  fin: string
}

// Adapte ces presets aux periodes que tu veux pre-configurer.
const PRESETS: Preset[] = [
  { key: 'all', label: 'Tous', debut: '', fin: '' },
  { key: 'month', label: 'Mois en cours', debut: '2026-05-01', fin: '2026-05-31' },
  { key: 'quarter', label: '3 derniers mois', debut: '2026-03-01', fin: '2026-05-31' },
  { key: 'custom', label: 'Personnalisé', debut: '', fin: '' },
]

function detectPreset(d: string, f: string): PresetKey {
  if (!d && !f) return 'all'
  for (const p of PRESETS) {
    if (p.key === 'custom' || p.key === 'all') continue
    if (p.debut === d && p.fin === f) return p.key
  }
  return 'custom'
}

function formatDateFR(s: string): string {
  if (!s) return '…'
  const [year, month, day] = s.split('-')
  return `${day}/${month}/${year.slice(2)}`
}

interface Props {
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

export default function FilterBar({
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
  const conseillersFiltres = selectedAgenceId
    ? conseillers.filter((c) => c.agenceId === selectedAgenceId)
    : conseillers

  // `customOpen` est un state local qui force l'affichage du datepicker
  // meme si les dates sont vides. Sinon, on detecte le preset automatiquement.
  const [customOpen, setCustomOpen] = useState(false)
  const detectedPreset = detectPreset(dateDebut, dateFin)

  // Preset visuellement actif : 'custom' si l'utilisateur a ouvert le panneau,
  // sinon ce qu'on detecte des dates.
  const activePreset: PresetKey =
    detectedPreset === 'custom' || customOpen ? 'custom' : detectedPreset

  // Le datepicker est visible quand l'utilisateur a explicitement choisi
  // "Personnalisé" OU quand les dates sont incompatibles avec les presets.
  const showCustomInputs = customOpen || detectedPreset === 'custom'

  // Quand les dates sont vidées de l'exterieur (Reset, chip X), on referme.
  useEffect(() => {
    if (!dateDebut && !dateFin && detectedPreset === 'all') {
      setCustomOpen(false)
    }
  }, [dateDebut, dateFin, detectedPreset])

  const applyPreset = (p: Preset) => {
    if (p.key === 'custom') {
      setCustomOpen(true)
      return
    }
    setCustomOpen(false)
    onDateDebutChange(p.debut)
    onDateFinChange(p.fin)
  }

  const agenceName = agences.find((a) => a.id === selectedAgenceId)?.nom
  const conseillerName = conseillers.find(
    (c) => c.id === selectedConseillerId,
  )?.nom

  const hasDateFilter = !!(dateDebut || dateFin)
  const hasAnyFilter =
    hasDateFilter || !!selectedAgenceId || !!selectedConseillerId

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
      {/* ---------- Bandeau principal ---------- */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
        {/* Période presets */}
        <FilterGroup
          icon={<CalendarDays className="h-3.5 w-3.5" />}
          label="Période"
        >
          <div className="inline-flex items-center rounded-xl bg-slate-100 p-0.5">
            {PRESETS.map((p) => {
              const active = activePreset === p.key
              return (
                <button
                  key={p.key}
                  onClick={() => applyPreset(p)}
                  className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200/60'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {p.label}
                </button>
              )
            })}
          </div>
        </FilterGroup>

        {/* Séparateur vertical (visible en grand) */}
        <div className="hidden h-8 w-px bg-slate-200 lg:block" />

        {/* Agence + conseiller */}
        <FilterGroup
          icon={<SlidersHorizontal className="h-3.5 w-3.5" />}
          label="Agence"
        >
          <SelectChip
            icon={<Building2 className="h-3.5 w-3.5" />}
            value={selectedAgenceId}
            placeholder="Toutes les agences"
            onChange={onAgenceChange}
            options={agences.map((a) => ({ value: a.id, label: a.nom }))}
          />
          <SelectChip
            icon={<User className="h-3.5 w-3.5" />}
            value={selectedConseillerId}
            placeholder="Tous les conseillers"
            onChange={onConseillerChange}
            options={conseillersFiltres.map((c) => ({
              value: c.id,
              label: c.nom,
            }))}
          />
        </FilterGroup>
      </div>

      {/* ---------- Bloc dates personnalisées (déplié si preset = custom) ---------- */}
      {showCustomInputs && (
        <div className="border-t border-slate-100 bg-gradient-to-r from-indigo-50/40 via-white to-fuchsia-50/30 px-4 py-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 text-indigo-600">
              <CalendarRange className="h-4 w-4" />
              <span className="font-semibold uppercase tracking-wider">
                Plage personnalisée
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-500">Du</span>
              <input
                type="date"
                value={dateDebut}
                onChange={(e) => onDateDebutChange(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-200"
                min="2026-01-01"
                max="2026-12-31"
              />
              <span className="font-medium text-slate-500">au</span>
              <input
                type="date"
                value={dateFin}
                onChange={(e) => onDateFinChange(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-200"
                min="2026-01-01"
                max="2026-12-31"
              />
            </div>
          </div>
        </div>
      )}

      {/* ---------- Chips de filtres actifs ---------- */}
      {hasAnyFilter && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Actifs
          </span>

          {hasDateFilter && (
            <Chip
              icon={<CalendarDays className="h-3 w-3" />}
              label={`${formatDateFR(dateDebut)} → ${formatDateFR(dateFin)}`}
              onRemove={() => {
                onDateDebutChange('')
                onDateFinChange('')
              }}
            />
          )}

          {agenceName && (
            <Chip
              icon={<Building2 className="h-3 w-3" />}
              label={agenceName}
              onRemove={() => onAgenceChange('')}
            />
          )}

          {conseillerName && (
            <Chip
              icon={<User className="h-3 w-3" />}
              label={conseillerName}
              onRemove={() => onConseillerChange('')}
            />
          )}

          <button
            onClick={onReset}
            className="ml-auto rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-white hover:text-slate-900"
          >
            Tout réinitialiser
          </button>
        </div>
      )}
    </div>
  )
}

function FilterGroup({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex items-center gap-1.5 text-slate-500">
        <span className="text-indigo-500">{icon}</span>
        <span className="text-[10px] font-bold uppercase tracking-widest">
          {label}
        </span>
      </div>
      {children}
    </div>
  )
}

function Chip({
  icon,
  label,
  onRemove,
}: {
  icon: React.ReactNode
  label: string
  onRemove: () => void
}) {
  return (
    <div className="group flex items-center gap-1.5 rounded-full bg-indigo-50 py-1 pl-2.5 pr-1 text-xs font-medium text-indigo-700 ring-1 ring-indigo-100/80 transition hover:bg-indigo-100/80">
      <span className="text-indigo-500">{icon}</span>
      <span>{label}</span>
      <button
        onClick={onRemove}
        className="flex h-4 w-4 items-center justify-center rounded-full text-indigo-400 transition hover:bg-indigo-200 hover:text-indigo-800"
        aria-label="Retirer ce filtre"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  )
}

function SelectChip({
  icon,
  value,
  placeholder,
  options,
  onChange,
}: {
  icon?: React.ReactNode
  value: string
  placeholder: string
  options: { value: string; label: string }[]
  onChange: (v: string) => void
}) {
  const isActive = !!value
  return (
    <div className="relative">
      <div
        className={`flex items-center gap-1.5 rounded-xl border pl-3 text-xs font-medium transition ${
          isActive
            ? 'border-indigo-200 bg-indigo-50/60 text-indigo-700'
            : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
        }`}
      >
        {icon && (
          <span className={isActive ? 'text-indigo-500' : 'text-slate-400'}>
            {icon}
          </span>
        )}
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="cursor-pointer appearance-none bg-transparent py-2 pl-1 pr-7 text-xs focus:outline-none"
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className={`pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
            isActive ? 'text-indigo-400' : 'text-slate-400'
          }`}
        />
      </div>
    </div>
  )
}

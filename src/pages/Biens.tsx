import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Download,
  Eye,
  Filter,
  Home as HomeIcon,
  Image as ImageIcon,
  MapPin,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import {
  BIENS,
  STATUS_LABELS,
  type Bien,
  type DealType,
  type StatusKey,
} from '../lib/biens'
import { AGENCES, findAgencyForCity } from '../lib/agences'
import BienDetailModal from '../components/BienDetailModal'

interface Props {
  initialStatusFilter?: StatusKey | null
  recents?: boolean
}

const RECENTS_LIMIT = 15
const PAGE_SIZE = 25

type TabKey = 'all' | DealType

const TAB_CONFIG: Record<TabKey, { label: string }> = {
  all: { label: 'Tous' },
  vente: { label: 'Ventes' },
  location: { label: 'Locations' },
}

const STATUS_STYLES: Record<StatusKey, string> = {
  'mandat-signe': 'bg-emerald-500 text-white',
  'compromis-en-cours': 'bg-amber-500 text-white',
  'compromis-valide': 'bg-blue-500 text-white',
  archive: 'bg-rose-500 text-white',
  disponible: 'bg-emerald-500 text-white',
}

const TAG_STYLES: Record<string, string> = {
  Exclusif: 'bg-sky-100 text-sky-700',
  Simple: 'bg-slate-100 text-slate-700',
  Oxycom: 'bg-sky-100 text-sky-700',
  Oxyrenov: 'bg-amber-100 text-amber-700',
  Gestion: 'bg-teal-100 text-teal-700',
}

const DPE_STYLES: Record<string, string> = {
  A: 'bg-emerald-500',
  B: 'bg-emerald-400',
  C: 'bg-lime-400',
  D: 'bg-yellow-400',
  E: 'bg-orange-400',
  F: 'bg-rose-500',
  G: 'bg-red-700',
}

const STAFF_COLORS: Record<string, string> = {
  'Aurélie CODET': 'bg-rose-500',
  'Marion BOUBERT': 'bg-amber-500',
  'Charles-Henri BOUBERT': 'bg-violet-500',
  'Lucas PANTE': 'bg-blue-500',
  'Delphine MAGRY': 'bg-fuchsia-500',
  'Sylvie MARTOUGIN': 'bg-emerald-500',
  'Loïc BLONDEL': 'bg-indigo-500',
}

function getStaffInitials(name: string): string {
  const parts = name.split(' ')
  return (parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')
}

function formatPrice(n: number, dealType: DealType): string {
  return dealType === 'location'
    ? `${n.toLocaleString('fr-FR')} €/mois`
    : `${n.toLocaleString('fr-FR')} €`
}

function BienRow({ bien, onClick }: { bien: Bien; onClick: () => void }) {
  const isLocation = bien.dealType === 'location'

  return (
    <tr
      onClick={onClick}
      className="group cursor-pointer border-t border-slate-100 transition hover:bg-blue-50/40"
    >
      {/* IMAGE */}
      <td className="px-3 py-2">
        <div className="relative h-16 w-24 overflow-hidden rounded-lg bg-slate-200">
          <img
            src={`https://picsum.photos/seed/${bien.imageSeed}/240/160`}
            alt={bien.title}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={(e) => {
              ;(e.currentTarget as HTMLImageElement).style.display = 'none'
            }}
          />
          <span className="absolute right-1 top-1 rounded-full bg-emerald-500 p-0.5 text-white shadow">
            <Eye className="h-2.5 w-2.5" />
          </span>
        </div>
      </td>

      {/* BIEN */}
      <td className="px-3 py-2">
        <p className="line-clamp-2 max-w-[260px] text-sm font-semibold text-slate-900">
          {bien.title}
        </p>
        <p className="mt-0.5 text-[10px] uppercase tracking-wider text-slate-400">
          {bien.ref}
        </p>
        <p className="mt-0.5 text-xs">
          <span className="font-medium text-blue-600">{bien.type}</span>
          {bien.subType && <span className="text-slate-500"> · {bien.subType}</span>}
        </p>
      </td>

      {/* PRIX */}
      <td className="px-3 py-2">
        <span
          className={`inline-block whitespace-nowrap rounded-md px-2.5 py-1 text-sm font-bold ${
            isLocation
              ? 'bg-violet-100 text-violet-700'
              : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {formatPrice(bien.price, bien.dealType)}
        </span>
      </td>

      {/* ADRESSE */}
      <td className="px-3 py-2">
        <div className="flex max-w-[200px] items-start gap-1.5 text-xs text-slate-600">
          <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
          <span>
            {bien.address}, {bien.postalCode} {bien.city}
          </span>
        </div>
      </td>

      {/* INFOS */}
      <td className="px-3 py-2">
        <div className="flex flex-col gap-1">
          <span
            className={`inline-block w-fit rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              isLocation
                ? 'bg-violet-100 text-violet-700'
                : 'bg-violet-100 text-violet-700'
            }`}
          >
            {bien.dealType}
          </span>
          <p className="text-xs text-slate-700">
            <span className="font-semibold">{bien.surface}m²</span>
            {bien.rooms !== undefined && <span> · {bien.rooms}p</span>}
            {bien.bedrooms > 0 && <span> · {bien.bedrooms}ch</span>}
          </p>
          <div className="flex items-center gap-1">
            {bien.dpe && (
              <span
                className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-extrabold text-white ${DPE_STYLES[bien.dpe] ?? 'bg-slate-400'}`}
                title={`DPE : ${bien.dpe}`}
              >
                {bien.dpe}
              </span>
            )}
            {bien.ges && (
              <span
                className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-extrabold text-white ${DPE_STYLES[bien.ges] ?? 'bg-slate-400'}`}
                title={`GES : ${bien.ges}`}
              >
                {bien.ges}
              </span>
            )}
          </div>
        </div>
      </td>

      {/* VISITES */}
      <td className="px-3 py-2 text-center">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">
          {bien.visits}
        </span>
      </td>

      {/* AVANCEMENT */}
      <td className="px-3 py-2">
        <div className="flex flex-col gap-1">
          <span
            className={`inline-flex w-fit items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${STATUS_STYLES[bien.status]}`}
          >
            {STATUS_LABELS[bien.status]}
          </span>
          {bien.tags?.map((t) => (
            <span
              key={t}
              className={`inline-flex w-fit rounded-md px-2 py-0.5 text-[10px] font-semibold ${TAG_STYLES[t] ?? 'bg-slate-100 text-slate-700'}`}
            >
              {t}
            </span>
          ))}
        </div>
      </td>

      {/* NÉGOCIATEUR + ACTIONS au hover */}
      <td className="px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-1">
            {bien.negotiators.map((n) => (
              <div key={n} className="flex items-center gap-1.5">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white ${STAFF_COLORS[n] ?? 'bg-slate-500'}`}
                >
                  {getStaffInitials(n)}
                </div>
                <span className="truncate text-xs text-slate-700">{n}</span>
              </div>
            ))}
            <p className="truncate text-[9px] font-bold uppercase tracking-wider text-blue-700">
              {findAgencyForCity(bien.city).nom}
            </p>
          </div>
          {/* Bouton voir : toujours rendu (espace réservé) mais invisible jusqu'au hover */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              onClick()
            }}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 opacity-0 transition group-hover:opacity-100 hover:bg-blue-200"
            title="Voir la fiche"
            aria-hidden="true"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </tr>
  )
}

export default function BiensPage({
  initialStatusFilter = null,
  recents = false,
}: Props) {
  const [tab, setTab] = useState<TabKey>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<StatusKey | null>(
    initialStatusFilter,
  )
  const [recentsOnly, setRecentsOnly] = useState(recents)
  const [filterOpen, setFilterOpen] = useState(false)
  const [selectedBien, setSelectedBien] = useState<Bien | null>(null)
  const [filters, setFilters] = useState({
    type: '' as '' | 'maison' | 'appartement' | 'terrain' | 'local',
    city: '',
    dpe: '',
    priceMin: '',
    priceMax: '',
    negotiator: '',
    agencyId: '',
  })
  const activeFiltersCount =
    (filters.type ? 1 : 0) +
    (filters.city ? 1 : 0) +
    (filters.dpe ? 1 : 0) +
    (filters.priceMin ? 1 : 0) +
    (filters.priceMax ? 1 : 0) +
    (filters.negotiator ? 1 : 0) +
    (filters.agencyId ? 1 : 0)

  const activeChips: { label: string; onRemove: () => void }[] = []
  if (filters.type)
    activeChips.push({ label: `Type : ${filters.type}`, onRemove: () => setFilters({ ...filters, type: '' }) })
  if (filters.city)
    activeChips.push({ label: `Ville : ${filters.city}`, onRemove: () => setFilters({ ...filters, city: '' }) })
  if (filters.dpe)
    activeChips.push({ label: `DPE : ${filters.dpe}`, onRemove: () => setFilters({ ...filters, dpe: '' }) })
  if (filters.priceMin)
    activeChips.push({ label: `Min : ${Number(filters.priceMin).toLocaleString('fr-FR')} €`, onRemove: () => setFilters({ ...filters, priceMin: '' }) })
  if (filters.priceMax)
    activeChips.push({ label: `Max : ${Number(filters.priceMax).toLocaleString('fr-FR')} €`, onRemove: () => setFilters({ ...filters, priceMax: '' }) })
  if (filters.negotiator)
    activeChips.push({ label: `Négo : ${filters.negotiator}`, onRemove: () => setFilters({ ...filters, negotiator: '' }) })
  if (filters.agencyId) {
    const ag = AGENCES.find((a) => a.id === filters.agencyId)
    if (ag) activeChips.push({ label: `Agence : ${ag.nom}`, onRemove: () => setFilters({ ...filters, agencyId: '' }) })
  }

  // Listes uniques pour les selects
  const allCities = useMemo(
    () => Array.from(new Set(BIENS.map((b) => b.city))).sort(),
    [],
  )
  const allNegotiators = useMemo(
    () => Array.from(new Set(BIENS.flatMap((b) => b.negotiators))).sort(),
    [],
  )

  // Reset à la page 1 quand un filtre change
  useEffect(() => {
    setPage(1)
  }, [tab, search, statusFilter, recentsOnly, filters])

  // Remonte en haut du conteneur scrollable quand on change de page
  useEffect(() => {
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [page])

  const counts = useMemo(
    () => ({
      all: BIENS.length,
      vente: BIENS.filter((b) => b.dealType === 'vente').length,
      location: BIENS.filter((b) => b.dealType === 'location').length,
    }),
    [],
  )

  // Liste filtrée SANS le statusFilter (pour calculer les compteurs des cards par statut)
  const filteredWithoutStatus = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = recentsOnly ? BIENS.slice(0, RECENTS_LIMIT) : BIENS
    const pMin = filters.priceMin ? Number(filters.priceMin) : -Infinity
    const pMax = filters.priceMax ? Number(filters.priceMax) : Infinity
    return base.filter((b) => {
      if (tab !== 'all' && b.dealType !== tab) return false
      if (filters.type && b.type !== filters.type) return false
      if (filters.city && b.city !== filters.city) return false
      if (filters.dpe && b.dpe !== filters.dpe) return false
      if (b.price < pMin || b.price > pMax) return false
      if (filters.negotiator && !b.negotiators.includes(filters.negotiator))
        return false
      if (filters.agencyId && findAgencyForCity(b.city).id !== filters.agencyId)
        return false
      if (!q) return true
      const hay =
        `${b.title} ${b.ref} ${b.address} ${b.city} ${b.postalCode} ${b.type}`.toLowerCase()
      return hay.includes(q)
    })
  }, [tab, search, recentsOnly, filters])

  // Compteurs par statut (basés sur la liste filtrée sauf le statusFilter)
  const statusCounts = useMemo(() => ({
    all: filteredWithoutStatus.length,
    disponible: filteredWithoutStatus.filter((b) => b.status === 'disponible').length,
    'mandat-signe': filteredWithoutStatus.filter((b) => b.status === 'mandat-signe').length,
    'compromis-en-cours': filteredWithoutStatus.filter((b) =>
      ['compromis-en-cours', 'compromis-valide'].includes(b.status),
    ).length,
  }), [filteredWithoutStatus])

  // Liste finale = filteredWithoutStatus + statusFilter
  const filtered = useMemo(() => {
    if (!statusFilter) return filteredWithoutStatus
    if (statusFilter === 'compromis-en-cours') {
      // Pour "Compromis" on inclut en-cours ET validé
      return filteredWithoutStatus.filter((b) =>
        ['compromis-en-cours', 'compromis-valide'].includes(b.status),
      )
    }
    return filteredWithoutStatus.filter((b) => b.status === statusFilter)
  }, [filteredWithoutStatus, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const displayed = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  )

  return (
    <div className="min-h-full bg-slate-100/70 p-6">
      {/* HERO : titre + stats + Exporter */}
      <div className="mb-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              Catalogue Bob
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
              Mes biens
            </h1>
            <p className="mt-1 flex items-center gap-3 text-xs text-slate-500">
              <span><strong className="text-slate-900">{counts.all}</strong> au total</span>
              <span className="text-slate-300">·</span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {counts.vente} ventes
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-violet-500" />
                {counts.location} locations
              </span>
            </p>
          </div>
          <button className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:scale-105 hover:bg-emerald-700">
            <Download className="h-4 w-4" />
            Exporter
          </button>
        </div>

        {/* Stats cards mini — cliquables pour filtrer par statut */}
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatusCard
            icon={<HomeIcon className="h-4 w-4" />}
            tint="blue"
            label="Tous les biens"
            value={statusCounts.all}
            active={statusFilter === null}
            onClick={() => setStatusFilter(null)}
          />
          <StatusCard
            icon={<CheckCircle2 className="h-4 w-4" />}
            tint="emerald"
            label="Disponibles"
            value={statusCounts.disponible}
            active={statusFilter === 'disponible'}
            onClick={() => setStatusFilter('disponible')}
          />
          <StatusCard
            icon={<TrendingUp className="h-4 w-4" />}
            tint="emerald"
            label="Mandats signés"
            value={statusCounts['mandat-signe']}
            active={statusFilter === 'mandat-signe'}
            onClick={() => setStatusFilter('mandat-signe')}
          />
          <StatusCard
            icon={<TrendingUp className="h-4 w-4" />}
            tint="amber"
            label="En compromis"
            value={statusCounts['compromis-en-cours']}
            active={statusFilter === 'compromis-en-cours'}
            onClick={() => setStatusFilter('compromis-en-cours')}
          />
        </div>
      </div>

      {/* Recherche globale + bouton Filtrer */}
      <div className="mb-3 flex items-center gap-3">
        <div className="flex flex-1 items-center gap-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-900/5 focus-within:ring-2 focus-within:ring-blue-400">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Recherche par titre, référence, adresse, ville…"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500 hover:bg-slate-200"
            >
              ✕
            </button>
          )}
        </div>
        <button
          onClick={() => setFilterOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-blue-500 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-600"
        >
          <Filter className="h-4 w-4" />
          Filtrer
          {activeFiltersCount > 0 && (
            <span className="rounded-full bg-white/30 px-1.5 py-0.5 text-[10px] tabular-nums">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* Chips de filtres actifs */}
      {activeChips.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Filtres actifs :
          </span>
          {activeChips.map((c) => (
            <span
              key={c.label}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700"
            >
              {c.label}
              <button
                onClick={c.onRemove}
                className="rounded-full bg-blue-200 px-1 text-blue-700 hover:bg-blue-300"
                title="Retirer ce filtre"
              >
                ✕
              </button>
            </span>
          ))}
          <button
            onClick={() => setFilters({ type: '', city: '', dpe: '', priceMin: '', priceMax: '', negotiator: '', agencyId: '' })}
            className="text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-slate-700"
          >
            Tout effacer
          </button>
        </div>
      )}

      {/* Drawer Filtres (side panel) */}
      {filterOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm"
          onClick={() => setFilterOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md animate-slide-up flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                  <Filter className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">Filtres avancés</h2>
                  <p className="text-[10px] uppercase tracking-widest text-slate-500">
                    {activeFiltersCount} filtre{activeFiltersCount > 1 ? 's' : ''} actif{activeFiltersCount > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setFilterOpen(false)}
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            {/* Body scrollable */}
            <div className="flex-1 overflow-y-auto space-y-6 px-6 py-5">
              {/* Type — chips */}
              <FilterSection icon={<HomeIcon className="h-3.5 w-3.5" />} title="Type de bien">
                <div className="flex flex-wrap gap-2">
                  {[
                    { v: 'maison', label: 'Maison' },
                    { v: 'appartement', label: 'Appartement' },
                    { v: 'terrain', label: 'Terrain' },
                    { v: 'local', label: 'Local' },
                  ].map((o) => (
                    <ChipBtn
                      key={o.v}
                      active={filters.type === o.v}
                      onClick={() =>
                        setFilters({
                          ...filters,
                          type: (filters.type === o.v ? '' : o.v) as typeof filters.type,
                        })
                      }
                    >
                      {o.label}
                    </ChipBtn>
                  ))}
                </div>
              </FilterSection>

              {/* DPE — chips colorés */}
              <FilterSection icon={<TrendingUp className="h-3.5 w-3.5" />} title="DPE">
                <div className="flex flex-wrap gap-1.5">
                  {['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((l) => {
                    const active = filters.dpe === l
                    return (
                      <button
                        key={l}
                        onClick={() => setFilters({ ...filters, dpe: active ? '' : l })}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-extrabold text-white transition ${
                          active ? `${DPE_STYLES[l]} ring-2 ring-slate-900 scale-110` : `${DPE_STYLES[l]} opacity-50 hover:opacity-100`
                        }`}
                      >
                        {l}
                      </button>
                    )
                  })}
                </div>
              </FilterSection>

              {/* Ville */}
              <FilterSection icon={<MapPin className="h-3.5 w-3.5" />} title="Ville">
                <select
                  value={filters.city}
                  onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                  className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:border-blue-400 focus:bg-white focus:outline-none"
                >
                  <option value="">Toutes les villes</option>
                  {allCities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </FilterSection>

              {/* Agence */}
              <FilterSection icon={<Sparkles className="h-3.5 w-3.5" />} title={`Agence (${AGENCES.length})`}>
                <select
                  value={filters.agencyId}
                  onChange={(e) => setFilters({ ...filters, agencyId: e.target.value })}
                  className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:border-blue-400 focus:bg-white focus:outline-none"
                >
                  <option value="">Toutes les agences</option>
                  {AGENCES.map((a) => (
                    <option key={a.id} value={a.id}>{a.nom}</option>
                  ))}
                </select>
              </FilterSection>

              {/* Négociateur */}
              <FilterSection icon={<Sparkles className="h-3.5 w-3.5" />} title="Négociateur">
                <select
                  value={filters.negotiator}
                  onChange={(e) => setFilters({ ...filters, negotiator: e.target.value })}
                  className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:border-blue-400 focus:bg-white focus:outline-none"
                >
                  <option value="">Tous</option>
                  {allNegotiators.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </FilterSection>

              {/* Prix range + suggestions */}
              <FilterSection icon={<TrendingUp className="h-3.5 w-3.5" />} title="Prix (€)">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Minimum
                    </p>
                    <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-blue-400 focus-within:bg-white">
                      <input
                        type="number"
                        value={filters.priceMin}
                        onChange={(e) => setFilters({ ...filters, priceMin: e.target.value })}
                        placeholder="0"
                        className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-slate-400"
                      />
                      <span className="text-xs font-bold text-slate-400">€</span>
                    </div>
                  </div>
                  <div>
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Maximum
                    </p>
                    <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-blue-400 focus-within:bg-white">
                      <input
                        type="number"
                        value={filters.priceMax}
                        onChange={(e) => setFilters({ ...filters, priceMax: e.target.value })}
                        placeholder="∞"
                        className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-slate-400"
                      />
                      <span className="text-xs font-bold text-slate-400">€</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[
                    { label: '< 150k', min: '', max: '150000' },
                    { label: '150k–300k', min: '150000', max: '300000' },
                    { label: '300k–500k', min: '300000', max: '500000' },
                    { label: '> 500k', min: '500000', max: '' },
                  ].map((p) => (
                    <button
                      key={p.label}
                      onClick={() => setFilters({ ...filters, priceMin: p.min, priceMax: p.max })}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 transition hover:bg-blue-100 hover:text-blue-700"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </FilterSection>
            </div>

            {/* Footer sticky */}
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                onClick={() => setFilters({ type: '', city: '', dpe: '', priceMin: '', priceMax: '', negotiator: '', agencyId: '' })}
                disabled={activeFiltersCount === 0}
                className="text-sm font-bold text-slate-500 transition hover:text-slate-900 disabled:opacity-30"
              >
                ↺ Réinitialiser
              </button>
              <button
                onClick={() => setFilterOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-blue-500/30 transition hover:scale-105 hover:bg-blue-600"
              >
                Appliquer
                {activeFiltersCount > 0 && (
                  <span className="rounded-full bg-white/30 px-2 py-0.5 text-[10px]">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bloc principal */}
      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
        {/* Header avec compteur + onglets en pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-slate-900">
              {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
            </span>
            {statusFilter && (
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                {STATUS_LABELS[statusFilter]}
                <button
                  onClick={() => setStatusFilter(null)}
                  className="rounded-full bg-emerald-200 px-1 text-emerald-700 hover:bg-emerald-300"
                >
                  ✕
                </button>
              </span>
            )}
            {recentsOnly && (
              <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
                🕓 Derniers consultés
                <button
                  onClick={() => setRecentsOnly(false)}
                  className="rounded-full bg-violet-200 px-1 text-violet-700 hover:bg-violet-300"
                >
                  ✕
                </button>
              </span>
            )}
          </div>
          {/* Onglets vente / location en pills */}
          <div className="flex flex-wrap items-center gap-1">
            {(Object.keys(TAB_CONFIG) as TabKey[]).map((key) => {
              const cfg = TAB_CONFIG[key]
              const active = tab === key
              return (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cfg.label}
                  <span
                    className={`rounded-full px-1.5 py-0 text-[10px] tabular-nums ${
                      active ? 'bg-white/20' : 'bg-white text-slate-700'
                    }`}
                  >
                    {counts[key]}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Pagination simple */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-b border-slate-100 px-5 py-2">
          <span className="text-xs text-slate-500">{PAGE_SIZE} par page</span>
        </div>

        {/* Table */}
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-sm text-slate-500">
            <ImageIcon className="mb-3 h-10 w-10 text-slate-300" />
            Aucun bien ne correspond aux critères.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-3">Image</th>
                  <th className="px-3 py-3">Bien</th>
                  <th className="px-3 py-3">Prix</th>
                  <th className="px-3 py-3">Adresse</th>
                  <th className="px-3 py-3">Infos</th>
                  <th className="px-3 py-3 text-center">Visites</th>
                  <th className="px-3 py-3">Avancement</th>
                  <th className="px-3 py-3">Négociateur · Agence</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map((b) => (
                  <BienRow
                    key={b.id}
                    bien={b}
                    onClick={() => setSelectedBien(b)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer pagination */}
        {displayed.length > 0 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs">
            <p className="text-slate-500">
              {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filtered.length)} sur{' '}
              {filtered.length} biens
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(safePage - 1)}
                disabled={safePage <= 1}
                className="rounded-md border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Précédent
              </button>
              <span className="font-semibold text-slate-700 tabular-nums">
                Page {safePage} / {totalPages}
              </span>
              <button
                onClick={() => setPage(safePage + 1)}
                disabled={safePage >= totalPages}
                className="rounded-md border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Suivant →
              </button>
            </div>
          </div>
        )}
      </div>
      {/* Modal détail bien */}
      <BienDetailModal
        bien={selectedBien}
        onClose={() => setSelectedBien(null)}
      />
    </div>
  )
}

// ============ Sous-composants ============
const STATUS_TINT_BG: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
  violet: 'bg-violet-100 text-violet-700',
}
const STATUS_TINT_RING: Record<string, string> = {
  blue: 'ring-blue-400 shadow-blue-200',
  emerald: 'ring-emerald-400 shadow-emerald-200',
  amber: 'ring-amber-400 shadow-amber-200',
  violet: 'ring-violet-400 shadow-violet-200',
}
function StatusCard({
  icon,
  label,
  value,
  tint,
  active,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  value: number
  tint: string
  active?: boolean
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl bg-white p-3 text-left shadow-sm ring-1 transition hover:-translate-y-0.5 hover:shadow-md ${
        active ? `ring-2 ${STATUS_TINT_RING[tint]} shadow-md` : 'ring-slate-900/5'
      }`}
    >
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${STATUS_TINT_BG[tint]}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="text-lg font-extrabold tabular-nums text-slate-900">{value}</p>
      </div>
    </button>
  )
}

function FilterSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h3 className="mb-2.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-slate-500">
        <span className="text-blue-600">{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  )
}

function ChipBtn({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
        active
          ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30'
          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
      }`}
    >
      {children}
    </button>
  )
}

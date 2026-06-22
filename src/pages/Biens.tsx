import { useEffect, useMemo, useState } from 'react'
import {
  Bookmark,
  Building2,
  Calendar,
  ChevronDown,
  Download,
  Eye,
  Filter,
  Home as HomeIcon,
  Image as ImageIcon,
  MapPin,
  Search,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react'
import {
  BIENS,
  STATUS_LABELS,
  type Bien,
  type DealType,
  type StatusKey,
} from '../lib/biens'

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

function BienRow({ bien }: { bien: Bien }) {
  const isLocation = bien.dealType === 'location'

  return (
    <tr className="border-t border-slate-100 transition hover:bg-slate-50/60">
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

      {/* NÉGOCIATEUR */}
      <td className="px-3 py-2">
        <div className="flex flex-col gap-1.5">
          {bien.negotiators.map((n) => (
            <div key={n} className="flex items-center gap-1.5">
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white ${STAFF_COLORS[n] ?? 'bg-slate-500'}`}
              >
                {getStaffInitials(n)}
              </div>
              <span className="text-xs text-slate-700">{n}</span>
            </div>
          ))}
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

  // Reset à la page 1 quand un filtre change
  useEffect(() => {
    setPage(1)
  }, [tab, search, statusFilter, recentsOnly])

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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = recentsOnly ? BIENS.slice(0, RECENTS_LIMIT) : BIENS
    return base.filter((b) => {
      if (tab !== 'all' && b.dealType !== tab) return false
      if (statusFilter && b.status !== statusFilter) return false
      if (!q) return true
      const hay =
        `${b.title} ${b.ref} ${b.address} ${b.city} ${b.postalCode} ${b.type}`.toLowerCase()
      return hay.includes(q)
    })
  }, [tab, search, statusFilter, recentsOnly])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const displayed = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  )

  return (
    <div className="min-h-full bg-slate-100/70 p-6 pl-20">
      {/* Recherche globale haut */}
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-900/5">
        <Search className="h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Recherchez un bien, un contact, une adresse…"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
      </div>

      {/* Filtres sauvegardés + bouton Filtrer */}
      <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
        <div className="flex flex-1 items-center gap-3">
          <Bookmark className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">
            Filtres sauvegardés
          </span>
          <button className="flex flex-1 items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:border-slate-300">
            <span>Dernier filtre appliqué</span>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-600">
          <Filter className="h-4 w-4" />
          Filtrer
          <span className="rounded-full bg-white/30 px-1.5 py-0.5 text-[10px] tabular-nums">
            0
          </span>
        </button>
      </div>

      {/* Bloc principal */}
      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
        {/* Header avec titre + export */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              <span className="text-3xl tabular-nums">{filtered.length}</span>{' '}
              <span className="text-sm font-medium text-slate-500">
                bien{filtered.length > 1 ? 's' : ''} trouvé{filtered.length > 1 ? 's' : ''}
              </span>
            </h1>
            {statusFilter && (
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                {STATUS_LABELS[statusFilter]}
                <button
                  onClick={() => setStatusFilter(null)}
                  className="rounded-full bg-emerald-200 px-1 text-emerald-700 hover:bg-emerald-300"
                  title="Retirer le filtre"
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
                  title="Voir tous les biens"
                >
                  ✕
                </button>
              </span>
            )}
          </div>
          <button className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-600">
            <Download className="h-4 w-4" />
            Exporter
          </button>
        </div>

        {/* Onglets vente / location */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-3">
          {(Object.keys(TAB_CONFIG) as TabKey[]).map((key) => {
            const cfg = TAB_CONFIG[key]
            const active = tab === key
            return (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {key === 'all' ? (
                  <Building2 className="h-3.5 w-3.5" />
                ) : key === 'vente' ? (
                  <HomeIcon className="h-3.5 w-3.5" />
                ) : (
                  <TrendingUp className="h-3.5 w-3.5" />
                )}
                {cfg.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active ? 'bg-white/20' : 'bg-white text-slate-700'
                  }`}
                >
                  {counts[key]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Recherche + pagination + tri */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un bien, ville, réf…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">
              {PAGE_SIZE} par page
            </span>
            <button className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              TRIER
            </button>
          </div>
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
                  <th className="px-3 py-3 text-center">
                    <Calendar className="mr-1 inline h-3 w-3" />
                    Visites
                  </th>
                  <th className="px-3 py-3">Avancement</th>
                  <th className="px-3 py-3">Négociateur</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map((b) => (
                  <BienRow key={b.id} bien={b} />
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
    </div>
  )
}

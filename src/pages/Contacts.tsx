import { useEffect, useMemo, useState } from 'react'
import {
  Download,
  Eye,
  Filter,
  Heart,
  Home as HomeIcon,
  Mail,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Users,
} from 'lucide-react'
import {
  CONTACTS,
  type Contact,
  type ContactType,
} from '../lib/contacts'
import ContactDetailModal from '../components/ContactDetailModal'
import { AGENCES, findAgencyForCity } from '../lib/agences'

interface Props {
  initialFilter?: ContactType | null
  recents?: boolean
}

const RECENTS_LIMIT = 15
const PAGE_SIZE = 25

type TabKey = 'all' | ContactType

const TAB_CONFIG: Record<
  TabKey,
  { label: string; icon: typeof Users }
> = {
  all: { label: 'Tous', icon: Users },
  acquereur: { label: 'Acquéreurs', icon: Users },
  proprietaire: { label: 'Propriétaires', icon: HomeIcon },
  rapprochement: { label: 'Rapprochements', icon: Heart },
}

// Catégorie -> couleurs d'affichage (badge + avatar)
const CATEGORY_STYLES: Record<
  ContactType,
  { badge: string; avatar: string; ring: string; dot: string; label: string }
> = {
  acquereur: {
    badge: 'bg-violet-100 text-violet-700',
    avatar: 'bg-violet-500',
    ring: 'ring-violet-200',
    dot: 'bg-violet-500',
    label: 'Acquéreur',
  },
  proprietaire: {
    badge: 'bg-emerald-100 text-emerald-700',
    avatar: 'bg-emerald-500',
    ring: 'ring-emerald-200',
    dot: 'bg-emerald-500',
    label: 'Propriétaire',
  },
  rapprochement: {
    badge: 'bg-amber-100 text-amber-700',
    avatar: 'bg-amber-500',
    ring: 'ring-amber-200',
    dot: 'bg-amber-500',
    label: 'Rapprochement',
  },
}

// Prénoms féminins (utilisé pour Mme. / M.)
const FEMININE_FIRST_NAMES = new Set([
  'Sophie', 'Camille', 'Sarah', 'Emma', 'Léa', 'Manon', 'Marie', 'Clara',
  'Pauline', 'Audrey', 'Marion', 'Chloé', 'Lucie', 'Anaïs', 'Inès', 'Jade',
  'Romane', 'Lola', 'Margaux', 'Caroline', 'Charlotte', 'Justine', 'Élise',
  'Christine', 'Isabelle', 'Nathalie', 'Sandrine', 'Sylvie', 'Véronique',
  'Brigitte', 'Claudine',
])

function getCivility(prenom: string): 'M.' | 'Mme.' {
  return FEMININE_FIRST_NAMES.has(prenom) ? 'Mme.' : 'M.'
}

// Score déterministe (mais pseudo-aléatoire) pour la barre "Informations"
function getScore(c: Contact): number {
  if (c.type === 'rapprochement' && c.scoreMatch !== undefined) return c.scoreMatch
  // Hash basé sur l'id pour rester stable entre les rendus
  const numericPart = parseInt(c.id.slice(1), 10) || 0
  const hash = (numericPart * 7 + c.id.charCodeAt(0)) % 100
  return Math.max(20, Math.min(90, hash))
}

function getScoreVisual(score: number): {
  label: string
  bar: string
  text: string
  bg: string
} {
  if (score >= 60)
    return {
      label: 'Élevé',
      bar: 'bg-emerald-500',
      text: 'text-emerald-700',
      bg: 'bg-emerald-50',
    }
  if (score >= 40)
    return {
      label: 'Moyen',
      bar: 'bg-amber-500',
      text: 'text-amber-700',
      bg: 'bg-amber-50',
    }
  return {
    label: 'Faible',
    bar: 'bg-rose-500',
    text: 'text-rose-700',
    bg: 'bg-rose-50',
  }
}

// Pool de négociateurs/créateurs fictifs (avec initiales et couleur)
const STAFF = [
  { initials: 'SM', name: 'Sophie MARTIN', color: 'bg-indigo-500' },
  { initials: 'LD', name: 'Lucas DUBOIS', color: 'bg-emerald-500' },
  { initials: 'ML', name: 'Marie LEFÈVRE', color: 'bg-rose-500' },
  { initials: 'PB', name: 'Paul BERNARD', color: 'bg-amber-500' },
  { initials: 'JM', name: 'Julie MOREAU', color: 'bg-blue-500' },
  { initials: 'TP', name: 'Thomas PETIT', color: 'bg-violet-500' },
  { initials: 'CR', name: 'Camille ROUX', color: 'bg-fuchsia-500' },
  { initials: 'AG', name: 'Antoine GARCIA', color: 'bg-teal-500' },
]

function pickStaff(c: Contact, offset = 0) {
  const numericPart = parseInt(c.id.slice(1), 10) || 0
  return STAFF[(numericPart + offset) % STAFF.length]
}

function formatDate(d: string): string {
  const [y, m, dd] = d.split('-')
  return `${dd}/${m}/${y}`
}

function getInitials(c: Contact): string {
  return ((c.prenom[0] ?? '') + (c.nom[0] ?? '')).toUpperCase()
}

function ContactRow({ contact, onClick }: { contact: Contact; onClick: () => void }) {
  const civility = getCivility(contact.prenom)
  const score = getScore(contact)
  const visual = getScoreVisual(score)
  const cat = CATEGORY_STYLES[contact.type]
  const negociateur = pickStaff(contact, 0)
  const agence = findAgencyForCity(contact.ville)

  return (
    <tr
      onClick={onClick}
      className="group cursor-pointer border-t border-slate-100 transition hover:bg-blue-50/40"
    >
      {/* AVATAR + IDENTITÉ */}
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm ${cat.avatar}`}
            >
              {getInitials(contact)}
            </div>
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white ${cat.dot}`}
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight text-slate-900">
              <span className="font-medium text-slate-400">{civility}</span>{' '}
              {contact.prenom}{' '}
              <span className="uppercase">{contact.nom}</span>
            </p>
            <div className="mt-1 flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${cat.badge}`}
              >
                {cat.label}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-slate-500">
                <MapPin className="h-3 w-3" />
                {contact.ville}
              </span>
            </div>
          </div>
        </div>
      </td>

      {/* SCORE */}
      <td className="px-3 py-3.5">
        <div className="flex flex-col items-center gap-1">
          <div className={`relative h-7 w-7 rounded-full ${visual.bg}`}>
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: `conic-gradient(${
                  score >= 60 ? '#10b981' : score >= 40 ? '#f59e0b' : '#f43f5e'
                } ${score * 3.6}deg, transparent 0)`,
              }}
            />
            <div className="absolute inset-1 flex items-center justify-center rounded-full bg-white text-[9px] font-extrabold text-slate-800">
              {score}
            </div>
          </div>
          <span
            className={`text-[9px] font-bold uppercase tracking-wider ${visual.text}`}
          >
            {visual.label}
          </span>
        </div>
      </td>

      {/* CONTACT (phone + email) */}
      <td className="px-4 py-3.5">
        <div className="space-y-1 text-xs">
          <a
            href={`tel:${contact.telephone.replace(/\s/g, '')}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1.5 text-slate-700 hover:text-blue-700"
          >
            <Phone className="h-3 w-3 text-slate-400" />
            {contact.telephone}
          </a>
          <a
            href={`mailto:${contact.email}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1.5 text-slate-500 hover:text-blue-700"
          >
            <Mail className="h-3 w-3 text-slate-400" />
            <span className="truncate">{contact.email}</span>
          </a>
        </div>
      </td>

      {/* AGENCE + NÉGOCIATEUR */}
      <td className="px-4 py-3.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
          {agence.nom}
        </p>
        <div className="mt-1 flex items-center gap-1.5">
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white ${negociateur.color}`}
          >
            {negociateur.initials}
          </span>
          <span className="truncate text-[11px] text-slate-600">
            {negociateur.name}
          </span>
        </div>
      </td>

      {/* DATE + ACTIONS */}
      <td className="px-4 py-3.5">
        <div className="flex items-center justify-end gap-1">
          {/* Date visible par défaut */}
          <span className="text-[10px] text-slate-400 group-hover:hidden">
            {formatDate(contact.dateAjout)}
          </span>
          {/* Actions au hover */}
          <div className="hidden items-center gap-1 group-hover:flex">
            <a
              href={`tel:${contact.telephone.replace(/\s/g, '')}`}
              onClick={(e) => e.stopPropagation()}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition hover:bg-emerald-200"
              title="Appeler"
            >
              <Phone className="h-3.5 w-3.5" />
            </a>
            <a
              href={`mailto:${contact.email}`}
              onClick={(e) => e.stopPropagation()}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-blue-700 transition hover:bg-blue-200"
              title="Envoyer un email"
            >
              <Mail className="h-3.5 w-3.5" />
            </a>
            <button
              onClick={onClick}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-violet-700 transition hover:bg-violet-200"
              title="Voir la fiche"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </td>
    </tr>
  )
}

export default function ContactsPage({
  initialFilter = null,
  recents = false,
}: Props) {
  const [tab, setTab] = useState<TabKey>(initialFilter ?? 'all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [recentsOnly, setRecentsOnly] = useState(recents)
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const [filters, setFilters] = useState({
    city: '',
    budgetMin: '',
    budgetMax: '',
    typeBien: '',
    agencyId: '',
  })
  const activeFiltersCount =
    (filters.city ? 1 : 0) +
    (filters.budgetMin ? 1 : 0) +
    (filters.budgetMax ? 1 : 0) +
    (filters.typeBien ? 1 : 0) +
    (filters.agencyId ? 1 : 0)

  const activeChips: { label: string; onRemove: () => void }[] = []
  if (filters.city)
    activeChips.push({ label: `Ville : ${filters.city}`, onRemove: () => setFilters({ ...filters, city: '' }) })
  if (filters.typeBien)
    activeChips.push({ label: `Type : ${filters.typeBien}`, onRemove: () => setFilters({ ...filters, typeBien: '' }) })
  if (filters.budgetMin)
    activeChips.push({ label: `Min : ${Number(filters.budgetMin).toLocaleString('fr-FR')} €`, onRemove: () => setFilters({ ...filters, budgetMin: '' }) })
  if (filters.budgetMax)
    activeChips.push({ label: `Max : ${Number(filters.budgetMax).toLocaleString('fr-FR')} €`, onRemove: () => setFilters({ ...filters, budgetMax: '' }) })
  if (filters.agencyId) {
    const ag = AGENCES.find((a) => a.id === filters.agencyId)
    if (ag) activeChips.push({ label: `Agence : ${ag.nom}`, onRemove: () => setFilters({ ...filters, agencyId: '' }) })
  }

  const allCities = useMemo(
    () => Array.from(new Set(CONTACTS.map((c) => c.ville))).sort(),
    [],
  )

  // Reset à la page 1 quand un filtre change
  useEffect(() => {
    setPage(1)
  }, [tab, search, recentsOnly, filters])

  // Remonte en haut du conteneur scrollable quand on change de page
  useEffect(() => {
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [page])

  // Liste filtrée SANS le tab (pour calculer les compteurs des cards par type)
  const filteredWithoutTab = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = recentsOnly ? CONTACTS.slice(0, RECENTS_LIMIT) : CONTACTS
    const bMin = filters.budgetMin ? Number(filters.budgetMin) : -Infinity
    const bMax = filters.budgetMax ? Number(filters.budgetMax) : Infinity
    return base.filter((c) => {
      if (filters.city && c.ville !== filters.city) return false
      if (filters.typeBien) {
        if (
          c.type === 'acquereur' &&
          c.typeBienRecherche &&
          c.typeBienRecherche.toLowerCase() !== filters.typeBien.toLowerCase()
        )
          return false
        if (
          c.type === 'proprietaire' &&
          c.typeBien &&
          c.typeBien.toLowerCase() !== filters.typeBien.toLowerCase()
        )
          return false
      }
      if (filters.agencyId) {
        const ag = findAgencyForCity(c.ville)
        if (ag.id !== filters.agencyId) return false
      }
      if (filters.budgetMin || filters.budgetMax) {
        const val =
          c.type === 'acquereur'
            ? c.budgetMax ?? 0
            : c.type === 'proprietaire'
              ? c.prixEstime ?? 0
              : 0
        if (val < bMin || val > bMax) return false
      }
      if (!q) return true
      const hay = `${c.prenom} ${c.nom} ${c.email} ${c.ville} ${c.codePostal}`
        .toLowerCase()
      return hay.includes(q)
    })
  }, [search, recentsOnly, filters])

  // Compteurs calculés depuis la liste filtrée (sans le tab) → s'adapte aux filtres
  const counts = useMemo(() => ({
    all: filteredWithoutTab.length,
    acquereur: filteredWithoutTab.filter((c) => c.type === 'acquereur').length,
    proprietaire: filteredWithoutTab.filter((c) => c.type === 'proprietaire').length,
    rapprochement: filteredWithoutTab.filter((c) => c.type === 'rapprochement').length,
  }), [filteredWithoutTab])

  // Liste finale = filteredWithoutTab + filtre par tab
  const filtered = useMemo(() => {
    if (tab === 'all') return filteredWithoutTab
    return filteredWithoutTab.filter((c) => c.type === tab)
  }, [filteredWithoutTab, tab])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const displayed = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  )

  return (
    <div className="min-h-full bg-slate-100/70 p-6">
      {/* HERO : titre + stats compactes + export */}
      <div className="mb-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              CRM Bob
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
              Mes contacts
            </h1>
            <p className="mt-1 flex items-center gap-3 text-xs text-slate-500">
              <span><strong className="text-slate-900">{counts.all}</strong> au total</span>
              <span className="text-slate-300">·</span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-violet-500" />
                {counts.acquereur} acquéreurs
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {counts.proprietaire} propriétaires
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                {counts.rapprochement} rapprochements
              </span>
            </p>
          </div>
          <button className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:scale-105 hover:bg-emerald-700">
            <Download className="h-4 w-4" />
            Exporter
          </button>
        </div>

        {/* Stats cards mini — cliquables pour filtrer */}
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <MiniStatCard
            icon={<Users className="h-4 w-4" />}
            tint="blue"
            label="Tous les contacts"
            value={counts.all}
            active={tab === 'all'}
            onClick={() => setTab('all')}
          />
          <MiniStatCard
            icon={<Users className="h-4 w-4" />}
            tint="violet"
            label="Acquéreurs"
            value={counts.acquereur}
            active={tab === 'acquereur'}
            onClick={() => setTab('acquereur')}
          />
          <MiniStatCard
            icon={<HomeIcon className="h-4 w-4" />}
            tint="emerald"
            label="Propriétaires"
            value={counts.proprietaire}
            active={tab === 'proprietaire'}
            onClick={() => setTab('proprietaire')}
          />
          <MiniStatCard
            icon={<Heart className="h-4 w-4" />}
            tint="amber"
            label="Rapprochements"
            value={counts.rapprochement}
            active={tab === 'rapprochement'}
            onClick={() => setTab('rapprochement')}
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
            placeholder="Recherche par nom, email, ville, code postal…"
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
          <span className="rounded-full bg-white/30 px-1.5 py-0.5 text-[10px] tabular-nums">
            {activeFiltersCount}
          </span>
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
            onClick={() => setFilters({ city: '', budgetMin: '', budgetMax: '', typeBien: '', agencyId: '' })}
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
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Type de bien — chips */}
              <FilterSection
                icon={<HomeIcon className="h-3.5 w-3.5" />}
                title="Type de bien"
              >
                <div className="flex flex-wrap gap-2">
                  {['Maison', 'Appartement', 'Terrain', 'Local commercial'].map((t) => (
                    <ChipBtn
                      key={t}
                      active={filters.typeBien === t}
                      onClick={() =>
                        setFilters({ ...filters, typeBien: filters.typeBien === t ? '' : t })
                      }
                    >
                      {t}
                    </ChipBtn>
                  ))}
                </div>
              </FilterSection>

              {/* Ville */}
              <FilterSection
                icon={<MapPin className="h-3.5 w-3.5" />}
                title="Ville"
              >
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
              <FilterSection
                icon={<Sparkles className="h-3.5 w-3.5" />}
                title={`Agence (${AGENCES.length} disponibles)`}
              >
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

              {/* Budget (range) */}
              <FilterSection
                icon={<Sparkles className="h-3.5 w-3.5" />}
                title="Budget / Prix estimé (€)"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Minimum
                    </p>
                    <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-blue-400 focus-within:bg-white">
                      <input
                        type="number"
                        value={filters.budgetMin}
                        onChange={(e) => setFilters({ ...filters, budgetMin: e.target.value })}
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
                        value={filters.budgetMax}
                        onChange={(e) => setFilters({ ...filters, budgetMax: e.target.value })}
                        placeholder="∞"
                        className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-slate-400"
                      />
                      <span className="text-xs font-bold text-slate-400">€</span>
                    </div>
                  </div>
                </div>
                {/* Suggestions rapides */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[
                    { label: '< 150k', min: '', max: '150000' },
                    { label: '150k–300k', min: '150000', max: '300000' },
                    { label: '300k–500k', min: '300000', max: '500000' },
                    { label: '> 500k', min: '500000', max: '' },
                  ].map((p) => (
                    <button
                      key={p.label}
                      onClick={() => setFilters({ ...filters, budgetMin: p.min, budgetMax: p.max })}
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
                onClick={() => setFilters({ city: '', budgetMin: '', budgetMax: '', typeBien: '', agencyId: '' })}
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

      {/* Tabs de type + entête contacts */}
      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
        {/* Header avec compteur + onglets en pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-slate-900">
              {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
            </span>
            {recentsOnly && (
              <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
                🕓 Derniers consultés
                <button
                  onClick={() => setRecentsOnly(false)}
                  className="rounded-full bg-violet-200 px-1 text-violet-700 hover:bg-violet-300"
                  title="Voir tous les contacts"
                >
                  ✕
                </button>
              </span>
            )}
          </div>
          {/* Onglets pills */}
          <div className="flex flex-wrap items-center gap-1">
            {(Object.keys(TAB_CONFIG) as TabKey[]).map((key) => {
              const cfg = TAB_CONFIG[key]
              const Icon = cfg.icon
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
                  <Icon className="h-3.5 w-3.5" />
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

        {/* Barre pagination simple */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-b border-slate-100 px-5 py-2">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">
              {PAGE_SIZE} par page
            </span>
          </div>
        </div>

        {/* Table */}
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-sm text-slate-500">
            <Users className="mb-3 h-10 w-10 text-slate-300" />
            Aucun contact ne correspond aux critères.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-3 py-3 text-center">Score</th>
                  <th className="px-4 py-3">Coordonnées</th>
                  <th className="px-4 py-3">Agence · Négociateur</th>
                  <th className="px-4 py-3 text-right">Date · Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map((c) => (
                  <ContactRow
                    key={c.id}
                    contact={c}
                    onClick={() => setSelectedContact(c)}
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
              {filtered.length} contacts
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

      <ContactDetailModal
        contact={selectedContact}
        onClose={() => setSelectedContact(null)}
      />
    </div>
  )
}

// =============== Mini stat card pour le header ===============
const TINT_BG: Record<string, string> = {
  violet: 'bg-violet-100 text-violet-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
  blue: 'bg-blue-100 text-blue-700',
}
// ============ Sous-composants du drawer Filtres ============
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

const TINT_RING: Record<string, string> = {
  violet: 'ring-violet-400 shadow-violet-200',
  emerald: 'ring-emerald-400 shadow-emerald-200',
  amber: 'ring-amber-400 shadow-amber-200',
  blue: 'ring-blue-400 shadow-blue-200',
}
function MiniStatCard({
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
        active
          ? `ring-2 ${TINT_RING[tint]} shadow-md`
          : 'ring-slate-900/5'
      }`}
    >
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${TINT_BG[tint]}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="text-lg font-extrabold tabular-nums text-slate-900">{value}</p>
      </div>
    </button>
  )
}

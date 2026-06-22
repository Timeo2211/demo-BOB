import { useEffect, useMemo, useState } from 'react'
import {
  Bookmark,
  ChevronDown,
  Download,
  Filter,
  Heart,
  Home as HomeIcon,
  Mail,
  MapPin,
  Phone,
  Search,
  SlidersHorizontal,
  Users,
} from 'lucide-react'
import {
  CONTACTS,
  type Contact,
  type ContactType,
} from '../lib/contacts'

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

// Catégorie -> couleurs d'affichage (badge)
const CATEGORY_STYLES: Record<ContactType, { bg: string; text: string; label: string }> = {
  acquereur: {
    bg: 'bg-violet-100',
    text: 'text-violet-700',
    label: 'Acquéreur',
  },
  proprietaire: {
    bg: 'bg-sky-100',
    text: 'text-sky-700',
    label: 'Prospect vente',
  },
  rapprochement: {
    bg: 'bg-emerald-100',
    text: 'text-emerald-700',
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

function ContactRow({ contact }: { contact: Contact }) {
  const civility = getCivility(contact.prenom)
  const score = getScore(contact)
  const visual = getScoreVisual(score)
  const cat = CATEGORY_STYLES[contact.type]
  const negociateur = pickStaff(contact, 0)
  const createur = pickStaff(contact, 3)

  return (
    <tr className="border-t border-slate-100 transition hover:bg-slate-50/60">
      {/* CONTACT */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700">
            <Users className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-tight text-slate-900">
              <span className="text-slate-500">{civility}</span>{' '}
              {contact.prenom} <span className="uppercase">{contact.nom}</span>
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
              <MapPin className="h-3 w-3" />
              {contact.ville}
            </p>
          </div>
        </div>
      </td>

      {/* INFORMATIONS (score bar) */}
      <td className="px-4 py-3">
        <div className="w-32">
          <div className={`relative h-5 overflow-hidden rounded-full ${visual.bg}`}>
            <div
              className={`absolute inset-y-0 left-0 ${visual.bar}`}
              style={{ width: `${score}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow">
              {score}%
            </span>
          </div>
          <p className={`mt-1 text-center text-[10px] font-semibold ${visual.text}`}>
            {visual.label}
          </p>
        </div>
      </td>

      {/* TÉLÉPHONE */}
      <td className="px-4 py-3 text-sm">
        <a
          href={`tel:${contact.telephone.replace(/\s/g, '')}`}
          className="flex items-center gap-1.5 text-slate-700 hover:text-slate-900"
        >
          <Phone className="h-3.5 w-3.5 text-slate-400" />
          {contact.telephone}
        </a>
      </td>

      {/* EMAIL */}
      <td className="px-4 py-3 text-sm">
        <a
          href={`mailto:${contact.email}`}
          className="flex items-center gap-1.5 truncate text-slate-700 hover:text-slate-900"
        >
          <Mail className="h-3.5 w-3.5 text-slate-400" />
          <span className="truncate">{contact.email}</span>
        </a>
      </td>

      {/* CATÉGORIES */}
      <td className="px-4 py-3">
        <span
          className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${cat.bg} ${cat.text}`}
        >
          {cat.label}
        </span>
      </td>

      {/* NÉGOCIATEUR */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${negociateur.color}`}
          >
            {negociateur.initials}
          </div>
          <span className="text-xs leading-tight text-slate-700">
            {negociateur.name}
          </span>
        </div>
      </td>

      {/* AGENCE */}
      <td className="px-4 py-3 text-xs font-medium text-slate-700">
        BOB IMMOBILIER
      </td>

      {/* CRÉATION */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${createur.color}`}
          >
            {createur.initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs leading-tight text-slate-700">
              {createur.name}
            </p>
            <p className="text-[10px] leading-tight text-slate-400">
              {formatDate(contact.dateAjout)}
            </p>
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

  // Reset à la page 1 quand un filtre change
  useEffect(() => {
    setPage(1)
  }, [tab, search, recentsOnly])

  // Remonte en haut du conteneur scrollable quand on change de page
  useEffect(() => {
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [page])

  // Compteurs
  const counts = useMemo(() => {
    return {
      all: CONTACTS.length,
      acquereur: CONTACTS.filter((c) => c.type === 'acquereur').length,
      proprietaire: CONTACTS.filter((c) => c.type === 'proprietaire').length,
      rapprochement: CONTACTS.filter((c) => c.type === 'rapprochement').length,
    }
  }, [])

  // Filtre type + recherche
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = recentsOnly ? CONTACTS.slice(0, RECENTS_LIMIT) : CONTACTS
    return base.filter((c) => {
      if (tab !== 'all' && c.type !== tab) return false
      if (!q) return true
      const hay = `${c.prenom} ${c.nom} ${c.email} ${c.ville} ${c.codePostal}`
        .toLowerCase()
      return hay.includes(q)
    })
  }, [tab, search, recentsOnly])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const displayed = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  )

  return (
    <div className="min-h-full bg-slate-100/70 p-6 pl-20">
      {/* Barre de recherche globale (haut) */}
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-900/5">
        <Search className="h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Recherchez un bien, un contact, une adresse…"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
      </div>

      {/* Bloc filtres sauvegardés + bouton Filtrer */}
      <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
        <div className="flex flex-1 items-center gap-3">
          <Bookmark className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">
            Filtres sauvegardés
          </span>
          <button className="flex flex-1 items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 hover:border-slate-300">
            <span>—</span>
            <ChevronDown className="h-4 w-4" />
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

      {/* Tabs de type + entête contacts */}
      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
        {/* Header avec titre + tabs + export */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Contacts
            </h1>
            <span className="text-sm text-slate-500">
              ({filtered.length} résultat{filtered.length > 1 ? 's' : ''})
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
          <button className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-600">
            <Download className="h-4 w-4" />
            Exporter les résultats
          </button>
        </div>

        {/* Onglets */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-3">
          {(Object.keys(TAB_CONFIG) as TabKey[]).map((key) => {
            const cfg = TAB_CONFIG[key]
            const Icon = cfg.icon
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
                <Icon className="h-3.5 w-3.5" />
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
              placeholder="Rechercher un contact, ville, email…"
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
            <Users className="mb-3 h-10 w-10 text-slate-300" />
            Aucun contact ne correspond aux critères.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Informations</th>
                  <th className="px-4 py-3">Téléphone</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Catégorie</th>
                  <th className="px-4 py-3">Négociateur</th>
                  <th className="px-4 py-3">Agence</th>
                  <th className="px-4 py-3">Création</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map((c) => (
                  <ContactRow key={c.id} contact={c} />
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
    </div>
  )
}

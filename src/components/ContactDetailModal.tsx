import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Award,
  Calendar,
  Eye,
  Heart,
  Mail,
  MapPin,
  Phone,
  Target,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import {
  CONTACTS,
  CONTACT_TYPE_LABELS,
  type Contact,
  type ContactType,
} from '../lib/contacts'
import { BIENS, type Bien } from '../lib/biens'
import { CONSEILLERS, findAgencyForCity } from '../lib/agences'
import BienDetailModal from './BienDetailModal'

interface Props {
  contact: Contact | null
  onClose: () => void
}

const TYPE_STYLES: Record<
  ContactType,
  { badge: string; avatar: string; ring: string }
> = {
  acquereur: {
    badge: 'bg-violet-100 text-violet-700',
    avatar: 'bg-violet-500',
    ring: 'ring-violet-200',
  },
  proprietaire: {
    badge: 'bg-emerald-100 text-emerald-700',
    avatar: 'bg-emerald-500',
    ring: 'ring-emerald-200',
  },
  rapprochement: {
    badge: 'bg-amber-100 text-amber-700',
    avatar: 'bg-amber-500',
    ring: 'ring-amber-200',
  },
}

const fmtEur = (n: number): string =>
  n.toLocaleString('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })

const fmtEurK = (n: number): string => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')} M€`
  if (n >= 1000) return `${Math.round(n / 1000)} k€`
  return `${n} €`
}

const getInitials = (c: Contact) =>
  ((c.prenom[0] ?? '') + (c.nom[0] ?? '')).toUpperCase()

function formatDate(d: string): string {
  const [y, m, dd] = d.split('-')
  return `${dd}/${m}/${y}`
}

// Hash déterministe pour pseudo-stats stables
function hashId(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0
  return Math.abs(h)
}

export default function ContactDetailModal({ contact, onClose }: Props) {
  const [selectedBien, setSelectedBien] = useState<Bien | null>(null)
  const [stackedContact, setStackedContact] = useState<Contact | null>(null)

  useEffect(() => {
    if (!contact) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedBien) setSelectedBien(null)
        else onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [contact, onClose, selectedBien])

  if (!contact) return null

  const styles = TYPE_STYLES[contact.type]
  const conseiller = contact.conseillerId
    ? CONSEILLERS.find((c) => c.id === contact.conseillerId)
    : undefined
  const agence = findAgencyForCity(contact.ville)

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <div
          className="relative max-h-[92vh] w-full max-w-3xl animate-pop overflow-hidden rounded-2xl bg-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute right-3 top-3 z-10 rounded-full bg-white/80 p-1.5 text-slate-400 backdrop-blur transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>

          {/* En-tête */}
          <div
            className={`flex items-start gap-4 border-b border-slate-100 bg-slate-50 p-6 ring-1 ${styles.ring}`}
          >
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white shadow-md ${styles.avatar}`}
            >
              {getInitials(contact)}
            </div>
            <div className="min-w-0 flex-1">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${styles.badge}`}
              >
                {CONTACT_TYPE_LABELS[contact.type]}
              </span>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                {contact.prenom} {contact.nom.toUpperCase()}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-1 hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {contact.email}
                </a>
                <a
                  href={`tel:${contact.telephone}`}
                  className="flex items-center gap-1 hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {contact.telephone}
                </a>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {contact.ville} · {contact.codePostal}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Ajouté le {formatDate(contact.dateAjout)}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                  🏢 {agence.nom}
                </span>
                {conseiller && (
                  <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                    👤 Suivi par {conseiller.nom}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Corps */}
          <div className="max-h-[68vh] overflow-y-auto p-6">
            {contact.type === 'acquereur' && (
              <AcquereurStats
                contact={contact}
                onBienClick={(b) => setSelectedBien(b)}
              />
            )}
            {contact.type === 'proprietaire' && (
              <ProprietaireStats
                contact={contact}
                onBienClick={(b) => setSelectedBien(b)}
              />
            )}
            {contact.type === 'rapprochement' && (
              <RapprochementStats
                contact={contact}
                onContactClick={(c) => setStackedContact(c)}
                onBienClick={(b) => setSelectedBien(b)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Modal bien (par dessus) */}
      <BienDetailModal
        bien={selectedBien}
        onClose={() => setSelectedBien(null)}
      />

      {/* Modal contact empilé (rapprochement → propriétaire) */}
      {stackedContact && (
        <ContactDetailModal
          contact={stackedContact}
          onClose={() => setStackedContact(null)}
        />
      )}
    </>
  )
}

// =================== ACQUÉREUR ===================
function AcquereurStats({
  contact,
  onBienClick,
}: {
  contact: Contact
  onBienClick: (b: Bien) => void
}) {
  const stats = useMemo(() => {
    const matching = BIENS.filter(
      (b) =>
        b.dealType === 'vente' &&
        b.price >= (contact.budgetMin ?? 0) &&
        b.price <= (contact.budgetMax ?? Infinity) &&
        (!contact.surfaceMin || b.surface >= contact.surfaceMin) &&
        (!contact.typeBienRecherche ||
          b.type.toLowerCase() === contact.typeBienRecherche.toLowerCase()),
    )

    // % du catalogue qui matche
    const matchRate = (matching.length / BIENS.length) * 100

    // Position budget : combien d'acquéreurs ont un budget plus bas
    const otherAcq = CONTACTS.filter((c) => c.type === 'acquereur')
    const sorted = [...otherAcq].sort(
      (a, b) => (a.budgetMax ?? 0) - (b.budgetMax ?? 0),
    )
    const rank = sorted.findIndex((a) => a.id === contact.id) + 1
    const budgetPercentile = (rank / Math.max(1, sorted.length)) * 100

    // Pseudo-stats déterministes
    const hash = hashId(contact.id)
    const engagement = 50 + (hash % 46)
    const visitsRequested = (hash % 12)
    const lastActivityDays = (hash % 30)

    // Répartition par ville
    const byCity: Record<string, number> = {}
    for (const b of matching) byCity[b.city] = (byCity[b.city] || 0) + 1
    const topCities = Object.entries(byCity)
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4)

    return {
      matching,
      matchRate,
      budgetPercentile,
      engagement,
      visitsRequested,
      lastActivityDays,
      topCities,
    }
  }, [contact])

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard
          icon={<Target className="h-4 w-4" />}
          label="Biens compatibles"
          value={stats.matching.length}
          subtext={`${stats.matchRate.toFixed(1)} % du catalogue`}
          tint="violet"
        />
        <KpiCard
          icon={<Activity className="h-4 w-4" />}
          label="Engagement"
          value={`${stats.engagement} %`}
          subtext={
            stats.engagement >= 75
              ? 'Très actif'
              : stats.engagement >= 60
                ? 'Actif'
                : 'Modéré'
          }
          tint={stats.engagement >= 75 ? 'emerald' : stats.engagement >= 60 ? 'blue' : 'amber'}
        />
        <KpiCard
          icon={<Eye className="h-4 w-4" />}
          label="Visites demandées"
          value={stats.visitsRequested}
          subtext={`il y a ${stats.lastActivityDays} j`}
          tint="amber"
        />
        <KpiCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Position budget"
          value={`Top ${(100 - stats.budgetPercentile).toFixed(0)} %`}
          subtext="vs autres acquéreurs"
          tint="blue"
        />
      </div>

      {/* Critères de recherche */}
      <Section title="🎯 Critères de recherche">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <DataRow
            label="Type de bien"
            value={contact.typeBienRecherche ?? '—'}
          />
          <DataRow
            label="Fourchette budget"
            value={`${fmtEurK(contact.budgetMin ?? 0)} → ${fmtEurK(contact.budgetMax ?? 0)}`}
          />
          <DataRow
            label="Surface min"
            value={contact.surfaceMin ? `${contact.surfaceMin} m²` : '—'}
          />
        </div>
      </Section>

      {/* Répartition par ville */}
      {stats.topCities.length > 0 && (
        <Section title="🗺️ Biens compatibles par ville">
          <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
            {stats.topCities.map((c) => {
              const pct = (c.count / stats.matching.length) * 100
              return (
                <div key={c.city} className="space-y-0.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{c.city}</span>
                    <span className="font-bold tabular-nums text-slate-700">
                      {c.count}{' '}
                      <span className="text-slate-400">({pct.toFixed(0)}%)</span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-violet-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </Section>
      )}

      {/* Biens cliquables */}
      <Section title="🏠 Biens correspondants — clique pour le détail">
        {stats.matching.length === 0 ? (
          <EmptyMessage>Aucun bien ne correspond à ses critères.</EmptyMessage>
        ) : (
          <div className="space-y-2">
            {stats.matching.slice(0, 6).map((b) => (
              <BienRow key={b.id} bien={b} onClick={() => onBienClick(b)} />
            ))}
            {stats.matching.length > 6 && (
              <p className="text-center text-[10px] text-slate-500">
                + {stats.matching.length - 6} autres biens compatibles
              </p>
            )}
          </div>
        )}
      </Section>
    </div>
  )
}

// =================== PROPRIÉTAIRE ===================
function ProprietaireStats({
  contact,
  onBienClick,
}: {
  contact: Contact
  onBienClick: (b: Bien) => void
}) {
  const stats = useMemo(() => {
    const ownerBiens = BIENS.filter(
      (b) =>
        b.city === contact.ville &&
        b.dealType === 'vente' &&
        Math.abs(b.price - (contact.prixEstime ?? 0)) <
          (contact.prixEstime ?? 0) * 0.18,
    )
    const totalVisits = ownerBiens.reduce((s, b) => s + b.visits, 0)
    const avgVisits = totalVisits / Math.max(1, ownerBiens.length)

    // Acquéreurs potentiels = ceux dont le budget couvre le prix estimé
    const potentialBuyers = CONTACTS.filter(
      (c) =>
        c.type === 'acquereur' &&
        (c.budgetMin ?? 0) <= (contact.prixEstime ?? 0) &&
        (c.budgetMax ?? 0) >= (contact.prixEstime ?? 0),
    )

    // Comparaison vs marché ville
    const sameCity = BIENS.filter(
      (b) => b.city === contact.ville && b.dealType === 'vente',
    )
    const avgCity = sameCity.length
      ? sameCity.reduce((s, b) => s + b.price, 0) / sameCity.length
      : 0
    const pricePosition =
      avgCity > 0
        ? (((contact.prixEstime ?? 0) - avgCity) / avgCity) * 100
        : 0

    const hash = hashId(contact.id)
    const attractScore = 55 + (hash % 41)
    const daysOnMarket = 5 + (hash % 200)

    return {
      ownerBiens,
      totalVisits,
      avgVisits,
      potentialBuyers,
      avgCity,
      pricePosition,
      attractScore,
      daysOnMarket,
    }
  }, [contact])

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard
          icon={<Users className="h-4 w-4" />}
          label="Acquéreurs potentiels"
          value={stats.potentialBuyers.length}
          subtext="dans la base"
          tint="violet"
        />
        <KpiCard
          icon={<Eye className="h-4 w-4" />}
          label="Visites cumulées"
          value={stats.totalVisits}
          subtext={`moy ${stats.avgVisits.toFixed(1)} / bien`}
          tint="amber"
        />
        <KpiCard
          icon={<Activity className="h-4 w-4" />}
          label="Score attractivité"
          value={`${stats.attractScore} %`}
          subtext={
            stats.attractScore >= 80
              ? 'Très attractif'
              : stats.attractScore >= 65
                ? 'Bon'
                : 'À améliorer'
          }
          tint={stats.attractScore >= 80 ? 'emerald' : stats.attractScore >= 65 ? 'blue' : 'amber'}
        />
        <KpiCard
          icon={<Calendar className="h-4 w-4" />}
          label="Jours en ligne"
          value={`${stats.daysOnMarket}`}
          subtext={stats.daysOnMarket > 90 ? '⚠️ ancien' : 'OK'}
          tint="blue"
        />
      </div>

      {/* Détails bien */}
      <Section title="🏠 Bien en vente">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <DataRow label="Type" value={contact.typeBien ?? '—'} />
          <DataRow
            label="Surface"
            value={contact.surfaceBien ? `${contact.surfaceBien} m²` : '—'}
          />
          <DataRow
            label="Prix estimé"
            value={contact.prixEstime ? fmtEur(contact.prixEstime) : '—'}
          />
          <DataRow
            label="Position vs marché"
            value={
              stats.pricePosition === 0
                ? '—'
                : `${stats.pricePosition > 0 ? '+' : ''}${stats.pricePosition.toFixed(1)} %`
            }
            tone={stats.pricePosition > 5 ? 'rose' : stats.pricePosition < -5 ? 'emerald' : 'slate'}
          />
        </div>
        <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <p className="flex items-center gap-2 text-sm text-slate-700">
            <MapPin className="h-4 w-4 text-emerald-600" />
            {contact.adresseBien ?? '—'}, {contact.ville}
          </p>
        </div>
      </Section>

      {/* Biens du catalogue correspondants */}
      {stats.ownerBiens.length > 0 && (
        <Section title="🏘️ Biens du catalogue correspondants — clique pour le détail">
          <div className="space-y-2">
            {stats.ownerBiens.slice(0, 5).map((b) => (
              <BienRow key={b.id} bien={b} onClick={() => onBienClick(b)} />
            ))}
          </div>
        </Section>
      )}
    </div>
  )
}

// =================== RAPPROCHEMENT ===================
function RapprochementStats({
  contact,
  onContactClick,
  onBienClick,
}: {
  contact: Contact
  onContactClick: (c: Contact) => void
  onBienClick: (b: Bien) => void
}) {
  const score = contact.scoreMatch ?? 0
  const hash = hashId(contact.id)
  const probaClosing = Math.min(95, score - 5 + (hash % 15))

  // Trouve le propriétaire du même conseiller
  const matchedProprio = useMemo(
    () =>
      CONTACTS.find(
        (c) =>
          c.type === 'proprietaire' && c.conseillerId === contact.conseillerId,
      ),
    [contact.conseillerId],
  )
  // L'acquéreur source (même conseiller)
  const sourceAcq = useMemo(
    () =>
      CONTACTS.find(
        (c) =>
          c.type === 'acquereur' && c.conseillerId === contact.conseillerId,
      ),
    [contact.conseillerId],
  )
  // Biens compatibles avec le propriétaire (ville + prix proche)
  const candidateBien = useMemo(() => {
    if (!matchedProprio) return null
    return BIENS.find(
      (b) =>
        b.city === matchedProprio.ville &&
        b.dealType === 'vente' &&
        Math.abs(b.price - (matchedProprio.prixEstime ?? 0)) <
          (matchedProprio.prixEstime ?? 0) * 0.2,
    )
  }, [matchedProprio])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard
          icon={<Heart className="h-4 w-4" />}
          label="Score du match"
          value={`${score} %`}
          subtext={score >= 85 ? 'Excellent' : score >= 70 ? 'Bon' : 'Moyen'}
          tint={score >= 85 ? 'emerald' : score >= 70 ? 'amber' : 'rose'}
        />
        <KpiCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Proba. de signature"
          value={`${probaClosing} %`}
          subtext="estimation"
          tint={probaClosing >= 75 ? 'emerald' : 'blue'}
        />
        <KpiCard
          icon={<Award className="h-4 w-4" />}
          label="Qualité du dossier"
          value={
            score >= 85 ? 'A' : score >= 75 ? 'B' : score >= 65 ? 'C' : 'D'
          }
          subtext="prêt à compromis"
          tint="violet"
        />
        <KpiCard
          icon={<MapPin className="h-4 w-4" />}
          label="Ville"
          value={contact.ville}
          tint="blue"
        />
      </div>

      {/* Match avec propriétaire (cliquable) */}
      {matchedProprio ? (
        <Section title="🤝 Les 2 contacts du match">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {sourceAcq && (
              <button
                onClick={() => onContactClick(sourceAcq)}
                className="group flex items-center gap-3 rounded-xl border border-violet-200 bg-violet-50 p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500 text-sm font-bold text-white">
                  {sourceAcq.prenom[0]}{sourceAcq.nom[0]}
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-violet-700">
                    Acquéreur
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    {sourceAcq.prenom} {sourceAcq.nom.toUpperCase()}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Budget jusqu'à {(sourceAcq.budgetMax ?? 0).toLocaleString('fr-FR')} €
                  </p>
                </div>
                <span className="text-[10px] text-violet-600 opacity-0 transition group-hover:opacity-100">
                  Voir →
                </span>
              </button>
            )}
            <button
              onClick={() => onContactClick(matchedProprio)}
              className="group flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white">
                {matchedProprio.prenom[0]}{matchedProprio.nom[0]}
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Propriétaire
                </p>
                <p className="text-sm font-bold text-slate-900">
                  {matchedProprio.prenom} {matchedProprio.nom.toUpperCase()}
                </p>
                <p className="text-[10px] text-slate-500">
                  Bien estimé à {(matchedProprio.prixEstime ?? 0).toLocaleString('fr-FR')} €
                </p>
              </div>
              <span className="text-[10px] text-emerald-600 opacity-0 transition group-hover:opacity-100">
                Voir →
              </span>
            </button>
          </div>
        </Section>
      ) : (
        <Section title="🤝 Match avec un propriétaire">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm text-slate-800">{contact.matchAvec}</p>
          </div>
        </Section>
      )}

      {/* Bien candidat à la transaction */}
      {candidateBien && (
        <Section title="🏠 Bien candidat à la transaction">
          <button
            onClick={() => onBienClick(candidateBien)}
            className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-2 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
          >
            <img
              src={`https://picsum.photos/seed/${candidateBien.imageSeed}/120/80`}
              alt=""
              className="h-14 w-20 rounded object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                {candidateBien.title}
              </p>
              <p className="text-xs text-slate-500">
                {candidateBien.city} · {candidateBien.surface} m² · {candidateBien.ref}
              </p>
            </div>
            <span className="rounded-md bg-emerald-100 px-2 py-1 text-sm font-bold text-emerald-700">
              {(candidateBien.price).toLocaleString('fr-FR')} €
            </span>
          </button>
        </Section>
      )}

      {/* Compatibilité détaillée mock */}
      <Section title="📊 Compatibilité détaillée">
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
          {(
            [
              { label: 'Budget vs prix', val: Math.min(100, score + 5) },
              { label: 'Type de bien', val: Math.min(100, score + 10) },
              { label: 'Localisation', val: Math.min(100, score + 8) },
              { label: 'Surface', val: Math.min(100, score - 5) },
              { label: 'Calendrier', val: Math.min(100, score - 10) },
            ] as { label: string; val: number }[]
          ).map((c) => (
            <div key={c.label} className="space-y-0.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">{c.label}</span>
                <span className="font-bold tabular-nums text-slate-700">
                  {Math.round(c.val)} %
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${
                    c.val >= 85
                      ? 'bg-emerald-500'
                      : c.val >= 70
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.max(0, c.val)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}

// =================== Sous-composants ===================

const TINT_BG: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  violet: 'bg-violet-100 text-violet-700',
  amber: 'bg-amber-100 text-amber-700',
  rose: 'bg-rose-100 text-rose-700',
}

function KpiCard({
  icon,
  label,
  value,
  subtext,
  tint,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  subtext?: string
  tint: string
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <div
        className={`mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-lg ${TINT_BG[tint]}`}
      >
        {icon}
      </div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="text-base font-extrabold text-slate-900 tabular-nums">
        {value}
      </p>
      {subtext && (
        <p className="mt-0.5 text-[10px] text-slate-500">{subtext}</p>
      )}
    </div>
  )
}

function DataRow({
  label,
  value,
  tone = 'slate',
}: {
  label: string
  value: string | number
  tone?: 'slate' | 'rose' | 'emerald'
}) {
  const toneClass = tone === 'rose'
    ? 'text-rose-700'
    : tone === 'emerald'
      ? 'text-emerald-700'
      : 'text-slate-900'
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2.5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className={`mt-0.5 truncate text-sm font-bold ${toneClass}`}>{value}</p>
    </div>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h3 className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
        {title}
      </h3>
      {children}
    </section>
  )
}

function EmptyMessage({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
      {children}
    </p>
  )
}

function BienRow({ bien, onClick }: { bien: Bien; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-lg border border-slate-200 bg-white p-2 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
    >
      <img
        src={`https://picsum.photos/seed/${bien.imageSeed}/120/80`}
        alt=""
        className="h-12 w-16 rounded object-cover"
        loading="lazy"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-slate-900 group-hover:text-blue-700">
          {bien.title}
        </p>
        <p className="text-[10px] text-slate-500">
          {bien.city} · {bien.surface} m² · {bien.ref}
        </p>
      </div>
      <div className="flex flex-col items-end gap-0.5">
        <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
          {fmtEur(bien.price)}
        </span>
        <span className="text-[9px] text-blue-600 opacity-0 transition group-hover:opacity-100">
          Voir le détail →
        </span>
      </div>
    </button>
  )
}

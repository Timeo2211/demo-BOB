import { useEffect, useRef, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Briefcase,
  Cake,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  Crosshair,
  Droplet,
  Flame,
  Home as HomeIcon,
  Loader2,
  MapPin,
  Search,
  Sparkles,
  Sun,
  Thermometer,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react'
import { useWeather } from '../hooks/useWeather'
import { CONTACTS, type ContactType } from '../lib/contacts'
import { BIENS, type StatusKey } from '../lib/biens'
import DailyQuote from '../components/DailyQuote'

interface Props {
  onExploitationClick: () => void
  onContactsClick: (
    filter?: ContactType | null,
    opts?: { recents?: boolean },
  ) => void
  onBiensClick: (filter?: StatusKey | null, opts?: { recents?: boolean }) => void
}

type IconTone = 'blue' | 'emerald' | 'indigo' | 'fuchsia' | 'amber'

const TONE_BG: Record<IconTone, string> = {
  blue: 'bg-blue-100 text-blue-700',
  emerald: 'bg-blue-100 text-blue-700',
  indigo: 'bg-indigo-100 text-indigo-700',
  fuchsia: 'bg-fuchsia-100 text-fuchsia-700',
  amber: 'bg-amber-100 text-amber-700',
}

const TONE_BADGE: Record<IconTone, string> = {
  blue: 'bg-blue-100 text-blue-700',
  emerald: 'bg-blue-100 text-blue-700',
  indigo: 'bg-indigo-100 text-indigo-700',
  fuchsia: 'bg-fuchsia-100 text-fuchsia-700',
  amber: 'bg-amber-100 text-amber-700',
}

const TONE_GLOW: Record<IconTone, string> = {
  blue: 'group-hover:shadow-blue-500/30',
  emerald: 'group-hover:shadow-blue-500/30',
  indigo: 'group-hover:shadow-indigo-500/30',
  fuchsia: 'group-hover:shadow-fuchsia-500/30',
  amber: 'group-hover:shadow-amber-500/30',
}


// Petit hook count-up pour les chiffres
function useCountUp(target: number, duration = 900): number {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (target <= 0) {
      setV(0)
      return
    }
    let frame = 0
    const startTime = performance.now()
    const step = (now: number) => {
      const t = Math.min((now - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setV(Math.round(target * eased))
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, duration])
  return v
}

interface MenuItem {
  label: string
  count?: number
  onClick?: () => void
}

interface MenuCardProps {
  icon: LucideIcon
  tone: IconTone
  title: string
  items: MenuItem[]
  onHeaderClick?: () => void
  totalCount?: number
}

function MenuCard({
  icon: Icon,
  tone,
  title,
  items,
  onHeaderClick,
  totalCount,
}: MenuCardProps) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${TONE_GLOW[tone]}`}
    >
      {/* Petit shape décoratif dans le coin */}
      <div
        className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-30 blur-2xl transition-all duration-500 group-hover:scale-150 group-hover:opacity-60 ${TONE_BG[tone]}`}
      />

      <button
        className="relative flex w-full items-center justify-between text-left"
        onClick={onHeaderClick}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 ${TONE_BG[tone]}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {totalCount !== undefined && (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${TONE_BADGE[tone]}`}
            >
              {totalCount}
            </span>
          )}
          <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" />
        </div>
      </button>

      <div className="relative mt-3 space-y-1 border-t border-slate-100 pt-2">
        {items.map((item) => (
          <button
            key={item.label}
            onClick={item.onClick}
            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
          >
            <span>{item.label}</span>
            <div className="flex items-center gap-2">
              {item.count !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${TONE_BADGE[tone]}`}
                >
                  {item.count}
                </span>
              )}
              <ChevronRight className="h-4 w-4 text-slate-300" />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function HomePage({
  onExploitationClick,
  onContactsClick,
  onBiensClick,
}: Props) {
  // ===== Météo =====
  const {
    weather,
    loading: weatherLoading,
    error: weatherError,
    retry: retryWeather,
    setCity: setWeatherCity,
    useMyPosition,
  } = useWeather()
  const [cityInput, setCityInput] = useState('')
  const [cityPopoverOpen, setCityPopoverOpen] = useState(false)
  const cityPopoverRef = useRef<HTMLDivElement | null>(null)

  // Fermer le popover si on clique en dehors
  useEffect(() => {
    if (!cityPopoverOpen) return
    const onClickOutside = (e: MouseEvent) => {
      if (
        cityPopoverRef.current &&
        !cityPopoverRef.current.contains(e.target as Node)
      ) {
        setCityPopoverOpen(false)
      }
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCityPopoverOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onClickOutside)
      document.removeEventListener('keydown', onEsc)
    }
  }, [cityPopoverOpen])

  const submitCity = (name: string) => {
    if (!name.trim()) return
    setWeatherCity(name.trim())
    setCityInput('')
    setCityPopoverOpen(false)
  }

  const SUGGESTED_CITIES = [
    'Saint-Nicolas-lez-Arras',
    'Arras',
    'Lille',
    'Paris',
    'Lyon',
    'Marseille',
  ]
  const w = weather ?? {
    temp: 0,
    tempMin: 0,
    tempMax: 0,
    humidity: 0,
    description: weatherLoading ? 'Chargement…' : '—',
    icon: Sun,
    iconColor: 'text-slate-300',
    city: weatherLoading ? 'Saint-Nicolas-lez-Arras' : '—',
  }
  const WIcon = w.icon
  const animatedTemp = useCountUp(w.temp, 700)

  // ===== Compteurs Contacts =====
  const nbAcquereurs = CONTACTS.filter((c) => c.type === 'acquereur').length
  const nbProprietaires = CONTACTS.filter((c) => c.type === 'proprietaire')
    .length
  const nbRapprochements = CONTACTS.filter((c) => c.type === 'rapprochement')
    .length
  const nbContactsTotal = CONTACTS.length

  // ===== Compteurs Biens =====
  const nbBiensTotal = BIENS.length
  const nbMandatsSignes = BIENS.filter((b) => b.status === 'mandat-signe').length
  const nbEstimations = BIENS.filter((b) => b.status === 'compromis-en-cours').length

  // ===== Données du Podium calculées depuis BIENS + CONTACTS =====
  // EXPLOITATION
  const nbCompromisBiens = BIENS.filter(
    (b) => b.status === 'compromis-en-cours' || b.status === 'compromis-valide',
  )
  const nbCompromis = nbCompromisBiens.length
  const nbMandatsExclusifs = BIENS.filter(
    (b) => b.status === 'mandat-signe' && b.tags?.includes('Exclusif'),
  ).length
  const nbOxycom = BIENS.filter((b) => b.tags?.includes('Oxycom')).length
  const pctOxycom =
    nbMandatsSignes > 0 ? Math.round((nbOxycom / nbMandatsSignes) * 100) : 0

  // Visites & offres depuis BIENS
  const totalVisites = BIENS.reduce((s, b) => s + b.visits, 0)
  const nbOffres = BIENS.filter((b) => b.status === 'compromis-en-cours').length

  const exploitationStats = [
    { k: 'ESTI', v: nbProprietaires }, // estimations = nb de propriétaires
    { k: 'RMT', v: nbMandatsSignes }, // rentrées mandats
    { k: 'TRANSFO', v: nbCompromis }, // transformations en compromis
    { k: 'RMS', v: nbMandatsExclusifs }, // mandats exclusifs signés
    { k: 'OXY', v: nbOxycom }, // biens avec service Oxycom
    { k: '% OXY', v: pctOxycom }, // % Oxycom / mandats signés
    { k: 'ACQS', v: nbAcquereurs }, // nombre d'acquéreurs
    { k: 'VISITES', v: totalVisites }, // total des visites
    { k: 'OFFRES', v: nbOffres }, // offres en cours
  ]

  // AFFAIRES — montants en € (commission estimée)
  const COMM_VENTE = 0.05 // 5 % du prix de vente
  const caCompromis = nbCompromisBiens.reduce((s, b) => s + b.price, 0) * COMM_VENTE
  const locationsBiens = BIENS.filter((b) => b.dealType === 'location')
  const nbBails = locationsBiens.length
  const caBail = locationsBiens.reduce((s, b) => s + b.price, 0) // 1 mois de loyer
  const gestionBiens = BIENS.filter((b) => b.tags?.includes('Gestion'))
  const nbGestion = gestionBiens.length
  const travauxBiens = BIENS.filter((b) => b.tags?.includes('Oxyrenov'))
  const nbTravaux = travauxBiens.length
  const caTravaux = travauxBiens.reduce((s, b) => s + b.price, 0) * 0.08 // 8 %

  // Paires activité + CA regroupées visuellement
  const caGestion = gestionBiens.reduce((s, b) => s + b.price, 0) * 0.10 // 10 % pour la gestion
  const affairesPairs: { label: string; count: number; ca: number }[] = [
    { label: 'COMPROMIS', count: nbCompromis, ca: caCompromis },
    { label: 'BAIL', count: nbBails, ca: caBail },
    { label: 'GESTION', count: nbGestion, ca: caGestion },
    { label: 'TRAVAUX', count: nbTravaux, ca: caTravaux },
  ]
  const totalCA = affairesPairs.reduce((sum, p) => sum + p.ca, 0)

  // CA ANNUEL : projection sur l'année (Total CA × 12 mois, mock simple)
  const caTotalAnnuel = totalCA * 12
  const caAnnuel = {
    total: caTotalAnnuel,
    enregistre: caTotalAnnuel * 0.7, // 70 % enregistré
    encaisse: caTotalAnnuel * 0.5, // 50 % encaissé
  }
  // Montants en € avec séparateur d'espace et centimes (fr-FR)
  const fmtEur = (n: number): string =>
    n.toLocaleString('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  // ===== Date du jour (affichée dans la météo + l'anniversaire) =====
  const todayShort = new Date().toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  })

  // Animation count-up pour les compteurs de menu
  const animatedContacts = useCountUp(nbContactsTotal)

  return (
    <div className="relative min-h-full overflow-hidden bg-slate-50 p-6">
      {/* Blobs décoratifs en arrière-plan */}
      <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-amber-200/40 blur-3xl" />

      {/* Citation du jour (fortune cookie) */}
      <DailyQuote />

      {/* Row 1 : Météo + Podium */}
      <div className="relative mb-4 grid grid-cols-1 gap-4 lg:grid-cols-4">
        {/* ===== Carte météo + anniversaire ===== */}
        <div className="animate-pop rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          {/* Date du jour */}
          <div className="mb-3 flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 w-fit">
            <Calendar className="h-3 w-3 text-blue-600" />
            {todayShort}
          </div>

          <div className="flex items-start justify-between">
            <div
              className={`relative ${w.iconColor === 'text-amber-400' ? 'animate-glow rounded-full p-1' : ''}`}
            >
              <WIcon className={`h-14 w-14 ${w.iconColor} animate-float`} />
            </div>
            <div className="text-right">
              <p className="text-5xl font-extrabold tabular-nums text-slate-900">
                {animatedTemp}
                <span className="align-top text-xl">°C</span>
              </p>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {w.description}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-600">
            <span className="flex items-center gap-1 rounded-full bg-white/70 px-2 py-0.5 backdrop-blur">
              <Thermometer className="h-3 w-3 text-rose-500" />
              {w.tempMax}° / {w.tempMin}°
            </span>
            <span className="flex items-center gap-1 rounded-full bg-white/70 px-2 py-0.5 backdrop-blur">
              <Droplet className="h-3 w-3 text-blue-500" />
              {w.humidity}%
            </span>
          </div>
          {/* Ville cliquable qui ouvre un popover */}
          <div className="relative mt-1" ref={cityPopoverRef}>
            <button
              onClick={() => setCityPopoverOpen((v) => !v)}
              className="group flex items-center gap-1.5 rounded-full bg-white/80 px-2 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80 backdrop-blur transition hover:bg-white hover:ring-blue-300"
              title="Changer de ville"
            >
              <MapPin className="h-3.5 w-3.5 text-blue-600" />
              {w.city}
              {weatherLoading ? (
                <Loader2 className="h-3 w-3 animate-spin text-slate-300" />
              ) : (
                <ChevronDown
                  className={`h-3 w-3 text-slate-400 transition-transform ${
                    cityPopoverOpen ? 'rotate-180' : ''
                  }`}
                />
              )}
            </button>

            {/* Popover */}
            {cityPopoverOpen && (
              <div className="absolute left-0 top-full z-30 mt-2 w-64 animate-pop rounded-xl border border-slate-200 bg-white p-3 shadow-xl ring-1 ring-slate-900/5">
                {/* Champ recherche */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    submitCity(cityInput)
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 focus-within:border-blue-500 focus-within:bg-white"
                >
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    autoFocus
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder="Saisir une ville…"
                    className="flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    disabled={!cityInput.trim()}
                    className="rounded bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white transition hover:bg-blue-700 disabled:opacity-30"
                  >
                    OK
                  </button>
                </form>

                {/* Géolocalisation */}
                <button
                  onClick={() => {
                    useMyPosition()
                    setCityPopoverOpen(false)
                  }}
                  className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  <Crosshair className="h-3.5 w-3.5 text-blue-600" />
                  Utiliser ma position actuelle
                </button>

                {/* Séparateur */}
                <div className="my-2 border-t border-slate-100" />

                {/* Suggestions rapides */}
                <p className="px-2 pb-1 text-[9px] font-bold uppercase tracking-widest text-slate-400">
                  Suggestions
                </p>
                <div className="flex flex-wrap gap-1">
                  {SUGGESTED_CITIES.map((c) => (
                    <button
                      key={c}
                      onClick={() => submitCity(c)}
                      className={`rounded-full px-2 py-1 text-[10px] font-medium transition ${
                        c === w.city
                          ? 'bg-blue-100 text-blue-700 ring-1 ring-blue-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {weatherError && (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-amber-50 px-2 py-1.5 text-[10px] text-amber-800">
              <span>⚠️ {weatherError}</span>
              <button
                onClick={retryWeather}
                className="rounded bg-amber-600 px-2 py-0.5 text-[9px] font-bold text-white transition hover:bg-amber-700"
              >
                Réessayer
              </button>
            </div>
          )}

          {/* Séparateur */}
          <div className="my-4 border-t border-slate-200/80" />

          {/* Anniversaire avec sparkles */}
          <div className="group relative">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-rose-600">
              <Cake className="h-4 w-4 animate-bounce" />
              Anniversaire du jour
              <Sparkles className="h-3 w-3 animate-sparkle text-amber-400" />
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500 text-lg shadow-md">
                  🎂
                </div>
                <Sparkles className="absolute -right-1 -top-1 h-3 w-3 animate-sparkle text-amber-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Camille Dubois
                </p>
                <button className="text-xs font-medium text-blue-700 hover:underline">
                  🎉 Souhaiter son anniversaire
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ===== Podium juin ===== */}
        <div
          className="animate-pop rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 lg:col-span-3"
          style={{ animationDelay: '80ms' }}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold uppercase tracking-wide text-slate-700">
                  Mon Podium — Juin
                </h2>
                <p className="text-[10px] text-slate-500">
                  Performance commerciale du mois
                </p>
              </div>
            </div>
            <span className="hidden items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 md:flex">
              <Flame className="h-3 w-3" />
              Streak : 12 jours
            </span>
          </div>

          {/* Exploitation */}
          <div className="mb-4">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
              <Zap className="h-3 w-3" /> Exploitation
            </p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-9">
              {exploitationStats.map((s) => (
                <div
                  key={s.k}
                  className="rounded-xl bg-blue-50 p-2 text-center ring-1 ring-blue-100/60 transition hover:scale-105 hover:ring-blue-300"
                >
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    {s.k}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-blue-700">
                    {s.v}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Affaires */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Briefcase className="h-3.5 w-3.5 text-blue-700" />
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Affaires
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {affairesPairs.map((p) => (
                <div
                  key={p.label}
                  className="flex overflow-hidden rounded-xl ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Compteur activité (gauche) */}
                  <div className="flex flex-1 flex-col justify-center bg-blue-50 p-2 text-center">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                      {p.label}
                    </p>
                    <p className="mt-0.5 text-2xl font-extrabold tabular-nums text-blue-700">
                      {p.count}
                    </p>
                  </div>
                  {/* CA (droite) */}
                  <div className="flex flex-1 flex-col justify-center bg-emerald-50 p-2 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">
                      CA
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold tabular-nums text-emerald-700">
                      {fmtEur(p.ca)}
                    </p>
                  </div>
                </div>
              ))}
              {/* Total CA — occupe la 5e cellule sur grand écran */}
              <div className="flex flex-col justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 p-2 text-center text-white shadow-lg shadow-blue-500/30">
                <p className="text-[10px] font-bold uppercase tracking-wider">
                  Total CA
                </p>
                <p className="mt-0.5 text-base font-extrabold tabular-nums">
                  {fmtEur(totalCA)}
                </p>
              </div>
            </div>
          </div>

          {/* Mon CA Annuel */}
          <div className="mt-4">
            <div className="mb-3 flex items-center gap-2">
              <TrendingUp className="h-3.5 w-3.5 text-blue-700" />
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Mon CA Annuel
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                onClick={onExploitationClick}
                className="rounded-xl bg-blue-50 p-2 text-center ring-1 ring-blue-100/60 transition hover:scale-105 hover:ring-blue-300"
                title="Voir le détail du CA annuel"
              >
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Total annuel
                </p>
                <p className="mt-1 text-lg font-extrabold tabular-nums text-blue-700">
                  {fmtEur(caAnnuel.total)}
                </p>
              </button>
              <div className="rounded-xl bg-blue-50 p-2 text-center ring-1 ring-blue-100/60 transition hover:scale-105 hover:ring-blue-300">
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Enregistré
                </p>
                <p className="mt-1 text-lg font-extrabold tabular-nums text-blue-700">
                  {fmtEur(caAnnuel.enregistre)}
                </p>
              </div>
              <div className="rounded-xl bg-blue-50 p-2 text-center ring-1 ring-blue-100/60 transition hover:scale-105 hover:ring-blue-300">
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Encaissé
                </p>
                <p className="mt-1 text-lg font-extrabold tabular-nums text-blue-700">
                  {fmtEur(caAnnuel.encaisse)}
                </p>
              </div>
            </div>
          </div>

          {/* Location / Gestion */}
          <div className="mt-4">
            <div className="mb-3 flex items-center gap-2">
              <HomeIcon className="h-3.5 w-3.5 text-blue-700" />
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Location / Gestion
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { k: 'RM LOCATION', v: nbBails },
                { k: 'RM GESTION', v: nbGestion },
                { k: 'LOCATAIRES', v: Math.round(nbAcquereurs * 0.35) },
                { k: 'VISITES', v: Math.round(totalVisites * 0.2) },
              ].map((s) => (
                <div
                  key={s.k}
                  className="rounded-xl bg-blue-50 p-2 text-center ring-1 ring-blue-100/60 transition hover:scale-105 hover:ring-blue-300"
                >
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    {s.k}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-blue-700">
                    {s.v}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2 : 4 menus */}
      <div className="relative mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MenuCard
          icon={Users}
          tone="blue"
          title="Mes Contacts"
          totalCount={animatedContacts}
          onHeaderClick={() => onContactsClick(null)}
          items={[
            {
              label: 'Locataires',
              count: nbAcquereurs,
              onClick: () => onContactsClick('acquereur'),
            },
            {
              label: 'Bailleurs',
              count: nbProprietaires,
              onClick: () => onContactsClick('proprietaire'),
            },
            {
              label: 'Rapprochements',
              count: nbRapprochements,
              onClick: () => onContactsClick('rapprochement'),
            },
          ]}
        />
        <MenuCard
          icon={HomeIcon}
          tone="indigo"
          title="Mes Biens"
          totalCount={nbBiensTotal}
          onHeaderClick={() => onBiensClick(null)}
          items={[
            { label: 'Mandat de gestion', count: nbMandatsSignes, onClick: () => onBiensClick('mandat-signe') },
            { label: 'Mandat de location en cours', count: nbEstimations, onClick: () => onBiensClick('compromis-en-cours') },
          ]}
        />
        <MenuCard
          icon={Briefcase}
          tone="fuchsia"
          title="Mes Locations"
          totalCount={nbBails + Math.max(1, Math.round(nbBails * 0.15))}
          items={[
            { label: 'Location en cours', count: nbBails },
            {
              label: 'Préavis de sortie · échéance',
              count: Math.max(1, Math.round(nbBails * 0.15)),
            },
          ]}
        />
        <MenuCard
          icon={TrendingUp}
          tone="amber"
          title="Mon Activité"
          items={[
            { label: 'Exploitation', onClick: onExploitationClick },
            { label: 'CA' },
          ]}
        />
      </div>

      {/* Row 3 : consultations + agenda */}
      <div className="relative grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Consultations */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 transition hover:shadow-md">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 text-white shadow-md">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
                Mes dernières consultations
              </h3>
              <p className="text-[10px] text-slate-500">
                Historique de navigation
              </p>
            </div>
          </div>
          <div className="space-y-1">
            {[
              {
                label: 'Derniers contacts',
                Icon: Users,
                onClick: () => onContactsClick(null, { recents: true }),
                count: 15,
              },
              {
                label: 'Derniers biens',
                Icon: HomeIcon,
                onClick: () => onBiensClick(null, { recents: true }),
                count: 15,
              },
              {
                label: 'Dernières affaires',
                Icon: Briefcase,
                onClick: undefined,
                count: 9,
              },
            ].map(({ label, Icon, onClick, count }) => (
              <button
                key={label}
                onClick={onClick}
                className="group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-blue-600 transition group-hover:scale-110" />
                  {label}
                </span>
                <span className="flex items-center gap-2">
                  <span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-blue-700">
                    {count}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Agenda */}
        <div className="relative overflow-hidden rounded-2xl bg-blue-600 p-5 text-white shadow-lg shadow-blue-500/30">
          {/* shape déco */}
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

          <div className="relative">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide">
                  Mes actions commerciales
                </h3>
                <p className="text-[10px] text-blue-100">
                  Mon agenda du jour
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2 backdrop-blur"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <span className="text-sm italic text-blue-100/80">
                    Aucune action planifiée…
                  </span>
                </div>
              ))}
            </div>

            <button className="mt-4 flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-blue-700 shadow-md transition hover:scale-105 hover:bg-blue-50">
              Voir mon agenda
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Hint contextuel */}
      <p className="relative mt-6 text-center text-[11px] text-slate-400">
        💡 Clique sur <strong>Exploitation</strong> dans la carte « Mon
        Activité » pour accéder au tableau de bord complet.
      </p>
    </div>
  )
}

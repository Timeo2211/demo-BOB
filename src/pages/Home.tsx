import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Bell,
  Briefcase,
  Cake,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  Droplet,
  Home as HomeIcon,
  Loader2,
  MapPin,
  Search,
  Sun,
  Thermometer,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { useWeather } from '../hooks/useWeather'
import { CONTACTS, type ContactType } from '../lib/contacts'

interface Props {
  onExploitationClick: () => void
  onContactsClick: (filter?: ContactType | null) => void
}

type IconTone = 'emerald' | 'indigo' | 'fuchsia' | 'amber'

const TONE_BG: Record<IconTone, string> = {
  emerald: 'bg-emerald-100 text-emerald-700',
  indigo: 'bg-indigo-100 text-indigo-700',
  fuchsia: 'bg-fuchsia-100 text-fuchsia-700',
  amber: 'bg-amber-100 text-amber-700',
}

interface MenuItem {
  label: string
  count?: number
  onClick?: () => void
}

const TONE_BADGE: Record<IconTone, string> = {
  emerald: 'bg-emerald-100 text-emerald-700',
  indigo: 'bg-indigo-100 text-indigo-700',
  fuchsia: 'bg-fuchsia-100 text-fuchsia-700',
  amber: 'bg-amber-100 text-amber-700',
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
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
      <button
        className="flex w-full items-center justify-between text-left"
        onClick={onHeaderClick}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${TONE_BG[tone]}`}
          >
            <Icon className="h-4 w-4" />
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
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </div>
      </button>
      <div className="mt-3 space-y-1 border-t border-slate-100 pt-2">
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
}: Props) {
  // Compteurs réels de la base contacts
  const nbAcquereurs = CONTACTS.filter((c) => c.type === 'acquereur').length
  const nbProprietaires = CONTACTS.filter((c) => c.type === 'proprietaire').length
  const nbRapprochements = CONTACTS.filter((c) => c.type === 'rapprochement').length
  const nbContactsTotal = CONTACTS.length
  // Météo par défaut : Saint-Nicolas-lez-Arras. L'utilisateur peut changer
  // via le champ "Saisir une ville" ou activer sa géoloc explicitement.
  const {
    weather,
    loading: weatherLoading,
    error: weatherError,
    setCity: setWeatherCity,
    useMyPosition,
  } = useWeather()
  const [cityInput, setCityInput] = useState('')
  const handleCitySubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (cityInput.trim()) {
      setWeatherCity(cityInput.trim())
    }
  }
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

  return (
    <div className="min-h-full bg-slate-100/70 p-6">
      {/* Top bar */}
      <div className="mb-4 flex items-center justify-end gap-4">
        <button className="rounded-full p-2 text-slate-500 transition hover:bg-white">
          <Bell className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
            MP
          </div>
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </div>
      </div>

      {/* Row 1 : Météo + Podium */}
      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-4">
        {/* Carte météo + anniversaire */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          <div className="flex items-start justify-between">
            <WIcon className={`h-12 w-12 ${w.iconColor}`} />
            <div className="text-right">
              <p className="text-4xl font-bold tabular-nums text-slate-900">
                {w.temp}
                <span className="align-top text-xl">°C</span>
              </p>
              <p className="text-sm text-slate-500">{w.description}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3 text-xs text-slate-600">
            <span className="flex items-center gap-1">
              <Thermometer className="h-3.5 w-3.5" /> {w.tempMax}° / {w.tempMin}°
            </span>
            <span className="flex items-center gap-1">
              <Droplet className="h-3.5 w-3.5" /> {w.humidity}%
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-xs text-slate-600">
            <MapPin className="h-3.5 w-3.5" />
            {w.city}
            {weatherLoading && (
              <Loader2 className="ml-1 h-3 w-3 animate-spin text-slate-300" />
            )}
          </div>
          {weatherError && (
            <div className="mt-2 rounded-lg bg-amber-50 px-2 py-1.5 text-[10px] text-amber-800">
              ⚠️ {weatherError}
            </div>
          )}
          {/* Champ de changement de ville (toujours dispo) */}
          <form
            onSubmit={handleCitySubmit}
            className="mt-2 flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1 focus-within:border-emerald-500"
          >
            <Search className="h-3 w-3 text-slate-400" />
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Changer de ville…"
              className="flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!cityInput.trim()}
              className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white disabled:opacity-30"
            >
              OK
            </button>
          </form>
          <button
            onClick={useMyPosition}
            className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-500 hover:text-emerald-700"
          >
            <MapPin className="h-3 w-3" /> Utiliser ma position actuelle
          </button>

          {/* Séparateur */}
          <div className="my-4 border-t border-slate-100" />

          {/* Anniversaire */}
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-rose-600">
            <Cake className="h-4 w-4" />
            Anniversaire du jour
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Camille Dubois
              </p>
              <button className="text-xs text-emerald-700 hover:underline">
                Souhaiter son anniversaire
              </button>
            </div>
          </div>
        </div>

        {/* Podium juin */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 lg:col-span-3">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <TrendingUp className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold uppercase tracking-wide text-slate-700">
              Mon Podium – Juin
            </h2>
          </div>

          {/* Exploitation */}
          <div className="mb-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-700">
              Exploitation
            </p>
            <div className="grid grid-cols-7 gap-2">
              {[
                'ESTI',
                'RMT',
                'TRANSFO',
                'RMS',
                'OXY',
                '% OXY',
                'ACQS',
              ].map((k) => (
                <div key={k} className="text-center">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    {k}
                  </p>
                  <p className="mt-1 text-3xl font-bold text-emerald-700 tabular-nums">
                    0
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Affaires */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-emerald-700" />
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Affaires
              </p>
            </div>
            <div className="grid grid-cols-8 gap-2">
              {['COMPROMIS', 'CA', 'BAIL', 'CA', 'GESTION', 'TRAVAUX', 'CA'].map(
                (k, i) => (
                  <div key={`${k}-${i}`} className="text-center">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                      {k}
                    </p>
                    <p className="mt-1 text-3xl font-bold text-emerald-700 tabular-nums">
                      0
                    </p>
                  </div>
                ),
              )}
              <div className="rounded-xl bg-emerald-50 p-2 text-center ring-1 ring-emerald-200/60">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Total CA
                </p>
                <p className="mt-1 text-3xl font-bold text-emerald-700 tabular-nums">
                  0
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2 : 4 menus */}
      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MenuCard
          icon={Users}
          tone="emerald"
          title="Mes Contacts"
          totalCount={nbContactsTotal}
          onHeaderClick={() => onContactsClick(null)}
          items={[
            { label: 'Acquéreurs', count: nbAcquereurs, onClick: () => onContactsClick('acquereur') },
            { label: 'Propriétaires', count: nbProprietaires, onClick: () => onContactsClick('proprietaire') },
            { label: 'Rapprochements', count: nbRapprochements, onClick: () => onContactsClick('rapprochement') },
          ]}
        />
        <MenuCard
          icon={HomeIcon}
          tone="indigo"
          title="Mes Biens"
          totalCount={23}
          items={[
            { label: 'Transaction', count: 12 },
            { label: 'Location / gestion', count: 8 },
            { label: 'Mes signatures en cours', count: 3 },
          ]}
        />
        <MenuCard
          icon={Briefcase}
          tone="fuchsia"
          title="Mes Affaires"
          totalCount={9}
          items={[
            { label: 'Transaction', count: 5 },
            { label: 'Location / gestion', count: 4 },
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
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Consultations */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <Clock className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
              Mes dernières consultations
            </h3>
          </div>
          <div className="space-y-1">
            {[
              { label: 'Derniers contacts', Icon: Users, onClick: () => onContactsClick(null) },
              { label: 'Derniers biens', Icon: HomeIcon, onClick: undefined },
              { label: 'Dernières affaires', Icon: Briefcase, onClick: undefined },
            ].map(({ label, Icon, onClick }) => (
              <button
                key={label}
                onClick={onClick}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-emerald-700" />
                  {label}
                </span>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </button>
            ))}
          </div>
        </div>

        {/* Agenda */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <Calendar className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
              Mes actions commerciales – Mon agenda
            </h3>
          </div>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center gap-3 border-b border-slate-100 py-2 last:border-0"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <Calendar className="h-4 w-4" />
                </div>
                <span className="text-sm text-slate-400">—</span>
              </div>
            ))}
          </div>
          <button className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700">
            Voir mon agenda
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Hint contextuel */}
      <p className="mt-4 text-center text-[11px] text-slate-400">
        Clique sur <strong>Exploitation</strong> dans la carte « Mon Activité »
        pour accéder au tableau de bord complet.
        <Wallet className="ml-1 inline h-3 w-3" />
      </p>
    </div>
  )
}

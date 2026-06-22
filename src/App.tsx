import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import Biens from './pages/Biens'
import Contacts from './pages/Contacts'
import Dashboard from './pages/Dashboard'
import Home from './pages/Home'
import Reporting from './pages/Reporting'
import type { ContactType } from './lib/contacts'
import type { StatusKey } from './lib/biens'

type PageKey = 'home' | 'dashboard' | 'reporting' | 'contacts' | 'biens'

export default function App() {
  const [page, setPage] = useState<PageKey>('home')
  const [contactsFilter, setContactsFilter] = useState<ContactType | null>(null)
  const [contactsRecents, setContactsRecents] = useState(false)
  const [biensFilter, setBiensFilter] = useState<StatusKey | null>(null)
  const [biensRecents, setBiensRecents] = useState(false)

  const goToContacts = (
    filter: ContactType | null = null,
    opts?: { recents?: boolean },
  ) => {
    setContactsFilter(filter)
    setContactsRecents(opts?.recents ?? false)
    setPage('contacts')
  }

  const goToBiens = (
    filter: StatusKey | null = null,
    opts?: { recents?: boolean },
  ) => {
    setBiensFilter(filter)
    setBiensRecents(opts?.recents ?? false)
    setPage('biens')
  }

  const renderPage = () => {
    switch (page) {
      case 'home':
        return (
          <Home
            onExploitationClick={() => setPage('dashboard')}
            onContactsClick={goToContacts}
            onBiensClick={goToBiens}
          />
        )
      case 'dashboard':
        return <Dashboard />
      case 'reporting':
        return <Reporting />
      case 'contacts':
        return <Contacts initialFilter={contactsFilter} recents={contactsRecents} />
      case 'biens':
        return <Biens initialStatusFilter={biensFilter} recents={biensRecents} />
    }
  }

  return (
    <div className="relative h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40">
      {/* Bouton retour Accueil flottant (sauf sur la page Accueil) */}
      {page !== 'home' && (
        <button
          onClick={() => setPage('home')}
          className="absolute left-4 top-4 z-50 flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-md ring-1 ring-slate-900/5 transition hover:bg-slate-50 hover:shadow-lg"
          title="Retour à l'accueil"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Accueil
        </button>
      )}

      <main className="h-full overflow-y-auto">{renderPage()}</main>
    </div>
  )
}

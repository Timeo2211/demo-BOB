import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import Biens from './pages/Biens'
import Contacts from './pages/Contacts'
import Dashboard from './pages/Dashboard'
import Home from './pages/Home'
import type { ContactType } from './lib/contacts'
import type { StatusKey } from './lib/biens'

type PageKey = 'home' | 'dashboard' | 'contacts' | 'biens'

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
      case 'contacts':
        return <Contacts initialFilter={contactsFilter} recents={contactsRecents} />
      case 'biens':
        return <Biens initialStatusFilter={biensFilter} recents={biensRecents} />
      default:
        return null
    }
  }

  return (
    <div className="relative h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40">
      <main className="flex h-full flex-col overflow-y-auto">
        {/* Barre haute avec bouton retour Accueil (sauf sur la page Accueil) */}
        {page !== 'home' && (
          <div className="sticky top-0 z-40 flex items-center border-b border-slate-200 bg-white/80 px-4 py-2.5 backdrop-blur-sm">
            <button
              onClick={() => setPage('home')}
              className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
              title="Retour à l'accueil"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Accueil
            </button>
          </div>
        )}
        <div className="flex-1">{renderPage()}</div>
      </main>
    </div>
  )
}

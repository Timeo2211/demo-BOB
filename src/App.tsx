import { useState } from 'react'
import Sidebar, { type PageKey } from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Reporting from './pages/Reporting'

export default function App() {
  const [page, setPage] = useState<PageKey>('dashboard')

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40">
      <Sidebar currentPage={page} onPageChange={setPage} />
      <main className="flex-1 overflow-y-auto">
        {page === 'dashboard' ? <Dashboard /> : <Reporting />}
      </main>
    </div>
  )
}

import {
  BarChart3,
  House,
  LayoutDashboard,
  Settings,
  Sparkles,
} from 'lucide-react'

export type PageKey = 'home' | 'dashboard' | 'reporting'

const navItems: { key: PageKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'home', label: 'Accueil', icon: House },
  { key: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { key: 'reporting', label: 'Reporting', icon: BarChart3 },
]

interface Props {
  currentPage: PageKey
  onPageChange: (page: PageKey) => void
}

export default function Sidebar({ currentPage, onPageChange }: Props) {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200/70 bg-slate-950 text-slate-100">
      {/* Brand */}
      <div className="flex h-20 items-center gap-3 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 shadow-lg shadow-indigo-500/30">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-lg font-bold leading-none">Bob</p>
          <p className="text-[11px] uppercase tracking-widest text-slate-400">
            Immobilier
          </p>
        </div>
      </div>

      <div className="px-3 pb-2 pt-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
        Espace
      </div>

      <nav className="flex-1 space-y-0.5 px-3">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = currentPage === item.key
          return (
            <button
              key={item.key}
              onClick={() => onPageChange(item.key)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all ${
                active
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`}
              />
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="border-t border-slate-800/80 px-3 py-3">
        <a
          href="#"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition-all hover:bg-slate-800/60 hover:text-slate-100"
        >
          <Settings className="h-4 w-4" />
          Paramètres
        </a>
        <p className="mt-3 px-3 text-[10px] uppercase tracking-widest text-slate-600">
          v0.3 · projet de test
        </p>
      </div>
    </aside>
  )
}

import { NavLink, useLocation } from 'react-router-dom'
import {
  BarChart2,
  BrainCircuit,
  CalendarDays,
  FlaskConical,
  Home,
  Info,
  LineChart,
  TrendingUp,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const nav = [
  { to: '/', icon: Home, label: 'Beranda' },
  { to: '/stock', icon: TrendingUp, label: 'Data Saham' },
  { to: '/pipeline', icon: FlaskConical, label: 'Alur Model' },
  { to: '/results', icon: BarChart2, label: 'Hasil Prediksi' },
  { to: '/forecast', icon: CalendarDays, label: 'Prediksi 2026' },
  { to: '/theory', icon: BrainCircuit, label: 'Teori LSTM' },
  { to: '/about', icon: Info, label: 'Tentang' },
]

export function Sidebar() {
  const { pathname } = useLocation()

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-60 border-r border-border bg-card flex flex-col">
      {/* Brand */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center glow-blue">
          <LineChart className="w-4 h-4 text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground leading-tight">SIDO LSTM</p>
          <p className="text-[10px] text-muted-foreground leading-tight">SRI-KEHATI Prediction</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all',
                isActive
                  ? 'bg-primary/15 text-primary font-medium glow-blue'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <div className="rounded-md bg-muted/60 p-3">
          <p className="text-[10px] text-muted-foreground font-mono">
            SIDO.JK · Indeks SRI-KEHATI
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            © 2026 Suci Aini Aritonang
          </p>
        </div>
      </div>
    </aside>
  )
}

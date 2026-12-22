import { BookOpen, CalendarDays, MessageCircle, Sprout } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { HeaderSprig } from './illustrations'

const TABS = [
  { to: '/', label: 'Полка', icon: Sprout, end: true },
  { to: '/today', label: 'Сегодня', icon: CalendarDays, end: false },
  { to: '/guide', label: 'Справочник', icon: BookOpen, end: false },
  { to: '/chat', label: 'Чат', icon: MessageCircle, end: false },
]

const TITLES: Record<string, string> = {
  '/': 'Полка',
  '/today': 'Сегодня',
  '/guide': 'Справочник',
  '/chat': 'Чат',
}

export function Layout() {
  const location = useLocation()
  const hideChrome = location.pathname.startsWith('/plants')
  const title =
    TITLES[location.pathname] ??
    (location.pathname.startsWith('/guide/') ? 'Справочник' : 'Растюхи')

  return (
    <div className="min-h-dvh bg-bg text-ink">
      {!hideChrome && (
        <header className="safe-top sticky top-0 z-20 bg-bg/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-lg items-end justify-between px-4 pb-3">
            <div>
              <p className="text-xs tracking-[0.18em] text-muted uppercase">Растюхи</p>
              <h1 className="text-[28px] leading-tight font-semibold">{title}</h1>
            </div>
            <HeaderSprig className="mb-1 h-10 w-20" />
          </div>
        </header>
      )}

      <main className={hideChrome ? '' : 'tabbar-pad'}>
        <Outlet />
      </main>

      {!hideChrome && (
        <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 px-3 pb-2">
          <div className="mx-auto grid max-w-lg grid-cols-4 rounded-[28px] bg-card/95 p-1.5 shadow-[var(--shadow-soft)] backdrop-blur-md">
            {TABS.map((tab) => {
              const Icon = tab.icon
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  end={tab.end}
                  className={({ isActive }) =>
                    `pressable flex flex-col items-center gap-1 rounded-[22px] px-2 py-2 text-[11px] ${
                      isActive ? 'bg-chip text-primary' : 'text-muted'
                    }`
                  }
                >
                  <Icon size={20} strokeWidth={1.8} />
                  {tab.label}
                </NavLink>
              )
            })}
          </div>
        </nav>
      )}
    </div>
  )
}

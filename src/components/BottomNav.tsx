import { NavLink } from 'react-router-dom'
import { BookOpen, GraduationCap, Home, Languages, User } from 'lucide-react'
import { useT } from '../i18n/useT'

const items = [
  { to: '/', icon: Home, key: 'navHome' as const },
  { to: '/translate', icon: Languages, key: 'navTranslate' as const },
  { to: '/learn', icon: GraduationCap, key: 'navLearn' as const },
  { to: '/library', icon: BookOpen, key: 'navLibrary' as const },
  { to: '/profile', icon: User, key: 'navProfile' as const },
]

export default function BottomNav() {
  const t = useT()
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-gray-100 bg-white/95 backdrop-blur dark:border-gray-800 dark:bg-[#141824]/95">
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 pt-1.5">
        {items.map(({ to, icon: Icon, key }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex min-w-16 flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium transition ${
                isActive
                  ? 'text-primary'
                  : 'text-ink-secondary hover:text-ink dark:text-gray-400 dark:hover:text-gray-200'
              }`
            }
          >
            <Icon size={22} strokeWidth={1.8} />
            <span>{t(key)}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

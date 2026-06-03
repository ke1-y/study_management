import { NavLink } from 'react-router-dom';
import { Home, BookOpen, PlusSquare, BarChart2 } from 'lucide-react';
import { cn } from '../../lib/cn';

const navItems = [
  { to: '/', label: 'ホーム', icon: Home, end: true },
  { to: '/decks', label: 'デッキ', icon: BookOpen, end: true },
  { to: '/decks/new', label: '作成', icon: PlusSquare, end: false },
  { to: '/stats', label: '記録', icon: BarChart2, end: false },
];

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-t border-gray-100 dark:border-gray-800 safe-area-pb">
      <div className="max-w-2xl mx-auto px-2 flex items-center justify-around h-16">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-all duration-200',
                isActive
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-500 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              )
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={cn(
                    'p-1.5 rounded-xl transition-colors',
                    isActive && 'bg-primary-50 dark:bg-primary-900/30'
                  )}
                >
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                </div>
                <span className="text-xs font-medium">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

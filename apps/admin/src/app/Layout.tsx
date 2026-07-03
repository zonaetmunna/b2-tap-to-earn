import { NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  LineChart,
  ListChecks,
  LogOut,
  Megaphone,
  Settings,
  Ticket,
  Trophy,
  Users as UsersIcon,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/features/auth/auth.store';

const NAV: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Dashboard', icon: BarChart3 },
  { to: '/analytics', label: 'Analytics', icon: LineChart },
  { to: '/users', label: 'Users', icon: UsersIcon },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/config', label: 'Economy', icon: Settings },
  { to: '/battlepass', label: 'Battle Pass', icon: Ticket },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
  { to: '/broadcast', label: 'Broadcast', icon: Megaphone },
];

export function Layout() {
  const logout = useAuth((s) => s.logout);
  return (
    <div className="flex min-h-svh">
      <aside className="flex w-56 shrink-0 flex-col border-r bg-card p-3">
        <div className="px-2 py-3 text-lg font-bold">🎮 Tap Admin</div>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </aside>
      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}

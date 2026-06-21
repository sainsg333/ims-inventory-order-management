import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, Boxes, ClipboardList, LayoutDashboard, LogOut, Moon, Settings, Sun, Users } from 'lucide-react';
import { useEffect, useState } from 'react';

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', label: 'Products', icon: Boxes },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/orders', label: 'Orders', icon: ClipboardList },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-white p-4 dark:bg-zinc-950 lg:block">
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="grid size-10 place-items-center rounded-md bg-primary font-bold text-white">IM</div>
          <div><p className="font-semibold">IMS Console</p><p className="text-xs text-zinc-500">Operations Control</p></div>
        </div>
        <nav className="space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm ${isActive ? 'bg-primary text-white' : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900'}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white/95 px-4 backdrop-blur dark:bg-zinc-950/95 lg:px-8">
          <div><p className="text-xs uppercase tracking-wide text-zinc-500">IMS / {location.pathname === '/' ? 'dashboard' : location.pathname.slice(1)}</p><h1 className="text-lg font-semibold">Inventory & Orders</h1></div>
          <div className="flex items-center gap-2">
            <button className="rounded-md border border-border p-2" onClick={() => setDark(!dark)} title="Toggle dark mode">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="rounded-md border border-border p-2" title="Logout" onClick={() => { localStorage.clear(); navigate('/login'); }}><LogOut size={18} /></button>
          </div>
        </header>
        <div className="p-4 lg:p-8"><Outlet /></div>
      </main>
    </div>
  );
}

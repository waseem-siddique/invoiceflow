import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, CreditCard, Settings, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import Footer from './Footer.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/clients', label: 'Clients', Icon: Users },
  { to: '/invoices', label: 'Invoices', Icon: FileText },
  { to: '/billing', label: 'Billing & Plan', Icon: CreditCard },
  { to: '/settings', label: 'Settings', Icon: Settings },
];

function NavItem({ to, label, Icon, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
          isActive
            ? 'bg-white/10 text-white before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-brand-400'
            : 'text-slate-400 hover:bg-white/5 hover:text-white'
        }`
      }
    >
      <Icon size={17} strokeWidth={2} />
      {label}
    </NavLink>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen">
      <aside className="no-print fixed inset-y-0 left-0 flex w-60 flex-col bg-ink-900">
        <NavLink to="/" className="block px-5 py-5" title="InvoiceFlow home">
          <Logo dark tagline />
        </NavLink>
        <nav className="flex-1 space-y-1 px-3 py-2">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-600">Menu</p>
          {navItems.map((item) => (
            <NavItem key={item.to} {...item} />
          ))}
          {user?.role === 'admin' && (
            <>
              <p className="px-3 pb-2 pt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-600">Platform</p>
              <NavItem to="/admin" label="Admin" Icon={ShieldCheck} />
            </>
          )}
        </nav>
        <div className="border-t border-white/10 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="text-xs capitalize text-slate-500">
                {user?.plan} plan{user?.role === 'admin' ? ' · admin' : ''}
              </p>
            </div>
            <ThemeToggle variant="dark-surface" />
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              title="Sign out"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      <main className="ml-60 flex flex-1 flex-col print:ml-0">
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-8">
          <div className="flex-1">
            <Outlet />
          </div>
          <Footer />
        </div>
      </main>
    </div>
  );
}

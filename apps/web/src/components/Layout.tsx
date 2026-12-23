import { ReactNode, useState, FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Avatar } from './Avatar';
import { NotificationsBell } from './NotificationsBell';
import { HomeIcon, PeopleIcon, ChatIcon, SearchIcon, LogoutIcon, ChevronDownIcon } from './Icons';

function NavItem({ to, icon, label, active }: { to: string; icon: ReactNode; label: string; active: boolean }) {
  return (
    <Link
      to={to}
      className={`flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-150 group ${
        active
          ? 'text-blue-700'
          : 'text-slate-500 hover:text-slate-800'
      }`}
    >
      <span className={`transition-transform group-hover:scale-110 ${active ? 'scale-110' : ''}`}>
        {icon}
      </span>
      <span>{label}</span>
      {active && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-blue-700 rounded-full" />}
    </Link>
  );
}

export function Layout({ children, hideSidebars }: { children: ReactNode; hideSidebars?: boolean }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const fullName = user ? `${user.firstName} ${user.lastName}` : '';

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = (e.currentTarget.elements.namedItem('q') as HTMLInputElement).value.trim();
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <div className="min-h-screen bg-[#EEF2F8]">
      {/* Top Nav */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 h-14 flex items-center gap-3">
          {/* Logo */}
          <Link to="/feed" className="shrink-0 mr-1">
            <div className="w-9 h-9 rounded-lg gradient-brand flex items-center justify-center">
              <span className="text-white font-black text-lg leading-none">S</span>
            </div>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="shrink-0">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <SearchIcon />
              </span>
              <input
                name="q"
                className="w-64 bg-slate-100 border border-transparent rounded-full pl-9 pr-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 transition-all"
                placeholder="Search Sindhishohrat…"
                defaultValue={location.search.includes('q=') ? new URLSearchParams(location.search).get('q') ?? '' : ''}
              />
            </div>
          </form>

          {/* Nav Icons */}
          <nav className="flex-1 flex items-center justify-center gap-1 relative">
            <NavItem to="/feed" icon={<HomeIcon />} label="Home" active={location.pathname === '/feed'} />
            <NavItem to="/connections" icon={<PeopleIcon />} label="My Network" active={location.pathname === '/connections'} />
            <NavItem to="/messages" icon={<ChatIcon />} label="Messaging" active={location.pathname === '/messages'} />
            <div className="flex flex-col items-center gap-0.5 px-4 py-2 text-xs font-medium text-slate-500">
              <NotificationsBell />
              <span>Notifications</span>
            </div>
          </nav>

          {/* Profile */}
          <div className="relative shrink-0">
            <button
              onClick={() => setShowProfileMenu((v) => !v)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-slate-100 transition-colors"
            >
              <Avatar url={user?.avatarUrl} name={fullName || 'U'} size="sm" />
              <div className="hidden lg:block text-left">
                <p className="text-xs font-semibold text-slate-900 leading-tight">{user?.firstName}</p>
                <p className="text-xs text-slate-500">Me</p>
              </div>
              <ChevronDownIcon className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                <div className="p-4 border-b border-slate-100 gradient-brand">
                  <div className="flex items-center gap-3">
                    <Avatar url={user?.avatarUrl} name={fullName || 'U'} size="md" />
                    <div>
                      <p className="text-sm font-bold text-white leading-tight">{fullName}</p>
                      {user?.headline && <p className="text-xs text-blue-100 truncate">{user.headline}</p>}
                    </div>
                  </div>
                </div>
                <div className="py-1">
                  <Link
                    to={`/profile/${user?.id}`}
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    View profile
                  </Link>
                  <Link
                    to="/profile/edit"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Edit profile
                  </Link>
                </div>
                <div className="border-t border-slate-100 py-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogoutIcon className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Body */}
      {hideSidebars ? (
        <div className="max-w-screen-xl mx-auto px-4">{children}</div>
      ) : (
        children
      )}
    </div>
  );
}

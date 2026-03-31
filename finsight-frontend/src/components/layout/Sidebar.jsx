import { NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const userNavItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '⊞' },
  { to: '/portfolio', label: 'Portfolio', icon: '◫' },
  { to: '/market', label: 'Market', icon: '↗' },
  { to: '/alerts', label: 'Alerts', icon: '◉' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
];

const adminNavItems = [
  { to: '/admin', label: 'Admin dashboard', icon: '🛡' },
  { to: '/admin/users', label: 'All users', icon: '👥' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
];

const Sidebar = () => {
  const { user, isAdmin, handleLogout } = useAuth();
  const navigate = useNavigate();
  const navItems = isAdmin ? adminNavItems : userNavItems;

  const onLogout = () => {
    handleLogout();
    navigate('/login');
  };

  return (
    <aside className="w-52 flex-shrink-0 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0">
      {/* Brand */}
      <div className="px-4 py-4 border-b border-gray-100 flex items-center gap-2">
        <div className="w-7 h-7 bg-green-100 rounded-lg flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1.5 10L5 6L7.5 8.5L12 3" stroke="#16a34a" strokeWidth="1.8"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span className="text-sm font-semibold text-gray-900">FinSight</span>
        {isAdmin && (
          <span className="ml-auto text-xs font-medium bg-purple-100 text-purple-700
            px-1.5 py-0.5 rounded">
            Admin
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {navItems.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin'}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-green-50 text-green-700 font-medium border-l-2 border-green-600 rounded-l-none'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
              }`
            }
          >
            <span className="text-base leading-none">{icon}</span>
            {label}
          </NavLink>
        ))}

        {/* Divider — switch view */}
        <div className="pt-3 mt-3 border-t border-gray-100">
          {isAdmin ? (
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm
                text-gray-400 hover:text-gray-700 hover:bg-gray-50 w-full transition-colors">
              <span>↩</span> My dashboard
            </button>
          ) : null}
        </div>
      </nav>

      {/* User footer */}
      <div className="px-3 py-3 border-t border-gray-100">
        <div className="flex items-center gap-2.5 mb-2">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center
            text-xs font-semibold flex-shrink-0
            ${isAdmin ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
            {user?.name?.slice(0, 2).toUpperCase() || 'GS'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-800 truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate capitalize">{user?.role || 'user'}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="text-xs text-red-500 hover:text-red-700 w-full text-left
            px-1 py-1 rounded transition-colors">
          Sign out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

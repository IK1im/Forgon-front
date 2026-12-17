import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../auth/store';

const links = [
  { to: '/', label: 'Каталог', end: true },
  { to: '/library', label: 'Библиотека' },
  { to: '/collections', label: 'Подборки' },
  { to: '/browse/genres', label: 'Жанры' },
  { to: '/friends', label: 'Друзья' },
  { to: '/profile', label: 'Профиль' },
];

export function Layout() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const isAdmin = useAuthStore((s) => s.isAdmin);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand brand-inline" data-testid="brand">
          For<span>gon</span>
        </Link>
        <ul className="nav-list">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `nav-link${isActive ? ' active' : ''}`
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
          {isAdmin() && (
            <li>
              <NavLink
                to="/admin/games"
                className={({ isActive }) =>
                  `nav-link${isActive ? ' active' : ''}`
                }
              >
                Админ: игры
              </NavLink>
            </li>
          )}
        </ul>
        <div className="sidebar-footer">
          {user ? (
            <>
              <div>{user.username}</div>
              <div className="muted" style={{ fontSize: '0.8rem' }}>
                @{user.login}
              </div>
            </>
          ) : (
            <div>Гость</div>
          )}
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-spacer" />
          <div className="topbar-actions">
            {user ? (
              <>
                <Link to="/profile" className="btn btn-ghost">
                  {user.username}
                </Link>
                <button
                  type="button"
                  className="btn"
                  data-testid="logout-btn"
                  onClick={async () => {
                    await logout();
                    navigate('/login');
                  }}
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">
                  Войти
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Регистрация
                </Link>
              </>
            )}
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

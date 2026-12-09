import { NavLink, Link, Outlet } from 'react-router-dom';
import { useAuth } from '../auth';

export function PublicLayout() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">
          StudyHub
        </Link>
        <nav className="nav-links">
          {user ? (
            <>
              <NavLink to="/app">Dashboard</NavLink>
              <button type="button" className="btn small secondary" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/register" className="btn small">
                Sign up
              </NavLink>
            </>
          )}
        </nav>
      </header>
      <main className="page">
        <Outlet />
        <div className="footer-links">
          <Link to="/help">Help</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </div>
      </main>
    </>
  );
}

export function AppLayout() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="site-header">
        <Link to="/app" className="brand">
          StudyHub
        </Link>
        <nav className="nav-links">
          <NavLink to="/app" end>
            Dashboard
          </NavLink>
          <NavLink to="/app/courses">Courses</NavLink>
          <NavLink to="/app/groups">Groups</NavLink>
          <NavLink to="/app/availability">Availability</NavLink>
          <NavLink to="/app/settings">Settings</NavLink>
          <span className="muted">{user?.name}</span>
          <button type="button" className="btn small secondary" onClick={logout}>
            Log out
          </button>
        </nav>
      </header>
      <main className="page">
        <Outlet />
        <div className="footer-links">
          <Link to="/help">Help</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <a href="/api/calendar/export.ics">Export calendar (.ics)</a>
        </div>
      </main>
    </>
  );
}

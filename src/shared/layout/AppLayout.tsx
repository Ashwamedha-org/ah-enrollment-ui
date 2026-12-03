import { NavLink, Outlet } from 'react-router-dom';
import UserMenu from '../../features/auth/UserMenu';
import { useCurrentUser } from '../../features/auth/useCurrentUser';

/** Chrome around every signed-in page: header, role-aware navigation, content outlet. */
export default function AppLayout() {
  const { hasRole } = useCurrentUser();

  return (
    <div className="layout">
      <header className="topbar">
        <span className="brand">A&amp;H Enrollment</span>
        <nav className="nav">
          <NavLink to="/quotes" end>
            Quotes
          </NavLink>
          {hasRole('USER', 'BROKER', 'ADMIN') && <NavLink to="/quotes/new">New quote</NavLink>}
          {hasRole('ADMIN') && <NavLink to="/admin/users">Users</NavLink>}
        </nav>
        <UserMenu />
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}

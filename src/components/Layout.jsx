import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Home, LayoutDashboard, Users, Columns3, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/leads', label: 'All Leads', icon: Users },
  { path: '/pipeline', label: 'Pipeline', icon: Columns3 },
];

export default function Layout({ children }) {
  const { logout } = useAuth();
  const [logoutError, setLogoutError] = useState(false);

  async function handleLogout() {
    setLogoutError(false);
    try {
      await logout();
    } catch {
      setLogoutError(true);
    }
  }

  return (
    <div className="layout">
      <header className="navbar">
        <div className="nav-inner">
          <Link to="/dashboard" className="brand">
            <span className="brand-mark"><Home size={19} aria-hidden="true" /></span>
            Gharpayy <span className="brand-label">CRM</span>
          </Link>
          <nav className="nav-menu" aria-label="Main navigation">
            {navItems.map(({ path, label, icon: Icon }) => (
              <NavLink key={path} to={path} className="nav-item">
                <Icon size={16} aria-hidden="true" /><span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="nav-actions">
            <NavLink to="/add-lead" className="btn btn-primary">
              <Plus size={16} aria-hidden="true" /> Add Lead
            </NavLink>
            <button type="button" onClick={handleLogout} className="btn btn-secondary">Log out</button>
          </div>
        </div>
      </header>

      <main className="content-area">
        {logoutError && <p className="error-alert" role="alert">Couldn’t log out. Please try again.</p>}
        {children}
      </main>
    </div>
  );
}

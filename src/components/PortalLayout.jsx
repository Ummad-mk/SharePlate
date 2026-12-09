import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import NotificationBell from './NotificationBell.jsx';

const PORTAL_MENUS = {
  donor: [
    { to: '/donor/dashboard', label: 'Dashboard', mobileLabel: '📊 Donor Dashboard' },
    { to: '/donor/post-food', label: 'Post Food', mobileLabel: '🍲 Post Surplus Food' },
    { to: '/donor/track', label: 'Track Delivery', mobileLabel: '🚚 Track Deliveries' },
    { to: '/donor/profile', label: 'Donor Profile', mobileLabel: '👤 Kitchen Profile' }
  ],
  receiver: [
    { to: '/receiver/feed', label: 'Live Feed', mobileLabel: '🍲 Live Food Feed' },
    { to: '/receiver/claims', label: 'My Claims', mobileLabel: '📦 My Claims' },
    { to: '/receiver/map', label: 'Map View', mobileLabel: '🗺️ Map View' },
    { to: '/receiver/profile', label: 'NGO Profile', mobileLabel: '🏢 NGO Profile' }
  ],
  volunteer: [
    { to: '/volunteer/tasks', label: 'Rescue Tasks', mobileLabel: '🚴 Rescue Tasks' },
    { to: '/receiver/map', label: 'Live Map', mobileLabel: '🗺️ Live Map' }
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Overview & Moderation', mobileLabel: '⚡ Admin Console' },
    { to: '/donor/dashboard', label: 'Donor Portal', mobileLabel: '🍲 Donor Portal' },
    { to: '/receiver/feed', label: 'Receiver Feed', mobileLabel: '🤝 Receiver Feed' },
    { to: '/volunteer/tasks', label: 'Volunteer Tasks', mobileLabel: '🚴 Volunteer Tasks' }
  ]
};

export default function PortalLayout({ portal = 'donor', children }) {
  const { theme, toggleTheme } = useTheme();
  const { currentUser, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = PORTAL_MENUS[portal] || PORTAL_MENUS.donor;

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.classList.add('dashboard-body');
    return () => document.body.classList.remove('dashboard-body');
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      document.body.classList.add('drawer-open');
    } else {
      document.body.classList.remove('drawer-open');
    }
    return () => document.body.classList.remove('drawer-open');
  }, [drawerOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && drawerOpen) setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleThemeToggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    toggleTheme();
    toast(`Switched to ${next} theme`, 'info', 2000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="navbar" role="banner">
        <div className="container nav-container">
          <Link to="/" className="brand-logo" aria-label="SharePlate Home">
            <img src="/assets/shareplate_logo.svg" alt="SharePlate Logo" className="brand-logo-img" width="36" height="36" />
            <span className="logo-text">Share<span>Plate</span></span>
          </Link>

          <nav className="nav-menu" aria-label="Portal Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            <NotificationBell />

            <button type="button" className="btn-icon theme-toggle-btn" aria-label="Toggle Dark Mode" onClick={handleThemeToggle}>
              <span className="theme-icon-moon" style={{ display: theme === 'dark' ? 'none' : 'inline-block' }}>🌙</span>
              <span className="theme-icon-sun" style={{ display: theme === 'dark' ? 'inline-block' : 'none' }}>☀️</span>
            </button>

            {currentUser && (
              <div id="user-nav-profile">
                <div className="flex-center user-nav-wrapper" style={{ gap: 'var(--space-2xs)' }}>
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="user-nav-avatar"
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '1.5px solid var(--color-saffron)',
                      flexShrink: 0
                    }}
                  />
                  <div className="user-info-text hide-mobile" style={{ display: 'none', textAlign: 'left', lineHeight: 1.2 }}>
                    <div style={{ fontSize: '12px', fontWeight: 700 }}>{currentUser.name}</div>
                    <span className={`role-badge role-badge-${currentUser.role}`}>{currentUser.role}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-outline btn-sm logout-nav-btn"
                    title="Log out"
                    aria-label="Log out"
                  >
                    <span className="logout-label">Log out</span>
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              className={`hamburger-btn${drawerOpen ? ' is-active' : ''}`}
              aria-label="Toggle navigation menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((v) => !v)}
            >
              <span className="hamburger-line" />
              <span className="hamburger-line" />
              <span className="hamburger-line" />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mobile-nav-backdrop${drawerOpen ? ' open' : ''}`}
        aria-hidden="true"
        onClick={() => setDrawerOpen(false)}
      />
      <div className={`mobile-nav-drawer${drawerOpen ? ' open' : ''}`} role="navigation" aria-label="Mobile Navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            {item.mobileLabel}
          </NavLink>
        ))}
        <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', marginBlock: 'var(--space-2xs)' }} />
        <Link to="/donor/dashboard" className="nav-link">🍲 Donor Portal</Link>
        <Link to="/receiver/feed" className="nav-link">🤝 Receiver Feed</Link>
        <Link to="/volunteer/tasks" className="nav-link">🚴 Volunteer Portal</Link>
        <Link to="/admin/dashboard" className="nav-link">⚡ Admin Console</Link>
        <Link to="/" className="nav-link">🏠 Public Home</Link>
      </div>

      <main className="dashboard-main">{children}</main>
    </>
  );
}

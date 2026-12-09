import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bike,
  Building2,
  Home,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Moon,
  Package,
  PlusCircle,
  ShieldCheck,
  Sun,
  Truck,
  User,
  Utensils
} from 'lucide-react';
import { useTheme } from '@/shared/context/ThemeContext.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import NotificationBell from '@/shared/components/NotificationBell.jsx';

const PORTAL_MENUS = {
  donor: [
    { to: '/donor/dashboard', label: 'Dashboard', mobileLabel: 'Donor Dashboard', Icon: LayoutDashboard },
    { to: '/donor/post-food', label: 'Post Food', mobileLabel: 'Post Surplus Food', Icon: PlusCircle },
    { to: '/donor/track', label: 'Track Delivery', mobileLabel: 'Track Deliveries', Icon: Truck },
    { to: '/messages', label: 'Messages', mobileLabel: 'Messages', Icon: MessageSquare },
    { to: '/notifications', label: 'Alerts', mobileLabel: 'Notifications', Icon: Bell },
    { to: '/donor/profile', label: 'Profile', mobileLabel: 'Kitchen Profile', Icon: User }
  ],
  receiver: [
    { to: '/receiver/feed', label: 'Live Feed', mobileLabel: 'Live Food Feed', Icon: Utensils },
    { to: '/receiver/claims', label: 'My Claims', mobileLabel: 'My Claims', Icon: Package },
    { to: '/receiver/map', label: 'Map View', mobileLabel: 'Map View', Icon: MapPin },
    { to: '/messages', label: 'Messages', mobileLabel: 'Messages', Icon: MessageSquare },
    { to: '/notifications', label: 'Alerts', mobileLabel: 'Notifications', Icon: Bell },
    { to: '/receiver/profile', label: 'Profile', mobileLabel: 'NGO Profile', Icon: Building2 }
  ],
  volunteer: [
    { to: '/volunteer/tasks', label: 'Rescue Tasks', mobileLabel: 'Rescue Tasks', Icon: Bike },
    { to: '/receiver/map', label: 'Live Map', mobileLabel: 'Live Map', Icon: MapPin },
    { to: '/messages', label: 'Messages', mobileLabel: 'Messages', Icon: MessageSquare },
    { to: '/notifications', label: 'Alerts', mobileLabel: 'Notifications', Icon: Bell }
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Overview & Moderation', mobileLabel: 'Admin Console', Icon: ShieldCheck },
    { to: '/donor/dashboard', label: 'Donor Portal', mobileLabel: 'Donor Portal', Icon: Utensils },
    { to: '/receiver/feed', label: 'Receiver Feed', mobileLabel: 'Receiver Feed', Icon: Package },
    { to: '/volunteer/tasks', label: 'Volunteer Tasks', mobileLabel: 'Volunteer Tasks', Icon: Bike }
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
              {theme === 'dark' ? <Sun size={18} strokeWidth={1.6} /> : <Moon size={18} strokeWidth={1.6} />}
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
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{currentUser.name}</div>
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
        {navItems.map((item) => {
          const Icon = item.Icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Icon size={16} strokeWidth={1.6} />
              <span>{item.mobileLabel}</span>
            </NavLink>
          );
        })}
        <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', marginBlock: 'var(--space-2xs)' }} />
        <Link to="/donor/dashboard" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Utensils size={16} strokeWidth={1.6} />
          <span>Donor Portal</span>
        </Link>
        <Link to="/receiver/feed" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Package size={16} strokeWidth={1.6} />
          <span>Receiver Feed</span>
        </Link>
        <Link to="/volunteer/tasks" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bike size={16} strokeWidth={1.6} />
          <span>Volunteer Portal</span>
        </Link>
        <Link to="/admin/dashboard" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={16} strokeWidth={1.6} />
          <span>Admin Console</span>
        </Link>
        <Link to="/" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Home size={16} strokeWidth={1.6} />
          <span>Public Home</span>
        </Link>
      </div>

      <main className="dashboard-main">{children}</main>
    </>
  );
}

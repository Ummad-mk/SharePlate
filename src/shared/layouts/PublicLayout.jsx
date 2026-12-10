import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/shared/context/ThemeContext.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';

export default function PublicLayout({ children }) {
  const { theme, toggleTheme } = useTheme();
  const { currentUser, ROLE_DASHBOARD_ROUTES } = useAuth();
  const { toast } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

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

  useEffect(() => {
    let lastScrollY = window.pageYOffset || document.documentElement.scrollTop;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
        if (drawerOpen || currentScrollY <= 40) {
          setNavHidden(false);
        } else if (Math.abs(currentScrollY - lastScrollY) > 10) {
          setNavHidden(currentScrollY > lastScrollY && currentScrollY > 100);
          lastScrollY = currentScrollY;
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [drawerOpen]);

  const handleThemeToggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    toggleTheme();
    toast(`Switched to ${next} theme`, 'info', 2000);
  };

  const portalPath = currentUser ? ROLE_DASHBOARD_ROUTES[currentUser.role] || '/login' : '/login';

  return (
    <>
      <header className={`navbar${navHidden ? ' nav-hidden' : ''}`} role="banner">
        <div className="container nav-container">
          <Link to="/" className="brand-logo" aria-label="SharePlate Home">
            <img src="/assets/shareplate_logo.svg" alt="SharePlate Logo" className="brand-logo-img" width="36" height="36" />
            <span className="logo-text">Share<span>Plate</span></span>
          </Link>

          <nav className="nav-menu" aria-label="Main Navigation">
            <NavLink to="/how-it-works" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              How it works
            </NavLink>
            <NavLink to="/impact" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Impact
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              About Us
            </NavLink>
          </nav>

          <div className="nav-actions">
            <button type="button" className="btn-icon theme-toggle-btn" aria-label="Toggle Dark Mode" onClick={handleThemeToggle}>
              {theme === 'dark' ? <Sun size={18} strokeWidth={1.6} /> : <Moon size={18} strokeWidth={1.6} />}
            </button>
            <Link to={portalPath} className="btn btn-outline btn-sm">
              {currentUser ? 'My Portal' : 'Log in'}
            </Link>
            {!currentUser && (
              <Link to="/signup" className="btn btn-outline btn-sm">
                Sign up
              </Link>
            )}
            <Link to="/donor/post-food" className="btn btn-primary btn-sm">
              Donate Food
            </Link>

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
        <NavLink to="/how-it-works" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          How it works
        </NavLink>
        <NavLink to="/impact" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Impact Metrics
        </NavLink>
        <NavLink to="/about" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          About SharePlate
        </NavLink>
        <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', marginBlock: 'var(--space-2xs)' }} />
        <Link to="/login" className="btn btn-outline btn-block">
          Log in / Switch Role
        </Link>
        <Link to="/donor/post-food" className="btn btn-primary btn-block">
          Donate Food Now
        </Link>
      </div>

      <main>{children}</main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" className="brand-logo" style={{ marginBottom: 'var(--space-sm)' }}>
                <img src="/assets/shareplate_logo.svg" alt="SharePlate Logo" className="brand-logo-img" width="32" height="32" />
                <span className="logo-text">Share<span>Plate</span></span>
              </Link>
              <p>
                Good food deserves a plate, not a bin. Connecting surplus hospitality and household food across Lahore with verified NGOs and shelters in real time.
              </p>
            </div>

            <div className="footer-col">
              <h4>Platform</h4>
              <ul className="footer-links">
                <li><Link to="/how-it-works">How it works</Link></li>
                <li><Link to="/impact">Impact Metrics</Link></li>
                <li><Link to="/leaderboard">Leaderboard</Link></li>
                <li><Link to="/flow-map">Food Flow Map</Link></li>
                <li><Link to="/heatmap">Area Heatmap</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Portals</h4>
              <ul className="footer-links">
                <li><Link to="/donor/dashboard">Donor Kitchen</Link></li>
                <li><Link to="/receiver/feed">Receiver NGO</Link></li>
                <li><Link to="/volunteer/tasks">Volunteer Rider</Link></li>
                <li><Link to="/admin/dashboard">Admin Console</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Organization</h4>
              <ul className="footer-links">
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/login">Sign In / Switch Role</Link></li>
                <li><Link to="/donor/post-food">Post Surplus Food</Link></li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>&copy; 2026 SharePlate Lahore. SharePlate connects donors and shelters; recipients verify food on handover.</span>
            <span>PFA Food Safety Aligned</span>
          </div>
        </div>
      </footer>
    </>
  );
}

import { Link, useLocation } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useLanguage } from '@/shared/context/LanguageContext.jsx';
import { KashiFrieze, MuhrSeal } from '@/shared/components/heritage';
import AppHeader from './AppHeader.jsx';

export default function PublicLayout({ children }) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const { currentUser, ROLE_DASHBOARD_ROUTES } = useAuth();
  const { t } = useLanguage();
  const portalPath = currentUser
    ? ROLE_DASHBOARD_ROUTES[currentUser.role] || '/login'
    : '/login';
  const navLinks = [
    { to: '/how-it-works', label: t('howItWorks') },
    { to: '/impact', label: t('impact') },
    { to: '/leaderboard', label: t('leaderboard') },
    { to: '/flow-map', label: t('flowMap') },
    { to: '/heatmap', label: t('heatmap') },
    { to: '/about', label: t('about') },
  ];

  return (
    <>
      <AppHeader
        mode="public"
        home={isHome}
        navLinks={navLinks}
        hideOnScroll
        drawerFooter={
          <>
            <Link to={portalPath} className="btn btn-outline btn-block">
              {currentUser ? 'My portal' : 'Log in / Switch role'}
            </Link>
            {!currentUser ? (
              <Link to="/signup" className="btn btn-outline btn-block">
                Create account
              </Link>
            ) : null}
            <Link to="/donor/post-food" className="btn btn-primary btn-block">
              Donate surplus food
            </Link>
          </>
        }
      />

      <main>{children}</main>

      <footer className={`site-footer sp-heritage-footer${isHome ? ' sp-heritage-footer--home' : ''}`}>
        <KashiFrieze className={isHome ? 'sp-kashi-frieze--footer-home' : ''} />
        <div className="sp-footer-monuments" aria-hidden="true">
          <img src="/assets/heritage/badshahi-mosque.png" alt="" className="sp-footer-mon sp-footer-mon--start" loading="lazy" />
          <img src="/assets/heritage/lahore-fort.png" alt="" className="sp-footer-mon sp-footer-mon--end" loading="lazy" />
        </div>
        <div className="container sp-footer-inner">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link
                to="/"
                className="brand-logo"
                style={{ marginBottom: 'var(--space-sm)' }}
              >
                <img
                  src="/assets/shareplate_mark.svg"
                  alt="SharePlate"
                  className="brand-logo-img"
                  width="32"
                  height="32"
                />
                <span className="logo-text">
                  Share<span>Plate</span>
                </span>
              </Link>
              <p>
                Good food deserves a plate, not a bin. Connecting surplus hospitality,
                banquet, and household food across Lahore with verified NGOs and shelters in real-time.
              </p>
              <div className="sp-footer-loc">
                <MapPin size={13} strokeWidth={1.8} aria-hidden="true" />
                <span>Lahore, Punjab &bull; PFA Food Safety Aligned</span>
              </div>
            </div>

            <div className="footer-col">
              <h4>Platform</h4>
              <ul className="footer-links">
                <li><Link to="/how-it-works">How it works</Link></li>
                <li><Link to="/impact">Impact metrics</Link></li>
                <li><Link to="/leaderboard">Leaderboard</Link></li>
                <li><Link to="/flow-map">Food flow map</Link></li>
                <li><Link to="/heatmap">Area heatmap</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Portals</h4>
              <ul className="footer-links">
                <li><Link to="/donor/dashboard">Donor kitchen</Link></li>
                <li><Link to="/receiver/feed">Receiver NGO</Link></li>
                <li><Link to="/volunteer/tasks">Volunteer rider</Link></li>
                <li><Link to="/admin/dashboard">Admin console</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Organization</h4>
              <ul className="footer-links">
                <li><Link to="/about">About us</Link></li>
                <li><Link to="/login">Sign in / Switch role</Link></li>
                <li><Link to="/donor/post-food">Post surplus food</Link></li>
                <li><Link to="/how-it-works">Safety protocols</Link></li>
              </ul>
            </div>
          </div>

          <div className="sp-footer-divider" aria-hidden="true">
            <span className="sp-footer-divider-line" />
            <span className="sp-footer-divider-curl">&#10087; &#10048; &#10087;</span>
            <span className="sp-footer-divider-line" />
          </div>

          <div className="footer-bottom sp-footer-bottom">
            <span>
              {isHome
                ? `© ${new Date().getFullYear()} SharePlate Lahore. SharePlate connects donors and shelters; recipients verify food on handover.`
                : '© 2026 SharePlate. SharePlate connects donors and shelters; recipients verify food on handover.'}
            </span>
            <MuhrSeal
              variant="brass"
              size={16}
              label="PFA Food Safety Aligned"
              className={isHome ? 'sp-footer-muhr-home' : ''}
            />
          </div>
        </div>
      </footer>
    </>
  );
}

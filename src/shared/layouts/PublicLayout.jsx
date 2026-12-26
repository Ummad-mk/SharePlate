import { Link, useLocation } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useLanguage } from '@/shared/context/LanguageContext.jsx';
import { KashiFrieze } from '@/shared/components/heritage';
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
    { to: '/how-it-works', label: t('nav.howItWorks', 'How it works') },
    { to: '/impact', label: t('nav.impact', 'Impact') },
    { to: '/leaderboard', label: t('nav.leaderboard', 'Leaderboard') },
    { to: '/flow-map', label: t('nav.flowMap', 'Flow map') },
    { to: '/heatmap', label: t('nav.heatmap', 'Heatmap') },
    { to: '/about', label: t('nav.about', 'About us') },
  ];

  return (
    <>
      <AppHeader
        mode="public"
        navLinks={navLinks}
        hideOnScroll
        drawerFooter={
          <>
            <Link to={portalPath} className="btn btn-outline btn-block">
              {currentUser ? t('nav.myPortal', 'My portal') : t('nav.loginSwitch', 'Log in / Switch role')}
            </Link>
            {!currentUser ? (
              <Link to="/signup" className="btn btn-outline btn-block">
                {t('nav.createAccount', 'Create account')}
              </Link>
            ) : null}
            <Link to="/donor/post-food" className="btn btn-primary btn-block">
              {t('nav.donateSurplus', 'Donate surplus food')}
            </Link>
          </>
        }
      />

      <a href="#main-content" className="sr-only">
        Skip to main content
      </a>
      <main id="main-content" key={pathname} className="sp-route-enter">{children}</main>

      <footer className={`site-footer sp-heritage-footer${isHome ? ' sp-heritage-footer--home' : ''}`}>
        <KashiFrieze className="sp-kashi-frieze--footer-home" />
        <div className="sp-footer-monuments" aria-hidden="true">
          <img src="/assets/heritage/badshahi-mosque.png" alt="" className="sp-footer-mon sp-footer-mon--start" loading="lazy" decoding="async" />
          <img src="/assets/heritage/lahore-fort.png" alt="" className="sp-footer-mon sp-footer-mon--end" loading="lazy" decoding="async" />
        </div>
        <div className="container sp-footer-inner">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link
                to="/"
                className="brand-logo"
                aria-label="SharePlate Home"
                style={{ marginBottom: 'var(--space-sm)' }}
              >
                <img
                  src="/assets/shareplate_logo.png?v=2"
                  alt=""
                  className="brand-logo-img"
                  width="36"
                  height="36"
                />
                <span className="logo-text">
                  Share<span>Plate</span>
                </span>
              </Link>
              <p>{t('footer.tagline', 'Good food deserves a plate, not a bin. Connecting surplus hospitality, banquet, and household food across Lahore with verified NGOs and shelters in real-time.')}</p>
              <div className="sp-footer-loc">
                <MapPin size={13} strokeWidth={1.8} aria-hidden="true" />
                <span>{t('footer.location', 'Lahore, Punjab • PFA Food Safety Aligned')}</span>
              </div>
            </div>

            <div className="footer-col">
              <h4>{t('footer.platform', 'Platform')}</h4>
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
                <li><Link to="/donor/dashboard" rel="nofollow">Donor kitchen</Link></li>
                <li><Link to="/receiver/feed" rel="nofollow">Receiver NGO</Link></li>
                <li><Link to="/volunteer/tasks" rel="nofollow">Volunteer rider</Link></li>
                <li><Link to="/login" rel="nofollow">Partner login</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Organization</h4>
              <ul className="footer-links">
                <li><Link to="/about">About us</Link></li>
                <li><Link to="/login" rel="nofollow">Sign in / Switch role</Link></li>
                <li><Link to="/donor/post-food" rel="nofollow">Post surplus food</Link></li>
                <li><Link to="/how-it-works">Safety protocols</Link></li>
                <li><Link to="/terms">Terms of Service</Link></li>
                <li><Link to="/privacy">Privacy Policy</Link></li>
                <li><a href="/llms.txt">AI Guide (llms.txt)</a></li>
                <li><a href="/feed.xml">RSS Feed</a></li>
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
              &copy; {new Date().getFullYear()} SharePlate Lahore. SharePlate connects donors and shelters; recipients verify food on handover.
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}

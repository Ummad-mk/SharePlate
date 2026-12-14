import { Link } from 'react-router-dom';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useLanguage } from '@/shared/context/LanguageContext.jsx';
import { KashiFrieze, MuhrSeal, PageCornerArches } from '@/shared/components/heritage';
import AppHeader from './AppHeader.jsx';

export default function PublicLayout({ children }) {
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

      <main className="sp-page-with-arches">
        <PageCornerArches size="md" />
        {children}
      </main>

      <footer className="site-footer heritage-jali-bg">
        <KashiFrieze />
        <div className="container" style={{ paddingTop: 'var(--space-2xl)' }}>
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
                Good food deserves a plate, not a bin. Connecting surplus hospitality and
                household food across Lahore with verified NGOs and shelters in real time.
              </p>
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
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              &copy; 2026 SharePlate Lahore. SharePlate connects donors and shelters; recipients
              verify food on handover.
            </span>
            <MuhrSeal variant="brass" size={16} label="PFA Food Safety Aligned" />
          </div>
        </div>
      </footer>
    </>
  );
}

import { Link } from 'react-router-dom';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import AppHeader from './AppHeader.jsx';

const PUBLIC_NAV_LINKS = [
  { to: '/how-it-works', label: 'How it works' },
  { to: '/impact', label: 'Impact' },
  { to: '/about', label: 'About us' },
];

export default function PublicLayout({ children }) {
  const { currentUser, ROLE_DASHBOARD_ROUTES } = useAuth();
  const portalPath = currentUser
    ? ROLE_DASHBOARD_ROUTES[currentUser.role] || '/login'
    : '/login';

  return (
    <>
      <AppHeader
        mode="public"
        navLinks={PUBLIC_NAV_LINKS}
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

      <footer className="site-footer">
        <div className="container">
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
            <span>PFA Food Safety Aligned</span>
          </div>
        </div>
      </footer>
    </>
  );
}

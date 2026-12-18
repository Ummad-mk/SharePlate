import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, Moon, ShieldCheck, Sun, Users } from 'lucide-react';
import { useTheme } from '@/shared/context/ThemeContext.jsx';
import { MuhrSeal } from '@/shared/components/heritage';

function AuthCardCorner({ corner }) {
  return (
    <svg
      className={`sp-auth-card-corner sp-auth-card-corner--${corner}`}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <path d="M3 22 C4 12 10 5 22 3" stroke="#C59A6B" strokeWidth="1" strokeLinecap="round" />
      <path d="M5 12 C9 9 13 9 16 12" stroke="#C59A6B" strokeWidth="0.85" strokeLinecap="round" />
      <path d="M12 5 C9 9 9 13 12 16" stroke="#C59A6B" strokeWidth="0.85" strokeLinecap="round" />
      <g transform="translate(8 8)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-2.5"
            rx="1.05"
            ry="2"
            transform={`rotate(${deg})`}
            fill="#C4562C"
            fillOpacity="0.6"
          />
        ))}
        <circle cx="0" cy="0" r="1.3" fill="#D59E4C" />
      </g>
    </svg>
  );
}

export default function AuthLayout({
  backTo = '/',
  backLabel = 'Back home',
  maxWidth = '540px',
  asideTitle = 'Fresh surplus, delivered with dignity.',
  asideSubtitle = 'Join Lahore kitchens, verified NGOs, and volunteer riders moving warm meals from events and bakeries to neighborhood shelters.',
  children,
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="sp-auth-shell">
      <header className="navbar sp-heritage-navbar sp-auth-navbar" role="banner">
        <div className="sp-nav-kashi-strip" aria-hidden="true" />
        <div className="container nav-container sp-nav-container">
          <Link to="/" className="brand-logo sp-nav-brand" aria-label="SharePlate Home">
            <span className="sp-nav-logo-ring" aria-hidden="true">
              <img
                src="/assets/shareplate_mark.svg"
                alt="SharePlate"
                className="brand-logo-img"
                width="32"
                height="32"
              />
            </span>
            <span className="sp-nav-brand-copy">
              <span className="logo-text sp-nav-wordmark">
                Share<span>Plate</span>
              </span>
              <span className="sp-nav-tagline">
                Lahore Food Rescue &bull; PFA Aligned
              </span>
            </span>
          </Link>

          <div className="nav-actions sp-auth-nav-actions">
            <button
              type="button"
              className="sp-auth-theme-btn"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? (
                <Sun size={15} strokeWidth={1.75} />
              ) : (
                <Moon size={15} strokeWidth={1.75} />
              )}
              <span className="sp-auth-theme-label">
                {theme === 'dark' ? 'Light' : 'Dark'}
              </span>
            </button>
            <Link to={backTo} className="sp-auth-back-link">
              <ArrowLeft size={14} strokeWidth={1.85} aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="sp-auth-split">
        <aside className="sp-auth-aside" aria-label="SharePlate Network Overview">
          <div className="sp-auth-aside-monument" aria-hidden="true">
            <img src="/assets/heritage/badshahi-mosque.png" alt="" loading="lazy" />
          </div>

          <div className="sp-auth-aside-top">
            <span className="sp-auth-aside-seal">
              <MuhrSeal variant="brass" size={16} label="Lahore Food Rescue Network" />
            </span>
            <h2 className="sp-auth-aside-title">{asideTitle}</h2>
            <p className="sp-auth-aside-sub">{asideSubtitle}</p>

            <div className="sp-auth-highlights">
              <div className="sp-auth-highlight">
                <span className="sp-auth-highlight-icon" aria-hidden="true">
                  <Clock size={17} strokeWidth={1.75} />
                </span>
                <div>
                  <strong className="sp-auth-highlight-title">45-minute average rescue</strong>
                  <div className="sp-auth-highlight-desc">
                    Real-time matching from kitchen post to shelter handover.
                  </div>
                </div>
              </div>

              <div className="sp-auth-highlight">
                <span className="sp-auth-highlight-icon" aria-hidden="true">
                  <ShieldCheck size={17} strokeWidth={1.75} />
                </span>
                <div>
                  <strong className="sp-auth-highlight-title">PFA food safety aligned</strong>
                  <div className="sp-auth-highlight-desc">
                    4-digit OTP verification and thermal window tracking on every batch.
                  </div>
                </div>
              </div>

              <div className="sp-auth-highlight">
                <span className="sp-auth-highlight-icon" aria-hidden="true">
                  <Users size={17} strokeWidth={1.75} />
                </span>
                <div>
                  <strong className="sp-auth-highlight-title">74+ verified partner shelters</strong>
                  <div className="sp-auth-highlight-desc">
                    Serving Gulberg, Model Town, DHA, Johar Town, and Allama Iqbal Town.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <blockquote className="sp-auth-quote">
            <p className="sp-auth-quote-text">
              &ldquo;With SharePlate&rsquo;s wedding mode, volunteers arrive before midnight and
              deliver untouched banquet trays to 120 children nearby.&rdquo;
            </p>
            <footer className="sp-auth-quote-author">
              &mdash; Mian Tariq Rahman, Nishat Banquet Complex
            </footer>
          </blockquote>
        </aside>

        <main className="sp-auth-form-pane">
          <div className="sp-auth-container" style={{ maxWidth }}>
            <div className="sp-auth-card fade-in">
              <AuthCardCorner corner="tl" />
              <AuthCardCorner corner="tr" />
              <AuthCardCorner corner="bl" />
              <AuthCardCorner corner="br" />
              <div className="sp-auth-card-inner">{children}</div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

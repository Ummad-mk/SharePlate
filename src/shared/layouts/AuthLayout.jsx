import { Link } from 'react-router-dom';
import { Clock, Moon, ShieldCheck, Sun, Users } from 'lucide-react';
import { useTheme } from '@/shared/context/ThemeContext.jsx';
import { StatusPill } from '@/shared/components/ui';
import { KashiFrieze, MuhrSeal, PageCornerArches } from '@/shared/components/heritage';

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
      <header className="navbar" role="banner">
        <KashiFrieze size="sm" />
        <div className="container nav-container">
          <Link to="/" className="brand-logo" aria-label="SharePlate Home">
            <img
              src="/assets/shareplate_mark.svg"
              alt="SharePlate"
              className="brand-logo-img"
              width="36"
              height="36"
            />
            <span className="logo-text">
              Share<span>Plate</span>
            </span>
          </Link>

          <div className="nav-actions">
            <button
              type="button"
              className="btn-icon theme-toggle-btn"
              aria-label="Toggle dark mode"
              onClick={toggleTheme}
            >
              {theme === 'dark' ? (
                <Sun size={18} strokeWidth={1.6} />
              ) : (
                <Moon size={18} strokeWidth={1.6} />
              )}
            </button>
            <Link to={backTo} className="btn btn-outline btn-sm">
              {backLabel}
            </Link>
          </div>
        </div>
      </header>

      <div className="sp-auth-split">
        <aside className="sp-auth-aside heritage-jali-bg sp-lantern-focal" aria-label="SharePlate Network Overview">
          <div>
            <MuhrSeal variant="brass" label="Lahore Food Rescue Network" />
            <h2 className="sp-auth-aside-title">{asideTitle}</h2>
            <p className="sp-auth-aside-sub">{asideSubtitle}</p>

            <div className="sp-auth-highlights">
              <div className="sp-auth-highlight">
                <span className="sp-auth-highlight-icon" aria-hidden="true">
                  <Clock size={18} strokeWidth={1.7} />
                </span>
                <div>
                  <strong style={{ color: '#fff', fontSize: 'var(--size-sm)' }}>
                    45-minute average rescue
                  </strong>
                  <div style={{ fontSize: 'var(--size-xs)', color: 'var(--section-dark-muted)' }}>
                    Real-time matching from kitchen post to shelter handover.
                  </div>
                </div>
              </div>

              <div className="sp-auth-highlight">
                <span className="sp-auth-highlight-icon" aria-hidden="true">
                  <ShieldCheck size={18} strokeWidth={1.7} />
                </span>
                <div>
                  <strong style={{ color: '#fff', fontSize: 'var(--size-sm)' }}>
                    PFA food safety aligned
                  </strong>
                  <div style={{ fontSize: 'var(--size-xs)', color: 'var(--section-dark-muted)' }}>
                    4-digit OTP verification and thermal window tracking on every batch.
                  </div>
                </div>
              </div>

              <div className="sp-auth-highlight">
                <span className="sp-auth-highlight-icon" aria-hidden="true">
                  <Users size={18} strokeWidth={1.7} />
                </span>
                <div>
                  <strong style={{ color: '#fff', fontSize: 'var(--size-sm)' }}>
                    74+ verified partner shelters
                  </strong>
                  <div style={{ fontSize: 'var(--size-xs)', color: 'var(--section-dark-muted)' }}>
                    Serving Gulberg, Model Town, DHA, Johar Town, and Allama Iqbal Town.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <blockquote className="sp-auth-quote" style={{ margin: 0 }}>
            &ldquo;With SharePlate&rsquo;s wedding mode, volunteers arrive before midnight and
            deliver untouched banquet trays to 120 children nearby.&rdquo;
            <footer
              style={{
                marginTop: 'var(--space-2)',
                fontSize: 'var(--size-xs)',
                color: 'var(--section-dark-muted)',
              }}
            >
              &mdash; Mian Tariq Rahman, Nishat Banquet Complex
            </footer>
          </blockquote>
        </aside>

        <main className="sp-auth-form-pane sp-page-with-arches">
          <PageCornerArches size="sm" />
          <div className="sp-auth-container" style={{ maxWidth }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

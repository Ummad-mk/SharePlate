import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, ShieldCheck, Users } from 'lucide-react';
import { MiniArchCorner } from '@/shared/components/heritage';

function AuthCardCorner({ corner }) {
  return <MiniArchCorner className="sp-auth-card-corner" corner={corner} />;
}

export default function AuthLayout({
  backTo = '/',
  backLabel = 'Back home',
  maxWidth = '540px',
  asideTitle = 'Fresh surplus, delivered with dignity.',
  asideSubtitle = 'Join Lahore kitchens, verified NGOs, and volunteer riders moving warm meals from events and bakeries to neighborhood shelters.',
  children,
}) {
  return (
    <div className="sp-auth-shell" style={{ overflowX: 'clip' }}>
      <header className="navbar sp-auth-navbar" role="banner">
        <div className="container nav-container">
          <Link to="/" className="brand-logo" aria-label="SharePlate Home">
            <img
              src="/assets/shareplate_logo.png?v=2"
              alt=""
              className="brand-logo-img"
              width="34"
              height="34"
            />
            <span className="logo-text">
              Share<span>Plate</span>
            </span>
          </Link>

          <div className="nav-actions sp-auth-nav-actions">
            <Link to={backTo} className="btn btn-outline btn-sm sp-auth-back-link">
              <ArrowLeft size={14} strokeWidth={1.85} aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="sp-auth-split">
        <aside className="sp-auth-aside" aria-label="SharePlate Network Overview">
          <div className="sp-auth-aside-monument" aria-hidden="true">
            <img src="/assets/heritage/badshahi-mosque.png" alt="" loading="lazy" decoding="async" />
          </div>

          <div className="sp-auth-aside-top">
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
                  <strong className="sp-auth-highlight-title">Verified partner shelters</strong>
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
              &mdash; Mian Tariq Rahman, Nishat Banquet Complex &middot; Illustrative pilot story
            </footer>
          </blockquote>
        </aside>

        <main className="sp-auth-form-pane sp-brick-band sp-brick-band--soft">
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

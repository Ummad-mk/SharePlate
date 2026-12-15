import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Globe, LogOut, Moon, Settings, Sun } from 'lucide-react';
import { useTheme } from '@/shared/context/ThemeContext.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { useLanguage } from '@/shared/context/LanguageContext.jsx';
import NotificationBell from '@/shared/components/NotificationBell.jsx';
import { Avatar, RoleBadge } from '@/shared/components/ui';
import { DonatePlateIcon, HeritageButton } from '@/shared/components/heritage';

function NavFlowerPip({ className = '' }) {
  return (
    <span className={`sp-nav-active-pip ${className}`.trim()} aria-hidden="true">
      <svg width="9" height="9" viewBox="0 0 16 16" fill="none">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="8"
            cy="3.4"
            rx="1.45"
            ry="2.6"
            transform={`rotate(${deg} 8 8)`}
            fill="#BD4A25"
          />
        ))}
        <circle cx="8" cy="8" r="2.1" fill="#F6DFB0" stroke="#BD4A25" strokeWidth="0.7" />
      </svg>
    </span>
  );
}

export default function AppHeader({
  mode = 'public',
  home = false,
  navLinks = [],
  drawerFooter = null,
  hideOnScroll = false,
}) {
  const { theme, toggleTheme } = useTheme();
  const { currentUser, logout, ROLE_DASHBOARD_ROUTES } = useAuth();
  const { toast } = useToast();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const settingsRef = useRef(null);

  useEffect(() => {
    setDrawerOpen(false);
    setSettingsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!settingsOpen) return undefined;
    const onPointerDown = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [settingsOpen]);

  useEffect(() => {
    document.body.classList.toggle('drawer-open', drawerOpen);
    return () => document.body.classList.remove('drawer-open');
  }, [drawerOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (drawerOpen) setDrawerOpen(false);
        if (settingsOpen) setSettingsOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, settingsOpen]);

  useEffect(() => {
    if (!hideOnScroll) return undefined;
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
  }, [drawerOpen, hideOnScroll]);

  const handleSetTheme = (next) => {
    if (theme !== next) {
      toggleTheme();
      toast(`Switched to ${next} theme`, 'info', 2000);
    }
  };

  const handleSetLanguage = (next) => {
    if (lang !== next) {
      setLang(next);
      toast(next === 'ur' ? 'زبان اردو میں تبدیل کر دی گئی' : 'Switched language to English', 'info', 2000);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const portalPath = currentUser
    ? ROLE_DASHBOARD_ROUTES[currentUser.role] || '/login'
    : '/login';

  const isHomePublic = home && mode === 'public';

  return (
    <>
      <header
        className={`navbar sp-heritage-navbar${isHomePublic ? ' sp-heritage-navbar--home' : ''}${
          navHidden ? ' nav-hidden' : ''
        }`}
        role="banner"
      >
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

          <nav
            className="nav-menu sp-nav-menu"
            aria-label={mode === 'portal' ? 'Portal Navigation' : 'Main Navigation'}
          >
            {navLinks.map((item, idx) => (
              <span key={item.to} className="sp-nav-item-wrap">
                {idx > 0 ? <span className="sp-nav-sep" aria-hidden="true" /> : null}
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `nav-link sp-nav-link${isActive ? ' active' : ''}${
                      isHomePublic && idx === 0 ? ' sp-nav-link--home-hint' : ''
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      <NavFlowerPip
                        className={
                          isActive || (isHomePublic && idx === 0) ? 'is-visible' : 'is-focus-only'
                        }
                      />
                    </>
                  )}
                </NavLink>
              </span>
            ))}
          </nav>

          <div className="nav-actions">
            {currentUser ? <NotificationBell /> : null}

            <div className="sp-settings-wrap" ref={settingsRef}>
              <button
                type="button"
                className={`sp-nav-settings${settingsOpen ? ' is-open' : ''}`}
                aria-label={t('settings')}
                aria-expanded={settingsOpen}
                aria-haspopup="true"
                onClick={() => setSettingsOpen((v) => !v)}
              >
                <Settings size={15} strokeWidth={1.7} className="sp-nav-settings-icon" />
                <span className="sp-settings-label">{t('settings')}</span>
              </button>

              {settingsOpen ? (
                <div className="sp-settings-panel" role="dialog" aria-label={t('settings')}>
                  <div className="sp-settings-title">{t('settings')}</div>

                  <div className="sp-settings-group">
                    <span className="sp-settings-key">
                      {theme === 'dark' ? <Moon size={14} strokeWidth={1.7} /> : <Sun size={14} strokeWidth={1.7} />}
                      {t('appearance')}
                    </span>
                    <div className="sp-settings-segmented" role="group" aria-label={t('appearance')}>
                      <button
                        type="button"
                        className={`sp-seg-btn${theme === 'light' ? ' active' : ''}`}
                        aria-pressed={theme === 'light'}
                        onClick={() => handleSetTheme('light')}
                      >
                        <Sun size={13} strokeWidth={1.7} />
                        {t('lightMode')}
                      </button>
                      <button
                        type="button"
                        className={`sp-seg-btn${theme === 'dark' ? ' active' : ''}`}
                        aria-pressed={theme === 'dark'}
                        onClick={() => handleSetTheme('dark')}
                      >
                        <Moon size={13} strokeWidth={1.7} />
                        {t('darkMode')}
                      </button>
                    </div>
                  </div>

                  <div className="sp-settings-group">
                    <span className="sp-settings-key">
                      <Globe size={14} strokeWidth={1.7} />
                      {t('language')}
                    </span>
                    <div className="sp-settings-segmented" role="group" aria-label={t('language')}>
                      <button
                        type="button"
                        className={`sp-seg-btn${lang === 'en' ? ' active' : ''}`}
                        aria-pressed={lang === 'en'}
                        onClick={() => handleSetLanguage('en')}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        className={`sp-seg-btn${lang === 'ur' ? ' active' : ''}`}
                        aria-pressed={lang === 'ur'}
                        onClick={() => handleSetLanguage('ur')}
                      >
                        اردو
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {mode === 'public' ? (
              <>
                <Link to={portalPath} className="sp-nav-login">
                  <svg className="sp-nav-login-frame" viewBox="0 0 68 42" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      d="M5.5 1 H62.5 L67 5.5 V36.5 L62.5 41 H5.5 L1 36.5 V5.5 Z"
                      fill="var(--bg-surface)"
                      stroke="#C5A267"
                      strokeWidth="1.2"
                    />
                  </svg>
                  <span className="sp-nav-btn-txt">{currentUser ? t('myPortal') : t('login')}</span>
                </Link>
                {!currentUser ? (
                  <Link to="/signup" className="sp-nav-signup">
                    <span className="sp-nav-signup-inner" aria-hidden="true" />
                    {['tl', 'tr', 'bl', 'br'].map((c) => (
                      <svg key={c} className={`sp-nav-signup-curl sp-nav-signup-curl--${c}`} viewBox="0 0 12 12" fill="none" aria-hidden="true">
                        <path d="M1.5 9 C1.5 4.5 4.5 1.5 9 1.5" stroke="#C5A678" strokeWidth="0.9" strokeLinecap="round" />
                        <circle cx="3.2" cy="3.2" r="1" fill="#C48F58" fillOpacity="0.8" />
                      </svg>
                    ))}
                    <span className="sp-nav-btn-txt">{t('signup')}</span>
                  </Link>
                ) : null}
                <HeritageButton
                  to="/donor/post-food"
                  variant="primary"
                  size="sm"
                  flourish={isHomePublic}
                  icon={<DonatePlateIcon size={isHomePublic ? 24 : 22} />}
                  className="sp-nav-hb-donate"
                >
                  {t('donateFood')}
                </HeritageButton>
              </>
            ) : currentUser ? (
              <div id="user-nav-profile" className="sp-user-chip">
                <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
                <div className="user-info-text">
                  <div className="sp-user-name">{currentUser.name}</div>
                  <RoleBadge role={currentUser.role} />
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-outline btn-sm logout-nav-btn"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut size={14} strokeWidth={1.7} />
                  <span className="logout-label">Log out</span>
                </button>
              </div>
            ) : null}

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
      <div
        className={`mobile-nav-drawer${drawerOpen ? ' open' : ''}`}
        role="navigation"
        aria-label="Mobile Navigation"
      >
        {navLinks.map((item) => {
          const Icon = item.Icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `nav-link sp-drawer-link${isActive ? ' active' : ''}`
              }
            >
              {Icon ? <Icon size={16} strokeWidth={1.6} /> : null}
              <span>{item.mobileLabel || item.label}</span>
            </NavLink>
          );
        })}
        <hr className="sp-drawer-divider" />
        <div className="sp-drawer-settings">
          <div className="sp-settings-title">
            <Settings size={13} strokeWidth={1.7} />
            <span>{t('settings')}</span>
          </div>
          <div className="sp-settings-group">
            <span className="sp-settings-key">{t('appearance')}</span>
            <div className="sp-settings-segmented" role="group" aria-label={t('appearance')}>
              <button
                type="button"
                className={`sp-seg-btn${theme === 'light' ? ' active' : ''}`}
                aria-pressed={theme === 'light'}
                onClick={() => handleSetTheme('light')}
              >
                <Sun size={13} strokeWidth={1.7} />
                {t('lightMode')}
              </button>
              <button
                type="button"
                className={`sp-seg-btn${theme === 'dark' ? ' active' : ''}`}
                aria-pressed={theme === 'dark'}
                onClick={() => handleSetTheme('dark')}
              >
                <Moon size={13} strokeWidth={1.7} />
                {t('darkMode')}
              </button>
            </div>
          </div>
          <div className="sp-settings-group">
            <span className="sp-settings-key">{t('language')}</span>
            <div className="sp-settings-segmented" role="group" aria-label={t('language')}>
              <button
                type="button"
                className={`sp-seg-btn${lang === 'en' ? ' active' : ''}`}
                aria-pressed={lang === 'en'}
                onClick={() => handleSetLanguage('en')}
              >
                English
              </button>
              <button
                type="button"
                className={`sp-seg-btn${lang === 'ur' ? ' active' : ''}`}
                aria-pressed={lang === 'ur'}
                onClick={() => handleSetLanguage('ur')}
              >
                اردو
              </button>
            </div>
          </div>
        </div>
        {drawerFooter ? (
          <>
            <hr className="sp-drawer-divider" />
            {drawerFooter}
          </>
        ) : null}
      </div>
    </>
  );
}

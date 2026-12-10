import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/shared/context/ThemeContext.jsx';

export default function AuthLayout({
  backTo = '/',
  backLabel = 'Back home',
  maxWidth = '540px',
  children,
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="sp-auth-shell">
      <header className="navbar" role="banner">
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

      <main className="sp-auth-main">
        <div className="sp-auth-container" style={{ maxWidth }}>
          {children}
        </div>
      </main>
    </div>
  );
}

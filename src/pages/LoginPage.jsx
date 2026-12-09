import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const QUICK_ROLES = [
  {
    role: 'donor',
    emoji: '🍲',
    title: 'Donor Portal',
    subtitle: 'Post & track meals',
    borderColor: 'rgba(245,158,11,0.5)'
  },
  {
    role: 'receiver',
    emoji: '🤝',
    title: 'Receiver Portal',
    subtitle: 'Browse feed & claims',
    borderColor: 'rgba(3,105,161,0.5)'
  },
  {
    role: 'volunteer',
    emoji: '🚴',
    title: 'Volunteer Hero',
    subtitle: 'Rescue tasks & route',
    borderColor: 'rgba(21,128,61,0.5)'
  },
  {
    role: 'admin',
    emoji: '📊',
    title: 'Admin Console',
    subtitle: 'Platform moderation',
    borderColor: 'rgba(126,34,206,0.5)'
  }
];

export default function LoginPage() {
  const { loginAs } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const preRole = searchParams.get('role');
  const redirectTarget = searchParams.get('redirect');
  const validRole = ['donor', 'receiver', 'volunteer', 'admin'].includes(preRole) ? preRole : 'donor';

  const [role, setRole] = useState(validRole);
  const [email, setEmail] = useState('usman@nishatbanquets.pk');
  const [password, setPassword] = useState('••••••••');

  useEffect(() => {
    if (preRole && ['donor', 'receiver', 'volunteer', 'admin'].includes(preRole)) {
      setRole(preRole);
    }
  }, [preRole]);

  const handleLogin = (targetRole, customData = {}) => {
    const { redirectPath } = loginAs(targetRole, customData);
    toast(`Signed in as ${targetRole}`, 'success', 2500);
    navigate(redirectTarget || redirectPath, { replace: true });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleLogin(role, email ? { email } : {});
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)' }}>
      <header className="navbar" role="banner">
        <div className="container nav-container">
          <Link to="/" className="brand-logo" aria-label="SharePlate Home">
            <img src="/assets/shareplate_logo.svg" alt="SharePlate Logo" className="brand-logo-img" width="36" height="36" />
            <span className="logo-text">Share<span>Plate</span></span>
          </Link>

          <div className="nav-actions">
            <button
              type="button"
              className="btn-icon theme-toggle-btn"
              aria-label="Toggle Dark Mode"
              onClick={toggleTheme}
            >
              <span style={{ display: theme === 'dark' ? 'none' : 'inline-block' }}>🌙</span>
              <span style={{ display: theme === 'dark' ? 'inline-block' : 'none' }}>☀️</span>
            </button>
            <Link to="/" className="btn btn-outline btn-sm">&larr; Back Home</Link>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-xl) var(--space-md)' }}>
        <div className="container" style={{ maxWidth: '520px' }}>
          <div className="form-card fade-in">
            <div style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
              <img
                src="/assets/shareplate_logo.svg"
                alt="SharePlate Logo"
                className="brand-logo-img"
                style={{ width: '68px', height: '68px', margin: '0 auto var(--space-sm)', boxShadow: '0 6px 18px rgba(31,92,74,0.22)' }}
              />
              <span className="section-tag">Role-Based Access</span>
              <h1 style={{ fontSize: 'var(--font-size-2xl)', marginTop: 'var(--space-xs)', marginBottom: 'var(--space-2xs)' }}>
                Welcome to SharePlate
              </h1>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                Choose your community role below to explore the customized workflow.
              </p>
            </div>

            <div
              style={{
                marginBottom: 'var(--space-xl)',
                background: 'var(--color-bg-alt)',
                padding: 'var(--space-md)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)'
              }}
            >
              <div
                style={{
                  fontSize: 'var(--font-size-xs)',
                  fontWeight: 500,
                  color: 'var(--color-text-muted)',
                  marginBottom: 'var(--space-sm)',
                  textAlign: 'center'
                }}
              >
                One-click role switching
              </div>
              <div className="grid-cols-2" style={{ gap: 'var(--space-xs)' }}>
                {QUICK_ROLES.map((item) => {
                  const Icon = item.Icon;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      className="btn btn-outline quick-login-btn"
                      onClick={() => handleLogin(item.role)}
                      style={{ borderColor: item.borderColor, justifyContent: 'flex-start', textAlign: 'left' }}
                    >
                      <Icon size={18} strokeWidth={1.6} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                      <div>
                        <strong style={{ display: 'block', fontSize: '13px', fontWeight: 600 }}>{item.title}</strong>
                        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{item.subtitle}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-center" style={{ marginBottom: 'var(--space-md)', position: 'relative' }}>
              <hr style={{ width: '100%', border: 'none', borderTop: '1px solid var(--color-border)' }} />
              <span
                style={{
                  position: 'absolute',
                  background: 'var(--color-surface)',
                  paddingInline: 'var(--space-sm)',
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--color-text-muted)'
                }}
              >
                or sign in with custom details
              </span>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="login-role">
                  Select Role <span className="required">*</span>
                </label>
                <select
                  id="login-role"
                  className="form-control"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                >
                  <option value="donor">Donor (Restaurant, Wedding Hall, Household)</option>
                  <option value="receiver">Receiver (NGO, Orphanage, Shelter)</option>
                  <option value="volunteer">Volunteer (Food Rescue Transporter)</option>
                  <option value="admin">Platform Admin &amp; Safety Moderator</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="login-email">Email or Phone</label>
                <input
                  type="text"
                  id="login-email"
                  className="form-control"
                  placeholder="e.g. usman@nishatbanquets.pk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="login-pass">Password</label>
                <input
                  type="password"
                  id="login-pass"
                  className="form-control"
                  placeholder="Enter any mock password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                  * Front-end demo simulation: any credentials will succeed.
                </span>
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" style={{ marginTop: 'var(--space-md)' }}>
                Continue to Dashboard &rarr;
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

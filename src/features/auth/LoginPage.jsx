import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Bike, Check, Eye, EyeOff, Handshake, ShieldCheck, Utensils } from 'lucide-react';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import AuthLayout from '@/shared/layouts/AuthLayout.jsx';
import { Field, Input, Select } from '@/shared/components/ui';
import { HeritageButton } from '@/shared/components/heritage';

const QUICK_ROLES = [
  {
    role: 'donor',
    Icon: Utensils,
    title: 'Donor Kitchen',
    subtitle: 'Post & track meals',
  },
  {
    role: 'receiver',
    Icon: Handshake,
    title: 'Receiver NGO',
    subtitle: 'Browse feed & claims',
  },
  {
    role: 'volunteer',
    Icon: Bike,
    title: 'Volunteer Hero',
    subtitle: 'Rescue tasks & route',
  },
  {
    role: 'admin',
    Icon: ShieldCheck,
    title: 'Admin Console',
    subtitle: 'Platform moderation',
  },
];

export default function LoginPage() {
  const { loginAs } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const preRole = searchParams.get('role');
  const redirectTarget = searchParams.get('redirect');
  const validRole = ['donor', 'receiver', 'volunteer', 'admin'].includes(preRole) ? preRole : 'donor';

  const [role, setRole] = useState(validRole);
  const [email, setEmail] = useState('usman@nishatbanquets.pk');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);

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
    <AuthLayout
      backTo="/"
      backLabel="Back home"
      maxWidth="520px"
      asideTitle="Welcome back to the rescue table."
      asideSubtitle="Sign in to post surplus batches, claim meals for your shelter, or coordinate a neighborhood pickup route."
    >
      <div className="sp-auth-head">
        <span className="sp-auth-eyebrow">
          <span className="sp-auth-eyebrow-dot" aria-hidden="true" />
          <span>Community Portal &bull; PFA Aligned</span>
        </span>
        <h1 className="sp-auth-title">Sign in to SharePlate</h1>
        <p className="sp-auth-subtitle">
          Access your kitchen, shelter, or rider portal across Lahore.
        </p>

        <div className="sp-auth-mode-tabs" role="navigation" aria-label="Authentication mode">
          <span className="sp-auth-mode-tab is-active" aria-current="page">
            Sign in
          </span>
          <Link to="/signup" className="sp-auth-mode-tab">
            Create account
          </Link>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="sp-auth-form">
        <Field label="Account role" htmlFor="login-role">
          <Select
            id="login-role"
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="donor">Donor Kitchen (Restaurant / Banquet)</option>
            <option value="receiver">Receiver NGO (Shelter / Relief Org)</option>
            <option value="volunteer">Volunteer Food Hero (Rider)</option>
            <option value="admin">Platform Administrator</option>
          </Select>
        </Field>

        <Field label="Email address" htmlFor="login-email" required>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="name@organization.pk"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>

        <Field
          label="Password"
          htmlFor="login-password"
          hint="Demo environment: any credentials or one-click role below will sign you in."
          required
        >
          <div className="sp-input-wrap">
            <Input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              enterKeyHint="done"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ paddingInlineEnd: '42px' }}
              required
            />
            <button
              type="button"
              className="sp-input-eye"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </Field>

        <div className="sp-auth-submit-wrap">
          <HeritageButton
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            icon={<ArrowRight size={16} strokeWidth={1.9} />}
          >
            Sign in
          </HeritageButton>
        </div>
      </form>

      <div className="sp-auth-divider" aria-hidden="true">
        <span className="sp-auth-divider-line" />
        <span className="sp-auth-divider-label">Instant demo access</span>
        <span className="sp-auth-divider-line" />
      </div>

      <div className="sp-auth-role-grid">
        {QUICK_ROLES.map((item) => {
          const Icon = item.Icon;
          const isSelected = role === item.role;
          return (
            <button
              key={item.role}
              type="button"
              className="sp-role-card"
              aria-pressed={isSelected}
              onClick={() => handleLogin(item.role)}
            >
              <span className="sp-role-card-icon" aria-hidden="true">
                <Icon size={16} strokeWidth={1.85} />
              </span>
              <span className="sp-role-card-copy">
                <strong className="sp-role-card-title">{item.title}</strong>
                <span className="sp-role-card-sub">{item.subtitle}</span>
              </span>
              {isSelected ? (
                <span className="sp-role-card-check" aria-hidden="true">
                  <Check size={12} strokeWidth={2.5} />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <p className="sp-auth-footer-note">
        New to SharePlate?{' '}
        <Link to="/signup" className="sp-auth-inline-link">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}

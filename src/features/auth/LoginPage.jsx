import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Bike, Eye, EyeOff, Handshake, ShieldCheck, Utensils } from 'lucide-react';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import AuthLayout from '@/shared/layouts/AuthLayout.jsx';
import { Button, Card, Field, Input, Select } from '@/shared/components/ui';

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
      backLabel="← Back home"
      maxWidth="520px"
      asideTitle="Welcome back to the rescue table."
      asideSubtitle="Sign in to post surplus batches, claim meals for your shelter, or coordinate a neighborhood pickup route."
    >
      <Card padding="lg" className="fade-in">
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-6, 1.5rem)' }}>
          <img
            src="/assets/shareplate_mark.svg"
            alt="SharePlate"
            style={{ width: '48px', height: '48px', margin: '0 auto var(--space-3, 0.75rem)' }}
          />
          <h1 className="sp-page-title" style={{ fontSize: 'var(--size-2xl)' }}>
            Sign in to SharePlate
          </h1>
          <p className="sp-page-subtitle" style={{ marginInline: 'auto' }}>
            Sign in with your account or switch to any community role below.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <Field label="Account role" htmlFor="login-role">
            <Select
              id="login-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="donor">Donor Kitchen (Restaurant / Banquet)</option>
              <option value="receiver">Receiver NGO (Shelter / Relief Org)</option>
              <option value="volunteer">Volunteer Food Hero (Rider)</option>
              <option value="admin">Platform Administrator</option>
            </Select>
          </Field>

          <Field label="Email address" htmlFor="login-email">
            <Input
              id="login-email"
              type="email"
              placeholder="name@organization.pk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>

          <Field
            label="Password"
            htmlFor="login-password"
            hint="Demo environment: any credentials or one-click role below will sign you in."
          >
            <div className="sp-input-wrap">
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingInlineEnd: '42px' }}
              />
              <button
                type="button"
                className="sp-input-eye"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </Field>

          <Button type="submit" variant="primary" size="lg" fullWidth>
            <span>Continue to dashboard</span>
            <ArrowRight size={16} strokeWidth={1.8} />
          </Button>
        </form>

        <div
          style={{
            marginTop: 'var(--space-6, 1.5rem)',
            paddingTop: 'var(--space-5, 1.25rem)',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <div
            className="sp-muted-xs"
            style={{ fontWeight: 600, textAlign: 'center', marginBottom: 'var(--space-3, 0.75rem)' }}
          >
            One-click role switching
          </div>
          <div className="grid-cols-2" style={{ gap: 'var(--space-2, 0.5rem)' }}>
            {QUICK_ROLES.map((item) => {
              const Icon = item.Icon;
              return (
                <button
                  key={item.role}
                  type="button"
                  className="sp-role-card"
                  aria-pressed={role === item.role}
                  onClick={() => handleLogin(item.role)}
                >
                  <Icon size={18} strokeWidth={1.7} style={{ color: 'var(--action-primary-bg)', flexShrink: 0 }} />
                  <div>
                    <strong style={{ display: 'block', fontSize: 'var(--size-xs)' }}>
                      {item.title}
                    </strong>
                    <span className="sp-muted-xs">{item.subtitle}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <p
          className="sp-muted-xs"
          style={{ textAlign: 'center', marginTop: 'var(--space-5, 1.25rem)' }}
        >
          New to SharePlate Lahore?{' '}
          <Link to="/signup" style={{ color: 'var(--action-primary-bg)', fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
}

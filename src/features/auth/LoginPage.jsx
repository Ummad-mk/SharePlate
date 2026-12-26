import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { getApiErrorMessage } from '@/shared/api';
import AuthLayout from '@/shared/layouts/AuthLayout.jsx';
import { Field, Input } from '@/shared/components/ui';
import { HeritageButton } from '@/shared/components/heritage';
import { GoogleSignInButton } from '@/shared/components/GoogleSignInButton.jsx';
import { GoogleRolePicker } from './GoogleRolePicker.jsx';
import { DemoAccessPanel } from './DemoAccessPanel.jsx';

const DEMO_ENABLED = import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO === 'true';

export default function LoginPage() {
  usePageMeta({
    title: 'Log in | SharePlate Lahore',
    description: 'Sign in to your SharePlate donor, shelter, volunteer, or admin portal.',
    canonicalPath: '/login',
    noIndex: true,
  });
  const { loginWithApi, loginWithGoogle, loginAs, currentUser, isEmailVerified, ROLE_DASHBOARD_ROUTES } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const redirectTarget =
    rawRedirect && /^\/(?!\/|\\)/.test(rawRedirect) ? rawRedirect : null;
  const rawRoleParam = searchParams.get('role');
  const inferredRole =
    rawRoleParam ||
    (redirectTarget?.startsWith('/donor')
      ? 'donor'
      : redirectTarget?.startsWith('/receiver')
        ? 'receiver'
        : redirectTarget?.startsWith('/volunteer')
          ? 'volunteer'
          : null);
  const signupParams = new URLSearchParams();
  if (redirectTarget) signupParams.set('redirect', redirectTarget);
  if (inferredRole) signupParams.set('role', inferredRole);
  const signupTo = signupParams.toString() ? `/signup?${signupParams.toString()}` : '/signup';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [pendingGoogle, setPendingGoogle] = useState(null);

  // Already signed in? Skip the form.
  useEffect(() => {
    if (!currentUser) return;
    navigate(
      isEmailVerified
        ? redirectTarget || ROLE_DASHBOARD_ROUTES[currentUser.role] || '/'
        : '/verify-email',
      { replace: true }
    );
  }, [currentUser, isEmailVerified, navigate, redirectTarget, ROLE_DASHBOARD_ROUTES]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const { redirectPath, requiresVerification, user } = await loginWithApi(cleanEmail, password);
      if (requiresVerification || user.emailVerified === false) {
        toast('Please verify your email to continue.', 'info', 3500);
        navigate('/verify-email', { replace: true });
        return;
      }
      toast(`Welcome back, ${user.name?.split(' ')[0] || 'friend'}!`, 'success', 2500);
      navigate(redirectTarget || redirectPath, { replace: true });
    } catch (err) {
      const raw = getApiErrorMessage(err, 'Could not sign you in. Check your email and password.');
      setError(String(raw).replace(/^email:\s*/i, ''));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleCredential = async (idToken, chosenRole) => {
    setError('');
    setSubmitting(true);
    try {
      const result = await loginWithGoogle(idToken, chosenRole);
      if (result?.requiresRole) {
        setPendingGoogle({ idToken, profile: result.googleProfile });
        return;
      }
      setPendingGoogle(null);
      const { redirectPath, user } = result;
      toast(`Welcome, ${user.name?.split(' ')[0] || 'friend'}!`, 'success', 2500);
      navigate(redirectTarget || redirectPath, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Google sign-in failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = (targetRole) => {
    const { redirectPath } = loginAs(targetRole);
    toast(`Signed in as ${targetRole}`, 'success', 2500);
    navigate(redirectTarget || redirectPath, { replace: true });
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
        <h1 className="sp-auth-title">Sign in to SharePlate</h1>
        <p className="sp-auth-subtitle">
          Access your kitchen, shelter, or rider portal across Lahore.
        </p>

        <div className="sp-auth-mode-tabs" role="navigation" aria-label="Authentication mode">
          <span className="sp-auth-mode-tab is-active" aria-current="page">
            Sign in
          </span>
          <Link to={signupTo} className="sp-auth-mode-tab">
            Create account
          </Link>
        </div>
      </div>

      {pendingGoogle ? (
        <GoogleRolePicker
          profile={pendingGoogle.profile}
          submitting={submitting}
          onConfirm={(selectedRole) => handleGoogleCredential(pendingGoogle.idToken, selectedRole)}
          onCancel={() => {
            setPendingGoogle(null);
            setError('');
          }}
        />
      ) : (
        <>
      <form onSubmit={handleSubmit} className="sp-auth-form" noValidate>
        {error ? (
          <div className="sp-auth-alert" role="alert">
            {error}
          </div>
        ) : null}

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

        <Field label="Password" htmlFor="login-password" required>
          <div className="sp-input-wrap">
            <Input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              enterKeyHint="done"
              placeholder="Your password"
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

        <div className="sp-auth-row-end">
          <Link to="/forgot-password" className="sp-auth-inline-link">
            Forgot password?
          </Link>
        </div>

        <div className="sp-auth-submit-wrap">
          <HeritageButton
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            disabled={submitting || !email.trim() || !password}
            icon={submitting ? <LogIn size={16} strokeWidth={1.9} /> : <ArrowRight size={16} strokeWidth={1.9} />}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </HeritageButton>
        </div>
      </form>

      <div className="sp-auth-divider" aria-hidden="true">
        <span className="sp-auth-divider-line" />
        <span className="sp-auth-divider-label">or continue with</span>
        <span className="sp-auth-divider-line" />
      </div>

      <GoogleSignInButton
        text="continue_with"
        onCredential={handleGoogleCredential}
        onError={(msg) => setError(msg)}
        disabled={submitting}
      />

      {DEMO_ENABLED ? <DemoAccessPanel onSelect={handleDemo} /> : null}
        </>
      )}

      <p className="sp-auth-footer-note">
        New to SharePlate?{' '}
        <Link to={signupTo} className="sp-auth-inline-link">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}

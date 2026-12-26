import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { authApi, getApiErrorMessage } from '@/shared/api';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import AuthLayout from '@/shared/layouts/AuthLayout.jsx';
import { Field, Input } from '@/shared/components/ui';
import { HeritageButton } from '@/shared/components/heritage';

export default function ResetPasswordPage() {
  usePageMeta({
    title: 'Reset Password | SharePlate Lahore',
    description: 'Set a new password for your SharePlate account.',
    canonicalPath: '/reset-password',
    noIndex: true,
  });
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const token = params.get('token') || '';

  const [email, setEmail] = useState(params.get('email') || '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Choose a password with at least 6 characters.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await authApi.resetPassword({
        email: email.trim(),
        password,
        ...(token ? { token } : { code: code.trim() }),
      });
      toast('Password updated. Please sign in.', 'success', 3500);
      navigate('/login', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not reset your password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      backTo="/login"
      backLabel="Sign in"
      maxWidth="500px"
      asideTitle="Choose a fresh password and get back to rescuing food."
      asideSubtitle="Use at least 6 characters. You’ll be asked to sign in again afterwards."
    >
      <div className="sp-auth-head">
        <h1 className="sp-auth-title">Set a new password</h1>
        <p className="sp-auth-subtitle">
          {token
            ? 'Your reset link is valid. Choose a new password below.'
            : 'Enter the 6-digit code from your email and choose a new password.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="sp-auth-form" noValidate>
        {error ? (
          <div className="sp-auth-alert" role="alert">
            {error}
          </div>
        ) : null}

        <Field label="Email address" htmlFor="reset-email" required>
          <Input
            id="reset-email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>

        {!token ? (
          <Field label="6-digit code" htmlFor="reset-code" required>
            <Input
              id="reset-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              required
            />
          </Field>
        ) : null}

        <Field label="New password" htmlFor="reset-password" required>
          <div className="sp-input-wrap">
            <Input
              id="reset-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              minLength={6}
              placeholder="Min 6 characters"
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
            disabled={submitting || !email.trim() || (!token && code.length !== 6) || !password}
            icon={<KeyRound size={16} strokeWidth={1.9} />}
          >
            {submitting ? 'Updating…' : 'Update password'}
          </HeritageButton>
        </div>
      </form>

      <p className="sp-auth-footer-note">
        Didn’t get an email?{' '}
        <Link to="/forgot-password" className="sp-auth-inline-link">
          Send a new code
        </Link>
      </p>
    </AuthLayout>
  );
}

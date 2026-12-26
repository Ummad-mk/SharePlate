import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck, Send } from 'lucide-react';
import { authApi, getApiErrorMessage } from '@/shared/api';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import AuthLayout from '@/shared/layouts/AuthLayout.jsx';
import { Field, Input } from '@/shared/components/ui';
import { HeritageButton } from '@/shared/components/heritage';

export default function ForgotPasswordPage() {
  usePageMeta({
    title: 'Forgot Password | SharePlate Lahore',
    description: 'Request a one-time reset code to regain access to your SharePlate account.',
    canonicalPath: '/forgot-password',
    noIndex: true,
  });
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await authApi.forgotPassword(cleanEmail);
      setSent(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      backTo="/login"
      backLabel="Sign in"
      maxWidth="500px"
      asideTitle="Locked out? We’ll get you back to the table."
      asideSubtitle="Enter your email and we’ll send a one-time code to choose a new password."
    >
      {sent ? (
        <div className="sp-verify-state" role="status">
          <span className="sp-verify-icon sp-verify-icon--success" aria-hidden="true">
            <MailCheck size={32} strokeWidth={1.6} />
          </span>
          <h1 className="sp-auth-title">Check your email</h1>
          <p className="sp-auth-subtitle">
            If an account exists for <strong>{email}</strong>, we’ve sent a 6-digit code and a reset
            link. It expires in 30 minutes.
          </p>
          <div className="sp-auth-submit-wrap">
            <Link
              to={`/reset-password?email=${encodeURIComponent(email.trim())}`}
              className="btn btn-primary btn-block"
            >
              Enter reset code
            </Link>
          </div>
          <p className="sp-auth-footer-note">
            <Link to="/login" className="sp-auth-inline-link">
              Back to sign in
            </Link>
          </p>
        </div>
      ) : (
        <>
          <div className="sp-auth-head">
            <h1 className="sp-auth-title">Forgot your password?</h1>
            <p className="sp-auth-subtitle">
              No problem. Tell us the email you registered with and we’ll send you a reset code.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="sp-auth-form" noValidate>
            {error ? (
              <div className="sp-auth-alert" role="alert">
                {error}
              </div>
            ) : null}
            <Field label="Email address" htmlFor="forgot-email" required>
              <Input
                id="forgot-email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                placeholder="name@organization.pk"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>
            <div className="sp-auth-submit-wrap">
              <HeritageButton
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                disabled={submitting || !email.trim()}
                icon={<Send size={16} strokeWidth={1.9} />}
              >
                {submitting ? 'Sending…' : 'Send reset code'}
              </HeritageButton>
            </div>
          </form>
          <p className="sp-auth-footer-note">
            Remembered it?{' '}
            <Link to="/login" className="sp-auth-inline-link">
              Back to sign in
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}

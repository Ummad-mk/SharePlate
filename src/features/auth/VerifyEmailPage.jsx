import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, LogOut, Mail, RefreshCw } from 'lucide-react';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { getApiErrorMessage } from '@/shared/api';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import AuthLayout from '@/shared/layouts/AuthLayout.jsx';
import { Button } from '@/shared/components/ui';
import { HeritageButton } from '@/shared/components/heritage';

const RESEND_SECONDS = 60;
const POLL_MS = 5000;

export default function VerifyEmailPage() {
  usePageMeta({
    title: 'Verify Email | SharePlate Lahore',
    description: 'Verify your email address to activate your SharePlate account.',
    canonicalPath: '/verify-email',
    noIndex: true,
  });
  const {
    currentUser,
    authReady,
    isEmailVerified,
    verifyEmail,
    resendVerification,
    refreshUser,
    logout,
    ROLE_DASHBOARD_ROUTES,
  } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const linkToken = params.get('token');
  const linkEmail = params.get('email');

  const [digits, setDigits] = useState('');
  const [status, setStatus] = useState('idle'); // idle | verifying | success
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const linkHandled = useRef(false);

  const dashboardPath = ROLE_DASHBOARD_ROUTES[currentUser?.role] || '/';
  const email = currentUser?.email || linkEmail || '';

  const finishSuccess = useCallback(
    (redirectPath) => {
      setStatus('success');
      toast('Email verified. Welcome to SharePlate!', 'success', 3500);
      setTimeout(() => navigate(redirectPath || '/', { replace: true }), 1600);
    },
    [navigate, toast]
  );

  // 1. One-tap verification from the emailed link
  useEffect(() => {
    if (!linkToken || !linkEmail || linkHandled.current) return;
    linkHandled.current = true;
    setStatus('verifying');
    verifyEmail({ email: linkEmail, token: linkToken })
      .then(({ redirectPath }) => finishSuccess(redirectPath))
      .catch((err) => {
        setStatus('idle');
        setError(getApiErrorMessage(err, 'This verification link is invalid or has expired.'));
      });
  }, [linkToken, linkEmail, verifyEmail, finishSuccess]);

  // 2. Resend cooldown ticker
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // 3. Poll while waiting so verifying on another device unlocks this screen
  useEffect(() => {
    if (!currentUser || isEmailVerified || status !== 'idle') return undefined;
    const id = setInterval(() => {
      refreshUser().catch(() => {});
    }, POLL_MS);
    return () => clearInterval(id);
  }, [currentUser, isEmailVerified, status, refreshUser]);

  const submitCode = useCallback(
    async (value) => {
      if (!email) return;
      setError('');
      setStatus('verifying');
      try {
        const { redirectPath } = await verifyEmail({ email, code: value });
        finishSuccess(redirectPath);
      } catch (err) {
        setStatus('idle');
        setDigits('');
        setError(getApiErrorMessage(err, 'That code is not correct.'));
      }
    },
    [email, verifyEmail, finishSuccess]
  );

  const handleDigits = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setDigits(value);
    setError('');
    if (value.length === 6) submitCode(value);
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    try {
      const res = await resendVerification();
      if (res?.alreadyVerified) {
        await refreshUser();
        return;
      }
      toast(
        res?.delivered === false
          ? 'We could not send the email right now. Please try again shortly.'
          : 'A fresh code is on its way.',
        res?.delivered === false ? 'warning' : 'success',
        3500
      );
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not resend the email.');
      const match = /wait (\d+)s/.exec(message);
      if (match) setCooldown(Number(match[1]));
      setError(message);
    } finally {
      setResending(false);
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Verified users have nothing to wait for
  if (authReady && currentUser && isEmailVerified && status === 'idle' && !linkToken) {
    return <Navigate to={dashboardPath} replace />;
  }
  // No session and no link: send to sign in
  if (authReady && !currentUser && !linkToken) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AuthLayout
      backTo="/"
      backLabel="Back home"
      maxWidth="520px"
      asideTitle="One quick step before you start rescuing food."
      asideSubtitle="Verifying your email keeps donors, shelters and riders safe and makes sure you never miss a pickup alert."
    >
      {status === 'success' ? (
        <div className="sp-verify-state sp-verify-state--success" role="status">
          <span className="sp-verify-icon sp-verify-icon--success" aria-hidden="true">
            <CheckCircle2 size={34} strokeWidth={1.7} />
          </span>
          <h1 className="sp-auth-title">Email verified</h1>
          <p className="sp-auth-subtitle">Taking you to your dashboard…</p>
        </div>
      ) : (
        <div className="sp-verify-state">
          <span className="sp-verify-icon" aria-hidden="true">
            <Mail size={32} strokeWidth={1.6} />
            <span className="sp-verify-pulse" />
          </span>
          <h1 className="sp-auth-title">
            {status === 'verifying' ? 'Verifying…' : 'Check your inbox'}
          </h1>
          <p className="sp-auth-subtitle">
            {email ? (
              <>
                We sent a 6-digit code and a verification link to <strong>{email}</strong>. Enter the
                code below or tap the link in the email.
              </>
            ) : (
              'We sent a 6-digit code and a verification link to your email address.'
            )}
          </p>

          <div className="sp-verify-code-wrap">
            <label htmlFor="verify-code" className="sp-field-label">
              Verification code
            </label>
            <input
              id="verify-code"
              className={`sp-verify-code${error ? ' is-error' : ''}`}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="••••••"
              value={digits}
              onChange={handleDigits}
              disabled={status === 'verifying' || !email}
              aria-invalid={error ? true : undefined}
              autoFocus
            />
            {error ? (
              <div className="sp-auth-alert" role="alert">
                {error}
              </div>
            ) : null}
          </div>

          <div className="sp-auth-submit-wrap">
            <HeritageButton
              type="button"
              variant="primary"
              size="md"
              fullWidth
              disabled={digits.length !== 6 || status === 'verifying'}
              onClick={() => submitCode(digits)}
              icon={<CheckCircle2 size={16} strokeWidth={1.9} />}
            >
              {status === 'verifying' ? 'Verifying…' : 'Verify email'}
            </HeritageButton>
          </div>

          <div className="sp-verify-waiting" aria-live="polite">
            <span className="sp-verify-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            Waiting for verification… this page updates automatically.
          </div>

          <div className="sp-verify-actions">
            <Button
              variant="outline"
              size="sm"
              onClick={handleResend}
              loading={resending}
              disabled={cooldown > 0 || !currentUser}
            >
              <RefreshCw size={14} strokeWidth={1.8} />
              <span>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend email'}</span>
            </Button>
            {currentUser ? (
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut size={14} strokeWidth={1.8} />
                <span>Use a different account</span>
              </Button>
            ) : (
              <Link to="/login" className="sp-auth-inline-link">
                Back to sign in
              </Link>
            )}
          </div>

          <p className="sp-muted-xs sp-verify-tip">
            Can’t find it? Check your spam folder. Codes expire after 30 minutes.
          </p>
        </div>
      )}
    </AuthLayout>
  );
}

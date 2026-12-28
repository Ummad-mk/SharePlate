import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Bike, Building2, Check, Eye, EyeOff, MapPin, Navigation, UserPlus, Utensils } from 'lucide-react';
import { useAuth, useToast } from '@/shared/context';
import { getApiErrorMessage } from '@/shared/api';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { useGeolocation } from '@/shared/hooks/useGeolocation.js';
import { geocodeLahoreArea } from '@/shared/utils/geocode.js';
import AuthLayout from '@/shared/layouts/AuthLayout.jsx';
import { Button, Chip, Field, FilterBar, Input } from '@/shared/components/ui';
import { HeritageButton } from '@/shared/components/heritage';
import { GoogleSignInButton } from '@/shared/components/GoogleSignInButton.jsx';
import { GoogleRolePicker } from './GoogleRolePicker.jsx';

const QUICK_AREAS = ['Gulberg III', 'Model Town', 'DHA Phase 5', 'Johar Town'];

export default function SignupPage() {
  usePageMeta({
    title: 'Create Account | SharePlate Lahore',
    description: 'Join SharePlate as a food donor kitchen, verified shelter, or volunteer rider in Lahore.',
    canonicalPath: '/signup',
    noIndex: true,
  });
  const { signupWithApi, loginWithGoogle } = useAuth();
  const { toast } = useToast();
  const { coords, setCoords, loading: locating, locate } = useGeolocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const redirectTarget =
    rawRedirect && /^\/(?!\/|\\)/.test(rawRedirect) ? rawRedirect : null;
  const rawRole = (searchParams.get('role') || '').toLowerCase();
  const initialAccountType =
    rawRole === 'donor' || redirectTarget?.startsWith('/donor')
      ? 'donor'
      : rawRole === 'receiver' || rawRole === 'shelter' || rawRole === 'ngo' || redirectTarget?.startsWith('/receiver')
        ? 'shelter'
        : 'rider';
  const roleExplicitlyProvided = Boolean(rawRole) || Boolean(redirectTarget);
  const loginTo = redirectTarget
    ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
    : '/login';

  const [accountType, setAccountType] = useState(initialAccountType);
  const role = accountType === 'donor' ? 'donor' : 'volunteer';
  const [rolePicked, setRolePicked] = useState(roleExplicitlyProvided);
  const [pendingGoogle, setPendingGoogle] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [orgName, setOrgName] = useState('');
  const [areaQuery, setAreaQuery] = useState('Gulberg III');
  const [resolvedArea, setResolvedArea] = useState('Gulberg III');
  const [coordsConfirmed, setCoordsConfirmed] = useState(true);
  const [locationError, setLocationError] = useState('');
  const [radiusKm, setRadiusKm] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showLocationDetails, setShowLocationDetails] = useState(false);
  const [error, setError] = useState('');

  const currentStep = name.trim() && email.trim() && password.length >= 8 ? 1 : 0;

  const handleUseLocation = async () => {
    setLocationError('');
    const pos = await locate();
    if (pos) {
      setResolvedArea('GPS location');
      setAreaQuery('GPS location');
      setCoordsConfirmed(true);
      toast('Base location updated from GPS.', 'success', 2500);
    } else {
      setLocationError('Location permission denied. Search and confirm your Lahore neighborhood below.');
      toast('Location denied. Search your neighborhood below.', 'warning', 3000);
    }
  };

  const handleAreaLookup = async (query = areaQuery) => {
    const clean = (query || '').trim();
    setAreaQuery(query);
    if (!clean) {
      setCoordsConfirmed(false);
      setLocationError('Enter a Lahore neighborhood (e.g. Gulberg III, Model Town, DHA, or Johar Town).');
      return;
    }
    setLocationError('');
    const res = await geocodeLahoreArea(clean);
    if (res) {
      setCoords({ lat: res.lat, lng: res.lng });
      const shortLabel = clean || res.displayName.split(',')[0];
      setResolvedArea(shortLabel);
      setCoordsConfirmed(true);
      toast(`Location set to ${shortLabel}`, 'info', 2500);
    } else {
      setCoords({ lat: NaN, lng: NaN });
      setResolvedArea('');
      setCoordsConfirmed(false);
      setLocationError(
        `Could not find "${clean}" in Lahore. Choose a quick neighborhood chip or enter a valid Lahore area.`
      );
      toast('Area not found in Lahore. Try Gulberg, DHA, or Model Town.', 'warning', 3000);
    }
  };

  const handleGoogleCredential = async (idToken, explicitRole, explicitAccountType) => {
    setError('');
    setSubmitting(true);
    try {
      const roleToSend = explicitRole || (rolePicked ? role : undefined);
      const accountTypeToSend =
        explicitAccountType || (rolePicked ? (accountType === 'shelter' ? 'receiver' : accountType) : undefined);
      const result = await loginWithGoogle(idToken, roleToSend, accountTypeToSend);
      if (result?.requiresRole) {
        setPendingGoogle({ idToken, profile: result.googleProfile });
        return;
      }
      setPendingGoogle(null);
      const { redirectPath, user } = result;
      toast(`Welcome to SharePlate, ${user.name?.split(' ')[0] || 'friend'}!`, 'success', 3000);
      navigate(redirectTarget || redirectPath, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Google sign-up failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 8) {
      toast('Enter your name, email, and a password of at least 8 characters.', 'danger', 3000);
      return;
    }
    if (
      !coordsConfirmed ||
      !Number.isFinite(coords?.lat) ||
      !Number.isFinite(coords?.lng)
    ) {
      setShowLocationDetails(true);
      setLocationError(
        locationError || 'Please select or verify a valid Lahore neighborhood before creating your account.'
      );
      setError('Please confirm a valid Lahore neighborhood to continue.');
      return;
    }
    if (!acceptTerms) {
      setError('Please accept the Terms of Service and Privacy Policy to continue.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const resolvedAccountType = accountType === 'shelter' ? 'receiver' : accountType;
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        accountType: resolvedAccountType,
        phone: phone.trim(),
        orgName: orgName.trim(),
        baseLocation: { type: 'Point', coordinates: [coords.lng, coords.lat] },
        locationVerified: true,
        radiusKm: Number(radiusKm) || 5,
        acceptTerms: true,
      };
      const { redirectPath, requiresVerification } = await signupWithApi(payload);
      if (requiresVerification) {
        toast('Account created. Check your inbox for a verification code.', 'success', 4000);
        navigate('/verify-email', { replace: true });
      } else {
        toast('Account created. Welcome to SharePlate.', 'success', 3000);
        navigate(redirectTarget || redirectPath, { replace: true });
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not create your account. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      backTo={loginTo}
      backLabel="Sign in"
      maxWidth="590px"
      asideTitle="Turn evening surplus into neighborhood nourishment."
      asideSubtitle="Whether you run a banquet kitchen, manage a shelter, or ride after classes, setup takes less than two minutes."
    >
      <div className="sp-auth-head">
        <h1 className="sp-auth-title">Join SharePlate</h1>
        <p className="sp-auth-subtitle">
          Register as a food donor, NGO/shelter, or volunteer rescue rider.
        </p>

        <div className="sp-auth-mode-tabs" role="navigation" aria-label="Authentication mode">
          <Link to={loginTo} className="sp-auth-mode-tab">
            Sign in
          </Link>
          <span className="sp-auth-mode-tab is-active" aria-current="page">
            Create account
          </span>
        </div>
      </div>

      {pendingGoogle ? (
        <GoogleRolePicker
          profile={pendingGoogle.profile}
          submitting={submitting}
          onConfirm={(selectedRole, selectedAccountType) => {
            setAccountType(
              selectedAccountType === 'receiver'
                ? 'shelter'
                : selectedAccountType === 'volunteer'
                  ? 'rider'
                  : 'donor'
            );
            setRolePicked(true);
            handleGoogleCredential(pendingGoogle.idToken, selectedRole, selectedAccountType);
          }}
          onCancel={() => {
            setPendingGoogle(null);
            setError('');
          }}
        />
      ) : (
      <form onSubmit={handleSubmit} className="sp-auth-form">
        <Field label="I want to join as">
          <div className="sp-auth-role-grid sp-auth-role-grid--3">
            <button
              type="button"
              className="sp-role-card"
              aria-pressed={accountType === 'donor'}
              onClick={() => {
                setAccountType('donor');
                setRolePicked(true);
              }}
            >
              <span className="sp-role-card-icon" aria-hidden="true">
                <Utensils size={16} strokeWidth={1.85} />
              </span>
              <span className="sp-role-card-copy">
                <strong className="sp-role-card-title">Food Donor</strong>
                <span className="sp-role-card-sub">Kitchens &amp; halls</span>
              </span>
              {accountType === 'donor' ? (
                <span className="sp-role-card-check" aria-hidden="true">
                  <Check size={12} strokeWidth={2.5} />
                </span>
              ) : null}
            </button>

            <button
              type="button"
              className="sp-role-card"
              aria-pressed={accountType === 'shelter'}
              onClick={() => {
                setAccountType('shelter');
                setRolePicked(true);
              }}
            >
              <span className="sp-role-card-icon" aria-hidden="true">
                <Building2 size={16} strokeWidth={1.85} />
              </span>
              <span className="sp-role-card-copy">
                <strong className="sp-role-card-title">NGO / Shelter</strong>
                <span className="sp-role-card-sub">Claim free meals</span>
              </span>
              {accountType === 'shelter' ? (
                <span className="sp-role-card-check" aria-hidden="true">
                  <Check size={12} strokeWidth={2.5} />
                </span>
              ) : null}
            </button>

            <button
              type="button"
              className="sp-role-card"
              aria-pressed={accountType === 'rider'}
              onClick={() => {
                setAccountType('rider');
                setRolePicked(true);
              }}
            >
              <span className="sp-role-card-icon" aria-hidden="true">
                <Bike size={16} strokeWidth={1.85} />
              </span>
              <span className="sp-role-card-copy">
                <strong className="sp-role-card-title">Volunteer Rider</strong>
                <span className="sp-role-card-sub">Pick up &amp; deliver</span>
              </span>
              {accountType === 'rider' ? (
                <span className="sp-role-card-check" aria-hidden="true">
                  <Check size={12} strokeWidth={2.5} />
                </span>
              ) : null}
            </button>
          </div>
          {accountType !== 'donor' ? (
            <p className="sp-muted-xs" style={{ marginTop: '6px' }}>
              Each role — Food Donors, NGOs / Shelters, and Volunteer Riders — has its own dedicated portal.
            </p>
          ) : null}
        </Field>

        <div className="sp-auth-two-col">
          <Field label="Full name" htmlFor="signup-name" required>
            <Input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              enterKeyHint="next"
              placeholder="e.g. Ayesha Khan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </Field>
          <Field label="Phone number" htmlFor="signup-phone">
            <Input
              id="signup-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              enterKeyHint="next"
              placeholder="+92 300 1234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </Field>
        </div>

        <Field
          label={
            accountType === 'donor'
              ? 'Kitchen / Organization name'
              : accountType === 'shelter'
                ? 'Shelter / NGO name'
                : 'Group / University (optional)'
          }
          htmlFor="signup-org"
        >
          <Input
            id="signup-org"
            name="organization"
            type="text"
            autoComplete="organization"
            enterKeyHint="next"
            placeholder={
              accountType === 'donor'
                ? 'e.g. Nishat Banquets'
                : accountType === 'shelter'
                  ? 'e.g. Edhi Foundation'
                  : 'e.g. UET Lahore'
            }
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
          />
        </Field>

        <div className="sp-auth-two-col">
          <Field label="Email address" htmlFor="signup-email" required>
            <Input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="ayesha@example.pk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>
          <Field label="Password" htmlFor="signup-password" required>
            <div className="sp-input-wrap">
              <Input
                id="signup-password"
                name="new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={8}
                enterKeyHint="done"
                placeholder="Min 8 characters"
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
        </div>

        <div className="sp-auth-location-box">
          <div className="sp-auth-location-head">
            <span className="sp-auth-location-title">
              <MapPin size={15} strokeWidth={1.9} aria-hidden="true" />
              <span>
                Neighborhood ({coordsConfirmed ? resolvedArea : 'Unverified'})
              </span>
            </span>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleUseLocation}
                loading={locating}
              >
                <Navigation size={13} strokeWidth={1.7} />
                <span>{locating ? 'Locating...' : 'GPS'}</span>
              </Button>
              <button
                type="button"
                className="sp-auth-inline-link"
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: '0.8rem' }}
                onClick={() => setShowLocationDetails((v) => !v)}
              >
                {showLocationDetails ? 'Hide' : 'More'}
              </button>
            </div>
          </div>

          <FilterBar>
            {QUICK_AREAS.map((area) => (
              <Chip
                key={area}
                active={coordsConfirmed && resolvedArea === area}
                onClick={() => handleAreaLookup(area)}
              >
                {area}
              </Chip>
            ))}
          </FilterBar>

          {showLocationDetails ? (
            <div style={{ marginTop: 'var(--space-2)' }}>
              <div className="sp-auth-area-search">
                <Input
                  type="text"
                  aria-label="Search Lahore neighborhood"
                  aria-invalid={Boolean(locationError)}
                  enterKeyHint="search"
                  placeholder="Search Lahore neighborhood (e.g. Gulberg, DHA)"
                  value={areaQuery}
                  onChange={(e) => {
                    const next = e.target.value;
                    setAreaQuery(next);
                    setLocationError('');
                    if (next.trim().toLowerCase() !== resolvedArea.toLowerCase()) {
                      setCoordsConfirmed(false);
                    } else {
                      setCoordsConfirmed(true);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAreaLookup(areaQuery);
                    }
                  }}
                />
                <Button type="button" variant="outline" size="sm" onClick={() => handleAreaLookup(areaQuery)}>
                  <MapPin size={13} strokeWidth={1.7} />
                  <span>Set</span>
                </Button>
              </div>
              {locationError ? (
                <div className="sp-auth-alert" role="alert" style={{ marginTop: '8px' }}>
                  {locationError}
                </div>
              ) : null}

              <div className="sp-auth-coords-row">
                <span className="sp-muted-xs tabular-nums">
                  {coordsConfirmed && Number.isFinite(coords?.lat) && Number.isFinite(coords?.lng)
                    ? `Coords: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
                    : 'Coords: Not verified yet'}
                </span>
                <label className="sp-auth-radius-label">
                  <span>Radius:</span>
                  <strong className="sp-auth-radius-val">{radiusKm} km</strong>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    value={radiusKm}
                    onChange={(e) => setRadiusKm(Number(e.target.value))}
                    className="sp-auth-radius-slider"
                  />
                </label>
              </div>
            </div>
          ) : null}
        </div>

        <div className="sp-auth-submit-wrap">
          <label className="sp-auth-terms">
            <input
              type="checkbox"
              checked={acceptTerms}
              required
              aria-required="true"
              onChange={(e) => setAcceptTerms(e.target.checked)}
            />
            <span>
              I agree to the{' '}
              <Link to="/terms" target="_blank" className="sp-auth-inline-link">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/privacy" target="_blank" className="sp-auth-inline-link">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {error ? (
            <div className="sp-auth-alert" role="alert">
              {error}
            </div>
          ) : null}

          <HeritageButton
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            disabled={submitting}
            icon={<UserPlus size={16} strokeWidth={1.85} />}
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </HeritageButton>
        </div>

        <div className="sp-auth-divider" aria-hidden="true">
          <span className="sp-auth-divider-line" />
          <span className="sp-auth-divider-label">or continue with</span>
          <span className="sp-auth-divider-line" />
        </div>

        <GoogleSignInButton
          text="signup_with"
          onCredential={handleGoogleCredential}
          onError={(msg) => setError(msg)}
          disabled={submitting}
        />

        <p className="sp-auth-footer-note">
          Already have an account?{' '}
          <Link to={loginTo} className="sp-auth-inline-link">
            Sign in
          </Link>
        </p>
      </form>
      )}
    </AuthLayout>
  );
}

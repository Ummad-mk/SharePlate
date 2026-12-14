import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff, MapPin, Navigation, UserPlus, Utensils } from 'lucide-react';
import { useAuth, useToast } from '@/shared/context';
import { useGeolocation } from '@/shared/hooks/useGeolocation.js';
import { geocodeLahoreArea } from '@/shared/utils/geocode.js';
import AuthLayout from '@/shared/layouts/AuthLayout.jsx';
import { Button, Card, Chip, Field, FilterBar, Input, StatusPill, Stepper } from '@/shared/components/ui';

const QUICK_AREAS = ['Gulberg III', 'Model Town', 'DHA Phase 5', 'Johar Town'];

export default function SignupPage() {
  const { signupWithApi, loginAs } = useAuth();
  const { toast } = useToast();
  const { coords, setCoords, loading: locating, locate } = useGeolocation();
  const navigate = useNavigate();

  const [role, setRole] = useState('volunteer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [orgName, setOrgName] = useState('');
  const [areaQuery, setAreaQuery] = useState('Gulberg III');
  const [radiusKm, setRadiusKm] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const currentStep = name.trim() && email.trim() && password.length >= 6 ? 1 : 0;

  const handleUseLocation = async () => {
    const pos = await locate();
    if (pos) {
      toast('Base location updated from GPS.', 'success', 2500);
    } else {
      toast('Location denied. Search your neighborhood below.', 'warning', 3000);
    }
  };

  const handleAreaLookup = async (query = areaQuery) => {
    setAreaQuery(query);
    const res = await geocodeLahoreArea(query);
    if (res) {
      setCoords({ lat: res.lat, lng: res.lng });
      toast(`Location set to ${res.displayName}`, 'info', 2500);
    } else {
      toast('Area not found in Lahore. Try Gulberg, DHA, or Model Town.', 'warning', 2500);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) {
      toast('Enter your name, email, and a password of at least 6 characters.', 'danger', 3000);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        phone: phone.trim(),
        orgName: orgName.trim(),
        baseLocation: { type: 'Point', coordinates: [coords.lng, coords.lat] },
        radiusKm: Number(radiusKm) || 5,
      };
      const { redirectPath } = await signupWithApi(payload);
      toast('Account created. Welcome to SharePlate.', 'success', 3000);
      navigate(redirectPath, { replace: true });
    } catch {
      const fallbackRole = role === 'volunteer' ? 'receiver' : 'donor';
      const { redirectPath } = loginAs(fallbackRole, {
        name: name.trim(),
        email: email.trim(),
        organization: orgName.trim() || name.trim(),
      });
      toast('Registered in local demo mode.', 'info', 3000);
      navigate(redirectPath, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      backTo="/login"
      backLabel="Log in"
      maxWidth="580px"
      asideTitle="Turn evening surplus into neighborhood nourishment."
      asideSubtitle="Whether you run a banquet kitchen, manage a shelter, or ride after classes, setup takes less than two minutes."
    >
      <Card padding="lg" className="fade-in">
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-5, 1.25rem)' }}>
          <StatusPill status="available" label="Create account" showDot={false} />
          <h1 className="sp-page-title sp-mt-md" style={{ fontSize: 'var(--size-2xl)' }}>
            Join SharePlate Lahore
          </h1>
          <p className="sp-page-subtitle" style={{ marginInline: 'auto' }}>
            Register as a food donor or a volunteer / NGO shelter.
          </p>
        </div>

        <Stepper
          steps={[
            { id: 'account', label: 'Role & account' },
            { id: 'location', label: 'Neighborhood & radius' },
          ]}
          currentStep={currentStep}
        />

        <form onSubmit={handleSubmit}>
          <Field label="I want to join as">
            <div className="grid-cols-2" style={{ gap: 'var(--space-2, 0.5rem)' }}>
              <button
                type="button"
                className="sp-role-card"
                aria-pressed={role === 'donor'}
                onClick={() => setRole('donor')}
              >
                <Utensils size={18} strokeWidth={1.7} style={{ color: 'var(--action-primary-bg)', flexShrink: 0 }} />
                <div>
                  <strong style={{ display: 'block', fontSize: 'var(--size-xs)' }}>Food Donor</strong>
                  <span className="sp-muted-xs">Kitchens, halls &amp; bakeries</span>
                </div>
              </button>
              <button
                type="button"
                className="sp-role-card"
                aria-pressed={role === 'volunteer'}
                onClick={() => setRole('volunteer')}
              >
                <Building2 size={18} strokeWidth={1.7} style={{ color: 'var(--action-primary-bg)', flexShrink: 0 }} />
                <div>
                  <strong style={{ display: 'block', fontSize: 'var(--size-xs)' }}>Volunteer / NGO</strong>
                  <span className="sp-muted-xs">Shelters &amp; rescue riders</span>
                </div>
              </button>
            </div>
          </Field>

          <div className="grid-cols-2">
            <Field label="Full name" htmlFor="signup-name" required>
              <Input
                id="signup-name"
                type="text"
                placeholder="e.g. Ayesha Khan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Field>
            <Field label="Phone number" htmlFor="signup-phone">
              <Input
                id="signup-phone"
                type="tel"
                placeholder="+92 300 1234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </Field>
          </div>

          <Field
            label={role === 'donor' ? 'Kitchen / Organization name' : 'Shelter / NGO name (optional)'}
            htmlFor="signup-org"
          >
            <Input
              id="signup-org"
              type="text"
              placeholder={role === 'donor' ? 'e.g. Nishat Banquets' : 'e.g. Edhi Foundation'}
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
            />
          </Field>

          <div className="grid-cols-2">
            <Field label="Email address" htmlFor="signup-email" required>
              <Input
                id="signup-email"
                type="email"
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
                  type={showPassword ? 'text' : 'password'}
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
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </Field>
          </div>

          <div
            style={{
              padding: 'var(--space-4, 1rem)',
              borderRadius: 'var(--radius-lg, 16px)',
              background: 'var(--bg-sunken)',
              border: '1px solid var(--border-subtle)',
              marginBottom: 'var(--space-5, 1.25rem)',
            }}
          >
            <div className="flex-between sp-mb-sm" style={{ flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              <span style={{ fontSize: 'var(--size-sm)', fontWeight: 600 }}>
                Base neighborhood &amp; alert radius
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleUseLocation}
                loading={locating}
              >
                <Navigation size={13} strokeWidth={1.6} />
                <span>{locating ? 'Locating...' : 'Use my location'}</span>
              </Button>
            </div>

            <FilterBar className="sp-mb-sm">
              {QUICK_AREAS.map((area) => (
                <Chip
                  key={area}
                  active={areaQuery === area}
                  onClick={() => handleAreaLookup(area)}
                >
                  {area}
                </Chip>
              ))}
            </FilterBar>

            <div className="sp-inline-gap sp-mb-sm" style={{ width: '100%' }}>
              <Input
                type="text"
                placeholder="Search Lahore neighborhood (e.g. Gulberg, DHA)"
                value={areaQuery}
                onChange={(e) => setAreaQuery(e.target.value)}
              />
              <Button variant="outline" size="sm" onClick={() => handleAreaLookup(areaQuery)}>
                <MapPin size={13} strokeWidth={1.6} />
                <span>Set</span>
              </Button>
            </div>

            <div className="flex-between" style={{ gap: 'var(--space-3)' }}>
              <span className="sp-muted-xs tabular-nums">
                Coords: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
              </span>
              <label className="sp-inline-gap-xs sp-muted-xs">
                <span>Radius:</span>
                <strong style={{ color: 'var(--action-primary-bg)' }}>{radiusKm} km</strong>
                <input
                  type="range"
                  min="1"
                  max="15"
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  style={{ accentColor: 'var(--action-primary-bg)' }}
                />
              </label>
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
            <UserPlus size={18} strokeWidth={1.6} />
            <span>{submitting ? 'Creating account...' : 'Create account'}</span>
          </Button>

          <p
            className="sp-muted-xs"
            style={{ textAlign: 'center', marginTop: 'var(--space-4, 1rem)' }}
          >
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--action-primary-bg)', fontWeight: 600 }}>
              Log in
            </Link>
          </p>
        </form>
      </Card>
    </AuthLayout>
  );
}

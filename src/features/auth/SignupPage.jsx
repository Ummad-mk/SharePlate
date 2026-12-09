import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, MapPin, Moon, Navigation, Sun, UserPlus, Utensils } from 'lucide-react';
import { useAuth, useTheme, useToast } from '@/shared/context';
import { useGeolocation } from '@/shared/hooks/useGeolocation.js';
import { geocodeLahoreArea } from '@/shared/utils/geocode.js';

export default function SignupPage() {
  const { signupWithApi, loginAs } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const { coords, setCoords, loading: locating, locate } = useGeolocation();
  const navigate = useNavigate();

  const [role, setRole] = useState('volunteer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [orgName, setOrgName] = useState('');
  const [areaQuery, setAreaQuery] = useState('Gulberg III');
  const [radiusKm, setRadiusKm] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const handleUseLocation = async () => {
    const pos = await locate();
    if (pos) {
      toast('Base location updated from GPS.', 'success', 2500);
    } else {
      toast('Location denied. Search your neighborhood below.', 'warning', 3000);
    }
  };

  const handleAreaLookup = async () => {
    const res = await geocodeLahoreArea(areaQuery);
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
        radiusKm: Number(radiusKm) || 5
      };
      const { redirectPath } = await signupWithApi(payload);
      toast('Account created. Welcome to SharePlate.', 'success', 3000);
      navigate(redirectPath, { replace: true });
    } catch {
      // Offline / no-backend demo fallback
      const fallbackRole = role === 'volunteer' ? 'receiver' : 'donor';
      const { redirectPath } = loginAs(fallbackRole, {
        name: name.trim(),
        email: email.trim(),
        organization: orgName.trim() || name.trim()
      });
      toast('Registered in local demo mode.', 'info', 3000);
      navigate(redirectPath, { replace: true });
    } finally {
      setSubmitting(false);
    }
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
            <button type="button" className="btn-icon theme-toggle-btn" aria-label="Toggle Dark Mode" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun size={18} strokeWidth={1.6} /> : <Moon size={18} strokeWidth={1.6} />}
            </button>
            <Link to="/login" className="btn btn-outline btn-sm">Log in</Link>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-xl) var(--space-md)' }}>
        <div className="container" style={{ maxWidth: '580px' }}>
          <div className="form-card fade-in">
            <div style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
              <span className="section-tag">Create Account</span>
              <h1 style={{ fontSize: 'var(--font-size-2xl)', marginTop: 'var(--space-xs)' }}>
                Join SharePlate Lahore
              </h1>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                Register as a food donor or a volunteer / NGO shelter.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">I want to join as</label>
                <div className="grid-cols-2" style={{ gap: 'var(--space-xs)' }}>
                  <button
                    type="button"
                    className={`btn ${role === 'donor' ? 'btn-green' : 'btn-outline'}`}
                    onClick={() => setRole('donor')}
                  >
                    <Utensils size={16} strokeWidth={1.6} />
                    <span>Food Donor</span>
                  </button>
                  <button
                    type="button"
                    className={`btn ${role === 'volunteer' ? 'btn-green' : 'btn-outline'}`}
                    onClick={() => setRole('volunteer')}
                  >
                    <Building2 size={16} strokeWidth={1.6} />
                    <span>Volunteer / NGO</span>
                  </button>
                </div>
              </div>

              <div className="grid-cols-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="signup-name">Full Name *</label>
                  <input
                    id="signup-name"
                    type="text"
                    className="form-control"
                    placeholder="Fatima Begum"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="signup-phone">Phone Number</label>
                  <input
                    id="signup-phone"
                    type="tel"
                    className="form-control"
                    placeholder="+92 300 1234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid-cols-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="signup-email">Email *</label>
                  <input
                    id="signup-email"
                    type="email"
                    className="form-control"
                    placeholder="name@organization.pk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="signup-password">Password *</label>
                  <input
                    id="signup-password"
                    type="password"
                    className="form-control"
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="signup-org">
                  {role === 'volunteer' ? 'NGO / Shelter Name (leave blank if individual volunteer)' : 'Restaurant / Banquet / Kitchen Name'}
                </label>
                <input
                  id="signup-org"
                  type="text"
                  className="form-control"
                  placeholder={role === 'volunteer' ? 'Edhi Foundation Shelter Home' : 'Nishat Banquet Hall'}
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                />
              </div>

              {role === 'volunteer' && (
                <div
                  style={{
                    background: 'var(--color-bg-alt)',
                    padding: 'var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    marginBottom: 'var(--space-md)'
                  }}
                >
                  <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, marginBottom: 'var(--space-xs)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} strokeWidth={1.6} style={{ color: 'var(--color-primary)' }} />
                    <span>Base Location &amp; Alert Radius</span>
                  </div>
                  <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap', marginBottom: 'var(--space-xs)' }}>
                    <input
                      type="text"
                      className="form-control"
                      style={{ flex: 1 }}
                      value={areaQuery}
                      onChange={(e) => setAreaQuery(e.target.value)}
                      placeholder="Neighborhood in Lahore"
                    />
                    <button type="button" className="btn btn-outline btn-sm" onClick={handleAreaLookup}>
                      Find Area
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={handleUseLocation} disabled={locating}>
                      <Navigation size={13} strokeWidth={1.6} />
                      <span>{locating ? 'Locating...' : 'GPS'}</span>
                    </button>
                  </div>
                  <div className="flex-between" style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                    <span className="tabular-nums">Coords: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}</span>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      Radius:
                      <select
                        className="form-control"
                        style={{ width: 'auto', padding: '2px 8px', fontSize: '12px' }}
                        value={radiusKm}
                        onChange={(e) => setRadiusKm(Number(e.target.value))}
                      >
                        <option value={3}>3 km</option>
                        <option value={5}>5 km</option>
                        <option value={10}>10 km</option>
                        <option value={15}>15 km</option>
                      </select>
                    </label>
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                <UserPlus size={18} strokeWidth={1.6} />
                <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              </button>

              <p style={{ textAlign: 'center', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-md)' }}>
                Already have an account? <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 500 }}>Log in</Link>
              </p>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

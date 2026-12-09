import { useState } from 'react';
import { Check, MapPin, Navigation, ShieldCheck, Users, Utensils } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useAuth, useToast } from '@/shared/context';
import { useGeolocation } from '@/shared/hooks/useGeolocation.js';

export default function ReceiverProfilePage() {
  const { updateProfile } = useAuth();
  const { toast } = useToast();
  const { coords, locate, loading: locating } = useGeolocation();
  const [shelterName, setShelterName] = useState('Edhi Foundation Shelter Home Lahore');
  const [shelterLead, setShelterLead] = useState('Fatima Begum & Care Team');
  const [capacity, setCapacity] = useState(120);
  const [dietaryPref, setDietaryPref] = useState('all');
  const [radiusKm, setRadiusKm] = useState(8);
  const [quietStart, setQuietStart] = useState('23:00');
  const [quietEnd, setQuietEnd] = useState('06:00');
  const [address, setAddress] = useState(
    'Gate 1 Relief Intake Desk, Edhi Home, Main Boulevard, Allama Iqbal Town, Lahore'
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateProfile({
      name: shelterLead,
      orgName: shelterName,
      radiusKm: Number(radiusKm),
      baseLocation: { type: 'Point', coordinates: [coords.lng, coords.lat] },
      preferences: {
        foodTypes: dietaryPref === 'all' ? [] : [dietaryPref],
        quietHours: { start: quietStart, end: quietEnd }
      }
    });
    toast('Shelter profile and alert preferences updated.', 'success');
  };

  return (
    <PortalLayout portal="receiver">
      <div className="container" style={{ paddingTop: 'var(--space-lg)' }}>
        <div
          className="card"
          style={{
            padding: 'var(--space-xl)',
            marginBottom: 'var(--space-xl)',
            display: 'flex',
            flexDirection: 'row',
            gap: 'var(--space-lg)',
            alignItems: 'center',
            flexWrap: 'wrap'
          }}
        >
          <img
            src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=260&q=80"
            alt="NGO Lead"
            style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '3px solid var(--color-primary)'
            }}
          />
          <div style={{ flex: 1, minWidth: '240px' }}>
            <div className="flex-between" style={{ flexWrap: 'wrap', gap: '4px' }}>
              <h2 style={{ fontSize: 'var(--font-size-xl)' }}>{shelterName}</h2>
              <span className="badge badge-safe"><Check size={12} strokeWidth={1.8} /> Verified Non-Profit NGO</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              <MapPin size={14} strokeWidth={1.6} />
              <span>Allama Iqbal Town Center, Lahore • Reg #EDHI-LHR-1987-04</span>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: 'var(--space-sm)' }}>
              <span className="badge badge-primary tabular-nums"><Users size={12} strokeWidth={1.75} /> {capacity} Residents Capacity</span>
              <span className="badge badge-saffron tabular-nums"><Utensils size={12} strokeWidth={1.75} /> 3,450 Meals Received</span>
              <span className="badge badge-safe"><ShieldCheck size={12} strokeWidth={1.75} /> PFA Inspected Pantry</span>
            </div>
          </div>
        </div>

        <div className="form-card">
          <h3 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-md)' }}>
            Shelter Operating Information
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="grid-cols-2">
              <div className="form-group">
                <label className="form-label" htmlFor="shelter-name">
                  Shelter / Organization Name
                </label>
                <input
                  type="text"
                  id="shelter-name"
                  className="form-control"
                  value={shelterName}
                  onChange={(e) => setShelterName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="shelter-lead">
                  Authorized Receiver Name
                </label>
                <input
                  type="text"
                  id="shelter-lead"
                  className="form-control"
                  value={shelterLead}
                  onChange={(e) => setShelterLead(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-cols-2">
              <div className="form-group">
                <label className="form-label" htmlFor="shelter-capacity">
                  Daily Meal Capacity (Portions)
                </label>
                <input
                  type="number"
                  id="shelter-capacity"
                  className="form-control"
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dietary-pref">
                  Dietary Preference Focus
                </label>
                <select
                  id="dietary-pref"
                  className="form-control"
                  value={dietaryPref}
                  onChange={(e) => setDietaryPref(e.target.value)}
                >
                  <option value="all">Any hygienic nutritious food</option>
                  <option value="halal">Halal Verified Cooked Meals</option>
                  <option value="veg">Vegetables &amp; Pulses Focus</option>
                  <option value="kids">Child-friendly mild spices</option>
                </select>
              </div>
            </div>

            <div className="grid-cols-2">
              <div className="form-group">
                <label className="form-label" htmlFor="shelter-radius">Alert Radius (km)</label>
                <select
                  id="shelter-radius"
                  className="form-control"
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                >
                  <option value={3}>3 km</option>
                  <option value={5}>5 km</option>
                  <option value={8}>8 km</option>
                  <option value={15}>15 km</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Quiet Hours (No Alerts)</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="time" className="form-control" value={quietStart} onChange={(e) => setQuietStart(e.target.value)} />
                  <span>to</span>
                  <input type="time" className="form-control" value={quietEnd} onChange={(e) => setQuietEnd(e.target.value)} />
                </div>
              </div>
            </div>

            <div className="form-group">
              <div className="flex-between" style={{ marginBottom: '6px' }}>
                <label className="form-label" htmlFor="shelter-address" style={{ margin: 0 }}>
                  Delivery Gate &amp; Base Coordinates
                </label>
                <button type="button" className="btn btn-outline btn-sm" onClick={locate} disabled={locating}>
                  <Navigation size={13} strokeWidth={1.6} />
                  <span>{locating ? 'Locating...' : 'Update GPS Base'}</span>
                </button>
              </div>
              <input
                type="text"
                id="shelter-address"
                className="form-control"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-md" style={{ marginTop: 'var(--space-xs)' }}>
              Update Shelter Profile
            </button>
          </form>
        </div>
      </div>
    </PortalLayout>
  );
}

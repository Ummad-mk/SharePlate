import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import MapView from '@/shared/components/MapView.jsx';

export default function ReceiverMapPage() {
  return (
    <PortalLayout portal="receiver">
      <div className="container" style={{ paddingTop: 'var(--space-lg)' }}>
        <div
          className="flex-between"
          style={{ marginBottom: 'var(--space-md)', flexWrap: 'wrap', gap: 'var(--space-sm)' }}
        >
          <div>
            <span className="role-badge role-badge-receiver">Live Food Rescue Map</span>
            <h1 style={{ fontSize: 'var(--font-size-2xl)', marginTop: '2px' }}>
              Nearby Surplus Donations
            </h1>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Click any pin to view dish details, safe window, and jump straight to reserve it.
            </p>
          </div>
        </div>

        <MapView zoom={12} height="550px" showControls />

        <div
          className="card"
          style={{ marginTop: 'var(--space-md)', padding: 'var(--space-md)', background: 'var(--color-surface)' }}
        >
          <div
            className="flex-between"
            style={{ flexWrap: 'wrap', gap: 'var(--space-xs)', fontSize: 'var(--font-size-xs)' }}
          >
            <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>Map Legend:</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#D97706' }} />
                Gold (M): Cooked Banquet Meals
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#D95D39' }} />
                Terracotta (B): Fresh Bakery Surplus
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#1F5C4A' }} />
                Green (C): Claimed / Dispatched
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0369A1' }} />
                Blue dot: Your Position
              </span>
            </div>
            <div style={{ color: 'var(--color-text-muted)' }}>
              ©{' '}
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
                OpenStreetMap contributors
              </a>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}

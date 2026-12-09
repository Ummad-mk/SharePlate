import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { apiClient } from '@/shared/api';

const DEMO_FLOWS = [
  { id: 'f1', fromArea: 'Gulberg III', from: [31.5135, 74.3512], toName: 'Edhi Foundation Shelter Home', to: [31.505, 74.298], meals: 120 },
  { id: 'f2', fromArea: 'Model Town', from: [31.483, 74.324], toName: 'Saylani Welfare Trust', to: [31.482, 74.335], meals: 45 },
  { id: 'f3', fromArea: 'DHA Phase 5', from: [31.468, 74.405], toName: "SOS Children's Village", to: [31.495, 74.338], meals: 85 }
];

export default function FoodFlowMapPage() {
  const [period, setPeriod] = useState('month');
  const [flows, setFlows] = useState(DEMO_FLOWS);
  const mapContainerRef = useRef(null);

  useEffect(() => {
    apiClient
      .get('/stats/flow', { params: { period } })
      .then(({ data }) => {
        if (data?.flows?.length) setFlows(data.flows);
      })
      .catch(() => {});
  }, [period]);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    const map = L.map(mapContainerRef.current).setView([31.505, 74.34], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    flows.forEach((f) => {
      L.polyline([f.from, f.to], {
        color: '#1F5C4A',
        weight: Math.min(6, Math.max(2, Math.round(f.meals / 25))),
        opacity: 0.78,
        dashArray: '6, 6'
      })
        .bindPopup(`<b>${f.fromArea} &rarr; ${f.toName}</b><br>${f.meals} meals rescued`)
        .addTo(map);

      L.circleMarker(f.from, { radius: 6, color: '#D97706', fillOpacity: 0.9 }).addTo(map);
      L.circleMarker(f.to, { radius: 6, color: '#1F5C4A', fillOpacity: 0.9 }).addTo(map);
    });

    return () => map.remove();
  }, [flows]);

  return (
    <PublicLayout>
      <div className="container" style={{ paddingBlock: 'var(--space-xl)' }}>
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
          <div>
            <span className="section-tag">Logistics Visualization</span>
            <h1 style={{ fontSize: 'var(--font-size-2xl)', marginTop: '4px' }}>
              Lahore Food Flow Map
            </h1>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Neighborhood-to-shelter meal corridors derived from confirmed handovers.
            </p>
          </div>
          <div className="filter-pills">
            {[
              { id: 'week', label: 'Past Week' },
              { id: 'month', label: 'Past Month' },
              { id: 'all', label: 'All Time' }
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                className={`filter-pill${period === p.id ? ' active' : ''}`}
                onClick={() => setPeriod(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={mapContainerRef}
          style={{ height: '520px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--color-border)' }}
        />
      </div>
    </PublicLayout>
  );
}

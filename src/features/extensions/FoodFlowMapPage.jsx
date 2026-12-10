import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { apiClient } from '@/shared/api';
import { getMapPinColors, MapLegend } from '@/shared/components/map';
import { Chip, FilterBar, PageHeader } from '@/shared/components/ui';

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

    const colors = getMapPinColors();
    flows.forEach((f) => {
      L.polyline([f.from, f.to], {
        color: colors.delivered,
        weight: Math.min(6, Math.max(2, Math.round(f.meals / 25))),
        opacity: 0.78,
        dashArray: '6, 6'
      })
        .bindPopup(`<b>${f.fromArea} &rarr; ${f.toName}</b><br>${f.meals} meals rescued`)
        .addTo(map);

      L.circleMarker(f.from, { radius: 6, color: colors.claimed, fillOpacity: 0.9 }).addTo(map);
      L.circleMarker(f.to, { radius: 6, color: colors.delivered, fillOpacity: 0.9 }).addTo(map);
    });

    return () => map.remove();
  }, [flows]);

    const colors = getMapPinColors();

    return (
    <PublicLayout>
      <div className="container" style={{ paddingBlock: 'var(--space-xl)' }}>
        <PageHeader
          eyebrow="Logistics visualization"
          title="Lahore food flow map"
          subtitle="Neighborhood-to-shelter meal corridors derived from confirmed handovers."
          actions={
            <FilterBar>
              {[
                { id: 'week', label: 'Past week' },
                { id: 'month', label: 'Past month' },
                { id: 'all', label: 'All time' },
              ].map((p) => (
                <Chip
                  key={p.id}
                  active={period === p.id}
                  onClick={() => setPeriod(p.id)}
                >
                  {p.label}
                </Chip>
              ))}
            </FilterBar>
          }
        />

        <div ref={mapContainerRef} className="sp-map-frame" />

        <MapLegend
          items={[
            { label: 'Donor origin', color: colors.claimed },
            { label: 'Shelter destination', color: colors.delivered },
          ]}
        />
      </div>
    </PublicLayout>
  );
}

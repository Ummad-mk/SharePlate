import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { statsApi } from '@/shared/api';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { getMapPinColors, MapLegend } from '@/shared/components/map';
import { Chip, FilterBar, PageHeader } from '@/shared/components/ui';

export default function FoodFlowMapPage() {
  usePageMeta({
    title: 'Food Flow Map | SharePlate Lahore',
    description: 'Explore surplus food rescue corridors connecting Lahore kitchens and shelters.',
    canonicalPath: '/flow-map',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Food Flow Map', path: '/flow-map' },
    ],
  });
  const [period, setPeriod] = useState('month');
  const [flows, setFlows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mapContainerRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    statsApi
      .flow({ period })
      .then((data) => {
        if (!active) return;
        setFlows(Array.isArray(data?.flows) ? data.flows : []);
      })
      .catch(() => {
        if (!active) return;
        setFlows([]);
        setError('Could not load flow map data right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [period]);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    const map = L.map(mapContainerRef.current).setView([31.505, 74.34], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const colors = getMapPinColors();
    flows.forEach((f) => {
      const popup = document.createElement('div');
      const title = document.createElement('b');
      title.textContent = `${f.fromArea} \u2192 ${f.toName}`;
      popup.appendChild(title);
      popup.appendChild(document.createElement('br'));
      popup.appendChild(document.createTextNode(`${f.meals} meals rescued`));

      L.polyline([f.from, f.to], {
        color: colors.delivered,
        weight: Math.min(6, Math.max(2, Math.round(f.meals / 25))),
        opacity: 0.78,
        dashArray: '6, 6'
      })
        .bindPopup(popup)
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

        {!loading && flows.length === 0 ? (
          <p className="sp-muted-sm" style={{ marginTop: 'var(--space-sm)', textAlign: 'center' }}>
            {error || 'No confirmed food corridors for this period yet. Live routes appear here as handovers complete.'}
          </p>
        ) : null}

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

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { statsApi } from '@/shared/api';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { getMapPinColors, MapLegend } from '@/shared/components/map';
import { PageHeader, Select } from '@/shared/components/ui';

export default function HeatmapPage() {
  usePageMeta({
    title: 'Lahore Food Rescue Heatmap | SharePlate',
    description: 'Neighborhood-level giving and food rescue density across Lahore.',
    canonicalPath: '/heatmap',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Heatmap', path: '/heatmap' },
    ],
  });
  const [measure, setMeasure] = useState('giving');
  const [period, setPeriod] = useState('month');
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mapRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    statsApi
      .heatmap({ measure, period })
      .then((data) => {
        if (!active) return;
        setPoints(Array.isArray(data?.points) ? data.points : []);
      })
      .catch(() => {
        if (!active) return;
        setPoints([]);
        setError('Could not load heatmap data right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [measure, period]);

  useEffect(() => {
    if (!mapRef.current) return;
    const map = L.map(mapRef.current).setView([31.5, 74.34], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const colors = getMapPinColors();
    const color =
      measure === 'receiving'
        ? colors.delivered
        : measure === 'gap'
          ? colors.urgent
          : colors.claimed;

    points.forEach((p) => {
      const val = p[measure] ?? p.intensity ?? 0;
      if (val <= 0) return;
      const radius = Math.max(450, Math.min(1800, val * 4));
      const popup = document.createElement('div');
      const title = document.createElement('b');
      title.textContent = p.areaName || '';
      popup.appendChild(title);
      popup.appendChild(document.createElement('br'));
      popup.appendChild(document.createTextNode(`${measure}: ${val} meals`));

      L.circle([p.lat, p.lng], {
        radius,
        color,
        fillColor: color,
        fillOpacity: 0.35,
        weight: 1.5
      })
        .bindPopup(popup)
        .addTo(map);
    });

    return () => map.remove();
  }, [points, measure]);

  const colors = getMapPinColors();

  return (
    <PublicLayout>
      <div className="container" style={{ paddingBlock: 'var(--space-xl)' }}>
        <PageHeader
          eyebrow="Neighborhood analytics"
          title="Lahore surplus and need heatmap"
          subtitle="Aggregated to neighborhood areas only to protect donor and household privacy."
          actions={
            <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap' }}>
              <Select
                aria-label="Measure"
                value={measure}
                onChange={(e) => setMeasure(e.target.value)}
              >
                <option value="giving">Measure: Surplus posted</option>
                <option value="receiving">Measure: Meals received</option>
                <option value="gap">Measure: Unclaimed gap</option>
              </Select>
              <Select
                aria-label="Period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              >
                <option value="week">Past week</option>
                <option value="month">Past month</option>
                <option value="all">All time</option>
              </Select>
            </div>
          }
        />

        <div ref={mapRef} className="sp-map-frame" />

        {!loading && points.length === 0 ? (
          <p className="sp-muted-sm" style={{ marginTop: 'var(--space-sm)', textAlign: 'center' }}>
            {error || 'No heatmap activity recorded for this period yet. Data populates live as donations are posted and rescued.'}
          </p>
        ) : null}

        <MapLegend
          items={[
            { label: 'Surplus posted', color: colors.claimed },
            { label: 'Meals received', color: colors.delivered },
            { label: 'Unclaimed gap', color: colors.urgent },
          ]}
        />
      </div>
    </PublicLayout>
  );
}

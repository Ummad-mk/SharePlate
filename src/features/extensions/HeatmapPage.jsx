import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { apiClient } from '@/shared/api';

const DEMO_HEAT_POINTS = [
  { areaName: 'Gulberg III', lat: 31.5135, lng: 74.3512, giving: 420, receiving: 380, gap: 40 },
  { areaName: 'Model Town', lat: 31.483, lng: 74.324, giving: 180, receiving: 165, gap: 15 },
  { areaName: 'Allama Iqbal Town', lat: 31.505, lng: 74.298, giving: 90, receiving: 310, gap: 0 },
  { areaName: 'DHA Phase 5', lat: 31.468, lng: 74.405, giving: 340, receiving: 210, gap: 130 },
  { areaName: 'Johar Town', lat: 31.4697, lng: 74.2728, giving: 160, receiving: 140, gap: 20 }
];

export default function HeatmapPage() {
  const [measure, setMeasure] = useState('giving');
  const [period, setPeriod] = useState('month');
  const [points, setPoints] = useState(DEMO_HEAT_POINTS);
  const mapRef = useRef(null);

  useEffect(() => {
    apiClient
      .get('/stats/heatmap', { params: { measure, period } })
      .then(({ data }) => {
        if (data?.points?.length) setPoints(data.points);
      })
      .catch(() => {});
  }, [measure, period]);

  useEffect(() => {
    if (!mapRef.current) return;
    const map = L.map(mapRef.current).setView([31.5, 74.34], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const color =
      measure === 'receiving' ? '#1F5C4A' : measure === 'gap' ? '#D95D39' : '#F59E0B';

    points.forEach((p) => {
      const val = p[measure] ?? p.intensity ?? 50;
      const radius = Math.max(450, Math.min(1800, val * 4));
      L.circle([p.lat, p.lng], {
        radius,
        color,
        fillColor: color,
        fillOpacity: 0.35,
        weight: 1.5
      })
        .bindPopup(`<b>${p.areaName}</b><br>${measure}: ${val} meals`)
        .addTo(map);
    });

    return () => map.remove();
  }, [points, measure]);

  return (
    <PublicLayout>
      <div className="container" style={{ paddingBlock: 'var(--space-xl)' }}>
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
          <div>
            <span className="section-tag">Neighborhood Analytics</span>
            <h1 style={{ fontSize: 'var(--font-size-2xl)', marginTop: '4px' }}>
              Lahore Surplus &amp; Need Heatmap
            </h1>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Aggregated to neighborhood areas only to protect donor and household privacy.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap' }}>
            <select
              className="form-control"
              style={{ width: 'auto', fontSize: '12px' }}
              value={measure}
              onChange={(e) => setMeasure(e.target.value)}
            >
              <option value="giving">Measure: Surplus Posted</option>
              <option value="receiving">Measure: Meals Received</option>
              <option value="gap">Measure: Unclaimed Gap</option>
            </select>
            <select
              className="form-control"
              style={{ width: 'auto', fontSize: '12px' }}
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="week">Past Week</option>
              <option value="month">Past Month</option>
              <option value="all">All Time</option>
            </select>
          </div>
        </div>

        <div
          ref={mapRef}
          style={{ height: '520px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--color-border)' }}
        />
      </div>
    </PublicLayout>
  );
}

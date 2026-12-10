import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { apiClient } from '@/shared/api';
import { getMapPinColors, MapLegend } from '@/shared/components/map';
import { PageHeader, Select } from '@/shared/components/ui';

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

    const colors = getMapPinColors();
    const color =
      measure === 'receiving'
        ? colors.delivered
        : measure === 'gap'
          ? colors.urgent
          : colors.claimed;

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

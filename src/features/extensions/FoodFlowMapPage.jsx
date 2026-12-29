import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { statsApi } from '@/shared/api';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { getMapPinColors, MapLegend } from '@/shared/components/map';
import { Chip, FilterBar, PageHeader } from '@/shared/components/ui';

function formatFlowDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function formatItemsSummary(items) {
  if (!Array.isArray(items) || items.length === 0) return '';
  return items.map((it) => `${it.qty} ${it.unit || 'meals'} ${it.name}`).join(', ');
}

function buildFlowPopupNode({ heading, badge, lines }) {
  const wrap = document.createElement('div');
  wrap.style.minWidth = '210px';
  wrap.style.fontFamily = 'inherit';
  wrap.style.lineHeight = '1.45';

  if (badge) {
    const tag = document.createElement('div');
    tag.textContent = badge;
    tag.style.fontSize = '10px';
    tag.style.fontWeight = '700';
    tag.style.textTransform = 'uppercase';
    tag.style.letterSpacing = '0.06em';
    tag.style.color = '#0b3b2e';
    tag.style.marginBottom = '3px';
    wrap.appendChild(tag);
  }

  const title = document.createElement('div');
  title.textContent = heading;
  title.style.fontWeight = '700';
  title.style.fontSize = '13px';
  title.style.marginBottom = '6px';
  wrap.appendChild(title);

  lines.forEach((line) => {
    if (!line) return;
    const row = document.createElement('div');
    row.style.fontSize = '12px';
    row.style.marginBottom = '3px';
    if (typeof line === 'string') {
      row.textContent = line;
    } else {
      const label = document.createElement('strong');
      label.textContent = `${line.label}: `;
      row.appendChild(label);
      row.appendChild(document.createTextNode(line.value));
    }
    wrap.appendChild(row);
  });

  return wrap;
}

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
  const [selectedInfo, setSelectedInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mapContainerRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setSelectedInfo(null);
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

    // Group flows by donor dot and shelter dot so overlapping dots aggregate all rescues cleanly
    const donorGroups = new Map();
    const shelterGroups = new Map();

    flows.forEach((f) => {
      const donorKey = `${f.from[0].toFixed(4)},${f.from[1].toFixed(4)}`;
      const shelterKey = `${f.to[0].toFixed(4)},${f.to[1].toFixed(4)}`;

      if (!donorGroups.has(donorKey)) {
        donorGroups.set(donorKey, { coords: f.from, items: [] });
      }
      donorGroups.get(donorKey).items.push(f);

      if (!shelterGroups.has(shelterKey)) {
        shelterGroups.set(shelterKey, { coords: f.to, items: [] });
      }
      shelterGroups.get(shelterKey).items.push(f);

      const linePopup = buildFlowPopupNode({
        badge: 'Rescue Corridor',
        heading: `${f.donorName || f.fromArea} \u2192 ${f.toName}`,
        lines: [
          { label: 'Donated', value: `${f.meals} meals` },
          f.items?.length ? { label: 'Food', value: formatItemsSummary(f.items) } : null,
          { label: 'From', value: f.fromArea },
          { label: 'Received by', value: f.toName },
          f.riderName ? { label: 'Delivered by', value: f.riderName } : null,
          f.confirmedAt ? { label: 'Completed', value: formatFlowDate(f.confirmedAt) } : null,
        ],
      });

      L.polyline([f.from, f.to], {
        color: colors.delivered,
        weight: Math.min(6, Math.max(2, Math.round(f.meals / 25))),
        opacity: 0.78,
        dashArray: '6, 6'
      })
        .bindPopup(linePopup)
        .on('click', () => {
          setSelectedInfo({
            kind: 'corridor',
            title: `${f.donorName || f.fromArea} \u2192 ${f.toName}`,
            totalMeals: f.meals,
            records: [f],
          });
        })
        .addTo(map);
    });

    // Clickable Donor origin dots (blue)
    donorGroups.forEach(({ coords, items }) => {
      const totalMeals = items.reduce((s, f) => s + (f.meals || 0), 0);
      const primary = items[0];
      const donorTitle =
        items.length === 1
          ? primary.donorName || primary.fromArea
          : `${primary.fromArea} (${items.length} donations)`;

      const popupLines =
        items.length === 1
          ? [
              { label: 'Donor', value: primary.donorName || 'Partner Kitchen' },
              { label: 'Area', value: primary.fromArea },
              { label: 'Donated', value: `${primary.meals} meals` },
              primary.items?.length ? { label: 'Food', value: formatItemsSummary(primary.items) } : null,
              { label: 'Received by', value: primary.toName },
              primary.riderName ? { label: 'Delivered by', value: primary.riderName } : null,
              primary.confirmedAt ? { label: 'Completed', value: formatFlowDate(primary.confirmedAt) } : null,
            ]
          : [
              { label: 'Total donated', value: `${totalMeals} meals across ${items.length} rescues` },
              ...items.slice(0, 4).map((f) => `${f.donorName || f.fromArea} \u2192 ${f.toName} (${f.meals} meals)`),
            ];

      const popup = buildFlowPopupNode({
        badge: 'Donor Origin',
        heading: donorTitle,
        lines: popupLines,
      });

      L.circleMarker(coords, {
        radius: 8,
        color: '#ffffff',
        weight: 2,
        fillColor: colors.claimed,
        fillOpacity: 0.95,
      })
        .bindPopup(popup)
        .on('click', () => {
          setSelectedInfo({
            kind: 'donor',
            title: donorTitle,
            totalMeals,
            records: items,
          });
        })
        .addTo(map);
    });

    // Clickable Shelter destination dots (green)
    shelterGroups.forEach(({ coords, items }) => {
      const totalMeals = items.reduce((s, f) => s + (f.meals || 0), 0);
      const primary = items[0];
      const shelterTitle = primary.toName || 'Verified Shelter';

      const popupLines = [
        { label: 'Total received', value: `${totalMeals} meals (${items.length} ${items.length === 1 ? 'rescue' : 'rescues'})` },
        ...items.slice(0, 5).map((f) => {
          const food = f.items?.length ? ` · ${formatItemsSummary(f.items)}` : '';
          return `From ${f.donorName || f.fromArea}: ${f.meals} meals${food}`;
        }),
        items.length > 5 ? `+ ${items.length - 5} more rescues (see details below)` : null,
      ];

      const popup = buildFlowPopupNode({
        badge: 'Shelter Destination',
        heading: shelterTitle,
        lines: popupLines,
      });

      L.circleMarker(coords, {
        radius: 9,
        color: '#ffffff',
        weight: 2,
        fillColor: colors.delivered,
        fillOpacity: 0.95,
      })
        .bindPopup(popup)
        .on('click', () => {
          setSelectedInfo({
            kind: 'shelter',
            title: shelterTitle,
            totalMeals,
            records: items,
          });
        })
        .addTo(map);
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
          subtitle="Click any dot or route to see who donated, how much food was shared, and which shelter received it."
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

        {selectedInfo && (
          <div
            className="card"
            style={{
              marginTop: 'var(--space-md)',
              padding: 'var(--space-md) var(--space-lg)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div className="flex-between" style={{ marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: selectedInfo.kind === 'shelter' ? 'var(--color-primary)' : 'var(--color-text-muted)',
                  }}
                >
                  {selectedInfo.kind === 'donor'
                    ? 'Donor Origin'
                    : selectedInfo.kind === 'shelter'
                      ? 'Shelter Destination'
                      : 'Rescue Corridor'}
                </span>
                <h2 style={{ margin: '2px 0 0', fontSize: 'var(--font-size-lg)' }}>
                  {selectedInfo.title}
                </h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="badge badge-safe tabular-nums">{selectedInfo.totalMeals} meals</span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setSelectedInfo(null)}
                >
                  Close
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {selectedInfo.records.map((r) => (
                <div
                  key={r.id}
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: '10px',
                    background: 'var(--color-bg-alt, #f8f5ef)',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.4rem 1rem',
                    fontSize: 'var(--font-size-sm)',
                  }}
                >
                  <div>
                    <strong>{r.donorName || r.fromArea}</strong> ({r.fromArea}) &rarr;{' '}
                    <strong>{r.toName}</strong>
                    {r.items?.length > 0 && (
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                        Food: {formatItemsSummary(r.items)}
                      </div>
                    )}
                    {r.riderName && (
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                        Delivered by: {r.riderName}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong className="tabular-nums" style={{ color: 'var(--color-primary)' }}>
                      {r.meals} meals
                    </strong>
                    {r.confirmedAt && (
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                        {formatFlowDate(r.confirmedAt)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && flows.length === 0 ? (
          <p className="sp-muted-sm" style={{ marginTop: 'var(--space-sm)', textAlign: 'center' }}>
            {error || 'No confirmed food corridors for this period yet. Live routes appear here as handovers complete.'}
          </p>
        ) : null}

        <MapLegend
          items={[
            { label: 'Donor origin (click for details)', color: colors.claimed },
            { label: 'Shelter destination (click for details)', color: colors.delivered },
          ]}
        />
      </div>
    </PublicLayout>
  );
}

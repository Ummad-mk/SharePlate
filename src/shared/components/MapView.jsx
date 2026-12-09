import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navigation } from 'lucide-react';
import L from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import { useDonations, useToast } from '@/shared/context';
import { geocodeLahoreArea } from '@/shared/utils/geocode.js';

const DEFAULT_CENTER = [31.5204, 74.3587];

function createPin(color, label) {
  return L.divIcon({
    className: 'custom-map-pin',
    html: `
      <div style="background-color:${color}; color:#FFFFFF; width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 8px rgba(39,35,30,0.25); border:2px solid #FFFFFF; font-family:var(--font-body); font-size:12px; font-weight:600;">
        ${label}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -30]
  });
}

export default function MapView({
  zoom = 13,
  center = DEFAULT_CENTER,
  isMini = false,
  height = '450px',
  showControls = true
}) {
  const { donations } = useDonations();
  const { toast } = useToast();
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);

  const [areaQuery, setAreaQuery] = useState('');
  const [locating, setLocating] = useState(false);
  const [locLabel, setLocLabel] = useState('Use My Location');

  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      zoomControl: !isMini,
      scrollWheelZoom: !isMini
    }).setView(center, zoom);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'
    }).addTo(map);

    const layer = typeof L.markerClusterGroup === 'function' ? L.markerClusterGroup() : L.layerGroup();
    layer.addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layer;

    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 300);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      userMarkerRef.current = null;
    };
  }, [isMini, zoom]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const availablePin = createPin('#2E9E5B', 'A');
    const urgentPin = createPin('#F59E0B', '!');
    const claimedPin = createPin('#1F5C4A', 'C');

    donations.forEach((item) => {
      if (!item.lat || !item.lng) return;

      const msLeft = new Date(item.safeUntil).getTime() - Date.now();
      const isUrgent = item.status === 'available' && msLeft > 0 && msLeft <= 60 * 60 * 1000;
      let icon = isUrgent ? urgentPin : availablePin;
      if (item.status === 'claimed' || item.status === 'assigned') icon = claimedPin;

      const wrapper = document.createElement('div');
      wrapper.style.cssText = 'font-family:var(--font-body); max-width:220px; font-size:13px; line-height:1.4;';
      wrapper.innerHTML = `
        <img src="${item.photo}" alt="${item.title}" style="width:100%; height:90px; object-fit:cover; border-radius:8px; margin-bottom:6px;">
        <div style="font-weight:600; color:#1F5C4A; margin-bottom:2px;">${item.title}</div>
        <div style="color:#5C5549; font-size:11px; margin-bottom:4px;">${item.address}</div>
      `;

      const footer = document.createElement('div');
      footer.style.cssText = 'display:flex; justify-content:space-between; align-items:center; margin-top:6px;';
      const qtySpan = document.createElement('span');
      qtySpan.style.cssText = 'font-weight:600; color:#D97706;';
      qtySpan.textContent = item.quantity;
      footer.appendChild(qtySpan);

      if (item.status === 'available') {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'View';
        btn.style.cssText = 'background:#1F5C4A; color:white; border:none; padding:4px 10px; border-radius:12px; font-size:11px; font-weight:600; cursor:pointer;';
        btn.addEventListener('click', () => navigate(`/receiver/feed?highlight=${item.id}`));
        footer.appendChild(btn);
      } else {
        const statusSpan = document.createElement('span');
        statusSpan.style.cssText = 'font-size:10px; color:#15803D; font-weight:600;';
        statusSpan.textContent = item.status;
        footer.appendChild(statusSpan);
      }

      wrapper.appendChild(footer);
      const marker = L.marker([item.lat, item.lng], { icon }).bindPopup(wrapper);
      layer.addLayer(marker);
    });
  }, [donations, navigate]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      toast('Geolocation is not supported by your browser.', 'warning');
      return;
    }
    setLocating(true);
    setLocLabel('Locating...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocating(false);
        setLocLabel('Near You');
        const map = mapRef.current;
        if (!map) return;

        map.setView([latitude, longitude], 14);
        if (userMarkerRef.current) {
          userMarkerRef.current.setLatLng([latitude, longitude]);
        } else {
          const userIcon = L.divIcon({
            className: 'user-location-pin',
            html: '<div style="background:#0369A1; width:18px; height:18px; border-radius:50%; border:3px solid white; box-shadow:0 2px 6px rgba(0,0,0,0.28);"></div>',
            iconSize: [18, 18],
            iconAnchor: [9, 9]
          });
          userMarkerRef.current = L.marker([latitude, longitude], { icon: userIcon })
            .bindPopup('<b>You are here</b>')
            .addTo(map);
        }
        userMarkerRef.current.openPopup();
        toast('Location detected. Showing surplus food near you.', 'success');
      },
      () => {
        setLocating(false);
        setLocLabel('Use My Location');
        toast('Location permission denied. Enter your neighborhood below.', 'warning');
      },
      { timeout: 7000 }
    );
  };

  const handleAreaSearch = async (e) => {
    e.preventDefault();
    const query = areaQuery.trim();
    if (!query || !mapRef.current) return;

    const result = await geocodeLahoreArea(query);
    if (result) {
      mapRef.current.setView([result.lat, result.lng], 14);
      toast(`Centered on ${query}`, 'info');
    } else {
      mapRef.current.setView(DEFAULT_CENTER, 13);
      toast(`Showing surplus food around ${query}`, 'info');
    }
  };

  return (
    <div>
      {showControls && (
        <div className="map-controls-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)', alignItems: 'center' }}>
          <button
            type="button"
            id="btn-use-location"
            className="btn btn-outline btn-sm"
            onClick={handleUseLocation}
            disabled={locating}
          >
            <Navigation size={14} strokeWidth={1.6} />
            <span>{locLabel}</span>
          </button>
          <form onSubmit={handleAreaSearch} style={{ display: 'flex', gap: 'var(--space-xs)', flex: 1, minWidth: '220px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search neighborhood (Gulberg, DHA, Model Town)"
              value={areaQuery}
              onChange={(e) => setAreaQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">Go</button>
          </form>
        </div>
      )}
      <div
        ref={containerRef}
        className="map-container"
        style={{ height, width: '100%', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}
      />
    </div>
  );
}

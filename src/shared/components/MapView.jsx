import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navigation } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import { useDonations, useToast } from '@/shared/context';
import { geocodeLahoreArea } from '@/shared/utils/geocode.js';
import { createMapPin, getMapPinColors } from '@/shared/components/map';

const DEFAULT_CENTER = [31.5204, 74.3587];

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

    const colors = getMapPinColors();
    const availablePin = createMapPin(colors.available, 'A');
    const urgentPin = createMapPin(colors.urgent, '!');
    const claimedPin = createMapPin(colors.claimed, 'C');
    const deliveredPin = createMapPin(colors.delivered, 'D');

    donations.forEach((item) => {
      if (!item.lat || !item.lng) return;

      const msLeft = new Date(item.safeUntil).getTime() - Date.now();
      const isUrgent = item.status === 'available' && msLeft > 0 && msLeft <= 60 * 60 * 1000;
      let icon = isUrgent ? urgentPin : availablePin;
      if (item.status === 'claimed' || item.status === 'assigned') icon = claimedPin;
      if (item.status === 'delivered' || item.status === 'completed') icon = deliveredPin;

      const wrapper = document.createElement('div');
      wrapper.className = 'sp-map-popup';

      if (
        item.photo &&
        (/^(https?:\/\/|\/)/i.test(item.photo) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(item.photo))
      ) {
        const img = document.createElement('img');
        img.src = item.photo;
        img.alt = item.title || 'Donation';
        img.className = 'sp-map-popup-img';
        wrapper.appendChild(img);
      }

      const titleDiv = document.createElement('div');
      titleDiv.className = 'sp-map-popup-title';
      titleDiv.textContent = item.title || '';
      wrapper.appendChild(titleDiv);

      const addrDiv = document.createElement('div');
      addrDiv.className = 'sp-map-popup-addr';
      addrDiv.textContent = item.address || '';
      wrapper.appendChild(addrDiv);

      const footer = document.createElement('div');
      footer.className = 'sp-map-popup-footer';
      const qtySpan = document.createElement('span');
      qtySpan.className = 'sp-map-popup-qty';
      qtySpan.textContent = item.quantity;
      footer.appendChild(qtySpan);

      if (item.status === 'available') {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'View';
        btn.className = 'sp-map-popup-btn';
        btn.addEventListener('click', () => navigate(`/receiver/feed?highlight=${item.id}`));
        footer.appendChild(btn);
      } else {
        const statusSpan = document.createElement('span');
        statusSpan.className = 'sp-map-popup-status';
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

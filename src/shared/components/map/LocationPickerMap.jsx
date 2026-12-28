import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { createMapPin } from './MapPin.js';
import { getMapPinColors } from './mapTokens.js';

/**
 * Interactive Leaflet map picker allowing donors to drag-and-drop the pin
 * or tap/click anywhere to set the exact pickup coordinates.
 */
export function LocationPickerMap({ lat, lng, onChange, height = '220px' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const initialLat = Number.isFinite(lat) ? lat : 31.5204;
    const initialLng = Number.isFinite(lng) ? lng : 74.3587;

    const map = L.map(containerRef.current, {
      center: [initialLat, initialLng],
      zoom: 16,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const colors = getMapPinColors();
    const pinIcon = createMapPin(colors.claimed || '#D94616', '•', { size: 'md', darkText: true });

    const marker = L.marker([initialLat, initialLng], {
      icon: pinIcon,
      draggable: true,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onChangeRef.current?.({ lat: pos.lat, lng: pos.lng });
    });

    map.on('click', (e) => {
      marker.setLatLng(e.latlng);
      onChangeRef.current?.({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    const cur = markerRef.current.getLatLng();
    if (Math.abs(cur.lat - lat) > 0.00001 || Math.abs(cur.lng - lng) > 0.00001) {
      markerRef.current.setLatLng([lat, lng]);
      mapRef.current.setView([lat, lng], Math.max(mapRef.current.getZoom(), 16), { animate: true });
    }
  }, [lat, lng]);

  return (
    <div
      style={{
        borderRadius: '12px',
        overflow: 'hidden',
        border: '1px solid var(--color-border)',
        marginBottom: 'var(--space-sm)',
        isolation: 'isolate',
        position: 'relative',
        zIndex: 0,
      }}
    >
      <div
        ref={containerRef}
        style={{ width: '100%', height }}
        aria-label="Drag the pin or tap the map to adjust exact pickup location"
      />
    </div>
  );
}

export default LocationPickerMap;

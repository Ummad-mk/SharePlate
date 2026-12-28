import { useCallback, useState } from 'react';

const DEFAULT_COORDS = { lat: 31.5204, lng: 74.3587 };

export function useGeolocation() {
  const [coords, setCoords] = useState(DEFAULT_COORDS);
  const [accuracy, setAccuracy] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const locate = useCallback(() => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setError('Geolocation is not supported by your browser');
        resolve(null);
        return;
      }
      setLoading(true);
      setError(null);

      let best = null;
      let watchId = null;
      let settled = false;

      const finish = (pos) => {
        if (settled) return;
        settled = true;
        if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        if (pos) {
          const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setCoords(next);
          setAccuracy(Math.round(pos.coords.accuracy || 0));
          setLoading(false);
          resolve({ ...next, accuracy: Math.round(pos.coords.accuracy || 0) });
        } else {
          setLoading(false);
          resolve(null);
        }
      };

      // Use watchPosition with high accuracy for up to 5s to lock onto GPS
      // instead of returning a stale cell-tower/Wi-Fi fix (~1.2 km off).
      const timer = window.setTimeout(() => finish(best), 5500);

      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          if (!best || pos.coords.accuracy < best.coords.accuracy) {
            best = pos;
            setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            setAccuracy(Math.round(pos.coords.accuracy || 0));
          }
          // Good GPS lock achieved (<= 35m) — stop waiting immediately
          if (pos.coords.accuracy && pos.coords.accuracy <= 35) {
            window.clearTimeout(timer);
            finish(pos);
          }
        },
        (err) => {
          window.clearTimeout(timer);
          if (best) {
            finish(best);
          } else {
            setError(err.message || 'Location permission denied');
            finish(null);
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 0,
        }
      );
    });
  }, []);

  return { coords, setCoords, accuracy, setAccuracy, loading, error, locate };
}

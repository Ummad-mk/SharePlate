import { useCallback, useState } from 'react';

const DEFAULT_COORDS = { lat: 31.5204, lng: 74.3587 };

export function useGeolocation() {
  const [coords, setCoords] = useState(DEFAULT_COORDS);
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
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setCoords(next);
          setLoading(false);
          resolve(next);
        },
        (err) => {
          setError(err.message || 'Location permission denied');
          setLoading(false);
          resolve(null);
        },
        { timeout: 7000 }
      );
    });
  }, []);

  return { coords, setCoords, loading, error, locate };
}

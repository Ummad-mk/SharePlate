import { useEffect, useState } from 'react';
import { Loader2, WifiOff } from 'lucide-react';
import { useLanguage } from '@/shared/context/LanguageContext.jsx';

/**
 * Displays a subtle, non-blocking pill banner when the user is offline
 * or when an API request takes >3.5s (e.g., Render free-tier cold start).
 */
export default function NetworkStatusBanner() {
  const { t } = useLanguage();
  const [offline, setOffline] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine
  );
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    const onSlow = (e) => setWaking(Boolean(e?.detail?.slow));

    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    window.addEventListener('sp:api-slow', onSlow);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('sp:api-slow', onSlow);
    };
  }, []);

  if (!offline && !waking) return null;

  return (
    <div
      className={`sp-net-banner ${offline ? 'sp-net-banner--offline' : 'sp-net-banner--waking'}`}
      role="status"
      aria-live="polite"
    >
      {offline ? (
        <>
          <WifiOff size={15} strokeWidth={2} aria-hidden="true" />
          <span>{t('net.offline', "You're offline — some live updates are paused")}</span>
        </>
      ) : (
        <>
          <Loader2 size={15} strokeWidth={2} className="sp-net-banner-spin" aria-hidden="true" />
          <span>{t('net.waking', 'Waking up server — hang tight, this can take a moment…')}</span>
        </>
      )}
    </div>
  );
}

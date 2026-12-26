import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import { AppProviders } from '@/app/providers.jsx';
import App from '@/app/App.jsx';

// Recover once (with cooldown) if a stale cached index.html references outdated hashed chunks after a deploy.
const CHUNK_RELOAD_KEY = 'sp_chunk_reload_once';
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const lastAttempt = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || '0');
    if (!lastAttempt || Date.now() - lastAttempt > 10000) {
      sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
      window.location.reload();
    }
  } catch {
    // avoid infinite reload loops if sessionStorage is unavailable
  }
});

// Clear the reload cooldown guard after a healthy boot and keep SW updated silently
// (never force-reload the user mid-refresh on controllerchange).
window.addEventListener('load', () => {
  try {
    sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  } catch {
    // ignore storage access errors
  }

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </StrictMode>
);

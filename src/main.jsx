import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import { AppProviders } from '@/app/providers.jsx';
import App from '@/app/App.jsx';

// Recover once if a stale cached index.html references outdated hashed chunks after a deploy.
const CHUNK_RELOAD_KEY = 'sp_chunk_reload_once';
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    if (!sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
      sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

// Clear the one-time guard after a healthy boot.
window.addEventListener('load', () => {
  try {
    sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  } catch {
    // ignore storage access errors
  }

  // Register SW without HTTP cache and reload once when an updated SW takes control.
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloaded) {
        reloaded = true;
        window.location.reload();
      }
    });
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

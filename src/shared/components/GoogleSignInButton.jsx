import { useEffect, useRef, useState } from 'react';
import { getApiErrorMessage } from '@/shared/api';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const GSI_SCRIPT_ID = 'google-gsi-client';

let gsiInitialized = false;
let activeHandlers = { onCredential: null, onError: null };

function loadGoogleScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    let script = document.getElementById(GSI_SCRIPT_ID);
    if (script) {
      script.addEventListener('load', () => resolve(), { once: true });
      script.addEventListener('error', reject, { once: true });
      return;
    }
    script = document.createElement('script');
    script.id = GSI_SCRIPT_ID;
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function ensureGsiInitialized() {
  if (gsiInitialized || !window.google?.accounts?.id) return;
  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: async (response) => {
      if (!response?.credential) {
        activeHandlers.onError?.('Google did not return a valid credential.');
        return;
      }
      try {
        await activeHandlers.onCredential?.(response.credential);
      } catch (err) {
        activeHandlers.onError?.(getApiErrorMessage(err, 'Google sign-in failed. Please try again.'));
      }
    },
  });
  gsiInitialized = true;
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.28 14.3A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.3V6.6H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4-3.1z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1C6.23 6.86 8.88 4.75 12 4.75z" />
    </svg>
  );
}

/**
 * Renders Google Identity Services "Continue with Google" button.
 * Initializes GIS once per session and routes credentials through refs so
 * typing in parent forms never reloads the iframe.
 */
export function GoogleSignInButton({
  text = 'continue_with',
  onCredential,
  onError,
  disabled = false,
}) {
  const containerRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const onErrorRef = useRef(onError);
  const [ready, setReady] = useState(false);

  onCredentialRef.current = onCredential;
  onErrorRef.current = onError;

  useEffect(() => {
    activeHandlers.onCredential = (cred) => onCredentialRef.current?.(cred);
    activeHandlers.onError = (msg) => onErrorRef.current?.(msg);
  });

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return undefined;
    let cancelled = false;

    loadGoogleScript()
      .then(() => {
        if (cancelled || !window.google?.accounts?.id || !containerRef.current) return;
        ensureGsiInitialized();
        containerRef.current.innerHTML = '';
        const maxWidth = containerRef.current.parentElement?.clientWidth || 340;
        try {
          window.google.accounts.id.renderButton(containerRef.current, {
            theme: 'outline',
            size: 'large',
            text,
            shape: 'pill',
            width: Math.max(200, Math.min(380, maxWidth - 8)),
          });
          setReady(true);
        } catch {
          setReady(false);
        }
      })
      .catch(() => {
        if (!cancelled) onErrorRef.current?.('Could not load Google sign-in. Check your connection.');
      });

    return () => {
      cancelled = true;
    };
  }, [text]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="sp-google-wrap">
        <button
          type="button"
          className="sp-google-fallback"
          disabled
        >
          <GoogleMark />
          <span>Continue with Google</span>
        </button>
      </div>
    );
  }

  return (
    <div className={`sp-google-wrap${disabled ? ' is-disabled' : ''}`}>
      <div ref={containerRef} className="sp-google-slot" />
      {!ready ? (
        <button type="button" className="sp-google-fallback" disabled>
          <GoogleMark />
          <span>Loading Google…</span>
        </button>
      ) : null}
    </div>
  );
}

export default GoogleSignInButton;

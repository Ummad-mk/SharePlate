import { useState } from 'react';

/**
 * Progressive image wrapper with async decoding, lazy loading by default,
 * smooth fade-in on load, and optional fallback when a URL fails.
 */
export function SmartImage({
  src,
  alt = '',
  className = '',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  fallbackSrc = '',
  ...rest
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const activeSrc = failed && fallbackSrc ? fallbackSrc : src;

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (!failed && fallbackSrc) {
          setFailed(true);
        } else {
          setLoaded(true);
        }
      }}
      className={`sp-img sp-img-fade${loaded ? ' is-loaded' : ''} ${className}`.trim()}
      {...rest}
    />
  );
}

export default SmartImage;

import { Link } from 'react-router-dom';
import { Home, RefreshCw } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';

export function ServerErrorPage({ standalone = false, error = null, onRetry }) {
  usePageMeta({
    title: 'Server Error (500) | SharePlate',
    description: 'An unexpected error occurred while loading this SharePlate page.',
    canonicalPath: '/error',
    noIndex: true,
  });
  const showDetail = import.meta.env.DEV && error?.message;

  const content = (
    <section
      className={`sp-error-page${standalone ? ' sp-error-page--standalone' : ''}`}
      aria-labelledby="err-500-title"
    >
      <div className="sp-error-card">
        <p className="sp-error-code" aria-hidden="true">
          5<span>0</span>0
        </p>
        <h1 id="err-500-title" className="sp-error-title">
          Something spilled in the kitchen.
        </h1>
        <p className="sp-error-text">
          We ran into an unexpected error while loading this page. Try refreshing—if the problem sticks around, head back home and try again in a moment.
        </p>
        {showDetail ? (
          <pre className="sp-error-detail">{String(error.message)}</pre>
        ) : null}
        <div className="sp-error-actions">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => {
              if (onRetry) onRetry();
              window.location.reload();
            }}
          >
            <RefreshCw size={16} strokeWidth={1.9} aria-hidden="true" />
            <span>Reload page</span>
          </button>
          {standalone ? (
            <a href="/" className="btn btn-outline btn-lg">
              <Home size={16} strokeWidth={1.9} aria-hidden="true" />
              <span>Back to home</span>
            </a>
          ) : (
            <Link to="/" className="btn btn-outline btn-lg">
              <Home size={16} strokeWidth={1.9} aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );

  if (standalone) return content;
  return <PublicLayout>{content}</PublicLayout>;
}

export default ServerErrorPage;

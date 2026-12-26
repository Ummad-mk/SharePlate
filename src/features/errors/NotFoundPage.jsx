import { Link } from 'react-router-dom';
import { ArrowLeft, Home, Search } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';

export default function NotFoundPage() {
  usePageMeta({
    title: 'Page Not Found (404) | SharePlate',
    description: 'The requested SharePlate page could not be found.',
    noIndex: true,
  });
  return (
    <PublicLayout>
      <section className="sp-error-page" aria-labelledby="err-404-title">
        <div className="sp-error-card">
          <p className="sp-error-code" aria-hidden="true">
            4<span>0</span>4
          </p>
          <h1 id="err-404-title" className="sp-error-title">
            This plate isn&rsquo;t on the table.
          </h1>
          <p className="sp-error-text">
            The page you&rsquo;re looking for may have moved, expired, or never existed. Let&rsquo;s get you back to rescuing good food.
          </p>
          <div className="sp-error-actions">
            <Link to="/" className="btn btn-primary btn-lg">
              <Home size={16} strokeWidth={1.9} aria-hidden="true" />
              <span>Back to home</span>
            </Link>
            <Link to="/receiver/feed" className="btn btn-outline btn-lg">
              <Search size={16} strokeWidth={1.9} aria-hidden="true" />
              <span>Browse food feed</span>
            </Link>
          </div>
          <nav className="sp-error-links" aria-label="Helpful links">
            <Link to="/how-it-works">How it works</Link>
            <Link to="/impact">Impact</Link>
            <Link to="/about">About us</Link>
            <button
              type="button"
              className="btn-link"
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: 'var(--text-display)',
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
                cursor: 'pointer',
                font: 'inherit',
                whiteSpace: 'nowrap',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
              onClick={() => window.history.back()}
            >
              <ArrowLeft size={13} aria-hidden="true" />
              <span>Go back</span>
            </button>
          </nav>
        </div>
      </section>
    </PublicLayout>
  );
}

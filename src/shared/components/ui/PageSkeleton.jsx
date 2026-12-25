import { Skeleton } from './Skeleton.jsx';

export function FoodCardSkeleton() {
  return (
    <div className="sp-skel-card sp-skel-card--media" aria-hidden="true">
      <Skeleton height="168px" width="100%" />
      <div className="sp-skel-body">
        <div className="sp-skel-row">
          <Skeleton height="1.1rem" width="60%" />
          <Skeleton height="1.3rem" width="64px" />
        </div>
        <Skeleton height="0.85rem" width="85%" />
        <Skeleton height="0.85rem" width="48%" />
        <div className="sp-skel-row" style={{ marginTop: '4px' }}>
          <Skeleton height="2.2rem" width="62%" />
          <Skeleton height="2.2rem" width="32%" />
        </div>
      </div>
    </div>
  );
}

export function FeedSkeleton({ count = 6 }) {
  return (
    <div className="sp-skel-grid" role="status" aria-label="Loading food feed">
      {Array.from({ length: count }).map((_, i) => (
        <FoodCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function StatsSkeleton({ count = 4 }) {
  return (
    <div className="sp-skel-stats" role="status" aria-label="Loading statistics">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="sp-skel-card">
          <Skeleton height="0.8rem" width="55%" />
          <Skeleton height="2rem" width="40%" />
          <Skeleton height="0.75rem" width="70%" />
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 5 }) {
  return (
    <div className="sp-skel-stack" role="status" aria-label="Loading list">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="sp-skel-card">
          <div className="sp-skel-row">
            <Skeleton variant="circle" width="40px" height="40px" />
            <div className="sp-skel-stack" style={{ flex: 1, gap: '6px' }}>
              <Skeleton height="0.95rem" width="42%" />
              <Skeleton height="0.8rem" width="68%" />
            </div>
            <Skeleton height="1.5rem" width="72px" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container sp-skel-page" role="status" aria-live="polite" aria-label="Loading page">
      <div className="sp-skel-stack" style={{ marginBottom: 'var(--space-6)' }}>
        <Skeleton height="2.25rem" width="min(340px, 75%)" />
        <Skeleton height="1rem" width="min(520px, 90%)" />
      </div>
      <StatsSkeleton count={4} />
      <div style={{ marginTop: 'var(--space-6)' }}>
        <FeedSkeleton count={3} />
      </div>
    </div>
  );
}

export default PageSkeleton;

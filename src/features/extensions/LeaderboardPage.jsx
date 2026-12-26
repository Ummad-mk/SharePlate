import { useEffect, useState } from 'react';
import { Award, Trophy, Users } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { statsApi } from '@/shared/api';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { Card, Chip, EmptyState, FilterBar, ListSkeleton, PageHeader, StatusPill } from '@/shared/components/ui';

export default function LeaderboardPage() {
  usePageMeta({
    title: 'Community Leaderboard | SharePlate Lahore',
    description: 'Top volunteer food rescue heroes and partner kitchens across Lahore.',
    canonicalPath: '/leaderboard',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Leaderboard', path: '/leaderboard' },
    ],
  });
  const [period, setPeriod] = useState('all');
  const [board, setBoard] = useState({ volunteers: [], donors: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    statsApi
      .leaderboard({ period })
      .then((data) => {
        if (!active) return;
        setBoard({
          volunteers: Array.isArray(data?.volunteers) ? data.volunteers : [],
          donors: Array.isArray(data?.donors) ? data.donors : [],
        });
      })
      .catch(() => {
        if (!active) return;
        setBoard({ volunteers: [], donors: [] });
        setError('Could not load leaderboard right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [period]);

  const renderColumn = (title, rows, Icon, emptyText) => (
    <Card padding="lg">
      <h2 className="sp-chart-heading sp-mb-md">
        <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
        <span>{title}</span>
      </h2>
      {loading ? (
        <ListSkeleton rows={4} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No entries yet"
          description={error || emptyText}
        />
      ) : (
        <div className="sp-stack-sm">
          {rows.map((row, idx) => (
            <div
              key={row.id}
              className={`sp-leader-row${idx === 0 ? ' sp-leader-row--top' : ''}`}
            >
              <div className="flex-between sp-mb-xs">
                <div className="sp-inline-gap">
                  <span className="tabular-nums sp-leader-rank">#{idx + 1}</span>
                  <strong className="sp-leader-name">{row.displayName}</strong>
                </div>
                <span className="tabular-nums sp-leader-meals">
                  {row.meals.toLocaleString()} meals
                </span>
              </div>
              <div className="sp-inline-wrap">
                <span className="tabular-nums sp-leader-rescues">
                  {row.rescues} confirmed rescues
                </span>
                {row.badges?.map((b) => (
                  <StatusPill
                    key={b.key}
                    status="claimed"
                    showDot={false}
                    label={
                      <span className="sp-inline-gap-xs">
                        <Award size={10} strokeWidth={1.75} aria-hidden="true" />
                        {b.label}
                      </span>
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );

  return (
    <PublicLayout>
      <div className="container sp-page-pad">
        <PageHeader
          eyebrow="Community recognition"
          title="Lahore food rescue leaderboard"
          subtitle="Calculated from confirmed handovers. Donors and volunteers can opt out or use a nickname in Profile."
          actions={
            <FilterBar>
              {[
                { id: 'week', label: 'This week' },
                { id: 'month', label: 'This month' },
                { id: 'all', label: 'All time' },
              ].map((p) => (
                <Chip
                  key={p.id}
                  active={period === p.id}
                  onClick={() => setPeriod(p.id)}
                >
                  {p.label}
                </Chip>
              ))}
            </FilterBar>
          }
        />

        <div className="grid-cols-2">
          {renderColumn(
            'Top volunteers and NGOs',
            board.volunteers,
            Trophy,
            'Confirmed pickups will appear here automatically once handovers are completed.'
          )}
          {renderColumn(
            'Top food donors',
            board.donors,
            Users,
            'Donors will appear here once their posted meals are rescued and verified.'
          )}
        </div>
      </div>
    </PublicLayout>
  );
}

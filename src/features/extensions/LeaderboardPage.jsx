import { useEffect, useState } from 'react';
import { Award, Trophy, Users } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { apiClient } from '@/shared/api';
import { Card, Chip, FilterBar, PageHeader, StatusPill } from '@/shared/components/ui';

const DEMO_LEADERBOARD = {
  volunteers: [
    {
      id: 'v1',
      displayName: 'Edhi Foundation Shelter Home',
      meals: 1840,
      rescues: 28,
      badges: [
        { key: 'first_rescue', label: 'First rescue' },
        { key: 'ten_meals_saved', label: '10 meals saved' },
        { key: 'fast_responder', label: 'Fast responder' },
        { key: 'reliable', label: 'Reliable' },
      ],
    },
    {
      id: 'v2',
      displayName: 'Hamza Malik (Swift Wheels)',
      meals: 1280,
      rescues: 42,
      badges: [
        { key: 'first_rescue', label: 'First rescue' },
        { key: 'ten_meals_saved', label: '10 meals saved' },
        { key: 'reliable', label: 'Reliable' },
      ],
    },
    {
      id: 'v3',
      displayName: 'Saylani Welfare Trust',
      meals: 960,
      rescues: 16,
      badges: [
        { key: 'first_rescue', label: 'First rescue' },
        { key: 'ten_meals_saved', label: '10 meals saved' },
      ],
    },
  ],
  donors: [
    {
      id: 'd1',
      displayName: 'Nishat Banquet & Royal Hall',
      meals: 2450,
      rescues: 19,
      badges: [
        { key: 'first_rescue', label: 'First rescue' },
        { key: 'ten_meals_saved', label: '10 meals saved' },
        { key: 'reliable', label: 'Reliable' },
      ],
    },
    {
      id: 'd2',
      displayName: 'Jalal Sons Bakery Model Town',
      meals: 1120,
      rescues: 31,
      badges: [
        { key: 'first_rescue', label: 'First rescue' },
        { key: 'ten_meals_saved', label: '10 meals saved' },
      ],
    },
  ],
};

export default function LeaderboardPage() {
  const [period, setPeriod] = useState('all');
  const [board, setBoard] = useState(DEMO_LEADERBOARD);

  useEffect(() => {
    apiClient
      .get('/stats/leaderboard', { params: { period } })
      .then(({ data }) => {
        if (data?.volunteers?.length || data?.donors?.length) {
          setBoard(data);
        }
      })
      .catch(() => {});
  }, [period]);

  const renderColumn = (title, rows, Icon) => (
    <Card padding="lg">
      <h2 className="sp-chart-heading sp-mb-md">
        <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
        <span>{title}</span>
      </h2>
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
          {renderColumn('Top volunteers and NGOs', board.volunteers, Trophy)}
          {renderColumn('Top food donors', board.donors, Users)}
        </div>
      </div>
    </PublicLayout>
  );
}

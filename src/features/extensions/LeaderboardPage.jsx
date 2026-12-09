import { useEffect, useState } from 'react';
import { Award, Medal, Trophy, Users } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { apiClient } from '@/shared/api';

const DEMO_LEADERBOARD = {
  volunteers: [
    {
      id: 'v1',
      displayName: 'Edhi Foundation Shelter Home',
      meals: 1840,
      rescues: 28,
      badges: [
        { key: 'first_rescue', label: 'First Rescue' },
        { key: 'ten_meals_saved', label: '10 Meals Saved' },
        { key: 'fast_responder', label: 'Fast Responder' },
        { key: 'reliable', label: 'Reliable' }
      ]
    },
    {
      id: 'v2',
      displayName: 'Hamza Malik (Swift Wheels)',
      meals: 1280,
      rescues: 42,
      badges: [
        { key: 'first_rescue', label: 'First Rescue' },
        { key: 'ten_meals_saved', label: '10 Meals Saved' },
        { key: 'reliable', label: 'Reliable' }
      ]
    },
    {
      id: 'v3',
      displayName: 'Saylani Welfare Trust',
      meals: 960,
      rescues: 16,
      badges: [
        { key: 'first_rescue', label: 'First Rescue' },
        { key: 'ten_meals_saved', label: '10 Meals Saved' }
      ]
    }
  ],
  donors: [
    {
      id: 'd1',
      displayName: 'Nishat Banquet & Royal Hall',
      meals: 2450,
      rescues: 19,
      badges: [
        { key: 'first_rescue', label: 'First Rescue' },
        { key: 'ten_meals_saved', label: '10 Meals Saved' },
        { key: 'reliable', label: 'Reliable' }
      ]
    },
    {
      id: 'd2',
      displayName: 'Jalal Sons Bakery Model Town',
      meals: 1120,
      rescues: 31,
      badges: [
        { key: 'first_rescue', label: 'First Rescue' },
        { key: 'ten_meals_saved', label: '10 Meals Saved' }
      ]
    }
  ]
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
    <div className="card" style={{ padding: 'var(--space-lg)' }}>
      <h2 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Icon size={18} strokeWidth={1.6} style={{ color: 'var(--color-primary)' }} />
        <span>{title}</span>
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
        {rows.map((row, idx) => (
          <div
            key={row.id}
            style={{
              padding: 'var(--space-sm) var(--space-md)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: idx === 0 ? 'var(--color-primary-surface)' : 'var(--color-surface)'
            }}
          >
            <div className="flex-between" style={{ marginBottom: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="tabular-nums" style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
                  #{idx + 1}
                </span>
                <strong style={{ fontSize: 'var(--font-size-sm)' }}>{row.displayName}</strong>
              </div>
              <span className="tabular-nums" style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>
                {row.meals.toLocaleString()} meals
              </span>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="tabular-nums" style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                {row.rescues} confirmed rescues
              </span>
              {row.badges?.map((b) => (
                <span key={b.key} className="badge badge-saffron" style={{ fontSize: '10px' }}>
                  <Award size={10} strokeWidth={1.75} /> {b.label}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <PublicLayout>
      <div className="container" style={{ paddingBlock: 'var(--space-xl)' }}>
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
          <div>
            <span className="section-tag">Community Recognition</span>
            <h1 style={{ fontSize: 'var(--font-size-2xl)', marginTop: '4px' }}>
              Lahore Food Rescue Leaderboard
            </h1>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Calculated from confirmed handovers. Donors and volunteers can opt out or use a nickname in Profile.
            </p>
          </div>

          <div className="filter-pills">
            {[
              { id: 'week', label: 'This Week' },
              { id: 'month', label: 'This Month' },
              { id: 'all', label: 'All Time' }
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                className={`filter-pill${period === p.id ? ' active' : ''}`}
                onClick={() => setPeriod(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-cols-2" style={{ gap: 'var(--space-xl)' }}>
          {renderColumn('Top Volunteers & NGOs', board.volunteers, Trophy)}
          {renderColumn('Top Food Donors', board.donors, Users)}
        </div>
      </div>
    </PublicLayout>
  );
}

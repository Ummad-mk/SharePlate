import { Bike, Check, Handshake, ShieldCheck, Utensils } from 'lucide-react';

const QUICK_ROLES = [
  { role: 'donor', Icon: Utensils, title: 'Donor Kitchen', subtitle: 'Post & track meals' },
  { role: 'receiver', Icon: Handshake, title: 'Receiver NGO', subtitle: 'Browse feed & claims' },
  { role: 'volunteer', Icon: Bike, title: 'Volunteer Hero', subtitle: 'Rescue tasks & route' },
  { role: 'admin', Icon: ShieldCheck, title: 'Admin Console', subtitle: 'Platform moderation' },
];

/** One-click demo sign-in. Only rendered in development or when VITE_ENABLE_DEMO=true. */
export function DemoAccessPanel({ onSelect, selected }) {
  return (
    <>
      <div className="sp-auth-divider" aria-hidden="true">
        <span className="sp-auth-divider-line" />
        <span className="sp-auth-divider-label">Instant demo access</span>
        <span className="sp-auth-divider-line" />
      </div>

      <div className="sp-auth-role-grid">
        {QUICK_ROLES.map(({ role, Icon, title, subtitle }) => (
          <button
            key={role}
            type="button"
            className="sp-role-card"
            aria-pressed={selected === role}
            onClick={() => onSelect(role)}
          >
            <span className="sp-role-card-icon" aria-hidden="true">
              <Icon size={16} strokeWidth={1.85} />
            </span>
            <span className="sp-role-card-copy">
              <strong className="sp-role-card-title">{title}</strong>
              <span className="sp-role-card-sub">{subtitle}</span>
            </span>
            {selected === role ? (
              <span className="sp-role-card-check" aria-hidden="true">
                <Check size={12} strokeWidth={2.5} />
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </>
  );
}

export default DemoAccessPanel;

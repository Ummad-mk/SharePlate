import { useState } from 'react';
import { Building2, Check, Utensils } from 'lucide-react';
import { HeritageButton } from '@/shared/components/heritage';

/**
 * Shown after Google authentication when the user does not have an account yet
 * and has not explicitly chosen a role (Food Donor vs. Volunteer / NGO).
 */
export function GoogleRolePicker({ profile, submitting, onConfirm, onCancel }) {
  const [selectedRole, setSelectedRole] = useState('');

  return (
    <div className="sp-auth-role-step" role="region" aria-label="Choose your account type">
      <div className="sp-auth-head" style={{ marginBottom: 'var(--space-4)' }}>
        <h2 className="sp-auth-title" style={{ fontSize: '1.35rem' }}>
          Choose your role
        </h2>
        <p className="sp-auth-subtitle">
          Welcome{profile?.name ? `, ${profile.name.split(' ')[0]}` : ''}! Before we create your
          SharePlate account{profile?.email ? ` (${profile.email})` : ''}, tell us how you will join.
        </p>
      </div>

      <div className="sp-auth-role-grid" style={{ marginBottom: 'var(--space-4)' }}>
        <button
          type="button"
          className="sp-role-card"
          aria-pressed={selectedRole === 'donor'}
          onClick={() => setSelectedRole('donor')}
          disabled={submitting}
        >
          <span className="sp-role-card-icon" aria-hidden="true">
            <Utensils size={16} strokeWidth={1.85} />
          </span>
          <span className="sp-role-card-copy">
            <strong className="sp-role-card-title">Food Donor</strong>
            <span className="sp-role-card-sub">Kitchens, halls &amp; bakeries</span>
          </span>
          {selectedRole === 'donor' ? (
            <span className="sp-role-card-check" aria-hidden="true">
              <Check size={12} strokeWidth={2.5} />
            </span>
          ) : null}
        </button>

        <button
          type="button"
          className="sp-role-card"
          aria-pressed={selectedRole === 'volunteer'}
          onClick={() => setSelectedRole('volunteer')}
          disabled={submitting}
        >
          <span className="sp-role-card-icon" aria-hidden="true">
            <Building2 size={16} strokeWidth={1.85} />
          </span>
          <span className="sp-role-card-copy">
            <strong className="sp-role-card-title">Volunteer / NGO</strong>
            <span className="sp-role-card-sub">Shelters &amp; rescue riders</span>
          </span>
          {selectedRole === 'volunteer' ? (
            <span className="sp-role-card-check" aria-hidden="true">
              <Check size={12} strokeWidth={2.5} />
            </span>
          ) : null}
        </button>
      </div>

      <HeritageButton
        type="button"
        variant="primary"
        size="md"
        fullWidth
        disabled={!selectedRole || submitting}
        onClick={() => onConfirm(selectedRole)}
      >
        {submitting
          ? 'Creating account...'
          : selectedRole === 'donor'
            ? 'Continue as Food Donor'
            : selectedRole === 'volunteer'
              ? 'Continue as Volunteer / NGO'
              : 'Select a role to continue'}
      </HeritageButton>

      <div style={{ marginTop: 'var(--space-3)', textAlign: 'center' }}>
        <button
          type="button"
          className="sp-auth-inline-link"
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: '0.85rem' }}
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel and go back
        </button>
      </div>
    </div>
  );
}

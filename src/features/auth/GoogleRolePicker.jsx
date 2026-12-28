import { useState } from 'react';
import { Bike, Building2, Check, Utensils } from 'lucide-react';
import { HeritageButton } from '@/shared/components/heritage';

/**
 * Shown after Google authentication when the user does not have an account yet
 * and has not explicitly chosen a role (Food Donor, NGO/Shelter, or Volunteer Rider).
 */
export function GoogleRolePicker({ profile, submitting, onConfirm, onCancel }) {
  const [accountType, setAccountType] = useState('');
  const backendRole = accountType === 'donor' ? 'donor' : accountType ? 'volunteer' : '';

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

      <div className="sp-auth-role-grid sp-auth-role-grid--3" style={{ marginBottom: 'var(--space-4)' }}>
        <button
          type="button"
          className="sp-role-card"
          aria-pressed={accountType === 'donor'}
          onClick={() => setAccountType('donor')}
          disabled={submitting}
        >
          <span className="sp-role-card-icon" aria-hidden="true">
            <Utensils size={16} strokeWidth={1.85} />
          </span>
          <span className="sp-role-card-copy">
            <strong className="sp-role-card-title">Food Donor</strong>
            <span className="sp-role-card-sub">Kitchens &amp; halls</span>
          </span>
          {accountType === 'donor' ? (
            <span className="sp-role-card-check" aria-hidden="true">
              <Check size={12} strokeWidth={2.5} />
            </span>
          ) : null}
        </button>

        <button
          type="button"
          className="sp-role-card"
          aria-pressed={accountType === 'shelter'}
          onClick={() => setAccountType('shelter')}
          disabled={submitting}
        >
          <span className="sp-role-card-icon" aria-hidden="true">
            <Building2 size={16} strokeWidth={1.85} />
          </span>
          <span className="sp-role-card-copy">
            <strong className="sp-role-card-title">NGO / Shelter</strong>
            <span className="sp-role-card-sub">Claim free meals</span>
          </span>
          {accountType === 'shelter' ? (
            <span className="sp-role-card-check" aria-hidden="true">
              <Check size={12} strokeWidth={2.5} />
            </span>
          ) : null}
        </button>

        <button
          type="button"
          className="sp-role-card"
          aria-pressed={accountType === 'rider'}
          onClick={() => setAccountType('rider')}
          disabled={submitting}
        >
          <span className="sp-role-card-icon" aria-hidden="true">
            <Bike size={16} strokeWidth={1.85} />
          </span>
          <span className="sp-role-card-copy">
            <strong className="sp-role-card-title">Volunteer Rider</strong>
            <span className="sp-role-card-sub">Pick up &amp; deliver</span>
          </span>
          {accountType === 'rider' ? (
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
        disabled={!backendRole || submitting}
        onClick={() => onConfirm(backendRole, accountType === 'shelter' ? 'receiver' : accountType)}
      >
        {submitting
          ? 'Creating account...'
          : accountType === 'donor'
            ? 'Continue as Food Donor'
            : accountType === 'shelter'
              ? 'Continue as NGO / Shelter'
              : accountType === 'rider'
                ? 'Continue as Volunteer Rider'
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

import { Link } from 'react-router-dom';
import { Check, MapPin, Package, Truck } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';

export default function ReceiverClaimsPage() {
  const { claims, donations, updateClaim } = useDonations();
  const { toast } = useToast();

  const enrichedClaims = claims.map((claim) => {
    const d = donations.find((item) => item.id === claim.donationId);
    return {
      ...claim,
      title: claim.title || d?.title || 'Surplus Food Package',
      donor: claim.donor || d?.donor?.name || 'Partner Kitchen',
      address: claim.address || d?.address || 'Pickup Point'
    };
  });

  const handleConfirmHandover = (claimId) => {
    updateClaim(claimId, {
      status: 'Received',
      receivedAt: new Date().toISOString()
    });
    toast('Meal reception confirmed. Thank you for nourishing your community.', 'success', 4000);
  };

  return (
    <PortalLayout portal="receiver">
      <div className="container" style={{ paddingTop: 'var(--space-lg)' }}>
        <div
          className="flex-between"
          style={{ marginBottom: 'var(--space-md)', flexWrap: 'wrap', gap: 'var(--space-sm)' }}
        >
          <div>
            <span className="role-badge role-badge-receiver">Verified NGO Receiver</span>
            <h1 style={{ fontSize: 'var(--font-size-2xl)', marginTop: '2px' }}>
              My Food Claims &amp; OTPs
            </h1>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Share the 4-digit OTP with your volunteer rider or donor upon meal handover.
            </p>
          </div>
          <Link to="/receiver/feed" className="btn btn-primary btn-sm">
            + Browse More Food
          </Link>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          {enrichedClaims.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
              <div style={{ color: 'var(--color-text-muted)', marginBottom: '8px', display: 'flex', justifyContent: 'center' }}>
                <Package size={32} strokeWidth={1.5} />
              </div>
              <h3 style={{ fontSize: 'var(--font-size-lg)' }}>No active food claims right now</h3>
              <p
                style={{
                  fontSize: 'var(--font-size-sm)',
                  color: 'var(--color-text-secondary)',
                  marginBottom: 'var(--space-md)'
                }}
              >
                Browse the surplus feed to reserve hot cooked meals or bakery goods for your residents.
              </p>
              <Link to="/receiver/feed" className="btn btn-primary btn-md">
                Go to Surplus Feed
              </Link>
            </div>
          ) : (
            enrichedClaims.map((claim) => {
              const received = /received/i.test(claim.status || '');
              return (
                <div key={claim.claimId} className="card" style={{ padding: 'var(--space-lg)' }}>
                  <div
                    className="flex-between"
                    style={{
                      flexWrap: 'wrap',
                      gap: 'var(--space-xs)',
                      borderBottom: '1px solid var(--color-border)',
                      paddingBottom: 'var(--space-sm)',
                      marginBottom: 'var(--space-md)'
                    }}
                  >
                    <div>
                      <span className="badge badge-primary">Claim {claim.claimId}</span>
                      <h3 style={{ fontSize: 'var(--font-size-lg)', marginTop: '4px' }}>{claim.title}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                        <span>Donor: <strong>{claim.donor}</strong> •</span>
                        <MapPin size={12} strokeWidth={1.6} />
                        <span>{claim.address}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block' }}>
                        Verification OTP
                      </span>
                      <div
                        className="tabular-nums"
                        style={{
                          fontFamily: 'var(--font-heading)',
                          fontSize: '1.6rem',
                          fontWeight: 600,
                          color: 'var(--color-primary)',
                          letterSpacing: '2px'
                        }}
                      >
                        {claim.otpCode || '4928'}
                      </div>
                    </div>
                  </div>

                  <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                    <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                      Claimed:{' '}
                      {new Date(claim.claimedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}{' '}
                      • Status:{' '}
                      <strong style={{ color: 'var(--color-primary)' }}>{claim.status}</strong>
                    </div>

                    <div className="flex-center" style={{ gap: 'var(--space-xs)' }}>
                      <Link
                        to={`/donor/track?id=${claim.donationId}`}
                        className="btn btn-outline btn-sm"
                      >
                        <Truck size={14} strokeWidth={1.6} />
                        <span>Track Dispatch</span>
                      </Link>
                      <button
                        type="button"
                        className="btn btn-green btn-sm"
                        disabled={received}
                        onClick={() => handleConfirmHandover(claim.claimId)}
                      >
                        <Check size={14} strokeWidth={1.8} />
                        <span>{received ? 'Received' : 'Confirm Handover'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </PortalLayout>
  );
}

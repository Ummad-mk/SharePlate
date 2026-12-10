import { Link } from 'react-router-dom';
import { Check, MapPin, Package, Truck } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import {
  Button,
  Card,
  EmptyState,
  OTPDisplay,
  PageHeader,
  RoleBadge,
  StatusPill,
} from '@/shared/components/ui';

export default function ReceiverClaimsPage() {
  const { claims, donations, updateClaim } = useDonations();
  const { toast } = useToast();

  const enrichedClaims = claims.map((claim) => {
    const d = donations.find((item) => item.id === claim.donationId);
    return {
      ...claim,
      title: claim.title || d?.title || 'Surplus food package',
      donor: claim.donor || d?.donor?.name || 'Partner kitchen',
      address: claim.address || d?.address || 'Pickup point',
    };
  });

  const handleConfirmHandover = (claimId) => {
    updateClaim(claimId, {
      status: 'Received',
      receivedAt: new Date().toISOString(),
    });
    toast('Meal reception confirmed. Thank you for nourishing your community.', 'success', 4000);
  };

  return (
    <PortalLayout portal="receiver">
      <div className="container sp-page-pad">
        <PageHeader
          eyebrow={<RoleBadge role="receiver" />}
          title="My food claims and OTPs"
          subtitle="Share the 4-digit OTP with your volunteer rider or donor upon meal handover."
          actions={
            <Link to="/receiver/feed" className="btn btn-primary btn-sm">
              + Browse more food
            </Link>
          }
        />

        <div className="sp-stack-md">
          {enrichedClaims.length === 0 ? (
            <EmptyState
              icon={<Package size={24} />}
              title="No active food claims right now"
              description="Browse the surplus feed to reserve hot cooked meals or bakery goods for your residents."
              action={
                <Link to="/receiver/feed" className="btn btn-primary btn-md">
                  Go to surplus feed
                </Link>
              }
            />
          ) : (
            enrichedClaims.map((claim) => {
              const received = /received/i.test(claim.status || '');
              return (
                <Card
                  key={claim.claimId}
                  status={received ? 'delivered' : 'claimed'}
                  padding="lg"
                >
                  <div className="sp-stack-md">
                    <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                      <div>
                        <div className="sp-inline-gap sp-mb-xs">
                          <StatusPill
                            status={received ? 'delivered' : 'claimed'}
                            label={claim.status}
                          />
                          <span className="sp-muted-xs">Claim {claim.claimId}</span>
                        </div>
                        <h3 className="sp-card-h3">{claim.title}</h3>
                        <div className="sp-inline-gap-xs sp-muted-xs">
                          <span>Donor: <strong>{claim.donor}</strong> &middot;</span>
                          <MapPin size={12} strokeWidth={1.6} />
                          <span>{claim.address}</span>
                        </div>
                      </div>

                      <OTPDisplay
                        code={claim.otpCode || '4928'}
                        label="Verification OTP"
                        secondsRemaining={received ? undefined : 1200}
                        totalSeconds={1800}
                      />
                    </div>

                    <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                      <div className="sp-muted-xs">
                        Claimed at{' '}
                        {new Date(claim.claimedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>

                      <div className="sp-inline-gap">
                        <Link
                          to={`/donor/track?id=${claim.donationId}`}
                          className="btn btn-outline btn-sm"
                        >
                          <Truck size={14} strokeWidth={1.6} />
                          <span>Track dispatch</span>
                        </Link>
                        <Button
                          variant="green"
                          size="sm"
                          disabled={received}
                          onClick={() => handleConfirmHandover(claim.claimId)}
                        >
                          <Check size={14} strokeWidth={1.8} />
                          <span>{received ? 'Received' : 'Confirm handover'}</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </PortalLayout>
  );
}

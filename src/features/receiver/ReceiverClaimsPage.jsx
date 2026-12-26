import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Check, MapPin, Package, Thermometer, Truck, X } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { claimsApi, donationsApi } from '@/shared/api';
import { compressImageFile } from '@/shared/utils/imageCompress.js';
import {
  Button,
  Field,
  Input,
  Modal,
  OTPDisplay,
  PageHeader,
  StatusPill,
  Textarea,
} from '@/shared/components/ui';
import {
  BilingualStamp,
  DispatchChit,
  JharokhaEmptyState,
  MuhrSeal,
} from '@/shared/components/heritage';

export default function ReceiverClaimsPage() {
  const { claims, donations, updateClaim, refreshData } = useDonations();
  const { toast } = useToast();
  const [cancellingId, setCancellingId] = useState(null);

  const handleCancelClaim = async (claim) => {
    const id = claim._id || claim.claimId;
    if (!id) return;
    setCancellingId(id);
    try {
      await claimsApi.cancel(id);
      toast('Claim cancelled and food returned to the live feed.', 'info', 3000);
      await refreshData?.();
    } catch (err) {
      toast(err?.response?.data?.message || 'Unable to cancel claim.', 'danger');
    } finally {
      setCancellingId(null);
    }
  };

  const [handoverTarget, setHandoverTarget] = useState(null);
  const [tempC, setTempC] = useState('64');
  const [photoUrl, setPhotoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const enrichedClaims = claims.map((claim) => {
    const d = donations.find((item) => item.id === claim.donationId);
    return {
      ...claim,
      title: claim.title || d?.title || 'Surplus food package',
      donor: claim.donor || d?.donor?.name || 'Partner kitchen',
      address: claim.address || d?.address || 'Pickup point',
    };
  });

  const handlePhotoSelect = async (e) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    const compressed = await compressImageFile(rawFile);
    try {
      const { url } = await donationsApi.uploadImage(compressed);
      setPhotoUrl(url);
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (typeof ev.target?.result === 'string') setPhotoUrl(ev.target.result);
      };
      reader.readAsDataURL(compressed);
    }
  };

  const handleSubmitHandover = async (e) => {
    e.preventDefault();
    if (!handoverTarget) return;
    setSubmitting(true);
    const parsedTemp = tempC !== '' ? Number(tempC) : null;
    try {
      if (handoverTarget._id && localStorage.getItem('shareplate_jwt_v1')) {
        await claimsApi.submitHandover(handoverTarget._id, {
          photoUrl,
          tempC: parsedTemp,
          notes,
        });
      }
      await updateClaim(handoverTarget.claimId, {
        status: 'Received',
        receivedAt: new Date().toISOString(),
        handoverTempC: parsedTemp,
        handoverPhotoUrl: photoUrl,
        handoverNotes: notes,
      });
      toast('Handover proof & temperature recorded in MongoDB.', 'success', 3500);
      setHandoverTarget(null);
      setPhotoUrl('');
      setNotes('');
    } catch (err) {
      toast(err?.response?.data?.message || 'Unable to submit handover proof.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalLayout portal="receiver">
      <div className="container sp-page-pad">
        <PageHeader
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
            <JharokhaEmptyState
              icon={<Package size={26} />}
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
              const statusLower = String(claim.status || '').toLowerCase();
              const isCompleted = /picked_up|delivered|completed/.test(statusLower);
              const isCancelled = /cancelled|timed_out|expired/.test(statusLower);
              const isCollected = /collected|received/.test(statusLower);
              const handoverDone = isCompleted || isCollected;
              const secsLeft = claim.expiresAt
                ? Math.max(0, Math.round((new Date(claim.expiresAt).getTime() - Date.now()) / 1000))
                : undefined;
              return (
                <DispatchChit
                  key={claim.claimId}
                  id={`CLM · ${String(claim.claimId).slice(-8).toUpperCase()}`}
                  status={isCompleted ? 'delivered' : isCancelled ? 'expired' : 'claimed'}
                  headerRight={
                    <div className="sp-inline-gap">
                      <BilingualStamp area={claim.address?.split(',')[0] || 'Lahore'} />
                      {isCompleted ? <MuhrSeal variant="jade" label="Verified" size={14} /> : null}
                    </div>
                  }
                  footer={
                    <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                      <div className="sp-muted-xs">
                        Claimed at{' '}
                        {new Date(claim.claimedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        {isCollected && !isCompleted ? ' · Awaiting donor OTP confirmation' : ''}
                      </div>

                      <div className="sp-inline-gap">
                        {!isCompleted && !isCancelled ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={cancellingId === (claim._id || claim.claimId)}
                            onClick={() => handleCancelClaim(claim)}
                          >
                            <X size={14} strokeWidth={1.6} />
                            <span>{cancellingId === (claim._id || claim.claimId) ? 'Cancelling...' : 'Cancel'}</span>
                          </Button>
                        ) : null}
                        <Link
                          to={`/donations/${claim.donationId}`}
                          className="btn btn-outline btn-sm"
                        >
                          <Truck size={14} strokeWidth={1.6} />
                          <span>View listing</span>
                        </Link>
                        <Button
                          variant="green"
                          size="sm"
                          disabled={handoverDone || isCancelled}
                          onClick={() => setHandoverTarget(claim)}
                        >
                          <Check size={14} strokeWidth={1.8} />
                          <span>
                            {isCompleted
                              ? 'Completed'
                              : isCollected
                                ? 'Awaiting donor OTP'
                                : isCancelled
                                  ? 'Closed'
                                  : 'Confirm handover'}
                          </span>
                        </Button>
                      </div>
                    </div>
                  }
                >
                  <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                    <div>
                      <div className="sp-inline-gap sp-mb-xs">
                        <StatusPill
                          status={isCompleted ? 'delivered' : isCancelled ? 'expired' : 'claimed'}
                          label={isCollected && !isCompleted ? 'Collected (Pending OTP)' : claim.status}
                        />
                        {typeof claim.handoverTempC === 'number' ? (
                          <StatusPill
                            status="available"
                            showDot={false}
                            label={
                              <span className="sp-inline-gap-xs">
                                <Thermometer size={11} />
                                {claim.handoverTempC}°C verified
                              </span>
                            }
                          />
                        ) : null}
                      </div>
                      <h3 className="sp-card-h3">{claim.title}</h3>
                      <div className="sp-inline-gap-xs sp-muted-xs" style={{ gap: '6px', flexWrap: 'wrap' }}>
                        <span>Area: <strong>{claim.donor}</strong></span>
                        <span aria-hidden="true">&middot;</span>
                        <MapPin size={12} strokeWidth={1.6} />
                        <span>{claim.address}</span>
                      </div>
                    </div>

                    <OTPDisplay
                      code={claim.otpCode || '----'}
                      label="Verification OTP"
                      secondsRemaining={isCompleted || isCancelled ? undefined : secsLeft}
                      totalSeconds={3600}
                    />
                  </div>
                </DispatchChit>
              );
            })
          )}
        </div>
      </div>

      <Modal
        open={Boolean(handoverTarget)}
        onClose={() => setHandoverTarget(null)}
        title="Verify handover & food temperature"
        size="sm"
      >
        <form onSubmit={handleSubmitHandover}>
          <Field
            label="Food temperature on arrival (°C)"
            htmlFor="handover-temp"
            hint="Hot food should be ≥ 60°C; chilled food ≤ 5°C."
          >
            <Input
              id="handover-temp"
              type="number"
              step="0.5"
              value={tempC}
              onChange={(e) => setTempC(e.target.value)}
            />
          </Field>

          <Field label="Handover photo proof (optional)" htmlFor="handover-photo">
            <label className="btn btn-outline btn-sm" style={{ width: 'fit-content' }}>
              <Camera size={14} strokeWidth={1.6} />
              <span>{photoUrl ? 'Photo attached' : 'Upload handover photo'}</span>
              <input
                id="handover-photo"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handlePhotoSelect}
              />
            </label>
          </Field>

          <Field label="Condition notes" htmlFor="handover-notes">
            <Textarea
              id="handover-notes"
              rows={2}
              placeholder="Sealed cambros intact, warm and fresh..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>

          <div className="sp-modal-footer">
            <Button variant="outline" onClick={() => setHandoverTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="green" loading={submitting}>
              Save verification
            </Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
}

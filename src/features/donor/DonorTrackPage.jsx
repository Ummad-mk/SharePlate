import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Bike, CheckCircle2, Handshake, MessageSquare, Package } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { chatApi, claimsApi } from '@/shared/api';
import { formatCountdown } from '@/shared/utils/format.js';

const STEPS = [
  { key: 'available', label: 'Posted', num: 1 },
  { key: 'claimed', label: 'Claimed', num: 2 },
  { key: 'assigned', label: 'Assigned', num: 3 },
  { key: 'picked_up', label: 'Picked Up', num: 4 },
  { key: 'delivered', label: 'Delivered', num: 5 }
];

const STATUS_LABELS = {
  available: 'Surplus Posted (Awaiting NGO Claim)',
  claimed: 'Claimed by Shelter (Dispatching Volunteer)',
  assigned: 'Volunteer Assigned & En Route to Kitchen',
  picked_up: 'Food Picked Up • In Transit with Thermal Bags',
  delivered: 'Delivered & Safely Received'
};

export default function DonorTrackPage() {
  const { currentUser } = useAuth();
  const { myDonations, donations, tasks, updateDonation, saveReport } = useDonations();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentUserId = String(currentUser?.id || currentUser?._id || '');
  const ownDonations = useMemo(() => {
    if (!currentUserId) return [];
    const getDonorId = (d) =>
      String(d?.donor?.id || d?.donorId?._id || d?.donorId || '');
    const source = myDonations.length > 0 ? myDonations : donations;
    return source.filter((d) => getDonorId(d) === currentUserId);
  }, [myDonations, donations, currentUserId]);

  const requestedId = searchParams.get('id');
  const donation =
    ownDonations.find((d) => String(d.id) === String(requestedId)) || ownDonations[0] || null;
  const donationId = donation?.id || requestedId || '';

  const [step, setStep] = useState(donation?.status || 'available');
  const [countdown, setCountdown] = useState(() => formatCountdown(donation?.safeUntil));
  const [reportOpen, setReportOpen] = useState(false);
  const [reportType, setReportType] = useState('volunteer_delay');
  const [reportDesc, setReportDesc] = useState('');
  const [donationClaims, setDonationClaims] = useState([]);
  const [otpInputs, setOtpInputs] = useState({});
  const [confirmingId, setConfirmingId] = useState(null);

  const loadClaims = useCallback(async () => {
    if (!localStorage.getItem('shareplate_jwt_v1')) return;
    try {
      const { claimThreads } = await chatApi.listThreads();
      const targetId = donation?._id || donation?.id || donationId;
      const matches = (claimThreads || []).filter(
        (c) => String(c.donationId?._id || c.donationId) === String(targetId)
      );
      setDonationClaims(matches);
    } catch {
      // keep existing
    }
  }, [donation?._id, donation?.id, donationId]);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const activeStep = useMemo(() => {
    if (donationClaims.some((c) => c.status === 'picked_up')) return 'delivered';
    if (donationClaims.some((c) => c.status === 'collected')) return 'picked_up';
    if (donationClaims.some((c) => c.status === 'claimed')) return 'claimed';
    if (step === 'partially_claimed' || step === 'fully_claimed') return 'claimed';
    return step;
  }, [donationClaims, step]);

  const activeClaim = donationClaims[0] || null;
  const activeDispatch = useMemo(() => {
    if (!donation) return null;
    const targetDonId = String(donation._id || donation.id || '');
    const targetClaimId = activeClaim ? String(activeClaim._id || activeClaim.claimId || '') : '';
    return (
      tasks.find(
        (t) =>
          (targetDonId && String(t.donationId) === targetDonId) ||
          (targetClaimId && String(t.claimId) === targetClaimId)
      ) || null
    );
  }, [tasks, donation, activeClaim]);

  const handleConfirmOtp = async (claimId) => {
    const code = String(otpInputs[claimId] || '').trim();
    if (!/^\d{4}$/.test(code)) {
      toast('Enter the 4-digit pickup OTP from the receiver.', 'warning', 3000);
      return;
    }
    setConfirmingId(claimId);
    try {
      await claimsApi.confirm(claimId, code);
      toast('Pickup confirmed with OTP! Handover completed.', 'success', 4000);
      setOtpInputs((prev) => ({ ...prev, [claimId]: '' }));
      loadClaims();
    } catch (err) {
      toast(err?.response?.data?.message || 'Invalid OTP code. Please double check.', 'danger', 3500);
    } finally {
      setConfirmingId(null);
    }
  };

  useEffect(() => {
    if (donation?.status) setStep(donation.status);
  }, [donation?.id, donation?.status]);

  useEffect(() => {
    setCountdown(formatCountdown(donation?.safeUntil));
    const timer = setInterval(() => {
      setCountdown(formatCountdown(donation?.safeUntil));
    }, 1000);
    return () => clearInterval(timer);
  }, [donation?.safeUntil]);

  const currentIdx = Math.max(0, STEPS.findIndex((s) => s.key === activeStep));
  const progressPct = (currentIdx / (STEPS.length - 1)) * 100;

  const handleSimStep = (nextStep) => {
    setStep(nextStep);
    if (donation) {
      updateDonation(donation.id, { status: nextStep });
    }
    toast(`Status updated to: ${nextStep}`, 'info', 2000);
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    const activeClaim = donationClaims[0];
    saveReport({
      donationId: donation?.id || donationId,
      claimId: activeClaim?._id || activeClaim?.claimId,
      reason: reportType,
      desc: reportDesc
    });
    setReportOpen(false);
    setReportDesc('');
    toast('Report received. An auditor has been notified.', 'warning', 4000);
  };

  return (
    <PortalLayout portal="donor">
      <div className="container" style={{ maxWidth: '860px', paddingTop: 'var(--space-lg)' }}>
        <div className="flex-between" style={{ marginBottom: 'var(--space-md)', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
          <Link to="/donor/dashboard" className="btn btn-outline btn-sm">&larr; Back to Dashboard</Link>
          {donation && (
            <button type="button" className="btn btn-terracotta btn-sm" onClick={() => setReportOpen(true)}>
              <AlertTriangle size={14} strokeWidth={1.6} />
              <span>Report Issue</span>
            </button>
          )}
        </div>

        {ownDonations.length > 0 && (
          <div style={{ marginBottom: 'var(--space-md)' }}>
            <div
              style={{
                fontSize: 'var(--font-size-xs)',
                fontWeight: 600,
                color: 'var(--color-text-muted)',
                marginBottom: '6px'
              }}
            >
              Switch donation to track ({ownDonations.length})
            </div>
            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                overflowX: 'auto',
                paddingBottom: '4px',
                scrollbarWidth: 'none',
                WebkitOverflowScrolling: 'touch'
              }}
            >
              {ownDonations.map((d) => {
                const isSelected = String(d.id) === String(donation?.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSearchParams({ id: d.id })}
                    className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-outline'}`}
                    style={{
                      flex: '0 0 auto',
                      whiteSpace: 'nowrap',
                      gap: '6px'
                    }}
                  >
                    <span>{d.title}</span>
                    <span
                      style={{
                        fontSize: '11px',
                        opacity: isSelected ? 0.9 : 0.7
                      }}
                    >
                      &middot; {d.quantity}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!donation ? (
          <div className="card" style={{ padding: 'var(--space-2xl)', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--color-text-muted)', marginBottom: 'var(--space-sm)' }}>
              <Package size={36} strokeWidth={1.5} />
            </div>
            <h1 style={{ fontSize: 'var(--font-size-xl)', marginBottom: '6px' }}>No active donations to track</h1>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)' }}>
              Post a surplus meal batch to track NGO claims, rider dispatch, and OTP handover live here.
            </p>
            <Link to="/donor/post-food" className="btn btn-primary btn-md">
              + Post food surplus
            </Link>
          </div>
        ) : (
        <div className="card" style={{ padding: 'var(--space-xl)' }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
            <div>
              <span className={`badge ${activeStep === 'delivered' ? 'badge-safe' : 'badge-primary'}`} style={{ marginBottom: '6px' }}>
                {STATUS_LABELS[activeStep] || step}
              </span>
              <h1 style={{ fontSize: 'var(--font-size-xl)' }}>
                {donation ? donation.title : 'Surplus Food Rescue'}
              </h1>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                Tracking ID: {(donation?.id || donationId).toUpperCase()}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                Safe Consumption Window:
              </div>
              <div className={`countdown-chip${countdown.isUrgent ? ' expiring-soon' : ''}`}>
                {countdown.text}
              </div>
            </div>
          </div>

          <div className="stepper">
            <div className="stepper-progress" style={{ width: `${progressPct}%` }} />
            {STEPS.map((s, idx) => (
              <div
                key={s.key}
                className={`step-item${idx < currentIdx ? ' completed' : ''}${idx === currentIdx ? ' active' : ''}`}
              >
                <div className="step-circle">{s.num}</div>
                <div className="step-label">{s.label}</div>
              </div>
            ))}
          </div>

          <div
            className="grid-cols-2"
            style={{
              background: 'var(--color-bg-alt)',
              padding: 'var(--space-md)',
              borderRadius: 'var(--radius-lg)',
              marginTop: 'var(--space-lg)',
              border: '1px solid var(--color-border)',
              gap: 'var(--space-md)'
            }}
          >
            <div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Handshake size={13} strokeWidth={1.75} aria-hidden="true" />
                <span>Receiver NGO / Shelter</span>
              </div>
              {activeClaim ? (
                <>
                  <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', marginTop: '4px' }}>
                    {activeClaim.receiverName || 'Verified Shelter / NGO'}
                  </div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    Claim status: <strong>{activeClaim.status}</strong>
                  </div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-primary)', fontWeight: 500, marginTop: '4px' }}>
                    Verify the shelter&rsquo;s 4-digit handover OTP below when handing over.
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', marginTop: '4px' }}>
                    Awaiting NGO / Shelter Claim
                  </div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    Your listing is live on the feed. Nearby verified shelters have been notified.
                  </div>
                </>
              )}
            </div>

            <div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Bike size={13} strokeWidth={1.75} aria-hidden="true" />
                <span>Assigned Food Hero</span>
              </div>
              {activeDispatch?.volunteerName ? (
                <>
                  <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', marginTop: '4px' }}>
                    {activeDispatch.volunteerName}
                  </div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    Dispatch status: <strong>{activeDispatch.status}</strong>
                  </div>
                  <div style={{ marginTop: '6px' }}>
                    <Link to="/messages?tab=claim" className="btn btn-outline btn-sm" style={{ padding: '2px 10px', fontSize: '11px' }}>
                      <MessageSquare size={12} strokeWidth={1.6} />
                      <span>Message Rider</span>
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', marginTop: '4px' }}>
                    Awaiting Volunteer Rider
                  </div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    Once claimed by a shelter, nearby riders are notified to agree to deliver.
                  </div>
                </>
              )}
            </div>
          </div>

          {donationClaims.length > 0 && (
            <div style={{ marginTop: 'var(--space-lg)', paddingTop: 'var(--space-md)', borderTop: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: 'var(--font-size-md)', marginBottom: 'var(--space-sm)' }}>
                Claims &amp; OTP Handover ({donationClaims.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                {donationClaims.map((c) => {
                  const cid = c._id || c.claimId;
                  const isDone = c.status === 'picked_up';
                  return (
                    <div
                      key={cid}
                      className="flex-between"
                      style={{
                        padding: 'var(--space-md)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--color-bg-alt)',
                        flexWrap: 'wrap',
                        gap: 'var(--space-sm)'
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: 'var(--font-size-sm)' }}>
                          {c.receiverName || 'Verified Receiver'}
                        </strong>
                        <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                          Status: <span className="badge badge-primary">{c.status}</span>
                        </div>
                      </div>
                      <div className="flex-center" style={{ gap: 'var(--space-xs)', flexWrap: 'wrap' }}>
                        <Link to="/messages?tab=claim" className="btn btn-outline btn-sm">
                          <MessageSquare size={13} strokeWidth={1.6} />
                          <span>Chat</span>
                        </Link>
                        {!isDone && (
                          <>
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={4}
                              placeholder="4-digit OTP"
                              aria-label="4-digit pickup OTP"
                              className="form-control tabular-nums"
                              style={{ width: '110px', textAlign: 'center', padding: '0.35rem 0.5rem' }}
                              value={otpInputs[cid] || ''}
                              onChange={(e) =>
                                setOtpInputs((prev) => ({
                                  ...prev,
                                  [cid]: e.target.value.replace(/\D/g, '').slice(0, 4)
                                }))
                              }
                            />
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={confirmingId === cid}
                              onClick={() => handleConfirmOtp(cid)}
                            >
                              {confirmingId === cid ? 'Verifying…' : 'Confirm Pickup'}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {import.meta.env.DEV && (
            <div style={{ marginTop: 'var(--space-lg)', paddingTop: 'var(--space-md)', borderTop: '1px dashed var(--color-border)' }}>
              <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 500, color: 'var(--color-text-muted)', marginBottom: 'var(--space-xs)' }}>
                Demo Simulation Controls (Advance delivery stages)
              </div>
              <div className="flex-center" style={{ gap: 'var(--space-xs)', flexWrap: 'wrap', justifyContent: 'flex-start' }}>
                {STEPS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    className={`btn btn-outline btn-sm sim-step-btn${step === s.key ? ' btn-green' : ''}`}
                    onClick={() => handleSimStep(s.key)}
                  >
                    {s.num}. {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'delivered' && (
            <div
              style={{
                marginTop: 'var(--space-xl)',
                background: 'var(--color-surface)',
                border: '2px solid var(--color-saffron)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-lg)',
                textAlign: 'center'
              }}
            >
              <h3 style={{ fontSize: 'var(--font-size-md)', marginBottom: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <CheckCircle2 size={18} strokeWidth={1.75} style={{ color: 'var(--color-success)' }} />
                Food Delivered &amp; Consumed
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-sm)' }}>
                Rate the volunteer rescue experience to award community badges:
              </p>
              <div className="star-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star} className="star filled">&#9733;</span>
                ))}
              </div>
              <div style={{ marginTop: 'var(--space-sm)' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => toast('Thank you! Your 5-star rescue rating has been recorded.', 'success', 3500)}
                >
                  Submit 5-Star Rating
                </button>
              </div>
            </div>
          )}
        </div>
        )}
      </div>

      {reportOpen && (
        <div
          className="modal-backdrop"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: 'var(--space-md)'
          }}
          onClick={() => setReportOpen(false)}
        >
          <div className="modal" style={{ display: 'block', position: 'relative', maxWidth: '480px', width: '100%' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Report a Delivery or Safety Concern</h3>
              <button type="button" className="btn-icon" aria-label="Close modal" onClick={() => setReportOpen(false)}>
                &times;
              </button>
            </div>
            <form onSubmit={handleReportSubmit}>
              <div className="modal-body">
                <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)' }}>
                  All safety reports are flagged immediately to the SharePlate platform audit desk.
                </p>
                <div className="form-group">
                  <label className="form-label" htmlFor="report-type">Reason for Report</label>
                  <select
                    id="report-type"
                    className="form-control"
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    required
                  >
                    <option value="volunteer_delay">Volunteer delayed / No response</option>
                    <option value="packaging_spill">Packaging leak during handover</option>
                    <option value="quantity_mismatch">Claimed quantity mismatch</option>
                    <option value="hygiene_concern">Hygiene or temperature issue</option>
                    <option value="other">Other question</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="report-desc">Additional Details</label>
                  <textarea
                    id="report-desc"
                    className="form-control"
                    rows="3"
                    placeholder="Please describe what occurred..."
                    value={reportDesc}
                    onChange={(e) => setReportDesc(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setReportOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-terracotta btn-sm">Submit Incident Report</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}

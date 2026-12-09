import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Phone, Star } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import BottomTabBar from '@/shared/components/BottomTabBar.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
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
  const { donations, updateDonation, saveReport } = useDonations();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  const donationId = searchParams.get('id') || 'food-101';
  const donation = donations.find((d) => d.id === donationId) || donations[0];

  const [step, setStep] = useState(donation?.status || 'assigned');
  const [countdown, setCountdown] = useState(() => formatCountdown(donation?.safeUntil));
  const [reportOpen, setReportOpen] = useState(false);
  const [reportType, setReportType] = useState('volunteer_delay');
  const [reportDesc, setReportDesc] = useState('');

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

  const currentIdx = Math.max(0, STEPS.findIndex((s) => s.key === step));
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
    saveReport({ donationId: donation?.id || donationId, reason: reportType, desc: reportDesc });
    setReportOpen(false);
    setReportDesc('');
    toast('Report received. An auditor has been notified.', 'warning', 4000);
  };

  return (
    <PortalLayout portal="donor">
      <div className="container" style={{ maxWidth: '860px', paddingTop: 'var(--space-lg)' }}>
        <div className="flex-between" style={{ marginBottom: 'var(--space-md)', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
          <Link to="/donor/dashboard" className="btn btn-outline btn-sm">&larr; Back to Dashboard</Link>
          <button type="button" className="btn btn-terracotta btn-sm" onClick={() => setReportOpen(true)}>
            <AlertTriangle size={14} strokeWidth={1.6} />
            <span>Report Issue</span>
          </button>
        </div>

        <div className="card" style={{ padding: 'var(--space-xl)' }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
            <div>
              <span className={`badge ${step === 'delivered' ? 'badge-safe' : 'badge-primary'}`} style={{ marginBottom: '6px' }}>
                {STATUS_LABELS[step] || step}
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
              border: '1px solid var(--color-border)'
            }}
          >
            <div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', fontWeight: 500 }}>
                Receiver NGO
              </div>
              <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', marginTop: '2px' }}>
                {donation?.claimedBy || 'Edhi Foundation Shelter Home'}
              </div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                120 shelter residents • Allama Iqbal Town Center, Lahore
              </div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-primary)', fontWeight: 500, marginTop: '4px' }}>
                OTP Handover Code: <strong className="tabular-nums">{donation?.claimOtp || '8821'}</strong>
              </div>
            </div>

            <div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', fontWeight: 500 }}>
                Assigned Food Hero
              </div>
              <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', marginTop: '2px' }}>
                {donation?.assignedVolunteer || 'Hamza Malik'} (Honda CD-70 LE-2023-8819)
              </div>
              <div
                className="tabular-nums"
                style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}
              >
                <Star size={12} strokeWidth={1.75} style={{ color: 'var(--color-saffron-dark)' }} />
                <span>4.98 (184 deliveries) • 0.8 km away in Gulberg</span>
              </div>
              <div style={{ marginTop: '6px' }}>
                <a href="tel:+923008472911" className="btn btn-outline btn-sm" style={{ padding: '2px 10px', fontSize: '11px' }}>
                  <Phone size={12} strokeWidth={1.6} />
                  <span>Call Volunteer</span>
                </a>
              </div>
            </div>
          </div>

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
                  onClick={() => toast('5-star rating recorded for volunteer Hamza Malik.', 'success', 3500)}
                >
                  Submit 5-Star Rating
                </button>
              </div>
            </div>
          )}
        </div>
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

      <BottomTabBar portal="donor" />
    </PortalLayout>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Bike, CheckCircle2, Clock, Handshake, MapPin, Navigation, Package, Utensils, Zap } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { createMapPin, getMapPinColors } from '@/shared/components/map';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { Button, PageHeader, StatusPill } from '@/shared/components/ui';

export default function VolunteerTasksPage() {
  const { donations, tasks, claims, acceptTask, updateTaskStatus, broadcastRiderLocation } = useDonations();
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const [isOnline, setIsOnline] = useState(true);
  const [pickedUp, setPickedUp] = useState(false);
  const [missionCompleted, setMissionCompleted] = useState(false);
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpInput, setOtpInput] = useState('');

  const routeMapContainerRef = useRef(null);
  const routeMapRef = useRef(null);

  const activeTask = useMemo(() => {
    return tasks.find((t) => t.status === 'assigned' || t.status === 'in_transit') || null;
  }, [tasks]);

  const openDispatches = useMemo(() => {
    const liveListings = donations
      .filter((d) => d.status === 'available' || d.status === 'partially_claimed')
      .map((d) => ({
        taskId: d._id || d.id,
        donationId: d._id || d.id,
        title: d.title,
        pickup: d.areaName ? `${d.areaName}, Lahore` : 'Lahore',
        dropoff: 'Open to any verified shelter or rider',
        distance: d.distance || 'Nearby',
        quantity: d.quantity,
        safeUntil: d.safeUntil,
        isListing: true,
      }));
    const openTasks = tasks.filter((t) => t.status === 'available' || t.status === 'Claimed');
    return liveListings.length > 0 ? liveListings : openTasks;
  }, [donations, tasks]);

  useEffect(() => {
    if (!activeTask || missionCompleted || !routeMapContainerRef.current) return;

    const map = L.map(routeMapContainerRef.current, {
      center: [31.49, 74.32],
      zoom: 13,
      zoomControl: false
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    const colors = getMapPinColors();
    const pickupIcon = createMapPin(colors.claimed, '1', { size: 'sm', darkText: true });
    L.marker([31.4755, 74.342], { icon: pickupIcon })
      .addTo(map)
      .bindPopup('<b>Pickup</b><br>Arfa Tower Tech Cafeteria');

    const dropoffIcon = createMapPin(colors.delivered, '2', { size: 'sm' });
    L.marker([31.505, 74.298], { icon: dropoffIcon })
      .addTo(map)
      .bindPopup('<b>Dropoff</b><br>Edhi Foundation Shelter Home');

    const routeLine = L.polyline(
      [
        [31.4755, 74.342],
        [31.488, 74.325],
        [31.498, 74.312],
        [31.505, 74.298]
      ],
      {
        color: colors.delivered,
        weight: 4,
        dashArray: '6, 8',
        opacity: 0.85
      }
    ).addTo(map);

    map.fitBounds(routeLine.getBounds(), { padding: [20, 20] });
    routeMapRef.current = map;

    return () => {
      map.remove();
      routeMapRef.current = null;
    };
  }, [activeTask, missionCompleted]);

  const handleMarkPickedUp = () => {
    setPickedUp(true);
    if (activeTask?.taskId) {
      updateTaskStatus(activeTask.taskId, 'in_transit');
    }
    toast('Food marked as Picked Up. Delivery in progress.', 'success', 3000);
  };

  const handleAcceptMission = (taskId) => {
    const volName = currentUser?.name || 'Hamza Malik';
    acceptTask(taskId, volName);
    setMissionCompleted(false);
    setPickedUp(false);
    toast('Mission accepted. Opening navigation route...', 'success', 3000);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const code = otpInput.trim();
    const issuedOtps = claims.map((c) => String(c.otpCode));
    const hasRealClaims = issuedOtps.some((c) => /^\d{4}$/.test(c));

    if (/^\d{4}$/.test(code) && (issuedOtps.includes(code) || (!hasRealClaims && code === '4928'))) {
      setOtpModalOpen(false);
      setOtpInput('');
      setMissionCompleted(true);
      if (activeTask?.taskId) {
        updateTaskStatus(activeTask.taskId, 'delivered');
      }
      toast('Mission completed. Meals handed over to recipient.', 'success', 4000);
    } else {
      toast('Invalid 4-digit OTP. Please ask the recipient for the handover code.', 'danger', 3000);
    }
  };

  const jumpToMap = () => {
    routeMapContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleShareGps = () => {
    if (!activeTask?.taskId) return;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          broadcastRiderLocation(activeTask.taskId, pos.coords.latitude, pos.coords.longitude);
          toast('Live GPS location shared with kitchen and shelter.', 'success', 2500);
        },
        () => {
          broadcastRiderLocation(activeTask.taskId, 31.495, 74.318);
          toast('Simulated Lahore GPS ping sent.', 'info', 2500);
        }
      );
    } else {
      broadcastRiderLocation(activeTask.taskId, 31.495, 74.318);
      toast('Simulated Lahore GPS ping sent.', 'info', 2500);
    }
  };

  return (
    <PortalLayout portal="volunteer">
      <div className="container sp-page-pad">
        <PageHeader
          eyebrow={
            <StatusPill
              status={isOnline ? 'available' : 'expired'}
              label={isOnline ? 'Online & GPS active' : 'Offline'}
            />
          }
          title={currentUser?.name || 'Hamza Malik'}
          subtitle="SharePlate Lahore volunteer food rescue rider."
          actions={
            <div className="sp-inline-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsOnline((prev) => !prev);
                  toast(isOnline ? 'Dispatch status set to Offline' : 'Online for live dispatches.', 'info', 2500);
                }}
              >
                {isOnline ? 'Active for dispatches' : 'Go online'}
              </Button>
              <Button variant="primary" size="sm" onClick={jumpToMap}>
                <Navigation size={14} strokeWidth={1.6} />
                <span>Jump to route map</span>
              </Button>
            </div>
          }
        />

        {/* Volunteer KPI Grid */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-icon-wrap kpi-icon-green"><Bike size={22} strokeWidth={1.6} /></div>
            <div>
              <div className="kpi-value">
                {tasks.filter((t) => t.status === 'assigned' || t.status === 'in_transit').length} Active
              </div>
              <div className="kpi-label">Current Assigned Missions</div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrap kpi-icon-saffron"><Utensils size={22} strokeWidth={1.6} /></div>
            <div>
              <div className="kpi-value">
                {tasks.filter((t) => t.status === 'delivered').length + (missionCompleted ? 1 : 0)}
              </div>
              <div className="kpi-label">Rescues Safely Delivered</div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrap kpi-icon-blue"><Zap size={22} strokeWidth={1.6} /></div>
            <div>
              <div className="kpi-value">—</div>
              <div className="kpi-label">Avg. Rescue Transit Time</div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrap kpi-icon-terracotta"><Award size={22} strokeWidth={1.6} /></div>
            <div>
              <div className="kpi-value">
                {(() => {
                  const done = tasks.filter((t) => t.status === 'delivered').length + (missionCompleted ? 1 : 0);
                  if (done >= 10) return 'Level 3';
                  if (done >= 3) return 'Level 2';
                  if (done >= 1) return 'Level 1';
                  return 'New Rider';
                })()}
              </div>
              <div className="kpi-label">Rescue Hero Tier</div>
            </div>
          </div>
        </div>

        {/* Main Layout: Active Mission Route Tracker & Open Dispatches */}
        <div className="grid-cols-2" style={{ gap: 'var(--space-xl)', marginBottom: 'var(--space-2xl)' }}>
          {/* Left Column: Active Mission & OTP Verification */}
          <div>
            <div className="flex-between" style={{ marginBottom: 'var(--space-sm)' }}>
              <h2 style={{ fontSize: 'var(--font-size-lg)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={18} strokeWidth={1.6} style={{ color: 'var(--color-primary)' }} />
                Active Rescue Mission
              </h2>
              <span
                className="section-tag"
                style={{
                  background: missionCompleted ? '#E0F2FE' : '#DCFCE7',
                  color: missionCompleted ? '#0369A1' : '#15803D'
                }}
              >
                {missionCompleted ? 'Completed' : pickedUp ? 'In Transit' : 'Assigned'}
              </span>
            </div>

            {!activeTask ? (
              <div className="card" style={{ textAlign: 'center', padding: 'var(--space-2xl)', borderStyle: 'dashed' }}>
                <div style={{ color: 'var(--color-text-muted)', display: 'flex', justifyContent: 'center' }}>
                  <Package size={34} strokeWidth={1.6} />
                </div>
                <h3 style={{ marginTop: 'var(--space-xs)' }}>No active rescue assigned</h3>
                <p
                  style={{
                    fontSize: 'var(--font-size-sm)',
                    color: 'var(--color-text-secondary)',
                    marginBottom: 'var(--space-md)'
                  }}
                >
                  All new food donations are broadcast openly to every rescue hero. Claim one from the live dispatches list to start a rescue.
                </p>
                <Link to="/receiver/feed" className="btn btn-primary btn-sm">
                  Browse Live Surplus Feed
                </Link>
              </div>
            ) : missionCompleted ? (
              <div className="card" style={{ textAlign: 'center', padding: 'var(--space-2xl)', borderStyle: 'dashed' }}>
                <div style={{ color: 'var(--color-success)', display: 'flex', justifyContent: 'center' }}>
                  <CheckCircle2 size={36} strokeWidth={1.6} />
                </div>
                <h3 style={{ marginTop: 'var(--space-xs)' }}>Mission Completed</h3>
                <p
                  style={{
                    fontSize: 'var(--font-size-sm)',
                    color: 'var(--color-text-secondary)',
                    marginBottom: 'var(--space-md)'
                  }}
                >
                  All assigned meals have been handed over. Choose a new dispatch from the list to start another rescue mission.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setMissionCompleted(false);
                    setPickedUp(false);
                  }}
                >
                  Refresh Dispatches
                </button>
              </div>
            ) : (
              <div className="card" style={{ border: '2px solid var(--color-primary)', padding: 'var(--space-lg)', marginBottom: 'var(--space-lg)' }}>
                <div className="flex-between" style={{ marginBottom: 'var(--space-sm)' }}>
                  <strong style={{ fontSize: '15px', color: 'var(--color-primary)' }}>
                    {activeTask.title}
                  </strong>
                  <span
                    className="badge"
                    style={{ background: 'var(--color-saffron-surface)', color: 'var(--color-saffron-dark)', fontWeight: 700 }}
                  >
                    Task #{activeTask.taskId}
                  </span>
                </div>

                {/* Route Steps */}
                <div style={{ marginBlock: 'var(--space-md)' }}>
                  <div className="route-step">
                    <div className="route-dot route-dot-pickup">1</div>
                    <div>
                      <div style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                        Pickup From Donor
                      </div>
                      <strong style={{ fontSize: '13px', color: 'var(--color-text-main)' }}>
                        {activeTask.pickup}
                      </strong>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                        Donor contact: +92 42 3591 0022 (Kitchen Desk)
                      </div>
                    </div>
                  </div>

                  <div className="route-step" style={{ paddingBottom: 0 }}>
                    <div className="route-dot route-dot-dropoff">2</div>
                    <div>
                      <div style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                        Dropoff to Verified Shelter
                      </div>
                      <strong style={{ fontSize: '13px', color: 'var(--color-text-main)' }}>
                        {activeTask.dropoff}
                      </strong>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                        Shelter Lead: Fatima Begum (+92 42 3780 1122)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Action Buttons */}
                <div
                  style={{
                    background: 'var(--color-bg-alt)',
                    padding: 'var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: 'var(--space-md)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xs)' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700 }}>Mission Progress</span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={handleShareGps}
                    >
                      <Navigation size={12} strokeWidth={1.7} />
                      <span>Share live GPS</span>
                    </button>
                  </div>
                  <div className="flex-between" style={{ gap: 'var(--space-xs)' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ flex: 1 }}
                      disabled={pickedUp}
                      onClick={handleMarkPickedUp}
                    >
                      <Package size={14} strokeWidth={1.6} />
                      <span>{pickedUp ? 'Picked Up (In Transit)' : 'Mark Picked Up'}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => setOtpModalOpen(true)}
                    >
                      <CheckCircle2 size={14} strokeWidth={1.6} />
                      <span>Deliver &amp; Verify OTP</span>
                    </button>
                  </div>
                </div>

                {/* Route Map Container */}
                <div
                  id="active-route"
                  ref={routeMapContainerRef}
                  style={{
                    height: '240px',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    border: '1px solid var(--color-border)'
                  }}
                />
              </div>
            )}
          </div>

          {/* Right Column: Available Rescue Dispatches in Local Radius */}
          <div>
            <div className="flex-between" style={{ marginBottom: 'var(--space-sm)' }}>
              <h2 style={{ fontSize: 'var(--font-size-lg)' }}>Available Rescue Dispatches</h2>
              <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Within 5 km radius</span>
            </div>

            <div>
              {openDispatches.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: 'var(--space-xl)', borderStyle: 'dashed' }}>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>No open rescues right now</strong>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                    Whenever a donor posts surplus food, you will be notified immediately so you can claim it here.
                  </span>
                </div>
              ) : (
                openDispatches.map((t) => (
                  <div key={t.taskId} className="volunteer-mission-card">
                    <div className="flex-between" style={{ marginBottom: 'var(--space-xs)' }}>
                      <strong style={{ fontSize: '14px' }}>{t.title}</strong>
                      <span className="mission-badge-urgent" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} strokeWidth={1.75} /> {t.quantity || 'Available now'}
                      </span>
                    </div>

                    <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-sm)' }}>
                      <div>
                        <strong>From:</strong> {t.pickup}
                      </div>
                      <div>
                        <strong>Status:</strong> {t.dropoff}
                      </div>
                      <div className="tabular-nums" style={{ marginTop: '4px', fontWeight: 500, color: 'var(--color-primary)' }}>
                        {t.distance || 'Nearby'}
                      </div>
                    </div>

                    <div className="flex-between">
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Open to claim</span>
                      {t.isListing ? (
                        <Link to={`/donations/${t.donationId}`} className="btn btn-primary btn-sm">
                          Claim Rescue &rarr;
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleAcceptMission(t.taskId)}
                        >
                          Accept Rescue &rarr;
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delivery Verification Modal */}
      {otpModalOpen && (
        <div
          className="modal-backdrop open"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOtpModalOpen(false);
          }}
        >
          <div
            className="modal open"
            style={{
              display: 'block',
              position: 'relative',
              maxWidth: '440px',
              padding: 'var(--space-xl)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-surface)'
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: 'var(--space-md)' }}>
              <div style={{ color: 'var(--color-primary)', display: 'flex', justifyContent: 'center', marginBottom: 'var(--space-xs)' }}>
                <Handshake size={32} strokeWidth={1.6} />
              </div>
              <h3 style={{ fontSize: 'var(--font-size-xl)', marginBottom: '4px' }}>Verify Dropoff OTP</h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Ask the shelter supervisor for their 4-digit verification code to confirm food handover and record the meals.
              </p>
            </div>

            <form onSubmit={handleVerifyOtp}>
              <div style={{ marginBottom: 'var(--space-md)' }}>
                <label
                  htmlFor="shelter-otp-input"
                  style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}
                >
                  4-Digit Handover Code
                </label>
                <input
                  type="text"
                  id="shelter-otp-input"
                  maxLength={4}
                  placeholder="e.g. 4928"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  style={{
                    width: '100%',
                    textAlign: 'center',
                    fontSize: '24px',
                    letterSpacing: '0.3em',
                    fontWeight: 800,
                    padding: '10px',
                    border: '2px solid var(--color-primary)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-bg)'
                  }}
                  required
                />
                <span
                  style={{
                    fontSize: '11px',
                    color: 'var(--color-text-muted)',
                    display: 'block',
                    marginTop: '4px',
                    textAlign: 'center'
                  }}
                >
                  Demo code for testing: <strong>4928</strong>
                </span>
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-block"
                  onClick={() => setOtpModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-block">
                  Confirm Handover
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}

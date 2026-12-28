import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, Clock, MapPin, Package, Plus, RotateCcw, Star, Trash2, Utensils } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { donationsApi, schedulesApi } from '@/shared/api';
import { formatCountdown } from '@/shared/utils/format.js';
import {
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Stat,
  StatGrid,
  StatusPill,
} from '@/shared/components/ui';
import { JharokhaEmptyState } from '@/shared/components/heritage';

export default function DonorDashboardPage() {
  const { currentUser } = useAuth();
  const { myDonations, refreshData } = useDonations();
  const { toast } = useToast();

  const [schedules, setSchedules] = useState([]);
  const [schedModalOpen, setSchedModalOpen] = useState(false);
  const [schedTitle, setSchedTitle] = useState('Closing-Time Bakery Boxes');
  const [schedQty, setSchedQty] = useState('35');
  const [schedCadence, setSchedCadence] = useState('daily');
  const [schedHour, setSchedHour] = useState('22');

  useEffect(() => {
    if (!localStorage.getItem('shareplate_jwt_v1')) return;
    schedulesApi
      .mine()
      .then((d) => Array.isArray(d?.schedules) && setSchedules(d.schedules))
      .catch(() => {});
  }, []);

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    try {
      const { schedule } = await schedulesApi.create({
        title: schedTitle,
        totalQty: Number(schedQty) || 30,
        cadence: schedCadence,
        pickupHour: Number(schedHour) || 22,
      });
      setSchedules((prev) => [schedule, ...prev]);
      setSchedModalOpen(false);
      toast('Recurring surplus schedule saved to MongoDB.', 'success', 3000);
    } catch (err) {
      toast(err?.response?.data?.message || 'Unable to save schedule.', 'danger');
    }
  };

  const handleToggleSchedule = async (id) => {
    try {
      const { schedule } = await schedulesApi.toggle(id);
      setSchedules((prev) => prev.map((s) => (s._id === id ? schedule : s)));
      toast(schedule.active ? 'Schedule activated.' : 'Schedule paused.', 'info', 2000);
    } catch {
      toast('Unable to update schedule.', 'danger');
    }
  };

  const handleDeleteSchedule = async (id) => {
    try {
      await schedulesApi.remove(id);
      setSchedules((prev) => prev.filter((s) => s._id !== id));
      toast('Schedule deleted.', 'info', 2000);
    } catch {
      toast('Unable to delete schedule.', 'danger');
    }
  };

  const handleDeleteDonation = async (item) => {
    const id = item._id || item.id;
    if (!id) return;
    if (!window.confirm(`Delete "${item.title}"? This will remove it from the live feed and cancel any active claims.`)) {
      return;
    }
    try {
      await donationsApi.cancel(id);
      await refreshData?.();
      toast('Listing deleted and removed from the live feed.', 'success', 3000);
    } catch (err) {
      toast(err?.response?.data?.message || 'Unable to delete listing.', 'danger');
    }
  };

  const orgName = currentUser?.organization || 'Your Kitchen';
  const currentUserId = String(currentUser?.id || currentUser?._id || '');
  const getDonorId = (d) =>
    String(d?.donor?.id || d?.donorId?._id || d?.donorId || '');
  const ownDonations = currentUserId
    ? myDonations.filter((d) => getDonorId(d) === currentUserId)
    : [];
  const displayDonations = ownDonations;
  const showingSample = false;
  const activeCount = displayDonations.filter((d) => d.status === 'available' || d.status === 'partially_claimed').length;
  const totalMealsShared = displayDonations.reduce((sum, d) => {
    const qty = typeof d.totalMealsEstimate === 'number' ? d.totalMealsEstimate : parseInt(d.quantity, 10) || 0;
    return sum + qty;
  }, 0);

  return (
    <PortalLayout portal="donor">
      <div className="container sp-page-pad">
        <PageHeader
          title={orgName}
          subtitle="Your surplus food feeds shelter residents across Lahore every week."
          actions={
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              {displayDonations.length > 0 ? (
                <Link
                  to="/donor/post-food"
                  state={{
                    repostDraft: {
                      title: displayDonations[0].title,
                      category: displayDonations[0].category,
                      quantity: displayDonations[0].quantity,
                      areaName: displayDonations[0].areaName,
                      address: displayDonations[0].location?.address || displayDonations[0].address,
                      notes: displayDonations[0].notes || '',
                    },
                  }}
                  className="btn btn-outline btn-lg"
                >
                  <RotateCcw size={16} strokeWidth={1.85} aria-hidden="true" />
                  <span>Re-post last</span>
                </Link>
              ) : null}
              <Link to="/donor/post-food" className="btn btn-primary btn-lg">
                + Post food surplus
              </Link>
            </div>
          }
        />

        <StatGrid>
          <Stat
            icon={<Utensils size={20} strokeWidth={1.6} />}
            tone="haldi"
            value={String(totalMealsShared)}
            label="Meals shared to date"
          />
          <Stat
            icon={<Package size={20} strokeWidth={1.6} />}
            tone="green"
            value={`${activeCount} active`}
            label="Current live listings"
            demo={showingSample}
          />
          <Stat
            icon={<Star size={20} strokeWidth={1.6} />}
            tone="brick"
            value="—"
            label="No ratings yet"
          />
          <Stat
            icon={<CalendarClock size={20} strokeWidth={1.6} />}
            tone="indigo"
            value="Wedding mode"
            label={
              <Link to="/donor/post-food?mode=wedding">
                Pre-schedule event &rarr;
              </Link>
            }
          />
        </StatGrid>

        <section className="sp-mt-xl">
          <div className="flex-between sp-mb-md" style={{ flexWrap: 'wrap', gap: 'var(--space-xs)' }}>
            <h2 className="sp-section-title" style={{ fontSize: 'var(--size-xl)' }}>
              Recent and active surplus listings
            </h2>
            <Link to="/donor/track" className="btn btn-outline btn-sm">
              View all dispatches &rarr;
            </Link>
          </div>

          {displayDonations.length === 0 ? (
            <EmptyState
              icon={<Package size={24} />}
              title="No surplus listings yet"
              description="Post your first meal batch in under 30 seconds to notify nearby verified shelters."
              action={
                <Link to="/donor/post-food" className="btn btn-primary btn-md">
                  Post surplus food
                </Link>
              }
            />
          ) : (
            <div className="sp-donor-listings-grid">
              {displayDonations.slice(0, 6).map((item) => {
                const cd = formatCountdown(item.safeUntil);
                const statusLabel =
                  item.status === 'available'
                    ? 'Available Now'
                    : item.status === 'partially_claimed'
                      ? 'Partially Claimed'
                      : item.status === 'fully_claimed' || item.status === 'claimed'
                        ? 'Claimed'
                        : item.status === 'delivered'
                          ? 'Delivered'
                          : item.status || 'Active';
                const area = item.areaName || item.address || 'Lahore';
                return (
                  <article key={item.id} className="sp-donor-listing-card">
                    <div className="sp-donor-listing-media">
                      <img
                        src={item.photo}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="sp-donor-listing-badges">
                        <StatusPill status={item.status || 'available'} label={statusLabel} />
                        <span className="sp-donor-qty-pill">{item.quantity}</span>
                      </div>
                    </div>
                    <div className="sp-donor-listing-body">
                      <span className="sp-donor-listing-cat">{item.category || 'Surplus Food'}</span>
                      <h3 className="sp-donor-listing-title">{item.title}</h3>
                      <div className="sp-donor-listing-meta">
                        <span className="sp-donor-listing-meta-item">
                          <MapPin size={13} strokeWidth={1.7} aria-hidden="true" />
                          <span>{area}</span>
                        </span>
                        <span
                          className={`sp-donor-safe-pill${cd.isUrgent ? ' is-urgent' : ''}`}
                        >
                          <Clock size={12} strokeWidth={1.75} aria-hidden="true" />
                          <span>{cd.text}</span>
                        </span>
                      </div>
                    </div>
                    <div className="sp-donor-listing-actions">
                      <Link
                        to={`/donor/track?id=${item.id}`}
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                      >
                        Track
                      </Link>
                      <Link
                        to={`/donations/${item.id}`}
                        className="btn btn-outline btn-sm"
                      >
                        Details
                      </Link>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleDeleteDonation(item)}
                        aria-label={`Delete ${item.title}`}
                        title="Delete listing"
                        style={{ paddingInline: '0.6rem', color: 'var(--color-danger, #b91c1c)' }}
                      >
                        <Trash2 size={15} strokeWidth={1.75} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="sp-mt-xl">
          <div className="flex-between sp-mb-md" style={{ flexWrap: 'wrap', gap: 'var(--space-xs)' }}>
            <div>
              <h2 className="sp-section-title" style={{ fontSize: 'var(--size-xl)', marginBottom: 0 }}>
                Recurring surplus schedules
              </h2>
              <p className="sp-muted-xs">
                Auto-publish regular bakery closing or weekend banquet batches on schedule.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setSchedModalOpen(true)}>
              <Plus size={14} strokeWidth={1.7} />
              <span>Add schedule</span>
            </Button>
          </div>

          {schedules.length === 0 ? (
            <JharokhaEmptyState
              icon={<CalendarClock size={24} />}
              title="No recurring schedules yet"
              description="Save a daily or weekend template so surplus batches publish automatically."
            />
          ) : (
            <div className="sp-stack-sm">
              {schedules.map((s) => (
                <Card key={s._id} padding="md">
                  <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                    <div>
                      <div className="sp-inline-gap sp-mb-xs">
                        <strong style={{ fontSize: 'var(--size-sm)' }}>{s.title}</strong>
                        <StatusPill
                          status={s.active ? 'available' : 'expired'}
                          label={s.active ? 'Active' : 'Paused'}
                        />
                      </div>
                      <div className="sp-muted-xs">
                        {s.totalQty} {s.unit} &middot; {s.cadence} at {String(s.pickupHour).padStart(2, '0')}:00
                      </div>
                    </div>
                    <div className="sp-inline-gap">
                      <Button variant="outline" size="sm" onClick={() => handleToggleSchedule(s._id)}>
                        {s.active ? 'Pause' : 'Resume'}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteSchedule(s._id)} aria-label="Delete schedule">
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal
        open={schedModalOpen}
        onClose={() => setSchedModalOpen(false)}
        title="New recurring surplus schedule"
        size="sm"
      >
        <form onSubmit={handleCreateSchedule}>
          <Field label="Template title" htmlFor="sched-title" required>
            <Input
              id="sched-title"
              value={schedTitle}
              onChange={(e) => setSchedTitle(e.target.value)}
              required
            />
          </Field>
          <div className="grid-cols-2">
            <Field label="Meals / portions" htmlFor="sched-qty" required>
              <Input
                id="sched-qty"
                type="number"
                min="1"
                value={schedQty}
                onChange={(e) => setSchedQty(e.target.value)}
                required
              />
            </Field>
            <Field label="Publish hour (0–23)" htmlFor="sched-hour">
              <Input
                id="sched-hour"
                type="number"
                min="0"
                max="23"
                value={schedHour}
                onChange={(e) => setSchedHour(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Cadence" htmlFor="sched-cadence">
            <Select
              id="sched-cadence"
              value={schedCadence}
              onChange={(e) => setSchedCadence(e.target.value)}
            >
              <option value="daily">Daily</option>
              <option value="weekends">Weekends (Sat–Sun)</option>
              <option value="weekly">Weekly</option>
            </Select>
          </Field>
          <div className="sp-modal-footer">
            <Button variant="outline" onClick={() => setSchedModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save schedule
            </Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
}

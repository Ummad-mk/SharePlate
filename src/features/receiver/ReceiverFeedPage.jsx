import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Map, Search, Utensils } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import FoodCard from '@/shared/components/FoodCard.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';

const CATEGORIES = [
  { id: 'all', label: 'All Food' },
  { id: 'Cooked Meals', label: 'Cooked Meals' },
  { id: 'Bakery & Bread', label: 'Bakery' },
  { id: 'Raw Produce', label: 'Fresh Produce' },
  { id: 'Packaged Snacks', label: 'Packaged' },
  { id: 'Dairy', label: 'Dairy' }
];

export default function ReceiverFeedPage() {
  const { donations, claimDonation } = useDonations();
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get('highlight');

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState('nearest');
  const [maxDistanceKm, setMaxDistanceKm] = useState(0);
  const [urgentOnly, setUrgentOnly] = useState(false);

  const [selectedDonation, setSelectedDonation] = useState(null);
  const [beneficiaryCount, setBeneficiaryCount] = useState(45);
  const [specialNotes, setSpecialNotes] = useState('');

  const gridRef = useRef(null);

  const filteredDonations = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const list = donations.filter((d) => {
      if (activeCategory !== 'all' && d.category !== activeCategory) return false;
      if (maxDistanceKm > 0) {
        const dist = parseFloat(d.distance || 5);
        if (dist > maxDistanceKm) return false;
      }
      if (urgentOnly) {
        const ms = new Date(d.safeUntil).getTime() - Date.now();
        if (ms <= 0 || ms > 2 * 60 * 60 * 1000) return false;
      }
      if (q) {
        const str = `${d.title} ${d.donor?.name || ''} ${d.address} ${d.category}`.toLowerCase();
        if (!str.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === 'urgent') {
      return [...list].sort(
        (a, b) => new Date(a.safeUntil).getTime() - new Date(b.safeUntil).getTime()
      );
    }
    if (sortMode === 'nearest') {
      return [...list].sort(
        (a, b) => parseFloat(a.distance || 5) - parseFloat(b.distance || 5)
      );
    }
    if (sortMode === 'newest') {
      return [...list].sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
    return list;
  }, [donations, activeCategory, searchQuery, sortMode, maxDistanceKm, urgentOnly]);

  useEffect(() => {
    if (!highlightId || !gridRef.current) return;
    const card = gridRef.current.querySelector(`[data-id="${CSS.escape(highlightId)}"]`);
    if (card) {
      card.style.outline = '3px solid var(--color-saffron)';
      card.style.outlineOffset = '2px';
      card.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [highlightId, filteredDonations]);

  const handleConfirmClaim = () => {
    if (!selectedDonation) return;
    const receiverName = currentUser?.organization || 'Community Hope Shelter';
    const claim = claimDonation(selectedDonation.id, receiverName);
    setSelectedDonation(null);
    setSpecialNotes('');
    if (claim) {
      toast(`Food reserved. Verification OTP: ${claim.otpCode}`, 'success', 4500);
    }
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
              Live Surplus Food Feed
            </h1>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Food ready for immediate reservation. Free of cost for verified shelters.
            </p>
          </div>
          <div>
            <Link to="/receiver/map" className="btn btn-outline btn-sm">
              <Map size={15} strokeWidth={1.6} />
              <span>View on Map</span>
            </Link>
          </div>
        </div>

        {/* Search & Filters Toolbar */}
        <div className="filter-toolbar">
          <div className="filter-search-box">
            <span className="filter-search-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <Search size={15} strokeWidth={1.6} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search dish, banquet hall, or area"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`filter-pill${activeCategory === cat.id ? ' active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.id === 'all' ? `All Food (${donations.length})` : cat.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-xs)', marginLeft: 'auto', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              className="form-control"
              style={{ padding: '0.4rem 0.8rem', fontSize: '12px', width: 'auto' }}
              value={maxDistanceKm}
              onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
            >
              <option value={0}>Any distance</option>
              <option value={1}>Within 1 km</option>
              <option value={5}>Within 5 km</option>
              <option value={10}>Within 10 km</option>
            </select>

            <button
              type="button"
              className={`filter-pill${urgentOnly ? ' active' : ''}`}
              onClick={() => setUrgentOnly((v) => !v)}
            >
              Urgent (&lt;2h)
            </button>

            <select
              className="form-control"
              style={{ padding: '0.4rem 0.8rem', fontSize: '12px', width: 'auto' }}
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value)}
            >
              <option value="nearest">Sort: Nearest first</option>
              <option value="urgent">Sort: Expiring soonest</option>
              <option value="newest">Sort: Newly posted</option>
            </select>
          </div>
        </div>

        {/* Food Cards Grid */}
        <div ref={gridRef} className="grid-cols-3">
          {filteredDonations.length === 0 ? (
            <div
              style={{
                gridColumn: '1/-1',
                textAlign: 'center',
                padding: 'var(--space-2xl)',
                background: 'var(--color-surface)',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--color-border)'
              }}
            >
              <div style={{ color: 'var(--color-text-muted)', marginBottom: '8px', display: 'flex', justifyContent: 'center' }}>
                <Utensils size={32} strokeWidth={1.5} />
              </div>
              <h3 style={{ fontSize: 'var(--font-size-lg)' }}>No surplus matching this filter</h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                Check back shortly. New banquet and restaurant donations are posted throughout the day.
              </p>
            </div>
          ) : (
            filteredDonations.map((item) => (
              <FoodCard
                key={item.id}
                donation={item}
                showClaimBtn
                showTrackBtn={item.status !== 'available'}
                trackUrl="/donor/track"
                onClaim={(d) => setSelectedDonation(d)}
              />
            ))
          )}
        </div>
      </div>

      {/* Claim Confirmation Modal */}
      {selectedDonation && (
        <div
          className="modal-backdrop open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="claim-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedDonation(null);
          }}
        >
          <div className="modal open" style={{ display: 'block', position: 'relative' }}>
            <div className="modal-header">
              <h3 className="modal-title" id="claim-modal-title">
                Confirm Food Reservation
              </h3>
              <button
                type="button"
                className="btn-icon"
                aria-label="Close modal"
                onClick={() => setSelectedDonation(null)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                <img
                  src={selectedDonation.photo}
                  alt={selectedDonation.title}
                  style={{ width: '90px', height: '80px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                />
                <div>
                  <h4 style={{ fontSize: 'var(--font-size-base)', marginBottom: '2px' }}>
                    {selectedDonation.title}
                  </h4>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-saffron-dark)', fontWeight: 700 }}>
                    {selectedDonation.quantity}
                  </div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    {selectedDonation.address}
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: 'var(--color-bg-alt)',
                  padding: 'var(--space-md)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--color-text-secondary)',
                  marginBottom: 'var(--space-md)'
                }}
              >
                <strong style={{ color: 'var(--color-text-main)', display: 'block', marginBottom: '4px' }}>
                  Delivery Arrangement:
                </strong>
                Upon claiming, this rescue will be broadcast to local community volunteers for transport, or your shelter team may elect self-pickup.
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="claim-beneficiary-count">
                  Beneficiary Servings Required
                </label>
                <input
                  type="number"
                  id="claim-beneficiary-count"
                  className="form-control"
                  value={beneficiaryCount}
                  min={1}
                  max={200}
                  onChange={(e) => setBeneficiaryCount(Number(e.target.value))}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="claim-special-notes">
                  Special Instructions for Deliverer
                </label>
                <input
                  type="text"
                  id="claim-special-notes"
                  className="form-control"
                  placeholder="e.g. Ring bell at Main Gate, our kitchen staff is on standby."
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSelectedDonation(null)}
              >
                Cancel
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleConfirmClaim}>
                Confirm &amp; Reserve Food &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}

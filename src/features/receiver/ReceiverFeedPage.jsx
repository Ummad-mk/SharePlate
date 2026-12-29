import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Map, Search, Utensils } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import FoodCard from '@/shared/components/FoodCard.jsx';
import ClaimBoxModal from '@/features/donations/components/ClaimBoxModal.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { claimsApi } from '@/shared/api';
import { Chip, FilterBar, PageHeader } from '@/shared/components/ui';

const CATEGORIES = [
  { id: 'all', label: 'All Food' },
  { id: 'Cooked Meals', label: 'Cooked Meals' },
  { id: 'Bakery & Bread', label: 'Bakery' },
  { id: 'Raw Produce', label: 'Fresh Produce' },
  { id: 'Packaged Snacks', label: 'Packaged' },
  { id: 'Dairy', label: 'Dairy' }
];

export default function ReceiverFeedPage() {
  const { donations, claimDonation, refreshData } = useDonations();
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

  const normalizeItems = (donation) => {
    if (!donation) return [];
    if (Array.isArray(donation.items) && donation.items.length > 0) return donation.items;
    const qtyNum = parseInt(donation.quantity, 10) || donation.servingsEstimate || 25;
    return [
      {
        id: `${donation.id}-item-0`,
        name: donation.title,
        foodType: donation.category || 'Cooked Meals',
        unit: 'servings',
        totalQty: qtyNum,
        remainingQty: donation.status === 'available' ? qtyNum : 0,
        bestBefore: donation.safeUntil,
        photoUrl: donation.photo
      }
    ];
  };

  const handleConfirmClaim = async (lines) => {
    if (!selectedDonation) return;
    const receiverName = currentUser?.organization || currentUser?.orgName || currentUser?.name || 'Community Hope Shelter';
    try {
      if (localStorage.getItem('shareplate_jwt_v1') && selectedDonation._id) {
        const res = await claimsApi.create(selectedDonation._id, lines);
        toast(`Food reserved. Verification OTP: ${res.claim.pickupCode}`, 'success', 4500);
        refreshData?.();
      } else {
        const claim = await claimDonation(selectedDonation.id, receiverName);
        if (claim) {
          toast(`Food reserved. Verification OTP: ${claim.otpCode}`, 'success', 4500);
        }
      }
      setSelectedDonation(null);
    } catch (err) {
      toast(err?.response?.data?.message || 'Unable to reserve food. Please try again.', 'danger', 3500);
    }
  };

  return (
    <PortalLayout portal="receiver">
      <div className="container sp-page-pad">
        <PageHeader
          title="Live surplus food feed"
          subtitle="Food ready for immediate reservation. Free of cost for verified shelters."
          actions={
            <Link to="/receiver/map" className="btn btn-outline btn-sm">
              <Map size={15} strokeWidth={1.6} />
              <span>View on map</span>
            </Link>
          }
        />

        {/* Search & Filters Toolbar */}
        <div className="filter-toolbar">
          <div className="filter-search-box">
            <span className="filter-search-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <Search size={15} strokeWidth={1.6} />
            </span>
            <input
              type="text"
              inputMode="search"
              enterKeyHint="search"
              className="form-control"
              placeholder="Search dish, banquet hall, or area"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <FilterBar>
            {CATEGORIES.map((cat) => (
              <Chip
                key={cat.id}
                active={activeCategory === cat.id}
                count={cat.id === 'all' ? donations.length : undefined}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </Chip>
            ))}
          </FilterBar>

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
              <option value={25}>Within 25 km</option>
              <option value={50}>Within 50 km</option>
              <option value={80}>Within 80 km</option>
            </select>

            <button
              type="button"
              className={`filter-pill${urgentOnly ? ' active' : ''}`}
              aria-pressed={urgentOnly}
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
        <div ref={gridRef} className="sp-receiver-feed-grid">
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
                showTrackBtn={false}
                onClaim={(d) => setSelectedDonation(d)}
              />
            ))
          )}
        </div>
      </div>

      {/* Partial / Full Claim Modal */}
      {selectedDonation && (
        <ClaimBoxModal
          donation={selectedDonation}
          items={normalizeItems(selectedDonation)}
          onClose={() => setSelectedDonation(null)}
          onConfirm={handleConfirmClaim}
        />
      )}
    </PortalLayout>
  );
}

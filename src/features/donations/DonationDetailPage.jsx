import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, ExternalLink, Lock, MapPin, MessageSquare, ShieldCheck, Trash2 } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useAuth, useDonations, useToast } from '@/shared/context';
import { useCountdown } from '@/shared/hooks/useCountdown.js';
import { claimsApi, donationsApi } from '@/shared/api';
import ClaimBoxModal from './components/ClaimBoxModal.jsx';

export default function DonationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { donations, claims, claimDonation, refreshData } = useDonations();
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [claimOpen, setClaimOpen] = useState(false);
  const [fetchedDonation, setFetchedDonation] = useState(null);
  const [hasPrivateAccess, setHasPrivateAccess] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);

  const contextDonation = useMemo(
    () => donations.find((d) => (d._id || d.id) === id),
    [donations, id]
  );

  useEffect(() => {
    if (!id) return;
    setLoadingDetail(true);
    donationsApi
      .getById(id)
      .then((res) => {
        if (res?.donation) {
          setFetchedDonation(res.donation);
          setHasPrivateAccess(Boolean(res.hasPrivateAccess));
        }
      })
      .catch(() => {})
      .finally(() => setLoadingDetail(false));
  }, [id, currentUser?._id]);

  const donation = fetchedDonation || contextDonation;

  // Normalize single-item legacy donations into items[] shape for uniform rendering
  const items = useMemo(() => {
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
  }, [donation]);

  const soonest = items[0]?.bestBefore || donation?.safeUntil;
  const countdown = useCountdown(soonest);

  const galleryMedia = useMemo(() => {
    if (!donation) return [];
    if (Array.isArray(donation.media) && donation.media.length > 0) {
      return donation.media.filter((m) => m && m.url);
    }
    const fallbackUrl = donation.photo || items[0]?.photoUrl;
    return fallbackUrl ? [{ url: fallbackUrl, type: 'image' }] : [];
  }, [donation, items]);
  const activeMedia = galleryMedia[activeMediaIdx] || galleryMedia[0] || null;

  const currentUserId = currentUser?._id || currentUser?.id;
  const donationOwnerId = (donation?.donorId?._id || donation?.donorId || '').toString();
  const isOwner = Boolean(currentUserId && donationOwnerId && donationOwnerId === currentUserId);

  const hasActiveClaim = useMemo(() => {
    if (!donation) return false;
    return claims.some((c) => (c.donationId?._id || c.donationId) === (donation._id || donation.id));
  }, [claims, donation]);

  const canSeeExactAddress =
    hasPrivateAccess || hasActiveClaim || currentUser?.role === 'admin' || isOwner;

  if (loadingDetail && !donation) {
    return (
      <PublicLayout>
        <div className="container" style={{ paddingBlock: 'var(--space-3xl)', textAlign: 'center' }}>
          <p style={{ color: 'var(--color-text-secondary)' }}>Loading listing details…</p>
        </div>
      </PublicLayout>
    );
  }

  if (!donation) {
    return (
      <PublicLayout>
        <div className="container" style={{ paddingBlock: 'var(--space-3xl)', textAlign: 'center' }}>
          <h1 style={{ fontSize: 'var(--font-size-2xl)' }}>Donation Not Found</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginBlock: 'var(--space-sm)' }}>
            This surplus listing may have expired or been removed.
          </p>
          <Link to="/receiver/feed" className="btn btn-primary btn-md">
            Back to Live Feed
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const lat = donation.location?.coordinates?.[1] ?? donation.lat ?? 31.5204;
  const lng = donation.location?.coordinates?.[0] ?? donation.lng ?? 74.3587;
  const areaLabel = donation.areaName || donation.city || 'Lahore';

  const handleConfirmClaim = async (lines) => {
    if (!currentUser) {
      toast('Please log in to claim surplus food.', 'warning');
      navigate('/login');
      return;
    }

    try {
      if (localStorage.getItem('shareplate_jwt_v1') && donation._id) {
        const res = await claimsApi.create(donation._id, lines);
        toast(`Claimed. Verification OTP: ${res.claim.pickupCode}`, 'success', 4500);
        refreshData?.();
      } else {
        const res = await claimDonation(
          donation._id || donation.id,
          currentUser.organization || currentUser.orgName || currentUser.name
        );
        if (res) {
          toast(`Claimed. Verification OTP: ${res.otpCode}`, 'success', 4500);
        }
      }
      setClaimOpen(false);
      navigate('/receiver/claims');
    } catch (err) {
      toast(err?.response?.data?.message || 'Unable to complete claim.', 'danger');
    }
  };

  const Layout = currentUser ? PortalLayout : PublicLayout;
  const layoutProps = currentUser ? { portal: currentUser.role } : {};

  return (
    <Layout {...layoutProps}>
      <div className="container" style={{ maxWidth: '900px', paddingBlock: 'var(--space-xl)' }}>
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <Link to="/receiver/feed" className="btn btn-outline btn-sm">
            <ArrowLeft size={14} strokeWidth={1.6} />
            <span>Back to Surplus Feed</span>
          </Link>
        </div>

        <div className="card" style={{ padding: 'var(--space-xl)' }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
            <div>
              <span className="badge badge-safe">{donation.status || 'available'}</span>
              <h1 style={{ fontSize: 'var(--font-size-2xl)', marginTop: '6px' }}>
                {donation.title || `${items[0]?.name} (${areaLabel})`}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                <MapPin size={14} strokeWidth={1.6} />
                <span>
                  {canSeeExactAddress
                    ? donation.address || areaLabel
                    : `${areaLabel} (Exact address unlocks after claiming)`}
                </span>
                {!canSeeExactAddress && <Lock size={12} strokeWidth={1.6} />}
              </div>
            </div>

            <div className={`countdown-chip${countdown.isUrgent ? ' expiring-soon' : ''}`}>
              <Clock size={13} strokeWidth={1.75} />
              <span>{countdown.text}</span>
            </div>
          </div>

          {activeMedia ? (
            <div style={{ marginBottom: 'var(--space-lg)' }}>
              <div
                style={{
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  border: '1px solid var(--color-border)',
                  background: '#0F2A22',
                  maxHeight: '420px',
                }}
              >
                {activeMedia.type === 'video' ? (
                  <video
                    src={activeMedia.url}
                    controls
                    playsInline
                    preload="metadata"
                    style={{ width: '100%', maxHeight: '420px', display: 'block', objectFit: 'contain' }}
                  />
                ) : (
                  <img
                    src={activeMedia.url}
                    alt={donation.title || 'Surplus food'}
                    style={{ width: '100%', maxHeight: '420px', display: 'block', objectFit: 'cover' }}
                  />
                )}
              </div>

              {galleryMedia.length > 1 ? (
                <div
                  style={{
                    display: 'flex',
                    gap: '8px',
                    marginTop: '10px',
                    overflowX: 'auto',
                    paddingBottom: '4px',
                  }}
                >
                  {galleryMedia.map((m, idx) => (
                    <button
                      key={`${m.url}-${idx}`}
                      type="button"
                      onClick={() => setActiveMediaIdx(idx)}
                      aria-label={`View ${m.type === 'video' ? 'video' : 'photo'} ${idx + 1}`}
                      aria-pressed={idx === activeMediaIdx}
                      style={{
                        position: 'relative',
                        flex: '0 0 76px',
                        height: '58px',
                        padding: 0,
                        borderRadius: '8px',
                        overflow: 'hidden',
                        border: idx === activeMediaIdx ? '2px solid var(--color-terracotta)' : '1px solid var(--color-border)',
                        background: '#0F2A22',
                        cursor: 'pointer',
                      }}
                    >
                      {m.type === 'video' ? (
                        <video
                          src={m.url}
                          muted
                          playsInline
                          preload="metadata"
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      ) : (
                        <img
                          src={m.url}
                          alt={`Thumbnail ${idx + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      )}
                      {m.type === 'video' ? (
                        <span
                          style={{
                            position: 'absolute',
                            insetInlineEnd: '4px',
                            bottom: '4px',
                            padding: '1px 4px',
                            borderRadius: '4px',
                            fontSize: '9px',
                            fontWeight: 700,
                            background: 'rgba(11, 59, 46, 0.9)',
                            color: '#FFF',
                          }}
                        >
                          VID
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Items with Progress Bars */}
          <h2 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-sm)' }}>
            Surplus Items ({items.length})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)' }}>
            {items.map((it) => {
              const id = it._id || it.id;
              const total = it.totalQty || 1;
              const rem = it.remainingQty ?? total;
              const pct = Math.max(0, Math.min(100, Math.round((rem / total) * 100)));
              return (
                <div
                  key={id}
                  style={{
                    padding: 'var(--space-md)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-bg-alt)'
                  }}
                >
                  <div className="flex-between" style={{ marginBottom: '6px' }}>
                    <strong style={{ fontSize: 'var(--font-size-sm)' }}>{it.name}</strong>
                    <span className="tabular-nums" style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-primary)' }}>
                      {rem} / {total} {it.unit || 'servings'} left
                    </span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--color-border)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: pct > 25 ? 'var(--color-primary)' : 'var(--color-terracotta)',
                        transition: 'width 240ms ease'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
              <ShieldCheck size={15} strokeWidth={1.6} style={{ color: 'var(--color-success)' }} />
              <span>SharePlate connects donors and shelters; recipients verify food on handover.</span>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap' }}>
              {canSeeExactAddress && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-md"
                >
                  <ExternalLink size={15} strokeWidth={1.6} />
                  <span>Open in Google Maps</span>
                </a>
              )}
              {!isOwner && (
                <button
                  type="button"
                  className="btn btn-outline btn-md"
                  onClick={() => {
                    if (!currentUser) {
                      toast('Please log in to message the donor.', 'warning');
                      navigate('/login');
                      return;
                    }
                    navigate(`/messages?tab=item&donationId=${donation._id || donation.id}`);
                  }}
                >
                  <MessageSquare size={15} strokeWidth={1.6} />
                  <span>Message Donor</span>
                </button>
              )}
              {!isOwner && (
                <button
                  type="button"
                  className="btn btn-primary btn-md"
                  onClick={() => setClaimOpen(true)}
                  disabled={items.every((i) => (i.remainingQty ?? 0) <= 0)}
                >
                  Claim Items
                </button>
              )}
              {(isOwner || currentUser?.role === 'admin') &&
                donation.status !== 'cancelled' &&
                donation.status !== 'completed' && (
                <button
                  type="button"
                  className="btn btn-outline btn-md"
                  style={{ color: 'var(--color-danger, #B91C1C)', borderColor: 'rgba(185, 28, 28, 0.4)' }}
                  onClick={async () => {
                    const targetId = donation._id || donation.id;
                    if (!window.confirm('Delete this listing? It will be removed from the live feed and any active claims cancelled.')) {
                      return;
                    }
                    try {
                      await donationsApi.cancel(targetId);
                      await refreshData?.();
                      toast('Listing deleted.', 'success', 3000);
                      navigate(currentUser?.role === 'admin' ? '/admin/dashboard' : '/donor/dashboard');
                    } catch (err) {
                      toast(err?.response?.data?.message || 'Unable to delete listing.', 'danger');
                    }
                  }}
                >
                  <Trash2 size={15} strokeWidth={1.7} />
                  <span>Delete Listing</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {claimOpen && (
        <ClaimBoxModal
          donation={donation}
          items={items}
          onClose={() => setClaimOpen(false)}
          onConfirm={handleConfirmClaim}
        />
      )}
    </Layout>
  );
}

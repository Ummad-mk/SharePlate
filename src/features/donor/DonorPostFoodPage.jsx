import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Camera, MapPin, Navigation, Plus, Sparkles, Trash2 } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { PageHeader, Stepper } from '@/shared/components/ui';
import { useAuth, useDonations, useToast } from '@/shared/context';
import { useGeolocation } from '@/shared/hooks/useGeolocation.js';
import { compressImageFile } from '@/shared/utils/imageCompress.js';
import { geocodeLahoreArea, reverseGeocodeLahore } from '@/shared/utils/geocode.js';
import { LocationPickerMap } from '@/shared/components/map';
import { aiApi, donationsApi } from '@/shared/api';

const DEFAULT_PHOTO =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';

const CATEGORY_TYPE_MAP = {
  'Cooked Meals': 'cooked',
  'Bakery & Bread': 'bakery',
  'Raw Produce': 'fruit_veg',
  'Packaged Snacks': 'packaged',
  Dairy: 'other'
};

const EXPIRY_WINDOW_PRESETS = [
  { id: '1-2h', label: '1–2 hrs', hours: 2 },
  { id: '2-4h', label: '2–4 hrs', hours: 4 },
  { id: '4-8h', label: '4–8 hrs', hours: 8 },
  { id: '8-24h', label: '8–24 hrs', hours: 24 }
];

function toLocalInputIso(hoursFromNow) {
  const target = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000);
  return new Date(target.getTime() - target.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function DonorPostFoodPage() {
  const { currentUser } = useAuth();
  const { addDonation } = useDonations();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef(null);
  const repostHandledRef = useRef(false);

  const { coords, setCoords, accuracy, setAccuracy, loading: locating, locate } = useGeolocation();
  const [isWedding, setIsWedding] = useState(searchParams.get('mode') === 'wedding');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Cooked Meals');
  const [quantity, setQuantity] = useState('');
  const [allowPartial, setAllowPartial] = useState(true);
  const [minPortion, setMinPortion] = useState(5);
  const [extraItems, setExtraItems] = useState([]);
  const [safeUntil, setSafeUntil] = useState(() => toLocalInputIso(4));
  const [pickupStart, setPickupStart] = useState(() => toLocalInputIso(0));
  const [activeHourPreset, setActiveHourPreset] = useState(4);
  const [areaName, setAreaName] = useState('Gulberg III');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [safetyCert, setSafetyCert] = useState(false);
  const [mediaItems, setMediaItems] = useState([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [shelterMatches, setShelterMatches] = useState([]);
  const [matchingShelters, setMatchingShelters] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (searchParams.get('mode') === 'wedding') {
      setIsWedding(true);
    }
  }, [searchParams]);

  useEffect(() => {
    const draft = location.state?.repostDraft;
    if (!draft || repostHandledRef.current) return;
    repostHandledRef.current = true;
    if (draft.title) setTitle(draft.title);
    if (draft.category) setCategory(draft.category);
    if (draft.quantity) setQuantity(String(draft.quantity));
    if (draft.areaName) setAreaName(draft.areaName);
    if (draft.address) setAddress(draft.address);
    if (draft.notes) setNotes(draft.notes);
    setSafeUntil(toLocalInputIso(4));
    setActiveHourPreset(4);
    toast('Prefilled from your last donation — please set a fresh pickup window.', 'info', 3500);
  }, [location.state, toast]);

  const readFileAsDataUrl = (file) =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(typeof ev.target?.result === 'string' ? ev.target.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });

  const handlePhotoChange = async (e) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    const remainingSlots = Math.max(0, 10 - mediaItems.length);
    if (remainingSlots === 0) {
      toast('You can attach up to 10 photos/videos per listing.', 'warning', 3000);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const batch = selected.slice(0, remainingSlots);
    if (selected.length > remainingSlots) {
      toast(`Only the first ${remainingSlots} file(s) were added (max 10).`, 'info', 3000);
    }

    setUploadingMedia(true);
    const added = [];
    const hasJwt = Boolean(localStorage.getItem('shareplate_jwt_v1'));

    for (const rawFile of batch) {
      const isVideo = rawFile.type.startsWith('video/');
      const isImage = rawFile.type.startsWith('image/');
      if (!isImage && !isVideo) {
        toast(`Skipped "${rawFile.name}" (only images and videos are supported).`, 'warning', 3000);
        continue;
      }
      if (isVideo && rawFile.size > 25 * 1024 * 1024) {
        toast(`Video "${rawFile.name}" exceeds 25 MB limit.`, 'warning', 3500);
        continue;
      }

      const processed = isImage ? await compressImageFile(rawFile) : rawFile;
      if (hasJwt) {
        try {
          const res = await donationsApi.uploadMedia(processed);
          if (res?.url) {
            added.push({
              id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              url: res.url,
              type: res.mediaType || (isVideo ? 'video' : 'image'),
              name: rawFile.name,
            });
            continue;
          }
        } catch {
          // fallback to local preview below for images/small videos
        }
      }

      if (processed.size <= 6 * 1024 * 1024) {
        const dataUrl = await readFileAsDataUrl(processed);
        if (dataUrl) {
          added.push({
            id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            url: dataUrl,
            type: isVideo ? 'video' : 'image',
            name: rawFile.name,
          });
        }
      } else {
        toast(`Could not upload "${rawFile.name}". Check your connection and try a smaller video.`, 'warning', 3500);
      }
    }

    if (added.length > 0) {
      setMediaItems((prev) => [...prev, ...added].slice(0, 10));
    }
    setUploadingMedia(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUseGps = async () => {
    const pos = await locate();
    if (!pos) {
      toast('GPS permission denied. Enter area name below.', 'warning');
      return;
    }
    const geo = await reverseGeocodeLahore(pos.lat, pos.lng);
    setAddress(geo.address);
    setAreaName(geo.areaName);
    toast('Pin updated from GPS.', 'success', 2000);
  };

  const handleMapPinChange = async (next) => {
    setCoords(next);
    setAccuracy(null);
    const geo = await reverseGeocodeLahore(next.lat, next.lng);
    if (geo?.address) setAddress(geo.address);
    if (geo?.areaName) setAreaName(geo.areaName);
  };

  const handleFindArea = async () => {
    const res = await geocodeLahoreArea(areaName);
    if (res) {
      setCoords({ lat: res.lat, lng: res.lng });
      toast(`Map pin centered on ${areaName}`, 'info', 2000);
    } else {
      toast('Neighborhood not found. Try Gulberg, DHA, or Model Town.', 'warning');
    }
  };

  const handleAddExtraItem = () => {
    if (extraItems.length >= 9) {
      toast('Maximum 10 items per donation.', 'warning');
      return;
    }
    setExtraItems((prev) => [
      ...prev,
      { id: `extra-${Date.now()}`, name: '', qty: 20, unit: 'servings' }
    ]);
  };

  const handleSuggestFromPhoto = () => {
    const hint = (title || category || '').toLowerCase();
    const isBakery = hint.includes('bakery') || hint.includes('bread');
    const isProduce = hint.includes('produce') || hint.includes('fruit');
    setTitle((prev) =>
      prev.trim()
        ? prev
        : isBakery
          ? 'Assorted Bakery Loaves & Pastries'
          : isProduce
            ? 'Fresh Seasonal Produce Crates'
            : 'Freshly Prepared Surplus Meal Trays'
    );
    setQuantity((prev) => (prev.trim() ? prev : '30 servings'));
    toast('Draft fields suggested. Review all details and verify food safety manually.', 'info', 3500);
  };

  const handleMatchShelters = async () => {
    setMatchingShelters(true);
    try {
      const data = await aiApi.matchShelters({
        lat: coords.lat,
        lng: coords.lng,
        totalQty: parseInt(quantity, 10) || 40,
        foodType: CATEGORY_TYPE_MAP[category] || 'cooked'
      });
      setShelterMatches(data?.matches || []);
      toast('Smart shelter split suggestions loaded from MongoDB.', 'success', 2500);
    } catch {
      toast('Sign in as a donor to preview smart shelter matching.', 'info', 2500);
    } finally {
      setMatchingShelters(false);
    }
  };

  const handleQuickHours = (hours) => {
    setActiveHourPreset(hours);
    setSafeUntil(toLocalInputIso(hours));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!title.trim() || title.trim().length < 5) {
      nextErrors.title = 'Please provide a clear dish or food title (at least 5 characters).';
    }
    if (!quantity.trim()) {
      nextErrors.quantity = 'Please specify the quantity or number of servings.';
    }
    if (!address.trim()) {
      nextErrors.address = 'Please provide a pickup address or landmark.';
    }
    if (!safeUntil) {
      nextErrors.safeUntil = 'Please select when this food must be consumed by.';
    } else if (new Date(safeUntil).getTime() <= Date.now()) {
      nextErrors.safeUntil = 'Safe-until time must be in the future.';
    } else if (pickupStart && new Date(safeUntil).getTime() <= new Date(pickupStart).getTime()) {
      nextErrors.safeUntil = 'Expiry window end must be after pickup start time.';
    }
    if (!safetyCert) {
      nextErrors.safetyCert = 'You must certify food safety and hygienic preparation.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const primaryQty = parseInt(quantity, 10) || 25;
    const coverImageUrl = mediaItems.find((m) => m.type === 'image')?.url || DEFAULT_PHOTO;
    const mediaPayload = mediaItems.map((m) => ({ url: m.url, type: m.type }));
    const items = [
      {
        id: `item-${Date.now()}-0`,
        name: title.trim(),
        foodType: CATEGORY_TYPE_MAP[category] || 'cooked',
        unit: 'meals',
        totalQty: primaryQty,
        remainingQty: primaryQty,
        bestBefore: new Date(safeUntil).toISOString(),
        photoUrl: coverImageUrl
      },
      ...extraItems
        .filter((it) => it.name.trim())
        .map((it, idx) => ({
          id: `item-${Date.now()}-${idx + 1}`,
          name: it.name.trim(),
          foodType: CATEGORY_TYPE_MAP[category] || 'cooked',
          unit: it.unit || 'servings',
          totalQty: Number(it.qty) || 10,
          remainingQty: Number(it.qty) || 10,
          bestBefore: new Date(safeUntil).toISOString(),
          photoUrl: coverImageUrl
        }))
    ];

    try {
      await addDonation({
        title: title.trim(),
        quantity: quantity.trim(),
        category,
        type: CATEGORY_TYPE_MAP[category] || 'cooked',
        photo: coverImageUrl,
        media: mediaPayload,
        address: address.trim(),
        areaName: areaName.trim() || 'Lahore',
        allowPartial,
        minPortion: Number(minPortion) || 1,
        items,
        safeUntil: new Date(safeUntil).toISOString(),
        pickupWindowStart: pickupStart ? new Date(pickupStart).toISOString() : new Date().toISOString(),
        pickupWindowEnd: new Date(safeUntil).toISOString(),
        isWeddingSurplus: isWedding,
        foodSafetyVerified: true,
        notes: notes.trim(),
        lat: coords.lat,
        lng: coords.lng,
        donor: {
          name: currentUser?.organization || currentUser?.name || 'Community Donor',
          type: isWedding ? 'Wedding Hall / Caterer' : 'Restaurant / Donor',
          rating: null,
          phone: currentUser?.phone || ''
        }
      });

      toast('Food donation posted to MongoDB. It is now live on the feed.', 'success', 3000);
      setTimeout(() => navigate('/donor/dashboard'), 900);
    } catch (err) {
      toast(err?.response?.data?.message || 'Unable to post donation. Make sure you are signed in as a donor.', 'danger', 4000);
    }
  };

  const currentStep = safetyCert ? 2 : title.trim().length >= 5 && quantity.trim() ? 1 : 0;

  return (
    <PortalLayout portal="donor">
      <div className="container sp-page-pad" style={{ maxWidth: '760px' }}>
        <PageHeader
          eyebrow={
            <Link to="/donor/dashboard" className="btn btn-outline btn-sm">
              &larr; Back to dashboard
            </Link>
          }
          title="Post surplus food"
          subtitle="Takes under 60 seconds. Local shelters and delivery volunteers will be alerted immediately."
        />

        <Stepper
          steps={[
            { id: 'details', label: 'Details' },
            { id: 'pickup', label: 'Pickup' },
            { id: 'confirm', label: 'Confirm' },
          ]}
          currentStep={currentStep}
        />

        <div className="form-card fade-in">
          <form onSubmit={handleSubmit} noValidate>
            <div className="switch-wrapper">
              <div>
                <div className="switch-label-title">Wedding / Large Event Mode</div>
                <div className="switch-label-desc">
                  Toggle for 50+ bulk portions with pre-arranged late-night volunteer dispatch
                </div>
              </div>
              <label className="toggle-switch" aria-label="Enable Wedding Mode">
                <input
                  type="checkbox"
                  checked={isWedding}
                  onChange={(e) => setIsWedding(e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="food-title">
                Dish / Food Description <span className="required">*</span>
              </label>
              <input
                type="text"
                id="food-title"
                className={`form-control${errors.title ? ' is-invalid' : ''}`}
                placeholder="e.g. 60 servings biryani & naan"
                enterKeyHint="next"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              {errors.title && <span className="form-error-msg visible">{errors.title}</span>}
            </div>

            <div className="grid-cols-2">
              <div className="form-group">
                <label className="form-label" htmlFor="food-category">
                  Food Category <span className="required">*</span>
                </label>
                <select
                  id="food-category"
                  className="form-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Cooked Meals">Cooked Meals (Buffet / Banquet)</option>
                  <option value="Bakery & Bread">Bakery, Bread &amp; Pastries</option>
                  <option value="Raw Produce">Fresh Raw Produce / Fruits</option>
                  <option value="Packaged Snacks">Packaged Sandwiches / Snacks</option>
                  <option value="Dairy">Dairy &amp; Milk Products</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="food-quantity">
                  Portion Quantity <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="food-quantity"
                  className={`form-control${errors.quantity ? ' is-invalid' : ''}`}
                  placeholder="e.g. 50 servings (~20 kg)"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
                {errors.quantity && <span className="form-error-msg visible">{errors.quantity}</span>}
              </div>
            </div>

            {/* Multi-Item & Partial Claims Section */}
            <div
              style={{
                background: 'var(--color-bg-alt)',
                padding: 'var(--space-md)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                marginBottom: 'var(--space-md)'
              }}
            >
              <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-xs)', marginBottom: 'var(--space-xs)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--font-size-xs)', fontWeight: 500 }}>
                  <input
                    type="checkbox"
                    checked={allowPartial}
                    onChange={(e) => setAllowPartial(e.target.checked)}
                  />
                  Allow partial claims by multiple NGOs
                </label>
                {allowPartial && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--font-size-xs)' }}>
                    Min portion:
                    <input
                      type="number"
                      min={1}
                      className="form-control tabular-nums"
                      inputMode="numeric"
                      style={{ width: '72px', minHeight: '40px', padding: '4px 8px', fontSize: '14px' }}
                      value={minPortion}
                      onChange={(e) => setMinPortion(Number(e.target.value) || 1)}
                    />
                  </label>
                )}
              </div>

              {extraItems.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBlock: 'var(--space-xs)' }}>
                  {extraItems.map((it, idx) => (
                    <div key={it.id} style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <input
                        type="text"
                        className="form-control"
                        style={{ flex: 2, minWidth: '160px' }}
                        placeholder={`Additional item ${idx + 2} (e.g. Naan Packs)`}
                        value={it.name}
                        onChange={(e) =>
                          setExtraItems((prev) =>
                            prev.map((row) => (row.id === it.id ? { ...row, name: e.target.value } : row))
                          )
                        }
                      />
                      <input
                        type="number"
                        min={1}
                        className="form-control tabular-nums"
                        style={{ width: '84px' }}
                        value={it.qty}
                        onChange={(e) =>
                          setExtraItems((prev) =>
                            prev.map((row) => (row.id === it.id ? { ...row, qty: Number(e.target.value) || 1 } : row))
                          )
                        }
                      />
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        aria-label="Remove item"
                        onClick={() => setExtraItems((prev) => prev.filter((row) => row.id !== it.id))}
                      >
                        <Trash2 size={14} strokeWidth={1.6} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: 'var(--space-xs)', marginTop: 'var(--space-xs)', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleAddExtraItem}>
                  <Plus size={14} strokeWidth={1.6} />
                  <span>Add Item (up to 10)</span>
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleSuggestFromPhoto}>
                  <Sparkles size={14} strokeWidth={1.6} />
                  <span>Suggest Draft Fields</span>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Food Photos &amp; Videos ({mediaItems.length}/10)</label>
              <div className="dropzone-box" onClick={() => !uploadingMedia && fileInputRef.current?.click()}>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                  style={{ display: 'none' }}
                  onChange={handlePhotoChange}
                />
                <div style={{ color: 'var(--color-text-muted)', marginBottom: '6px', display: 'flex', justifyContent: 'center' }}>
                  <Camera size={28} strokeWidth={1.6} />
                </div>
                <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--color-primary)' }}>
                  {uploadingMedia ? 'Uploading media…' : 'Click or tap to add photos or videos'}
                </div>
                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  Up to 10 files (JPEG/PNG/WebP up to 5 MB, MP4/WebM/MOV up to 25 MB)
                </div>
              </div>

              {mediaItems.length > 0 && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
                    gap: '10px',
                    marginTop: '12px',
                  }}
                >
                  {mediaItems.map((m, idx) => (
                    <div
                      key={m.id}
                      style={{
                        position: 'relative',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        border: '1px solid var(--color-border)',
                        background: '#0F2A22',
                        aspectRatio: '4 / 3',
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
                          alt={`Food media ${idx + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      )}
                      <span
                        style={{
                          position: 'absolute',
                          left: '6px',
                          bottom: '6px',
                          padding: '2px 6px',
                          borderRadius: '6px',
                          fontSize: '10px',
                          fontWeight: 600,
                          background: 'rgba(11, 59, 46, 0.85)',
                          color: '#FFFDF8',
                        }}
                      >
                        {m.type === 'video' ? 'VIDEO' : idx === mediaItems.findIndex((x) => x.type === 'image') ? 'COVER' : 'PHOTO'}
                      </span>
                      <button
                        type="button"
                        className="dropzone-remove-btn"
                        title={`Remove ${m.type}`}
                        aria-label={`Remove ${m.type} ${idx + 1}`}
                        onClick={() => setMediaItems((prev) => prev.filter((item) => item.id !== m.id))}
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="safe-until-input">
                Approximate Expiry Window (Safe Until) <span className="required">*</span>
              </label>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', alignSelf: 'center' }}>
                  Expires in:
                </span>
                {EXPIRY_WINDOW_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`btn btn-outline btn-sm${activeHourPreset === preset.hours ? ' btn-green' : ''}`}
                    onClick={() => handleQuickHours(preset.hours)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
                <div>
                  <label className="form-label" htmlFor="pickup-start-input" style={{ fontSize: '11px', marginBottom: '2px' }}>
                    Pickup Available From
                  </label>
                  <input
                    type="datetime-local"
                    id="pickup-start-input"
                    className="form-control"
                    value={pickupStart}
                    onChange={(e) => setPickupStart(e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="safe-until-input" style={{ fontSize: '11px', marginBottom: '2px' }}>
                    Safe Until / Window Ends
                  </label>
                  <input
                    type="datetime-local"
                    id="safe-until-input"
                    className={`form-control${errors.safeUntil ? ' is-invalid' : ''}`}
                    value={safeUntil}
                    onChange={(e) => {
                      setSafeUntil(e.target.value);
                      setActiveHourPreset(null);
                    }}
                    required
                  />
                </div>
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                Food automatically expires and leaves the live feed once this window ends.
              </div>
              {errors.safeUntil && <span className="form-error-msg visible">{errors.safeUntil}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="food-area">
                Public Area Name &amp; GPS Pin
              </label>
              <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap', marginBottom: 'var(--space-xs)' }}>
                <input
                  type="text"
                  id="food-area"
                  className="form-control"
                  style={{ flex: '1 1 200px', minWidth: 'min(100%, 200px)' }}
                  placeholder="Area name (e.g. Gulberg III)"
                  value={areaName}
                  onChange={(e) => setAreaName(e.target.value)}
                />
                <button type="button" className="btn btn-outline btn-sm" onClick={handleFindArea}>
                  <MapPin size={14} strokeWidth={1.6} />
                  <span>Pin Area</span>
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleUseGps} disabled={locating}>
                  <Navigation size={14} strokeWidth={1.6} />
                  <span>{locating ? 'Locating...' : 'Use My Location'}</span>
                </button>
              </div>
              <div className="tabular-nums" style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: 'var(--space-xs)' }}>
                Exact pin: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                {accuracy ? ` (±${accuracy} m GPS)` : ''} — drag the pin or tap the map to adjust
              </div>
              <LocationPickerMap
                lat={coords.lat}
                lng={coords.lng}
                onChange={handleMapPinChange}
                height="220px"
              />

              <label className="form-label" htmlFor="food-address">
                Private Pickup Address &amp; Landmark <span className="required">*</span>
              </label>
              <input
                type="text"
                id="food-address"
                className={`form-control${errors.address ? ' is-invalid' : ''}`}
                placeholder="Enter kitchen address for volunteer pickup"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
              {errors.address && <span className="form-error-msg visible">{errors.address}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="food-notes">Storage &amp; Allergen Notes (Optional)</label>
              <textarea
                id="food-notes"
                className="form-control"
                rows="2"
                placeholder="e.g. Packed in stainless steel hot-packs. Vegetarian, contains dairy."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span className="form-label" style={{ marginBottom: 0 }}>Smart Shelter Split Preview</span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleMatchShelters}
                  disabled={matchingShelters}
                >
                  <Sparkles size={13} strokeWidth={1.7} />
                  <span>{matchingShelters ? 'Matching...' : 'Suggest nearby shelters'}</span>
                </button>
              </div>
              {shelterMatches.length > 0 && (
                <div
                  style={{
                    marginTop: '8px',
                    padding: 'var(--space-sm)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-sunken)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  {shelterMatches.map((m) => (
                    <div key={m.id} className="flex-between" style={{ fontSize: 'var(--size-xs)' }}>
                      <strong>{m.name}</strong>
                      <span className="tabular-nums" style={{ color: 'var(--action-primary-bg)', fontWeight: 600 }}>
                        {m.suggestedQty} servings &middot; {m.distanceKm} km
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              style={{
                background: 'var(--color-primary-surface)',
                border: '1.5px solid var(--color-primary)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-md)',
                marginBlock: 'var(--space-md)'
              }}
            >
              <label style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: 'var(--font-size-sm)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={safetyCert}
                  onChange={(e) => setSafetyCert(e.target.checked)}
                  style={{ marginTop: '4px', width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                  required
                />
                <span>
                  <strong>Food Safety Certification:</strong> I hereby certify this surplus was prepared in a hygienic kitchen, maintained at safe thermal temperature, packed in clean food-grade vessels, and has not been contaminated by customer plate contact.
                </span>
              </label>
              {errors.safetyCert && (
                <span className="form-error-msg visible" style={{ marginTop: '6px' }}>{errors.safetyCert}</span>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" style={{ marginTop: 'var(--space-sm)' }}>
              Publish Surplus Listing to Live Feed
            </button>
          </form>
        </div>
      </div>
    </PortalLayout>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Camera } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import BottomTabBar from '@/shared/components/BottomTabBar.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';

const DEFAULT_PHOTO =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';

const CATEGORY_TYPE_MAP = {
  'Cooked Meals': 'cooked',
  'Bakery & Bread': 'bakery',
  'Raw Produce': 'produce',
  'Packaged Snacks': 'packaged',
  Dairy: 'dairy'
};

function toLocalInputIso(hoursFromNow) {
  const target = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000);
  return new Date(target.getTime() - target.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function DonorPostFoodPage() {
  const { currentUser } = useAuth();
  const { addDonation } = useDonations();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef(null);

  const [isWedding, setIsWedding] = useState(searchParams.get('mode') === 'wedding');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Cooked Meals');
  const [quantity, setQuantity] = useState('');
  const [safeUntil, setSafeUntil] = useState(() => toLocalInputIso(4));
  const [activeHourPreset, setActiveHourPreset] = useState(4);
  const [address, setAddress] = useState('Nishat Banquet & Royal Hall, MM Alam Road, Gulberg III, Lahore');
  const [notes, setNotes] = useState('');
  const [safetyCert, setSafetyCert] = useState(false);
  const [photoPreview, setPhotoPreview] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (searchParams.get('mode') === 'wedding') {
      setIsWedding(true);
    }
  }, [searchParams]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setPhotoPreview(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleQuickHours = (hours) => {
    setActiveHourPreset(hours);
    setSafeUntil(toLocalInputIso(hours));
  };

  const handleSubmit = (e) => {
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
    }
    if (!safetyCert) {
      nextErrors.safetyCert = 'You must certify food safety and hygienic preparation.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    addDonation({
      title: title.trim(),
      quantity: quantity.trim(),
      category,
      type: CATEGORY_TYPE_MAP[category] || 'cooked',
      photo: photoPreview || DEFAULT_PHOTO,
      address: address.trim(),
      safeUntil: new Date(safeUntil).toISOString(),
      isWeddingSurplus: isWedding,
      foodSafetyVerified: true,
      notes: notes.trim(),
      lat: 31.5204 + (Math.random() - 0.5) * 0.05,
      lng: 74.3587 + (Math.random() - 0.5) * 0.05,
      distance: `${(0.5 + Math.random() * 3.5).toFixed(1)} km`,
      donor: {
        name: currentUser?.organization || currentUser?.name || 'Community Donor',
        type: isWedding ? 'Wedding Hall / Caterer' : 'Restaurant / Donor',
        rating: 4.9,
        phone: currentUser?.phone || '+92 42 3575 8899'
      }
    });

    toast('Food donation posted. It is now live on the feed.', 'success', 3000);
    setTimeout(() => navigate('/donor/dashboard'), 900);
  };

  return (
    <PortalLayout portal="donor">
      <div className="container" style={{ maxWidth: '760px', paddingTop: 'var(--space-lg)' }}>
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <Link to="/donor/dashboard" className="btn btn-outline btn-sm" style={{ marginBottom: 'var(--space-xs)' }}>
            &larr; Back to Dashboard
          </Link>
          <h1 style={{ fontSize: 'var(--font-size-2xl)' }}>Post Surplus Food</h1>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
            Takes under 60 seconds. Local shelters and delivery volunteers will be alerted immediately.
          </p>
        </div>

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
                placeholder="e.g. 60 Servings Shahi Paneer, Pulao & Naan"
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

            <div className="form-group">
              <label className="form-label">Food Photo / Inspection Picture</label>
              <div className="dropzone-box" onClick={() => fileInputRef.current?.click()}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handlePhotoChange}
                />
                <div style={{ color: 'var(--color-text-muted)', marginBottom: '6px', display: 'flex', justifyContent: 'center' }}>
                  <Camera size={28} strokeWidth={1.6} />
                </div>
                <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--color-primary)' }}>
                  Click or tap to snap / upload photo
                </div>
                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  Helps receivers verify packaging and freshness immediately
                </div>
              </div>

              {photoPreview && (
                <div className="dropzone-preview-container" style={{ display: 'block' }}>
                  <img src={photoPreview} alt="Food Preview" />
                  <button
                    type="button"
                    className="dropzone-remove-btn"
                    title="Remove photo"
                    onClick={() => {
                      setPhotoPreview('');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                  >
                    &times;
                  </button>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="safe-until-input">
                Must Be Consumed By (Safe Until) <span className="required">*</span>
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
              <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', alignSelf: 'center' }}>
                  Quick presets:
                </span>
                {[2, 4, 8, 24].map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    className={`btn btn-outline btn-sm${activeHourPreset === hrs ? ' btn-green' : ''}`}
                    onClick={() => handleQuickHours(hrs)}
                  >
                    +{hrs} Hours
                  </button>
                ))}
              </div>
              {errors.safeUntil && <span className="form-error-msg visible">{errors.safeUntil}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="food-address">
                Pickup Address &amp; Landmark <span className="required">*</span>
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

      <BottomTabBar portal="donor" />
    </PortalLayout>
  );
}

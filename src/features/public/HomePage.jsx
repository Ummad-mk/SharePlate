import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bike, Clock, Handshake, Map, MapPin, Package, Search, Smartphone, Utensils } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import MapView from '@/shared/components/MapView.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { formatCountdown } from '@/shared/utils/format.js';

const TESTIMONIALS = [
  {
    quote:
      '"At the end of every grand wedding, the heartbreak used to be throwing out 60 to 80 untouched buffet dishes. With SharePlate\'s wedding mode, volunteers arrive before midnight and feed 120 children nearby. It brings tears of joy to our couples."',
    name: 'Mian Tariq Rahman',
    role: 'General Manager, Nishat Banquet Complex, Gulberg Lahore',
    avatar: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=150&q=80'
  },
  {
    quote:
      '"Our shelter houses 45 elders and 30 children. Daily food preparation expenses were overwhelming our monthly charity budget. SharePlate provides consistent nutritious, freshly cooked meals with total dignity. We are infinitely grateful."',
    name: 'Fatima Begum',
    role: 'Administrator, Edhi Foundation Shelter Lahore',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80'
  },
  {
    quote:
      '"I deliver on my motorbike after my evening classes at UET Lahore. Doing 2 food rescues a night takes less than an hour, but seeing the smiles when warm boxes arrive makes it the best part of my entire day."',
    name: 'Hamza Malik',
    role: 'Volunteer Rescuer, UET Lahore (240+ Meals Delivered)',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80'
  }
];

function LiveStripCard({ item }) {
  const [countdown, setCountdown] = useState(() => formatCountdown(item.safeUntil));

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(formatCountdown(item.safeUntil));
    }, 1000);
    return () => clearInterval(timer);
  }, [item.safeUntil]);

  return (
    <div className="scroller-card">
      <div className="card" style={{ height: '100%' }}>
        <div className="card-img-wrap" style={{ height: '160px' }}>
          <span className="badge badge-safe badge-overlay">Fresh &amp; Safe</span>
          <img src={item.photo} alt={item.title} loading="lazy" />
        </div>
        <div className="card-body">
          <h4 className="card-title">{item.title}</h4>
          <div className="card-meta" style={{ marginTop: '4px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Package size={13} strokeWidth={1.6} />
              {item.quantity}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={13} strokeWidth={1.6} />
              {item.distance}
            </span>
          </div>
          <div style={{ marginTop: 'auto', paddingTop: 'var(--space-xs)' }}>
            <div
              className={`countdown-chip tabular-nums${countdown.isExpired ? ' badge-urgent' : ''}${
                !countdown.isExpired && countdown.isUrgent ? ' expiring-soon' : ''
              }`}
            >
              <Clock size={12} strokeWidth={1.75} />
              <span>{countdown.text}</span>
            </div>
          </div>
        </div>
        <div className="card-footer">
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
            {item.donor ? item.donor.name.split(' ')[0] : 'Partner'}
          </span>
          <Link to="/login" className="btn btn-primary btn-sm">
            Claim
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const { donations, impact } = useDonations();
  const availableDonations = donations.filter((d) => d.status === 'available');

  const [slideIdx, setSlideIdx] = useState(0);
  const [counts, setCounts] = useState({
    mealsSaved: 0,
    kgDiverted: 0,
    activeDonors: 0,
    partnerNGOs: 0
  });
  const impactRef = useRef(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const el = impactRef.current;
    if (!el) return;

    const animate = () => {
      const duration = 1800;
      const start = performance.now();
      const targets = {
        mealsSaved: impact.mealsSaved || 14850,
        kgDiverted: impact.kgDiverted || 6920,
        activeDonors: impact.activeDonors || 165,
        partnerNGOs: impact.partnerNGOs || 74
      };

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCounts({
          mealsSaved: Math.floor(eased * targets.mealsSaved),
          kgDiverted: Math.floor(eased * targets.kgDiverted),
          activeDonors: Math.floor(eased * targets.activeDonors),
          partnerNGOs: Math.floor(eased * targets.partnerNGOs)
        });
        if (progress < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !animatedRef.current) {
          animatedRef.current = true;
          animate();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [impact]);

  return (
    <PublicLayout>
      {/* 1. Hero Section */}
      <section className="hero-section" aria-labelledby="hero-heading">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content fade-in">
              <h1 id="hero-heading" className="hero-title">
                Good food deserves a plate, not a bin.
              </h1>

              <p className="hero-subtitle">
                Connecting restaurants, banquet halls, and generous households with nearby shelters and volunteer food heroes in real time. Fast, dignified, and safe.
              </p>

              <div className="hero-actions">
                <Link to="/donor/post-food" className="btn btn-primary btn-lg">
                  <Utensils size={18} strokeWidth={1.6} />
                  <span>Donate Food</span>
                </Link>
                <Link to="/receiver/feed" className="btn btn-outline-white btn-lg">
                  <Search size={18} strokeWidth={1.6} />
                  <span>Find Food</span>
                </Link>
              </div>

              <div className="hero-live-counter">
                <Utensils size={15} strokeWidth={1.75} style={{ color: 'var(--color-saffron-light)' }} aria-hidden="true" />
                <span>
                  <strong className="tabular-nums">{(impact.mealsSaved || 14850).toLocaleString()}</strong> warm meals shared across Lahore
                </span>
              </div>
            </div>

            <aside className="hero-ledger" aria-label="Active Surplus Dispatch">
              <div className="hero-ledger-header">
                <h2 className="hero-ledger-title">Active Dispatch</h2>
                <span className="hero-ledger-meta tabular-nums">
                  {availableDonations.length} active {availableDonations.length === 1 ? 'batch' : 'batches'}
                </span>
              </div>

              {availableDonations.length === 0 ? (
                <p style={{ fontSize: 'var(--font-size-sm)', color: '#C2D0C8', paddingBlock: 'var(--space-md)' }}>
                  All listed surplus has been claimed. Post a new batch anytime.
                </p>
              ) : (
                <div className="hero-ledger-list">
                  {availableDonations.slice(0, 3).map((item) => {
                    const cd = formatCountdown(item.safeUntil);
                    return (
                      <div key={item.id} className="hero-ledger-row">
                        <div style={{ minWidth: 0 }}>
                          <div className="hero-ledger-item-title">{item.title}</div>
                          <div className="hero-ledger-item-sub">
                            {item.quantity} &middot; {item.distance || 'Lahore'}
                          </div>
                        </div>
                        <span
                          className={`badge tabular-nums ${cd.isExpired || cd.isUrgent ? 'badge-urgent' : 'badge-safe'}`}
                        >
                          {cd.text}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="hero-ledger-footer">
                <span>45 min average rescue</span>
                <Link to="/receiver/feed" style={{ color: 'var(--color-saffron-light)', fontWeight: 600 }}>
                  Open Live Feed &rarr;
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 2. Live Availability Strip */}
      <section className="live-strip-section" aria-labelledby="strip-heading">
        <div className="container">
          <div className="strip-header">
            <div>
              <h2 id="strip-heading" style={{ fontSize: 'var(--font-size-xl)' }}>
                Surplus Available Right Now
              </h2>
            </div>
            <Link to="/receiver/feed" className="btn btn-outline btn-sm">
              View All Feed &rarr;
            </Link>
          </div>

          <div className="scroller-track" role="region" aria-label="Available Surplus Food">
            {availableDonations.length === 0 ? (
              <div style={{ padding: 'var(--space-md)', color: 'var(--color-text-secondary)' }}>
                No surplus food currently posted. Check back in a few minutes.
              </div>
            ) : (
              availableDonations.map((item) => <LiveStripCard key={item.id} item={item} />)
            )}
          </div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section className="section-wrapper" aria-labelledby="how-heading">
        <div className="container">
          <div className="section-header">
            <h2 id="how-heading" className="section-title">How SharePlate Works</h2>
            <p className="section-subtitle">
              Food rescues take under 45 minutes on average, preventing edible meals from reaching landfills.
            </p>
          </div>

          <div className="how-it-works-grid">
            <div className="step-card">
              <div className="step-icon-box" aria-hidden="true">
                <Smartphone size={24} strokeWidth={1.6} />
              </div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-xs)' }}>Post Surplus</h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                Donors snap a photo, enter quantity, and set safe consumption time. Wedding mode enables scheduled large-batch pickups.
              </p>
            </div>

            <div className="step-card">
              <div className="step-icon-box" aria-hidden="true">
                <Handshake size={24} strokeWidth={1.6} />
              </div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-xs)' }}>Instant Match</h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                Nearby verified orphanages, shelters, and hunger relief NGOs get notified instantly and claim the exact food quantity they need.
              </p>
            </div>

            <div className="step-card">
              <div className="step-icon-box" aria-hidden="true">
                <Bike size={24} strokeWidth={1.6} />
              </div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-xs)' }}>Volunteer Rescue</h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                Local volunteers accept the pickup route, verify the 4-digit handover OTP, and deliver meals safely in thermal bags.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Impact Counter Band */}
      <section id="impact-section" ref={impactRef} className="impact-band" aria-labelledby="impact-heading">
        <div className="container">
          <div className="section-header" style={{ marginBottom: 'var(--space-xl)' }}>
            <h2 id="impact-heading" className="section-title" style={{ color: '#FFFFFF' }}>
              Measurable Community Impact
            </h2>
            <p className="section-subtitle" style={{ color: '#D2DFD8' }}>
              Every rescue across Lahore saves nutritious meals and prevents harmful landfill methane emissions.
            </p>
          </div>

          <div className="impact-grid">
            <div className="impact-stat">
              <div className="impact-number tabular-nums">{counts.mealsSaved.toLocaleString()}</div>
              <div className="impact-label">Warm Meals Shared</div>
            </div>
            <div className="impact-stat">
              <div className="impact-number tabular-nums">{counts.kgDiverted.toLocaleString()} kg</div>
              <div className="impact-label">Surplus Food Diverted</div>
            </div>
            <div className="impact-stat">
              <div className="impact-number tabular-nums">{counts.activeDonors.toLocaleString()}</div>
              <div className="impact-label">Active Donor Kitchens</div>
            </div>
            <div className="impact-stat">
              <div className="impact-number tabular-nums">{counts.partnerNGOs.toLocaleString()}</div>
              <div className="impact-label">Verified Partner NGOs</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Stories of Hope Carousel */}
      <section className="section-wrapper" style={{ background: 'var(--color-bg-alt)' }} aria-labelledby="stories-heading">
        <div className="container">
          <div className="section-header">
            <h2 id="stories-heading" className="section-title">Stories of Hope</h2>
            <p className="section-subtitle">Real moments of dignity, kindness, and nourishment across our network.</p>
          </div>

          <div className="carousel-container">
            <button
              type="button"
              className="btn-icon carousel-nav-btn carousel-prev"
              aria-label="Previous Testimonial"
              onClick={() => setSlideIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
            >
              <ArrowLeft size={18} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className="btn-icon carousel-nav-btn carousel-next"
              aria-label="Next Testimonial"
              onClick={() => setSlideIdx((prev) => (prev + 1) % TESTIMONIALS.length)}
            >
              <ArrowRight size={18} strokeWidth={1.75} />
            </button>

            <div
              className="testimonial-track"
              style={{ transform: `translateX(-${slideIdx * 100}%)` }}
            >
              {TESTIMONIALS.map((t) => (
                <div key={t.name} className="testimonial-slide">
                  <p className="testimonial-quote">{t.quote}</p>
                  <div className="testimonial-author">
                    <img src={t.avatar} alt={t.name} className="testimonial-avatar" />
                    <div style={{ textAlign: 'left' }}>
                      <strong style={{ color: 'var(--color-text-main)', fontSize: '15px' }}>{t.name}</strong>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Map Preview */}
      <section className="section-wrapper" aria-labelledby="map-preview-heading">
        <div className="container">
          <div className="section-header">
            <h2 id="map-preview-heading" className="section-title">Active Food Pins Near You</h2>
            <p className="section-subtitle">
              Real-time rescue locations in your vicinity. Click any pin to see food details and time remaining.
            </p>
          </div>

          <div style={{ position: 'relative' }}>
            <MapView isMini zoom={12} height="340px" showControls={false} />
            <div style={{ marginTop: 'var(--space-md)', textAlign: 'center' }}>
              <Link to="/receiver/map" className="btn btn-green btn-md">
                <Map size={16} strokeWidth={1.6} />
                <span>Open Full Interactive Map</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CTA Banner */}
      <section className="section-wrapper" style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)' }}>
        <div className="container text-center" style={{ textAlign: 'center', maxWidth: '720px', marginInline: 'auto' }}>
          <h2 style={{ fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-xs)' }}>
            Ready to Rescue Your First Meal?
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-lg)' }}>
            Join hundreds of restaurants, wedding halls, shelters, and volunteer riders across Lahore.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-primary btn-lg">Get Started Now</Link>
            <Link to="/impact" className="btn btn-outline btn-lg">Explore Live Impact</Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

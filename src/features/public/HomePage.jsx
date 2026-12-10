import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Building2,
  Check,
  Clock,
  Handshake,
  Map,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Smartphone,
  Thermometer,
  Utensils,
} from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import MapView from '@/shared/components/MapView.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { formatCountdown } from '@/shared/utils/format.js';
import { Avatar, Card, CountdownChip, SectionHeader, StatusPill } from '@/shared/components/ui';

const TESTIMONIALS = [
  {
    quote:
      '"At the end of every grand wedding, the heartbreak used to be throwing out 60 to 80 untouched buffet dishes. With SharePlate\'s wedding mode, volunteers arrive before midnight and feed 120 children nearby. It brings tears of joy to our couples."',
    name: 'Mian Tariq Rahman',
    role: 'General Manager, Nishat Banquet Complex, Gulberg Lahore',
    avatar:
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=150&q=80',
  },
  {
    quote:
      '"Our shelter houses 45 elders and 30 children. Daily food preparation expenses were overwhelming our monthly charity budget. SharePlate provides consistent nutritious, freshly cooked meals with total dignity. We are infinitely grateful."',
    name: 'Fatima Begum',
    role: 'Administrator, Edhi Foundation Shelter Lahore',
    avatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
  },
  {
    quote:
      '"I deliver on my motorbike after my evening classes at UET Lahore. Doing 2 food rescues a night takes less than an hour, but seeing the smiles when warm boxes arrive makes it the best part of my entire day."',
    name: 'Hamza Malik',
    role: 'Volunteer Rescuer, UET Lahore (240+ Meals Delivered)',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
  },
];

const ECOSYSTEM_PILLARS = [
  { Icon: Utensils, title: 'Banquet & Wedding Halls', sub: 'Pre-scheduled late-night pickups' },
  { Icon: Package, title: 'Bakeries & Cafes', sub: 'End-of-day fresh bread & pastries' },
  { Icon: Building2, title: 'Verified NGO Shelters', sub: '74+ registered relief homes' },
  { Icon: Bike, title: 'Neighborhood Riders', sub: 'Insulated thermal bag dispatch' },
];

const ROLE_PATHWAYS = [
  {
    Icon: Utensils,
    badge: 'For Kitchens & Hosts',
    title: 'Donate Surplus Food',
    desc: 'Restaurants, caterers, and households list surplus trays in under 60 seconds with ESG impact receipts.',
    points: ['30-second batch posting', 'Wedding Mode pre-scheduling', 'Automated nearest-shelter alerts'],
    to: '/donor/post-food',
    cta: 'Post surplus food',
  },
  {
    Icon: Handshake,
    badge: 'For Shelters & NGOs',
    title: 'Claim Verified Meals',
    desc: 'Orphanages, community kitchens, and welfare trusts browse live availability and reserve exact portion counts.',
    points: ['Zero cost to verified NGOs', '4-digit OTP handover security', 'Dietary & allergen transparency'],
    to: '/receiver/feed',
    cta: 'Browse live feed',
  },
  {
    Icon: Bike,
    badge: 'For Community Riders',
    title: 'Deliver Rescue Routes',
    desc: 'Students and local volunteers accept nearby pickup-to-shelter missions and earn verified impact milestones.',
    points: ['Turn-by-turn route preview', 'Short 2–5 km neighborhood hops', 'Verified rescue badges & stats'],
    to: '/volunteer/tasks',
    cta: 'View rescue tasks',
  },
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
      <Card padding="none" interactive style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div className="card-img-wrap" style={{ height: '164px' }}>
          <StatusPill status="available" label="Fresh & safe" className="badge-overlay" />
          <img src={item.photo} alt={item.title} loading="lazy" />
        </div>
        <div className="card-body">
          <h4 className="card-title">{item.title}</h4>
          <div className="card-meta">
            <span className="sp-inline-gap-xs">
              <Package size={13} strokeWidth={1.6} />
              {item.quantity}
            </span>
            <span className="sp-inline-gap-xs">
              <MapPin size={13} strokeWidth={1.6} />
              {item.distance}
            </span>
          </div>
          <div style={{ marginTop: 'auto', paddingTop: 'var(--space-xs)' }}>
            <CountdownChip text={countdown.text} urgent={countdown.isExpired || countdown.isUrgent} />
          </div>
        </div>
        <div className="card-footer">
          <span className="sp-muted-xs">
            {item.donor ? item.donor.name.split(' ')[0] : 'Partner'}
          </span>
          <Link to="/login" className="btn btn-primary btn-sm">
            Claim
          </Link>
        </div>
      </Card>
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
    partnerNGOs: 0,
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
        partnerNGOs: impact.partnerNGOs || 74,
      };

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCounts({
          mealsSaved: Math.floor(eased * targets.mealsSaved),
          kgDiverted: Math.floor(eased * targets.kgDiverted),
          activeDonors: Math.floor(eased * targets.activeDonors),
          partnerNGOs: Math.floor(eased * targets.partnerNGOs),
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
              <div className="sp-mb-md">
                <StatusPill status="claimed" label="Lahore food rescue network · PFA aligned" showDot={false} />
              </div>
              <h1 id="hero-heading" className="hero-title">
                Good food deserves a plate, not a bin.
              </h1>

              <p className="hero-subtitle">
                Connecting restaurants, banquet halls, and generous households with nearby shelters and
                volunteer food heroes in real time. Fast, dignified, and safe.
              </p>

              <div className="hero-actions">
                <Link to="/donor/post-food" className="btn btn-primary btn-lg">
                  <Utensils size={18} strokeWidth={1.6} />
                  <span>Donate food</span>
                </Link>
                <Link to="/receiver/feed" className="btn btn-outline-white btn-lg">
                  <Search size={18} strokeWidth={1.6} />
                  <span>Find food</span>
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
                <h2 className="hero-ledger-title">Active dispatch</h2>
                <span className="hero-ledger-meta tabular-nums">
                  {availableDonations.length} active {availableDonations.length === 1 ? 'batch' : 'batches'}
                </span>
              </div>

              {availableDonations.length === 0 ? (
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--section-dark-muted)', paddingBlock: 'var(--space-md)' }}>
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
                        <StatusPill
                          status={cd.isExpired || cd.isUrgent ? 'urgent' : 'available'}
                          label={cd.text}
                          showDot={false}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="hero-ledger-footer">
                <span>45 min average rescue</span>
                <Link to="/receiver/feed" style={{ color: 'var(--color-saffron-light)', fontWeight: 600 }}>
                  Open live feed &rarr;
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 2. Partner Ecosystem Strip */}
      <section className="sp-trust-band" aria-label="Community rescue ecosystem">
        <div className="container">
          <div className="sp-trust-grid">
            {ECOSYSTEM_PILLARS.map((pillar) => {
              const Icon = pillar.Icon;
              return (
                <div key={pillar.title} className="sp-trust-item">
                  <span className="sp-trust-icon" aria-hidden="true">
                    <Icon size={18} strokeWidth={1.7} />
                  </span>
                  <div>
                    <div className="sp-trust-title">{pillar.title}</div>
                    <div className="sp-trust-sub">{pillar.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Live Availability Strip */}
      <section className="live-strip-section" aria-labelledby="strip-heading">
        <div className="container">
          <div className="strip-header">
            <div>
              <h2 id="strip-heading" style={{ fontSize: 'var(--font-size-xl)' }}>
                Surplus available right now
              </h2>
            </div>
            <Link to="/receiver/feed" className="btn btn-outline btn-sm">
              View all feed &rarr;
            </Link>
          </div>

          <div className="scroller-track" role="region" aria-label="Available Surplus Food">
            {availableDonations.length === 0 ? (
              <div className="sp-muted-sm" style={{ padding: 'var(--space-md)' }}>
                No surplus food currently posted. Check back in a few minutes.
              </div>
            ) : (
              availableDonations.map((item) => <LiveStripCard key={item.id} item={item} />)
            )}
          </div>
        </div>
      </section>

      {/* 4. How SharePlate Works */}
      <section className="section-wrapper" aria-labelledby="how-heading">
        <div className="container">
          <SectionHeader
            eyebrow="Three-step pipeline"
            title="How SharePlate works"
            subtitle="Food rescues take under 45 minutes on average, preventing edible meals from reaching landfills."
            align="center"
          />

          <div className="how-it-works-grid">
            <Card padding="lg" interactive>
              <div className="step-icon-box" aria-hidden="true">
                <Smartphone size={24} strokeWidth={1.6} />
              </div>
              <h3 className="sp-card-h3">1. Post surplus</h3>
              <p className="sp-muted-sm">
                Donors snap a photo, enter quantity, and set a safe consumption window. Wedding mode enables scheduled large-batch pickups.
              </p>
            </Card>

            <Card padding="lg" interactive>
              <div className="step-icon-box" aria-hidden="true">
                <Handshake size={24} strokeWidth={1.6} />
              </div>
              <h3 className="sp-card-h3">2. Instant match</h3>
              <p className="sp-muted-sm">
                Nearby verified orphanages, shelters, and hunger relief NGOs get notified instantly and claim the exact quantity they need.
              </p>
            </Card>

            <Card padding="lg" interactive>
              <div className="step-icon-box" aria-hidden="true">
                <Bike size={24} strokeWidth={1.6} />
              </div>
              <h3 className="sp-card-h3">3. Volunteer rescue</h3>
              <p className="sp-muted-sm">
                Local volunteers accept the pickup route, verify the 4-digit handover OTP, and deliver meals safely in thermal bags.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. Built for Every Role */}
      <section className="section-wrapper sp-sunken-band" aria-labelledby="roles-heading">
        <div className="container">
          <SectionHeader
            eyebrow="Role-based portals"
            title="Built for every part of the rescue"
            subtitle="Dedicated workflows for kitchens, verified shelters, and neighborhood volunteer riders."
            align="center"
          />

          <div className="grid-cols-3">
            {ROLE_PATHWAYS.map((item) => {
              const Icon = item.Icon;
              return (
                <Card key={item.title} padding="lg" interactive style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  <div className="flex-between">
                    <span className="sp-trust-icon" aria-hidden="true">
                      <Icon size={18} strokeWidth={1.7} />
                    </span>
                    <StatusPill status="available" label={item.badge} showDot={false} />
                  </div>
                  <h3 className="sp-card-h3" style={{ marginBottom: 0 }}>{item.title}</h3>
                  <p className="sp-muted-sm">{item.desc}</p>
                  <ul className="sp-check-list" style={{ marginTop: 0 }}>
                    {item.points.map((pt) => (
                      <li key={pt}>
                        <Check size={14} strokeWidth={1.8} />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                  <div style={{ marginTop: 'auto', paddingTop: 'var(--space-2)' }}>
                    <Link to={item.to} className="btn btn-outline btn-sm btn-block">
                      {item.cta} &rarr;
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Impact Counter Band */}
      <section id="impact-section" ref={impactRef} className="impact-band" aria-labelledby="impact-heading">
        <div className="container">
          <div className="section-header" style={{ marginBottom: 'var(--space-xl)' }}>
            <h2 id="impact-heading" className="section-title" style={{ color: '#FFFFFF' }}>
              Measurable community impact
            </h2>
            <p className="section-subtitle" style={{ color: 'var(--section-dark-fg)' }}>
              Every rescue across Lahore saves nutritious meals and prevents harmful landfill methane emissions.
            </p>
          </div>

          <div className="impact-grid">
            <div className="impact-stat">
              <div className="impact-number tabular-nums">{counts.mealsSaved.toLocaleString()}</div>
              <div className="impact-label">Warm meals shared</div>
            </div>
            <div className="impact-stat">
              <div className="impact-number tabular-nums">{counts.kgDiverted.toLocaleString()} kg</div>
              <div className="impact-label">Surplus food diverted</div>
            </div>
            <div className="impact-stat">
              <div className="impact-number tabular-nums">{counts.activeDonors.toLocaleString()}</div>
              <div className="impact-label">Active donor kitchens</div>
            </div>
            <div className="impact-stat">
              <div className="impact-number tabular-nums">{counts.partnerNGOs.toLocaleString()}</div>
              <div className="impact-label">Verified partner NGOs</div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Food Safety & Dignity Assurance */}
      <section className="section-wrapper" aria-labelledby="safety-heading">
        <div className="container">
          <div className="sp-safety-grid">
            <div>
              <SectionHeader
                eyebrow="Safety & dignity first"
                title="Every handover is verified for freshness"
                subtitle="SharePlate enforces thermal-window rules, sealed packaging checks, and 4-digit OTP confirmation so shelters receive food with confidence."
              />
              <div className="sp-inline-wrap">
                <Link to="/how-it-works" className="btn btn-green btn-md">
                  Read safety protocol
                </Link>
                <Link to="/leaderboard" className="btn btn-outline btn-md">
                  View community leaderboard
                </Link>
              </div>
            </div>

            <div className="sp-assurance-card">
              <div className="sp-safety-row">
                <Thermometer size={18} strokeWidth={1.7} className="sp-safety-icon" />
                <div>
                  <strong>Two-hour thermal window</strong>
                  <div className="sp-muted-xs">Listings automatically highlight urgency and expire before food leaves safe holding ranges.</div>
                </div>
              </div>
              <div className="sp-safety-row">
                <ShieldCheck size={18} strokeWidth={1.7} className="sp-safety-icon" />
                <div>
                  <strong>OTP-verified chain of custody</strong>
                  <div className="sp-muted-xs">Donors, riders, and shelters confirm every pickup and drop-off with a 4-digit code.</div>
                </div>
              </div>
              <div className="sp-safety-row">
                <Clock size={18} strokeWidth={1.7} className="sp-safety-icon" />
                <div>
                  <strong>Privacy-first neighborhood mapping</strong>
                  <div className="sp-muted-xs">Public analytics aggregate by Lahore neighborhood only, protecting household and shelter privacy.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Stories of Hope Carousel */}
      <section className="section-wrapper sp-sunken-band" aria-labelledby="stories-heading">
        <div className="container">
          <SectionHeader
            eyebrow="Community voices"
            title="Stories of hope"
            subtitle="Real moments of dignity, kindness, and nourishment across our Lahore network."
            align="center"
          />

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
                    <Avatar src={t.avatar} name={t.name} size="lg" />
                    <div style={{ textAlign: 'left' }}>
                      <strong style={{ color: 'var(--text-strong)', fontSize: 'var(--size-base)' }}>
                        {t.name}
                      </strong>
                      <div className="sp-muted-xs">{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="sp-carousel-dots" role="tablist" aria-label="Testimonial slides">
            {TESTIMONIALS.map((t, idx) => (
              <button
                key={t.name}
                type="button"
                className="sp-carousel-dot"
                aria-label={`Show testimonial ${idx + 1}`}
                aria-current={slideIdx === idx ? 'true' : undefined}
                onClick={() => setSlideIdx(idx)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 9. Map Preview */}
      <section className="section-wrapper" aria-labelledby="map-preview-heading">
        <div className="container">
          <SectionHeader
            eyebrow="Live Lahore coverage"
            title="Active food pins near you"
            subtitle="Real-time rescue locations in your vicinity. Click any pin to see food details and time remaining."
            align="center"
          />

          <div style={{ position: 'relative' }}>
            <MapView isMini zoom={12} height="360px" showControls={false} />
            <div className="sp-center-actions sp-mt-md">
              <Link to="/receiver/map" className="btn btn-green btn-md">
                <Map size={16} strokeWidth={1.6} />
                <span>Open full interactive map</span>
              </Link>
              <Link to="/flow-map" className="btn btn-outline btn-md">
                <span>View food flow corridors</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10. CTA Banner */}
      <section className="section-wrapper sp-surface-band-top">
        <div className="container sp-narrow-center">
          <h2 className="sp-section-title">Ready to rescue your first meal?</h2>
          <p className="sp-muted-sm sp-mb-lg">
            Join restaurants, wedding halls, shelters, and volunteer riders across Lahore.
          </p>
          <div className="sp-center-actions">
            <Link to="/login" className="btn btn-primary btn-lg">Get started</Link>
            <Link to="/signup" className="btn btn-green btn-lg">Create account</Link>
            <Link to="/impact" className="btn btn-outline btn-lg">Explore live impact</Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

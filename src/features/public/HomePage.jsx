import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Handshake,
  Map,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Thermometer,
  Utensils,
} from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import MapView from '@/shared/components/MapView.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useLanguage } from '@/shared/context/LanguageContext.jsx';
import { formatCountdown } from '@/shared/utils/format.js';
import { Avatar, Card, CountdownChip, SectionHeader, StatusPill } from '@/shared/components/ui';
import {
  BakeryLoafIcon,
  HashiyaCard,
  HeritageBackdrop,
  HeritageDonationCard,
  JaliDivider,
  KashiMedallionRing,
  MehrabImageFrame,
  MuhrSeal,
  OrnateTrustCard,
  ShamianaIcon,
  ShelterHomeIcon,
  ThermalRiderIcon,
} from '@/shared/components/heritage';

const HERO_PLATE_IMAGE = '/assets/hero-biryani-plate.jpg';

const URDU_AREAS = {
  'Model Town': 'ماڈل ٹاؤن',
  'Gulberg III': 'گلبرگ',
  'Gulberg': 'گلبرگ',
  'Walled City': 'اندرون لاہور',
  'DHA': 'ڈی ایچ اے',
  'Johar Town': 'جوہر ٹاؤن',
  'Bahria Town': 'بحریہ ٹاؤن',
};

const TESTIMONIALS = [
  {
    quote:
      '"At the end of every grand wedding, the heartbreak used to be throwing out 60 to 80 untouched buffet dishes. With SharePlate\'s wedding mode, volunteers arrive before midnight and feed 120 children nearby."',
    name: 'Mian Tariq Rahman',
    role: 'General Manager, Nishat Banquet Complex, Gulberg Lahore',
    avatar:
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=150&q=80',
  },
  {
    quote:
      '"Our shelter houses 45 elders and 30 children. SharePlate provides consistent nutritious, freshly cooked meals with total dignity and PFA-aligned verification."',
    name: 'Fatima Begum',
    role: 'Administrator, Edhi Foundation Shelter Lahore',
    avatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
  },
  {
    quote:
      '"I deliver on my motorbike after evening classes at UET Lahore. Doing two food rescues a night takes less than an hour and warms dozens of homes."',
    name: 'Hamza Malik',
    role: 'Volunteer Rescuer, UET Lahore (240+ Meals Delivered)',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
  },
];

const HOW_STEPS = [
  {
    id: 'step-1',
    num: '1',
    title: '1. Post surplus',
    desc: 'Donors snap a photo, enter quantity, and set a safe consumption window. Wedding mode schedules bulk late-night pickups.',
    image: '/assets/heritage/how-step-1.jpg',
    alt: 'Hands photographing Lahore banquet surplus trays under marigold garlands',
    floatTitle: 'Post Surplus:',
    floatSub: '120 Servings · Safe for 3 hrs',
    badge: 'Done in 60 seconds · Wedding & Bakery mode',
  },
  {
    id: 'step-2',
    num: '2',
    title: '2. Instant match',
    desc: 'Nearby verified shelters receive alerts immediately and claim exact portion counts backed by transparent, real-time transaction matching.',
    image: '/assets/heritage/how-step-2.jpg',
    alt: 'Handshake match linked to a verified Lahore shelter house',
    floatTitle: 'Alert:',
    floatSub: '120 Servings · Claimed by Shelter #14',
    badge: 'Instant notification · 74+ verified shelters',
  },
  {
    id: 'step-3',
    num: '3',
    title: '3. Volunteer rescue',
    desc: 'Local riders accept the dispatch chit, stream live GPS coordinates, and verify handover via 4-digit secure OTP.',
    image: '/assets/heritage/how-step-3.jpg',
    alt: 'Volunteer delivery rider passing Lahore Fort with insulated thermal food box',
    floatTitle: 'OTP: 4821',
    floatSub: 'Verified handover',
    badge: '45 min avg. rescue · Live GPS tracking',
  },
];

const ECOSYSTEM_PILLARS = [
  { Icon: ShamianaIcon, title: 'Banquet & Wedding Halls', sub: 'Pre-scheduled late-night pickups' },
  { Icon: BakeryLoafIcon, title: 'Bakeries & Cafes', sub: 'End-of-day fresh bread & pastries' },
  { Icon: ShelterHomeIcon, title: 'Verified NGO Shelters', sub: '74+ registered relief homes' },
  { Icon: ThermalRiderIcon, title: 'Neighborhood Riders', sub: 'Insulated thermal bag dispatch' },
];

const ROLE_PATHWAYS = [
  {
    Icon: Utensils,
    badge: 'Kitchens & Hosts',
    urduBadge: 'باورچی خانے اور ہال',
    title: 'Donate Surplus Food',
    desc: 'Restaurants, caterers, and households list surplus trays in under 60 seconds with ESG impact PDFs.',
    points: ['30-second batch posting', 'Wedding Mode scheduling', 'Smart shelter split matching'],
    image: '/assets/heritage/role-donor.jpg',
    alt: 'Chef checking phone beside copper handis and surplus trays in Lahore kitchen',
    to: '/donor/post-food',
    cta: 'Post surplus food',
    primary: true,
  },
  {
    Icon: ShieldCheck,
    badge: 'Shelters & NGOs',
    urduBadge: 'فلاحی ادارے اور شیلٹرز',
    title: 'Claim Verified Meals',
    desc: 'Orphanages, community kitchens, and welfare trusts browse live availability and reserve exact portions.',
    points: ['Zero cost to verified NGOs', '4-digit OTP handover chit', 'Temperature check proof'],
    image: '/assets/heritage/role-shelter.jpg',
    alt: 'Volunteers serving warm meals to community members in a Lahore sandstone courtyard',
    to: '/receiver/feed',
    cta: 'Browse live feed',
    showVerifiedStamp: true,
  },
  {
    Icon: Bike,
    badge: 'Community Riders',
    urduBadge: 'رضاکار بائیکرز',
    title: 'Deliver Rescue Routes',
    desc: 'Students and local volunteers accept nearby pickup-to-shelter missions with live GPS sharing.',
    points: ['Night-shift dispatch view', 'Short 2–5 km Lahore hops', 'Verified rescue milestones'],
    image: '/assets/heritage/role-rider.jpg',
    alt: 'Volunteer cyclist delivering food with insulated box toward Lahore Fort',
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
      <Card
        status={countdown.isExpired || countdown.isUrgent ? 'urgent' : 'available'}
        padding="none"
        interactive
        style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      >
        <div className="card-img-wrap" style={{ height: '164px' }}>
          <StatusPill
            status={countdown.isExpired || countdown.isUrgent ? 'urgent' : 'available'}
            label={countdown.isUrgent ? 'Urgent' : 'Fresh & safe'}
            className="badge-overlay"
          />
          <img src={item.photo} alt={item.title} loading="lazy" />
        </div>
        <div className="card-body">
          <div className="sp-mb-xs">
            <BilingualStamp area={item.areaName || 'Lahore'} />
          </div>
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
  const { t } = useLanguage();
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
      const duration = 1600;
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
      {/* 1. Warm Sandstone Editorial Heritage Split Hero */}
      <section className="sp-editorial-hero sp-lantern-focal" aria-labelledby="hero-heading">
        <HeritageBackdrop />

        <div className="container">
          <div className="sp-editorial-hero-grid">
            {/* Left Column: Open-Canvas Typography, CTAs, Impact + Mini Map Card */}
            <div>
              <div className="sp-hero-eyebrow-pill">
                <span className="sp-hero-eyebrow-dot" aria-hidden="true" />
                <span>{t('heroEyebrow')}</span>
              </div>

              <h1 id="hero-heading" className="sp-editorial-h1">
                {t('heroTitle')}
              </h1>

              <p className="sp-editorial-subtitle">
                {t('heroSubtitle')}
              </p>

              <div className="sp-editorial-ctas">
                <Link to="/donor/post-food" className="btn btn-primary btn-lg">
                  <Utensils size={17} strokeWidth={1.8} />
                  <span>{t('donateFood')}</span>
                </Link>
                <Link to="/receiver/feed" className="btn btn-outline btn-lg">
                  <Search size={17} strokeWidth={1.8} />
                  <span>{t('findFood')}</span>
                </Link>
              </div>

              <div className="sp-impact-map-card">
                <div>
                  <div className="sp-impact-card-num tabular-nums">
                    {(impact.mealsSaved || 14850).toLocaleString()}
                  </div>
                  <div className="sp-impact-card-label">Meals rescued across Lahore</div>
                  <div className="sp-impact-card-meta">
                    <Clock size={13} strokeWidth={1.8} aria-hidden="true" />
                    <span>45 min average rescue time</span>
                  </div>
                  <hr className="sp-impact-card-rule" />
                  <div className="sp-impact-card-seal">
                    <ShieldCheck size={13} strokeWidth={1.8} aria-hidden="true" />
                    <span>PFA Approved &middot; 74+ verified NGO shelters</span>
                  </div>
                </div>
                <div className="sp-impact-card-map">
                  <MapView isMini zoom={11} height="148px" showControls={false} />
                </div>
              </div>
            </div>

            {/* Right Column: Layered Biryani Medallion + Active Dispatch + Map */}
            <div className="sp-hero-visual-stage">
              <div className="sp-plate-medallion" aria-hidden="true">
                <KashiMedallionRing />
                <img
                  src={HERO_PLATE_IMAGE}
                  alt="Authentic Pakistani chicken dum biryani served with naan and raita"
                />
              </div>

              <div className="sp-dispatch-board">
                <div className="sp-dispatch-board-head">
                  <span>{t('activeDispatch')} &middot; {availableDonations.length} live now</span>
                  <span>{availableDonations.length} active</span>
                </div>

                {(availableDonations.length > 0 ? availableDonations.slice(0, 2) : []).map((item, idx) => {
                  const cd = formatCountdown(item.safeUntil);
                  const area = item.areaName || 'Lahore';
                  const urduArea = URDU_AREAS[area];
                  const shortId = String(item.id || '').slice(-8).toUpperCase();
                  return (
                    <Link
                      key={item.id}
                      to={`/donations/${item._id || item.id}`}
                      className="sp-dispatch-row"
                    >
                      <img
                        src={item.photo}
                        alt={item.title}
                        className="sp-dispatch-thumb"
                        loading="lazy"
                      />
                      <div className="sp-dispatch-info">
                        <div className="sp-dispatch-title">{item.title}</div>
                        <div className="sp-dispatch-sub">
                          {area}
                          {urduArea ? ` • ${urduArea}` : ''}
                          <br />
                          {item.quantity} &middot; {cd.text}
                        </div>
                        <span
                          className={`sp-dispatch-chip ${
                            idx === 0 ? 'sp-dispatch-chip--route' : 'sp-dispatch-chip--ready'
                          }`}
                        >
                          Dispatch #{shortId} &middot; {idx === 0 ? 'On route' : 'Ready for pickup'}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="sp-stage-map-wrap">
                <div className="sp-stage-map-pill">
                  <span className="sp-stage-map-pill-dot" aria-hidden="true" />
                  <span>Walled City</span>
                </div>
                <MapView isMini zoom={12} height="200px" showControls={false} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Ecosystem Strip */}
      <section className="sp-trust-band" aria-label="Community rescue ecosystem">
        <div className="container">
          <div className="sp-trust-grid">
            {ECOSYSTEM_PILLARS.map((pillar) => {
              const Icon = pillar.Icon;
              return (
                <OrnateTrustCard
                  key={pillar.title}
                  icon={<Icon size={40} />}
                  title={pillar.title}
                  subtitle={pillar.sub}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Live Availability Strip — Mehrab-Arched Heritage Cards */}
      <section className="sp-surplus-section" aria-labelledby="strip-heading">
        <div className="container">
          <div className="sp-surplus-header">
            <div>
              <h2 id="strip-heading" className="sp-surplus-title">
                Surplus available right now
              </h2>
              <div className="sp-surplus-meta-row">
                <span>Real-time surplus food feed across Lahore &middot; PFA Verified &middot; Handled with care</span>
                <span className="sp-live-badge">
                  <span className="sp-live-badge-dot" aria-hidden="true" />
                  LIVE
                </span>
              </div>
            </div>
            <Link to="/receiver/feed" className="btn btn-outline btn-sm sp-surplus-view-btn">
              View All Feed &rarr;
            </Link>
          </div>

          <div className="sp-surplus-grid" role="region" aria-label="Available Surplus Food">
            {availableDonations.length === 0 ? (
              <div className="sp-muted-sm" style={{ padding: 'var(--space-md)' }}>
                No surplus food currently posted. Check back in a few minutes.
              </div>
            ) : (
              availableDonations.map((item) => (
                <HeritageDonationCard key={item.id} item={item} claimTo="/login" />
              ))
            )}
          </div>
        </div>
      </section>

      <div className="container">
        <JaliDivider />
      </div>

      {/* 4. How SharePlate Works — Illustrated 3-Step Heritage Pipeline */}
      <section className="sp-how-section" aria-labelledby="how-heading">
        <div className="container">
          <div className="sp-how-header">
            <div className="sp-how-eyebrow">
              <span className="sp-how-eyebrow-dot" aria-hidden="true" />
              <span>Three-step pipeline &mdash; community in action</span>
            </div>
            <h2 id="how-heading" className="sp-how-title">
              How SharePlate works
            </h2>
            <p className="sp-how-subtitle">
              Food rescues take under 45 minutes on average, preventing edible meals from reaching landfills and feeding neighbors across Lahore.
            </p>
          </div>

          <div className="sp-how-grid">
            {HOW_STEPS.map((step, idx) => (
              <div key={step.id} className="sp-how-step-wrap">
                <article className="sp-how-card">
                  <MehrabImageFrame
                    src={step.image}
                    alt={step.alt}
                    width={360}
                    height={240}
                    className="sp-how-arch-wrap"
                  >
                    <div className="sp-how-float-pill">
                      <strong>{step.floatTitle}</strong>
                      <span>{step.floatSub}</span>
                    </div>
                  </MehrabImageFrame>

                  <div className="sp-how-body">
                    <h3 className="sp-how-step-title">{step.title}</h3>
                    <p className="sp-how-step-desc">{step.desc}</p>
                    <div className="sp-how-badge">
                      <CheckCircle2 size={13} strokeWidth={2} className="sp-how-badge-icon" aria-hidden="true" />
                      <span>{step.badge}</span>
                    </div>
                  </div>
                </article>
                {idx < HOW_STEPS.length - 1 ? (
                  <span className="sp-how-arrow" aria-hidden="true">
                    <ArrowRight size={16} strokeWidth={1.8} />
                  </span>
                ) : null}
              </div>
            ))}
          </div>

          <div className="sp-how-timeline" aria-hidden="true">
            <span className="sp-how-timeline-pill">Step 1</span>
            <span className="sp-how-timeline-line" />
            <span className="sp-how-timeline-flower">&#10048;</span>
            <span className="sp-how-timeline-line" />
            <span className="sp-how-timeline-pill">Step 2</span>
            <span className="sp-how-timeline-line" />
            <span className="sp-how-timeline-flower">&#10048;</span>
            <span className="sp-how-timeline-line" />
            <span className="sp-how-timeline-pill">Step 3</span>
          </div>
        </div>
      </section>

      {/* 5. Built for Every Role — Reusable Mehrab-Arched Portal Cards */}
      <section className="sp-roles-section" aria-labelledby="roles-heading">
        <div className="container">
          <div className="sp-how-header">
            <div className="sp-how-eyebrow">
              <span className="sp-how-eyebrow-dot" aria-hidden="true" />
              <span>Role-based portals &mdash; mehman-nawazi in action</span>
            </div>
            <h2 id="roles-heading" className="sp-how-title">
              Built for every part of the rescue
            </h2>
            <p className="sp-how-subtitle">
              Dedicated workflows for kitchens, verified shelters, and neighborhood volunteer riders across Lahore.
            </p>
          </div>

          <div className="sp-roles-grid">
            {ROLE_PATHWAYS.map((item) => {
              const Icon = item.Icon;
              return (
                <article key={item.title} className="sp-role-portal-card">
                  <MehrabImageFrame
                    src={item.image}
                    alt={item.alt}
                    width={360}
                    height={240}
                  >
                    {item.showVerifiedStamp ? (
                      <div className="sp-role-verified-stamp" aria-label="Verified NGO">
                        <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
                        <span>VERIFIED</span>
                        <span>NGO</span>
                      </div>
                    ) : null}
                  </MehrabImageFrame>

                  <div className="sp-role-portal-body">
                    <div className="sp-role-pill-row">
                      <span className="sp-role-icon-circle" aria-hidden="true">
                        <Icon size={15} strokeWidth={1.9} />
                      </span>
                      <span className="sp-role-bilingual-pill">
                        <span>{item.badge}</span>
                        <span aria-hidden="true">&bull;</span>
                        <span lang="ur">{item.urduBadge}</span>
                      </span>
                    </div>

                    <h3 className="sp-role-portal-title">{item.title}</h3>
                    <p className="sp-role-portal-desc">{item.desc}</p>

                    <ul className="sp-role-check-list">
                      {item.points.map((pt) => (
                        <li key={pt}>
                          <Check size={14} strokeWidth={2.2} className="sp-role-check-icon" aria-hidden="true" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="sp-role-cta-wrap">
                      <Link
                        to={item.to}
                        className={`btn btn-sm btn-block ${
                          item.primary ? 'btn-primary' : 'btn-outline sp-role-cta-outline'
                        }`}
                      >
                        {item.cta} &rarr;
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Impact Counter Band */}
      <section
        id="impact-section"
        ref={impactRef}
        className="impact-band heritage-jali-bg sp-lantern-focal"
        aria-labelledby="impact-heading"
      >
        <div className="container">
          <div className="section-header" style={{ marginBottom: 'var(--space-xl)' }}>
            <h2 id="impact-heading" className="section-title" style={{ color: '#F3EFE6' }}>
              Measurable community impact
            </h2>
            <p className="section-subtitle" style={{ color: 'var(--section-dark-muted)' }}>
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

      {/* 7. Safety & Dignity Assurance */}
      <section className="section-wrapper" aria-labelledby="safety-heading">
        <div className="container">
          <div className="sp-safety-grid">
            <div>
              <SectionHeader
                eyebrow="Safety & dignity first"
                title="Every handover is verified for freshness"
                subtitle="Thermal-window rules, sealed packaging checks, temperature logging, and 4-digit OTP confirmation ensure shelters receive food with confidence."
              />
              <div className="sp-inline-wrap">
                <MuhrSeal variant="firoza" label="PFA Safety Aligned" />
                <Link to="/how-it-works" className="btn btn-green btn-md">
                  Read safety protocol
                </Link>
              </div>
            </div>

            <HashiyaCard className="sp-stack-md">
              <div className="sp-safety-row">
                <Thermometer size={18} strokeWidth={1.7} className="sp-safety-icon" />
                <div>
                  <strong>Two-hour thermal window</strong>
                  <div className="sp-muted-xs">Listings automatically highlight urgency and log arrival temperatures.</div>
                </div>
              </div>
              <div className="sp-safety-row">
                <ShieldCheck size={18} strokeWidth={1.7} className="sp-safety-icon" />
                <div>
                  <strong>OTP-verified chain of custody</strong>
                  <div className="sp-muted-xs">Donors, riders, and shelters confirm every handover with a 4-digit code.</div>
                </div>
              </div>
              <div className="sp-safety-row">
                <Clock size={18} strokeWidth={1.7} className="sp-safety-icon" />
                <div>
                  <strong>Privacy-first neighborhood mapping</strong>
                  <div className="sp-muted-xs">Public analytics aggregate by Lahore neighborhood only.</div>
                </div>
              </div>
            </HashiyaCard>
          </div>
        </div>
      </section>

      <div className="container">
        <JaliDivider />
      </div>

      {/* 8. Stories of Hope Carousel */}
      <section className="section-wrapper" style={{ paddingTop: 0 }} aria-labelledby="stories-heading">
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
              {TESTIMONIALS.map((tItem) => (
                <div key={tItem.name} className="testimonial-slide">
                  <p className="testimonial-quote">{tItem.quote}</p>
                  <div className="testimonial-author">
                    <Avatar src={tItem.avatar} name={tItem.name} size="lg" />
                    <div style={{ textAlign: 'left' }}>
                      <strong style={{ color: 'var(--text-strong)', fontSize: 'var(--size-base)' }}>
                        {tItem.name}
                      </strong>
                      <div className="sp-muted-xs">{tItem.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="sp-carousel-dots" role="tablist" aria-label="Testimonial slides">
            {TESTIMONIALS.map((tItem, idx) => (
              <button
                key={tItem.name}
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

      {/* 9. Map Preview & CTA */}
      <section className="section-wrapper sp-sunken-band" aria-labelledby="map-preview-heading">
        <div className="container">
          <SectionHeader
            eyebrow="Live Lahore coverage"
            title="Active food pins near you"
            subtitle="Real-time rescue locations across Gulberg, Model Town, DHA, and the Walled City."
            align="center"
          />

          <div className="sp-lantern-focal">
            <MapView isMini zoom={12} height="360px" showControls={false} />
          </div>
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
      </section>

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

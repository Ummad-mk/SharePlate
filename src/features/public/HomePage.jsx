import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Check,
  CheckCircle2,
  FileText,
  Handshake,
  HeartHandshake,
  Map,
  MapPin,
  Package,
  PenLine,
  ShieldCheck,
  Thermometer,
  Trash2,
  User,
  Utensils,
  X,
} from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import MapView from '@/shared/components/MapView.jsx';
import { storiesApi } from '@/shared/api';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useLanguage } from '@/shared/context/LanguageContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { useScrollReveal } from '@/shared/hooks/useScrollReveal.js';
import { formatCountdown } from '@/shared/utils/format.js';
import { Avatar } from '@/shared/components/ui';
import {
  BakeryLoafIcon,
  DonatePlateIcon,
  FindRosetteIcon,
  FloralRosette,
  HeritageBackdrop,
  HeritageButton,
  HeritageDonationCard,
  ImpactArchwayIcon,
  ImpactBowlIcon,
  ImpactBuildingIcon,
  ImpactCartouche,
  ImpactCounterIcon,
  ImpactScalesIcon,
  ImpactWeightIcon,
  ImpactWheatIcon,
  JaliDivider,
  KashiMedallionRing,
  MehrabImageFrame,
  MiniArchCorner,
  OrnateTrustCard,
  SafetyApprovalStamp,
  ShamianaIcon,
  ShelterHomeIcon,
  ThermalRiderIcon,
} from '@/shared/components/heritage';

const HERO_PLATE_IMAGE = '/assets/hero-biryani-plate.webp';

const TESTIMONIALS = [
  {
    quote:
      'At the end of every grand wedding, the heartbreak used to be throwing out 60 to 80 untouched buffet dishes. With SharePlate\'s wedding mode, volunteers arrive before midnight and feed 120 children nearby.',
    name: 'Mian Tariq Rahman',
    role: 'General Manager, Nishat Banquet Complex',
    badge: 'Partner Kitchen · Illustrative',
    hub: 'Verified Donor · Gulberg III Hub',
    avatar: '',
  },
  {
    quote:
      'Our shelter houses 45 elders and 30 children. SharePlate provides consistent nutritious, freshly cooked meals with total dignity and verified handover checks.',
    name: 'Fatima Begum',
    role: 'Administrator, Edhi Foundation Shelter',
    badge: 'Partner Shelter · Illustrative',
    hub: 'Verified Shelter · Model Town Hub',
    avatar: '',
  },
  {
    quote:
      'I deliver on my motorbike after evening classes at UET Lahore. Doing two food rescues a night takes less than an hour and warms dozens of homes.',
    name: 'Hamza Malik',
    role: 'Volunteer Rescuer, UET Lahore',
    badge: 'Volunteer Rider · Illustrative',
    hub: 'Verified Rider · Mughalpura & Walled City Hub',
    avatar: '',
  },
];

const HOW_STEPS = [
  {
    id: 'step-1',
    num: '1',
    title: '1. Post surplus',
    desc: 'Donors snap a photo, enter quantity, and set a safe consumption window. Wedding mode schedules bulk late-night pickups.',
    image: '/assets/heritage/how-step-1.webp?v=2',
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
    image: '/assets/heritage/how-step-2.webp?v=2',
    alt: 'Handshake match linked to a verified Lahore shelter house',
    floatTitle: 'Alert:',
    floatSub: '120 Servings · Claimed by Shelter #14',
    badge: 'Instant notification · Verified shelters',
  },
  {
    id: 'step-3',
    num: '3',
    title: '3. Volunteer rescue',
    desc: 'Local riders accept the dispatch chit, stream live GPS coordinates, and verify handover via 4-digit secure OTP.',
    image: '/assets/heritage/how-step-3.webp?v=2',
    alt: 'Volunteer delivery rider passing Lahore Fort with insulated thermal food box',
    floatTitle: 'OTP: 4821',
    floatSub: 'Verified handover',
    badge: '45 min avg. rescue · Live GPS tracking',
  },
];

const ECOSYSTEM_PILLARS = [
  { Icon: ShamianaIcon, title: 'Banquet & Wedding Halls', sub: 'Pre-scheduled late-night pickups' },
  { Icon: BakeryLoafIcon, title: 'Bakeries & Cafes', sub: 'End-of-day fresh bread & pastries' },
  { Icon: ShelterHomeIcon, title: 'Verified NGO Shelters', sub: 'Registered relief homes' },
  { Icon: ThermalRiderIcon, title: 'Neighborhood Riders', sub: 'Insulated thermal bag dispatch' },
];

const ROLE_PATHWAYS = [
  {
    Icon: Utensils,
    badge: 'Kitchens & Hosts',
    title: 'Donate Surplus Food',
    desc: 'Restaurants, caterers, and households list surplus trays in under 60 seconds with ESG impact PDFs.',
    points: ['30-second batch posting', 'Wedding Mode scheduling', 'Smart shelter split matching'],
    image: '/assets/heritage/role-donor.webp?v=2',
    alt: 'Chef checking phone beside copper handis and surplus trays in Lahore kitchen',
    to: '/donor/post-food',
    cta: 'Post surplus food',
    primary: true,
  },
  {
    Icon: ShieldCheck,
    badge: 'Shelters & NGOs',
    title: 'Claim Verified Meals',
    desc: 'Orphanages, community kitchens, and welfare trusts browse live availability and reserve exact portions.',
    points: ['Zero cost to verified NGOs', '4-digit OTP handover chit', 'Temperature check proof'],
    image: '/assets/heritage/role-shelter.webp?v=2',
    alt: 'Volunteers serving warm meals to community members in a Lahore sandstone courtyard',
    to: '/receiver/feed',
    cta: 'Browse live feed',
    showVerifiedStamp: true,
  },
  {
    Icon: Bike,
    badge: 'Community Riders',
    title: 'Deliver Rescue Routes',
    desc: 'Students and local volunteers accept nearby pickup-to-shelter missions with live GPS sharing.',
    points: ['Night-shift dispatch view', 'Short 2–5 km Lahore hops', 'Verified rescue milestones'],
    image: '/assets/heritage/role-rider.webp?v=2',
    alt: 'Volunteer cyclist delivering food with insulated box toward Lahore Fort',
    to: '/volunteer/tasks',
    cta: 'View rescue tasks',
  },
];

export default function HomePage() {
  usePageMeta({
    title: 'SharePlate - Good food deserves a plate, not a bin',
    description:
      'SharePlate connects restaurants, wedding halls, and households across Lahore with surplus food to local NGOs, shelters, and volunteer food rescue heroes.',
    canonicalPath: '/',
  });
  useScrollReveal();
  const { currentUser } = useAuth();
  const { donations, impact, impactLoaded, loading: donationsLoading } = useDonations();
  const { t } = useLanguage();
  const { toast } = useToast();
  const availableDonations = donations.filter(
    (d) => d.status === 'available' || d.status === 'partially_claimed'
  );

  const surplusTrackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateSurplusScrollState = () => {
    const el = surplusTrackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateSurplusScrollState();
    const el = surplusTrackRef.current;
    if (!el) return;
    const onResize = () => updateSurplusScrollState();
    window.addEventListener('resize', onResize);
    el.addEventListener('scroll', updateSurplusScrollState, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      el.removeEventListener('scroll', updateSurplusScrollState);
    };
  }, [availableDonations.length, donationsLoading]);

  const scrollSurplus = (direction) => {
    const el = surplusTrackRef.current;
    if (!el) return;
    const card = el.querySelector('.sp-hd-card');
    const step = card ? card.getBoundingClientRect().width + 20 : Math.max(280, el.clientWidth * 0.75);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const [communityStories, setCommunityStories] = useState([]);
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [storyQuote, setStoryQuote] = useState('');
  const [storyRole, setStoryRole] = useState('');
  const [storyArea, setStoryArea] = useState('');
  const [submittingStory, setSubmittingStory] = useState(false);

  useEffect(() => {
    let active = true;
    storiesApi
      .list()
      .then((res) => {
        if (active && Array.isArray(res?.stories)) {
          setCommunityStories(res.stories);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (storyModalOpen && currentUser && !storyRole) {
      setStoryRole(currentUser.organization || currentUser.orgName || '');
    }
  }, [storyModalOpen, currentUser, storyRole]);

  const mappedCommunityStories = communityStories.map((s) => ({
    id: s._id || s.id,
    authorId: s.authorId,
    quote: s.quote,
    name: s.authorName || 'Community Member',
    role: s.authorRole || 'SharePlate Member',
    badge: s.verified ? 'Verified Member · Community Story' : 'Community Story',
    hub: s.areaName || 'Lahore',
    avatar: s.avatar || '',
    isCommunity: true,
  }));

  const allStories = [...mappedCommunityStories, ...TESTIMONIALS];

  const [slideIdx, setSlideIdx] = useState(0);
  const [counts, setCounts] = useState({
    mealsSaved: 0,
    kgDiverted: 0,
    activeDonors: 0,
    partnerNGOs: 0,
  });
  const impactRef = useRef(null);
  const inViewRef = useRef(false);
  const animatedSigRef = useRef('');

  useEffect(() => {
    if (slideIdx >= allStories.length) {
      setSlideIdx(0);
    }
  }, [allStories.length, slideIdx]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setSlideIdx((prev) => (prev + 1) % allStories.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [allStories.length]);

  const handleOpenStoryModal = () => {
    setStoryRole(currentUser?.organization || currentUser?.orgName || '');
    setStoryModalOpen(true);
  };

  const handleSubmitStory = async (e) => {
    e.preventDefault();
    const trimmed = storyQuote.trim();
    if (trimmed.length < 15) {
      toast('Please write at least 15 characters for your story.', 'warning', 3000);
      return;
    }
    setSubmittingStory(true);
    try {
      const res = await storiesApi.create({
        quote: trimmed,
        roleLabel: storyRole.trim() || undefined,
        areaName: storyArea.trim() || undefined,
      });
      if (res?.story) {
        setCommunityStories((prev) => [res.story, ...prev]);
        setSlideIdx(0);
      }
      setStoryQuote('');
      setStoryArea('');
      setStoryModalOpen(false);
      toast('Your story of hope is now live!', 'success', 4000);
    } catch (err) {
      toast(err?.response?.data?.message || 'Could not post your story right now.', 'danger', 3500);
    } finally {
      setSubmittingStory(false);
    }
  };

  const handleDeleteStory = async (storyId) => {
    if (!storyId) return;
    if (!window.confirm('Delete your story of hope?')) return;
    try {
      await storiesApi.remove(storyId);
      setCommunityStories((prev) => prev.filter((s) => (s._id || s.id) !== storyId));
      toast('Story deleted.', 'info', 2500);
    } catch (err) {
      toast(err?.response?.data?.message || 'Could not delete story.', 'danger', 3000);
    }
  };

  useEffect(() => {
    const el = impactRef.current;
    if (!el) return undefined;

    const targets = {
      mealsSaved: impact.mealsSaved ?? 0,
      kgDiverted: impact.kgDiverted ?? 0,
      activeDonors: impact.activeDonors ?? 0,
      partnerNGOs: impact.partnerNGOs ?? 0,
    };
    const sig = `${targets.mealsSaved}:${targets.kgDiverted}:${targets.activeDonors}:${targets.partnerNGOs}`;
    let rafId = null;

    const animate = () => {
      if (animatedSigRef.current === sig) return;
      animatedSigRef.current = sig;
      const duration = 1200;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCounts({
          mealsSaved: Math.round(eased * targets.mealsSaved),
          kgDiverted: Math.round(eased * targets.kgDiverted),
          activeDonors: Math.round(eased * targets.activeDonors),
          partnerNGOs: Math.round(eased * targets.partnerNGOs),
        });
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        }
      };

      rafId = requestAnimationFrame(step);
    };

    if (inViewRef.current) {
      animate();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          inViewRef.current = true;
          animate();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [impact]);

  return (
    <PublicLayout>
      {/* 1. Warm Sandstone Editorial Heritage Split Hero */}
      <section className="sp-editorial-hero sp-lantern-focal" aria-labelledby="hero-heading">
        <HeritageBackdrop showSpandrels={false} showBotanical showMonuments />

        <div className="container">
          <div className="sp-editorial-hero-grid">
            {/* Left Column: Open-Canvas Typography, CTAs, Impact + Mini Map Card */}
            <div>
              <h1 id="hero-heading" className="sp-editorial-h1">
                {t('hero.title', 'Good food deserves a plate, not a bin.')}
              </h1>

              <div className="sp-editorial-ctas">
                <HeritageButton
                  to="/donor/post-food"
                  variant="primary"
                  size="lg"
                  appearance="hero"
                  icon={<DonatePlateIcon size={26} />}
                  flourish
                >
                  {t('hero.donate', 'Donate food')}
                </HeritageButton>
                <HeritageButton
                  to="/feed"
                  variant="outline"
                  size="lg"
                  appearance="hero"
                  icon={<FindRosetteIcon size={22} />}
                  flourish
                >
                  {t('hero.find', 'Find food')}
                </HeritageButton>
              </div>
            </div>

            {/* Right Column: Layered Biryani Medallion + Active Dispatch + Map */}
            <div className="sp-hero-visual-stage">
              <div className="sp-plate-medallion">
                <div aria-hidden="true">
                  <KashiMedallionRing />
                </div>
                <img
                  src={HERO_PLATE_IMAGE}
                  alt="Authentic Pakistani chicken dum biryani served with naan and raita"
                  width="385"
                  height="385"
                  fetchPriority="high"
                />
              </div>

              <div className="sp-dispatch-board">
                <div className="sp-dispatch-board-head">
                  <span>Active dispatch &middot; {availableDonations.length} live now</span>
                  <span>{availableDonations.length} active</span>
                </div>

                {(availableDonations.length > 0 ? availableDonations.slice(0, 2) : []).map((item, idx) => {
                  const cd = formatCountdown(item.safeUntil);
                  const area = item.areaName || 'Lahore';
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
                        decoding="async"
                      />
                      <div className="sp-dispatch-info">
                        <div className="sp-dispatch-title">{item.title}</div>
                        <div className="sp-dispatch-sub">
                          {area}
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
          <div className="sp-surplus-header" data-reveal="">
            <div>
              <h2 id="strip-heading" className="sp-surplus-title">
                Surplus available right now
              </h2>
              <div className="sp-surplus-meta-row">
                <span>Real-time surplus food feed across Lahore &middot; Safety Checked &middot; Handled with care</span>
                <span className="sp-live-badge">
                  <span className="sp-live-badge-dot" aria-hidden="true" />
                  LIVE
                </span>
              </div>
            </div>
            <div className="sp-surplus-header-actions">
              {availableDonations.length > 1 && (
                <div className="sp-surplus-nav-arrows" role="group" aria-label="Scroll surplus cards">
                  <button
                    type="button"
                    className="sp-story-arrow sp-story-arrow--sm"
                    onClick={() => scrollSurplus(-1)}
                    disabled={!canScrollLeft}
                    aria-label="Scroll surplus cards left"
                  >
                    <ArrowLeft size={16} strokeWidth={1.85} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="sp-story-arrow sp-story-arrow--sm"
                    onClick={() => scrollSurplus(1)}
                    disabled={!canScrollRight}
                    aria-label="Scroll surplus cards right"
                  >
                    <ArrowRight size={16} strokeWidth={1.85} aria-hidden="true" />
                  </button>
                </div>
              )}
              <HeritageButton to="/feed" variant="outline" size="sm">
                View All Feed &rarr;
              </HeritageButton>
            </div>
          </div>

          <div className="sp-surplus-carousel">
            <div
              ref={surplusTrackRef}
              className="sp-surplus-grid sp-surplus-grid--swipe"
              role="region"
              aria-label="Available Surplus Food"
            >
            {donationsLoading && availableDonations.length === 0 ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="sp-surplus-skeleton" aria-hidden="true" />
              ))
            ) : availableDonations.length === 0 ? (
              <div className="sp-surplus-empty">
                {['tl', 'tr', 'bl', 'br'].map((corner) => (
                  <MiniArchCorner key={corner} className="sp-surplus-empty-corner" corner={corner} />
                ))}
                <div className="sp-surplus-empty-icon" aria-hidden="true">
                  <Utensils size={24} strokeWidth={1.7} />
                </div>
                <h3 className="sp-surplus-empty-title">
                  No surplus food posted right now
                </h3>
                <p className="sp-surplus-empty-desc">
                  Fresh listings from Lahore kitchens, bakeries, and event halls appear here live as soon as they are shared.
                </p>
                <div className="sp-surplus-empty-actions">
                  <HeritageButton to="/donor/post-food" variant="primary" size="sm">
                    Post surplus food
                  </HeritageButton>
                  <HeritageButton to="/signup?role=receiver" variant="outline" size="sm">
                    Get shelter alerts
                  </HeritageButton>
                </div>
              </div>
            ) : (
              availableDonations.map((item) => {
                const claimTo = !currentUser
                  ? `/login?redirect=${encodeURIComponent(`/receiver/feed?highlight=${item.id}`)}`
                  : currentUser.role === 'donor' && currentUser.backendRole !== 'admin'
                    ? `/donations/${item.id}`
                    : `/receiver/feed?highlight=${item.id}`;
                return (
                  <HeritageDonationCard
                    key={item.id}
                    item={item}
                    claimTo={claimTo}
                  />
                );
              })
            )}
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <JaliDivider />
      </div>

      {/* 4. How SharePlate Works — Illustrated 3-Step Heritage Pipeline */}
      <section className="sp-how-section" aria-labelledby="how-heading">
        <div className="container">
          <div className="sp-how-header" data-reveal="">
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

          <div className="sp-how-timeline" aria-hidden="true" data-reveal="fade" data-delay="1">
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
          <div className="sp-how-header" data-reveal="">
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
                      <HeritageButton
                        to={item.to}
                        variant={item.primary ? 'primary' : 'outline'}
                        size="md"
                        fullWidth
                      >
                        {item.cta} &rarr;
                      </HeritageButton>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Impact Counter Band — Terracotta Heritage with Golden Cartouches */}
      <section
        id="impact-section"
        ref={impactRef}
        className="sp-impact-terracotta"
        aria-labelledby="impact-heading"
      >
        <div className="sp-impact-frieze sp-impact-frieze--top" aria-hidden="true" />
        <div className="sp-impact-frieze sp-impact-frieze--bottom" aria-hidden="true" />
        <div className="sp-impact-frieze-v sp-impact-frieze-v--start" aria-hidden="true" />
        <div className="sp-impact-frieze-v sp-impact-frieze-v--end" aria-hidden="true" />
        <span className="sp-impact-corner-cap sp-impact-corner-cap--tl" aria-hidden="true" />
        <span className="sp-impact-corner-cap sp-impact-corner-cap--tr" aria-hidden="true" />
        <span className="sp-impact-corner-cap sp-impact-corner-cap--bl" aria-hidden="true" />
        <span className="sp-impact-corner-cap sp-impact-corner-cap--br" aria-hidden="true" />

        <div className="container sp-impact-content">
          <div className="sp-impact-header" data-reveal="">
            <h2 id="impact-heading" className="sp-impact-title">
              Measurable community impact
            </h2>
            <p className="sp-impact-subtitle">
              Every rescue across Lahore saves nutritious meals and prevents harmful landfill methane emissions.
            </p>
          </div>

          <div className="sp-impact-cartouche-grid">
            <ImpactCartouche
              value={impactLoaded ? counts.mealsSaved.toLocaleString() : '—'}
              label="Warm meals shared"
              leftIcon={<ImpactBowlIcon size={18} />}
              rightIcon={<ImpactWheatIcon size={18} />}
            />
            <ImpactCartouche
              value={impactLoaded ? `${counts.kgDiverted.toLocaleString()} kg` : '—'}
              label="Surplus food diverted"
              leftIcon={<ImpactWeightIcon size={18} />}
              rightIcon={<ImpactScalesIcon size={18} />}
            />
            <ImpactCartouche
              value={impactLoaded ? counts.activeDonors.toLocaleString() : '—'}
              label="Active donor kitchens"
              leftIcon={<ImpactBuildingIcon size={18} />}
              rightIcon={<ImpactCounterIcon size={18} />}
            />
            <ImpactCartouche
              value={impactLoaded ? counts.partnerNGOs.toLocaleString() : '—'}
              label="Verified NGOs & riders"
              leftIcon={<ImpactArchwayIcon size={18} />}
              rightIcon={<Handshake size={16} strokeWidth={1.6} color="#F2C97D" />}
            />
          </div>
        </div>
      </section>

      {/* 7. Safety & Dignity Assurance */}
      <section className="sp-safety-bricks" aria-labelledby="safety-heading">
        <div className="container">
          <div className="sp-safety-heritage-grid" data-reveal="">
            <div className="sp-safety-copy-col">
              <h2 id="safety-heading" className="sp-safety-title">
                Every handover is verified for freshness
              </h2>
              <p className="sp-safety-subtitle">
                Thermal-window rules, sealed packaging checks, temperature logging, and 4-digit OTP confirmation ensure shelters receive food with confidence.
              </p>
              <div className="sp-safety-actions">
                <span className="sp-safety-btn-wrap">
                  <Link to="/how-it-works" className="sp-safety-protocol-pill">
                    <FileText size={15} strokeWidth={1.85} aria-hidden="true" />
                    <span>Read safety protocol</span>
                  </Link>
                  <SafetyApprovalStamp className="sp-safety-approval-stamp" />
                </span>
              </div>
            </div>

            <div className="sp-safety-card-ornate">
              {['tl', 'tr', 'bl', 'br'].map((corner) => (
                <MiniArchCorner key={corner} className="sp-safety-corner" corner={corner} />
              ))}

              <div className="sp-safety-item">
                <span className="sp-safety-circle-icon" aria-hidden="true">
                  <Thermometer size={19} strokeWidth={1.9} />
                </span>
                <div>
                  <strong>Two-hour thermal window</strong>
                  <div className="sp-safety-item-desc">
                    Listings automatically highlight urgency and log arrival temperatures.
                  </div>
                </div>
              </div>

              <div className="sp-safety-item">
                <span className="sp-safety-circle-icon" aria-hidden="true">
                  <Handshake size={19} strokeWidth={1.9} />
                </span>
                <div>
                  <strong>OTP-verified chain of custody</strong>
                  <div className="sp-safety-item-desc">
                    Donors, riders, and shelters confirm every handover with a 4-digit code.
                  </div>
                </div>
              </div>

              <div className="sp-safety-item">
                <span className="sp-safety-circle-icon" aria-hidden="true">
                  <MapPin size={19} strokeWidth={1.9} />
                </span>
                <div>
                  <strong>Privacy-first neighborhood mapping</strong>
                  <div className="sp-safety-item-desc">
                    Public analytics aggregate by Lahore neighborhood only.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <JaliDivider />
      </div>

      {/* 8. Stories of Hope — Ornate Heritage Testimonial Carousel */}
      <section className="sp-stories-section" aria-labelledby="stories-heading">
        <div className="sp-stories-bg-deco" aria-hidden="true">
          <img
            src="/assets/heritage/lahore-fort.png"
            alt=""
            className="sp-stories-monument"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="container">
          <div className="sp-stories-header" data-reveal="">
            <h2 id="stories-heading" className="sp-how-title">
              Stories of hope
            </h2>
            <p className="sp-how-subtitle">
              Real community stories and pilot examples showing how donors, shelters, and riders collaborate across Lahore.
            </p>
            <div style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'center' }}>
              {currentUser ? (
                <HeritageButton
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={<PenLine size={15} strokeWidth={1.85} />}
                  onClick={handleOpenStoryModal}
                >
                  Share your story
                </HeritageButton>
              ) : (
                <HeritageButton
                  to="/login?redirect=%2F%23stories-heading"
                  variant="outline"
                  size="sm"
                  icon={<PenLine size={15} strokeWidth={1.85} />}
                >
                  Sign in to share your story
                </HeritageButton>
              )}
            </div>
          </div>

          <div className="sp-stories-carousel-shell" data-reveal="media" data-delay="1">
            <button
              type="button"
              className="sp-story-arrow sp-story-arrow--prev"
              aria-label="Previous Testimonial"
              onClick={() => setSlideIdx((prev) => (prev - 1 + allStories.length) % allStories.length)}
            >
              <ArrowLeft size={16} strokeWidth={1.85} />
            </button>

            <div className="sp-story-card">
              {['tl', 'tr', 'bl', 'br'].map((corner) => (
                <MiniArchCorner key={corner} className="sp-story-corner" corner={corner} />
              ))}

              <div className="sp-story-viewport">
                <div
                  className="sp-story-track"
                  style={{ transform: `translateX(-${slideIdx * 100}%)` }}
                >
                  {allStories.map((tItem) => {
                    const currentUserId = String(currentUser?.id || currentUser?._id || '');
                    const canDelete =
                      tItem.isCommunity &&
                      currentUser &&
                      (currentUser.role === 'admin' ||
                        currentUser.backendRole === 'admin' ||
                        (currentUserId && String(tItem.authorId) === currentUserId));
                    return (
                      <div key={tItem.id || tItem.name} className="sp-story-slide">
                        <div className="sp-story-quote-wrap">
                          <span className="sp-story-quotemark sp-story-quotemark--open" aria-hidden="true">
                            &ldquo;
                          </span>
                          <p className="sp-story-quote">
                            &ldquo;{tItem.quote}&rdquo;
                          </p>
                          <span className="sp-story-quotemark sp-story-quotemark--close" aria-hidden="true">
                            &rdquo;
                          </span>
                        </div>

                        <div className="sp-story-author">
                          <div className="sp-story-avatar-ring">
                            <Avatar src={tItem.avatar} name={tItem.name} size="lg" />
                          </div>
                          <div className="sp-story-author-info">
                            <strong className="sp-story-name">{tItem.name}</strong>
                            <span className="sp-story-role">{tItem.role}</span>
                            <span className="sp-story-milestone-pill">
                              <ShieldCheck size={12} strokeWidth={2} aria-hidden="true" />
                              {tItem.badge}
                            </span>
                            <span className="sp-story-hub">
                              <CheckCircle2 size={12} strokeWidth={2} aria-hidden="true" />
                              {tItem.hub}
                            </span>
                            {canDelete && (
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => handleDeleteStory(tItem.id)}
                                style={{
                                  marginTop: '6px',
                                  alignSelf: 'flex-start',
                                  color: 'var(--color-danger, #b91c1c)',
                                  padding: '3px 10px',
                                  fontSize: '12px',
                                }}
                              >
                                <Trash2 size={12} strokeWidth={1.8} />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="sp-story-arrow sp-story-arrow--next"
              aria-label="Next Testimonial"
              onClick={() => setSlideIdx((prev) => (prev + 1) % allStories.length)}
            >
              <ArrowRight size={16} strokeWidth={1.85} />
            </button>
          </div>

          <div className="sp-story-dots-wrap">
            <div className="sp-story-dots" role="tablist" aria-label="Testimonial slides">
              {allStories.map((tItem, idx) => (
                <button
                  key={tItem.id || tItem.name}
                  type="button"
                  role="tab"
                  className={`sp-story-dot${slideIdx === idx ? ' active' : ''}`}
                  aria-label={`Show testimonial ${idx + 1}`}
                  aria-selected={slideIdx === idx}
                  aria-current={slideIdx === idx ? 'true' : undefined}
                  onClick={() => setSlideIdx(idx)}
                />
              ))}
            </div>
            <div className="sp-story-counter tabular-nums">
              {slideIdx + 1} of {allStories.length} stories
            </div>
          </div>
        </div>
      </section>

      {/* 9. Map Preview & CTA */}
      <section className="section-wrapper sp-sunken-band" aria-labelledby="map-preview-heading">
        <div className="container">
          <div className="sp-how-header" data-reveal="">
            <h2 id="map-preview-heading" className="sp-how-title">
              Active food pins near you
            </h2>
            <p className="sp-how-subtitle">
              Real-time rescue locations across Gulberg, Model Town, DHA, and the Walled City.
            </p>
          </div>

          <div className="sp-lantern-focal">
            <MapView isMini zoom={12} height="360px" showControls={false} />
          </div>
          <div className="sp-center-actions sp-mt-md">
            <HeritageButton
              to="/receiver/map"
              variant="primary"
              size="md"
              icon={<Map size={16} strokeWidth={1.7} />}
            >
              Open map
            </HeritageButton>
            <HeritageButton to="/flow-map" variant="outline" size="md">
              Food flow map
            </HeritageButton>
          </div>
        </div>
      </section>

      {/* 10. Final CTA — Join the Lahore Food Rescue Movement */}
      <section className="sp-final-cta-section" aria-labelledby="final-cta-heading">
        <div className="container sp-final-cta-inner">
          <div className="sp-final-divider" aria-hidden="true">
            <span className="sp-final-divider-line sp-final-divider-line--start" />
            <FloralRosette size={28} className="sp-final-divider-rosette" />
            <span className="sp-final-divider-line sp-final-divider-line--end" />
          </div>

          <div className="sp-final-eyebrow">
            <svg width="16" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
              <path d="M16 7 C11 2 6 2 3 6 C2 8 4 11 7 10 C9 9 8 6 5 7" stroke="#A65E38" strokeWidth="1" strokeLinecap="round" />
            </svg>
            <span>Join the Lahore food rescue movement</span>
            <svg width="16" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true" style={{ transform: 'scaleX(-1)' }}>
              <path d="M16 7 C11 2 6 2 3 6 C2 8 4 11 7 10 C9 9 8 6 5 7" stroke="#A65E38" strokeWidth="1" strokeLinecap="round" />
            </svg>
          </div>

          <h2 id="final-cta-heading" className="sp-final-cta-title">
            Ready to rescue your first meal?
          </h2>
          <p className="sp-final-cta-sub">
            Join restaurants, wedding halls, bakeries, shelters, and volunteer riders across Lahore.
            <br />
            Let&apos;s share Lahore&apos;s hospitality with dignity.
          </p>

          <div className="sp-final-cta-actions">
            <HeritageButton
              to="/login"
              variant="primary"
              size="sm"
              icon={<Utensils size={14} strokeWidth={1.85} />}
              className="sp-final-btn-started"
            >
              Get started
            </HeritageButton>
            <Link to="/signup" className="sp-final-pill sp-final-pill--primary">
              <User size={14} strokeWidth={1.9} aria-hidden="true" />
              <span>Create account</span>
            </Link>
            <Link to="/impact" className="sp-final-pill sp-final-pill--outline">
              <HeartHandshake size={14} strokeWidth={1.9} aria-hidden="true" />
              <span>Explore live impact</span>
            </Link>
          </div>
        </div>
      </section>
      {storyModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="modal-backdrop open"
            role="dialog"
            aria-modal="true"
            aria-labelledby="post-story-title"
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.58)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1850,
              padding: 'var(--space-md)',
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setStoryModalOpen(false);
            }}
          >
            <div
              style={{
                background: 'var(--color-surface, #ffffff)',
                borderRadius: '18px',
                border: '1px solid var(--color-border, #e2d9c8)',
                width: '100%',
                maxWidth: '520px',
                overflow: 'hidden',
                boxShadow: '0 24px 64px rgba(11, 59, 46, 0.22)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1rem 1.25rem',
                  borderBottom: '1px solid var(--color-border, #e2d9c8)',
                  background: '#fbf9f5',
                }}
              >
                <h2 id="post-story-title" style={{ margin: 0, fontSize: '1.1rem', color: '#0b3b2e' }}>
                  Share a Story of Hope
                </h2>
                <button
                  type="button"
                  className="btn-icon"
                  onClick={() => setStoryModalOpen(false)}
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSubmitStory} style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="story-quote-input">
                    Your story
                  </label>
                  <textarea
                    id="story-quote-input"
                    className="form-control"
                    rows={4}
                    maxLength={500}
                    minLength={15}
                    required
                    placeholder="Share how SharePlate helped you rescue food, feed neighbors, or support a shelter…"
                    value={storyQuote}
                    onChange={(e) => setStoryQuote(e.target.value)}
                  />
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'right', marginTop: '4px' }}>
                    {storyQuote.length}/500
                  </div>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="story-role-input">
                    Role or organization (optional)
                  </label>
                  <input
                    id="story-role-input"
                    type="text"
                    className="form-control"
                    maxLength={80}
                    placeholder="e.g. Volunteer Rider, Kitchen Manager, Shelter Lead"
                    value={storyRole}
                    onChange={(e) => setStoryRole(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="story-area-input">
                    Neighborhood / Hub (optional)
                  </label>
                  <input
                    id="story-area-input"
                    type="text"
                    className="form-control"
                    maxLength={80}
                    placeholder="e.g. Gulberg III, Lahore"
                    value={storyArea}
                    onChange={(e) => setStoryArea(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setStoryModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={submittingStory || storyQuote.trim().length < 15}
                  >
                    {submittingStory ? 'Posting…' : 'Post Story of Hope'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </PublicLayout>
  );
}

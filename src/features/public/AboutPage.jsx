import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bike,
  Building2,
  CalendarClock,
  Check,
  Clock,
  FileCheck2,
  Globe,
  Handshake,
  HeartHandshake,
  Leaf,
  Mail,
  MapPin,
  Scale,
  ShieldCheck,
  Sparkles,
  Store,
  Thermometer,
  Users,
  Utensils,
  Zap,
} from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import {
  Button,
  Card,
  Field,
  Input,
  SectionHeader,
  Stat,
  StatGrid,
  StatusPill,
  Textarea,
} from '@/shared/components/ui';
import { JaliDivider } from '@/shared/components/heritage';

const PILLARS = [
  {
    icon: HeartHandshake,
    title: 'Radical dignity',
    body: 'Surplus food is freshly prepared cuisine, never leftovers. Every family and shelter receives meals sealed, labeled, and presented with the same care you would offer a guest at your own table.',
  },
  {
    icon: Zap,
    title: 'Fast local logistics',
    body: 'Traditional charities often need 24 to 48 hours to mobilize a single pickup. Our hyper-local micro-dispatch pairs untouched surplus meals with nearby shelters and volunteer riders within minutes.',
  },
  {
    icon: Globe,
    title: 'Zero organic waste',
    body: 'When cooked food breaks down in open landfills, it releases methane—a greenhouse gas far more potent than carbon dioxide. Rescuing edible meals is one of the fastest, highest-impact climate actions a city can take.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified safety & trust',
    body: 'Every kitchen logs preparation time and thermal hold status, every shelter is vetted before claiming, and every handover closes with a 4-digit OTP confirmation so accountability is built into every step.',
  },
  {
    icon: FileCheck2,
    title: 'Radical transparency',
    body: 'From live meal counters to downloadable PDF impact certificates, donors and partner NGOs can trace every kilogram diverted and every portion delivered without guesswork.',
  },
  {
    icon: Sparkles,
    title: 'Built for Lahore’s culture',
    body: 'Mehmaan-nawazi is part of who we are. SharePlate honors Lahore’s tradition of generous hospitality by making sure the abundance of shaadis, dastarkhwans, and neighborhood kitchens reaches every corner of the city.',
  },
];

const ECOSYSTEM_ROLES = [
  {
    icon: Store,
    badge: 'Donors',
    title: 'Restaurants, bakeries & banquet halls',
    body: 'Kitchen staff post untouched surplus in under 30 seconds with photos, portion counts, and allergen tags. Event hosts can use Wedding Mode to pre-schedule late-night pickups days before the ceremony.',
    points: [
      'Instant broadcast to verified nearby shelters',
      'Scheduled recurring bakery and café pickups',
      'Automated PDF certificates documenting CO2e saved',
    ],
  },
  {
    icon: Building2,
    badge: 'Receivers',
    title: 'NGOs, orphanages & community pantries',
    body: 'Registered shelters browse live surplus listings matched to their capacity and dietary needs. SharePlate is 100% free for charitable receivers, with zero platform fees or subscription walls.',
    points: [
      'Real-time alerts when fresh batches go live',
      'Fair distribution matching to avoid over-claiming',
      '4-digit OTP handover verification on arrival',
    ],
  },
  {
    icon: Bike,
    badge: 'Volunteers',
    title: 'Neighborhood rescue riders & walkers',
    body: 'Vetted community members accept nearby rescue routes that fit their schedule—whether carrying two home-cooked boxes on foot or moving insulated catering trays across town by bike.',
    points: [
      'Live geospatial routing from kitchen to shelter',
      'Sanitized thermal transport protocols',
      'Community impact badges and leaderboard recognition',
    ],
  },
  {
    icon: Users,
    badge: 'Stewards',
    title: 'Safety auditors & local coordinators',
    body: 'Our operations team verifies new partner shelters, reviews food-safety compliance reports, coordinates high-volume wedding season dispatches, and keeps neighborhood hubs running smoothly.',
    points: [
      'Continuous verification of donor and NGO accounts',
      'Rapid escalation for temperature or packaging concerns',
      'Monthly impact audits across Lahore districts',
    ],
  },
];

const MILESTONES = [
  {
    phase: 'Phase 01',
    title: 'The neighborhood spark',
    date: 'Early Beginnings',
    body: 'SharePlate began as a grassroots coordination sheet linking a handful of Gulberg restaurants and bakeries with nearby shelter homes. We quickly saw that donors wanted to give—they simply lacked a fast, reliable way to know who needed food right now.',
  },
  {
    phase: 'Phase 02',
    title: 'Real-time dispatch & OTP trust',
    date: 'Platform Launch',
    body: 'To replace fragile phone chains and missed pickups, we built a live web app backed by geospatial matching, instant notifications, and 4-digit OTP verification so every donor knows their food arrived safely.',
  },
  {
    phase: 'Phase 03',
    title: 'Wedding Mode & late-night rescues',
    date: 'Peak Season Growth',
    body: 'Lahore’s banquet halls generate massive waves of untouched surplus after midnight. Introducing Wedding Mode allowed hosts and caterers to reserve insulated volunteer teams ahead of time—turning late-night leftovers into warm breakfasts and community dinners.',
  },
  {
    phase: 'Phase 04',
    title: 'Citywide corridors & impact data',
    date: 'Today & Beyond',
    body: 'With active corridors spanning from the Walled City to DHA and Bahria Town, SharePlate now tracks live landfill diversion, CO2e savings, and food-flow heatmaps—helping businesses, universities, and civic partners measure their generosity.',
  },
];

const SERVICE_ZONES = [
  {
    area: 'Gulberg & MM Alam Road',
    detail: 'High-density café, restaurant, and corporate dining corridor with rapid evening rescues.',
  },
  {
    area: 'DHA & Cantonment',
    detail: 'Banquet halls, bakeries, and residential households supporting scheduled late-night pickups.',
  },
  {
    area: 'Johar Town',
    detail: 'University hostels, eateries, and student volunteer chapters leading short-range deliveries.',
  },
  {
    area: 'Model Town',
    detail: 'Family kitchens, catering services, and neighborhood dastarkhwan hubs.',
  },
  {
    area: 'Mall Road & Anarkali',
    detail: 'Historic commercial kitchens connected closely with central city shelters and hospitals.',
  },
  {
    area: 'Walled City & Fort Road',
    detail: 'Traditional food streets partnering on daily surplus bread, rice, and cooked-meal rescues.',
  },
  {
    area: 'Bahria Town',
    detail: 'Growing community marquee and bakery network paired with southern Lahore welfare homes.',
  },
];

const COMMITMENTS = [
  {
    icon: Thermometer,
    title: 'Strict two-hour thermal discipline',
    body: 'Hot meals must remain above 60°C or be chilled promptly below 5°C. Any dish outside safe time or temperature windows is never listed on the platform.',
  },
  {
    icon: Check,
    title: 'Allergen & dietary clarity',
    body: 'Every listing encourages clear notes for nuts, dairy, gluten, vegetarian, and meat-based dishes so shelters can serve children, elders, and guests safely.',
  },
  {
    icon: CalendarClock,
    title: 'Reliable pickup commitments',
    body: 'Once a shelter claims a donation and a rider accepts the dispatch, live countdowns and in-app chat keep everyone aligned until handover.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero cost, zero stigma',
    body: 'We do not sell surplus food and we never charge charitable organizations. SharePlate exists solely to move abundance where it is needed most.',
  },
];

const COMMUNITY_LEADS = [
  {
    name: 'Zainab Siddiqui',
    role: 'Operations & Food Safety Lead',
    org: 'SharePlate Operations',
    bio: 'Oversees partner verification, dispatch reliability, and food-safety auditing standards across active Lahore zones.',
  },
  {
    name: 'Chef Usman Tariq',
    role: 'Lead Hospitality Partner',
    org: 'Nishat Banquet & Royal Hall',
    bio: 'Champions Wedding Mode best practices, hygienic tray sealing, and zero-waste kitchen workflows among peer caterers.',
  },
  {
    name: 'Fatima Begum & Team',
    role: 'Shelter Network Coordinator',
    org: 'Edhi Foundation Shelter Home Lahore',
    bio: 'Guides fair distribution capacity matching and ensures every incoming batch reaches families with warmth and dignity.',
  },
  {
    name: 'Hamza Malik',
    role: 'Volunteer Fleet Captain',
    org: 'Swift Wheels Lahore Rescue',
    bio: 'Trains neighborhood riders on insulated bag sanitation, route timing, and respectful community handovers.',
  },
];

export default function AboutPage() {
  usePageMeta({
    title: 'About SharePlate | Zero-Waste Food Rescue in Lahore',
    description:
      'Learn the story, mission, safety standards, Lahore neighborhood coverage, and community behind SharePlate—turning surplus meals into dignified nourishment.',
    canonicalPath: '/about',
  });
  const { impact } = useDonations();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', organization: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast('Thank you for reaching out. A coordinator will contact you within 24 hours.', 'success', 4000);
    setForm({ name: '', email: '', organization: '', message: '' });
  };

  return (
    <PublicLayout>
      {/* Hero Banner */}
      <section className="section-wrapper sp-surface-band">
        <div className="container sp-narrow-center">
          <div className="sp-mb-sm">
            <StatusPill status="available" label="Lahore’s community food rescue network" showDot={false} />
          </div>
          <h1 className="sp-section-title" style={{ marginBottom: '0.75rem' }}>
            Dignity in every morsel
          </h1>
          <p className="sp-muted-sm" style={{ maxWidth: '66ch', marginInline: 'auto', lineHeight: 1.7 }}>
            We believe hunger is not a food scarcity problem; it is a logistics and compassion problem. Every evening in Lahore, thousands of plates of freshly cooked biryani, karahi, naan, and bakery goods go untouched while shelters and daily-wage families nearby wonder where their next meal will come from. SharePlate bridges that gap with real-time software, neighborhood volunteers, and unwavering respect.
          </p>
          <div className="sp-center-actions sp-mt-md">
            <Link to="/signup">
              <Button variant="primary">Join the network</Button>
            </Link>
            <Link to="/how-it-works">
              <Button variant="outline">See how it works</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="section-wrapper">
        <div className="container">
          <div className="grid-cols-2" style={{ alignItems: 'start', gap: '2rem' }}>
            <div>
              <SectionHeader
                eyebrow="Our story"
                title="Why we built SharePlate"
                subtitle="Born from a simple observation across Lahore’s banquet halls, bakeries, and community shelters."
              />
              <div className="sp-stack-md">
                <p className="sp-muted-sm" style={{ lineHeight: 1.75 }}>
                  Across Pakistan, hospitality is deeply woven into everyday life. Hosts prepare generously for weddings, corporate dinners, family dastarkhwans, and religious gatherings. Bakeries bake fresh every morning to keep shelves full until closing. Restaurants prep for peak rush hours that cannot always be predicted down to the last table.
                </p>
                <p className="sp-muted-sm" style={{ lineHeight: 1.75 }}>
                  When those events wind down, untouched trays of wholesome food are often left behind—not because people do not care, but because connecting a busy kitchen manager with a shelter that has space, containers, and transport in under an hour is surprisingly hard. By morning, good food becomes landfill waste.
                </p>
                <p className="sp-muted-sm" style={{ lineHeight: 1.75 }}>
                  SharePlate was created to remove that friction completely. Instead of relying on frantic late-night phone calls or manual spreadsheets, donors post surplus in seconds, verified shelters claim exactly what they can serve, and local volunteer riders bridge the last mile before the food ever loses its warmth.
                </p>
              </div>
            </div>

            <Card padding="lg">
              <h3 className="sp-card-h3">What makes our model different</h3>
              <div className="sp-stack-sm sp-mt-md">
                <div className="sp-safety-row">
                  <Check size={16} strokeWidth={1.8} className="sp-safety-icon" aria-hidden="true" />
                  <div>
                    <strong>Hyper-local matching:</strong> Surplus is offered to nearby verified hubs first to cut transit time and preserve freshness.
                  </div>
                </div>
                <div className="sp-safety-row">
                  <Check size={16} strokeWidth={1.8} className="sp-safety-icon" aria-hidden="true" />
                  <div>
                    <strong>End-to-end accountability:</strong> Preparation timestamps, status updates, and 4-digit OTP confirmations protect both donor and receiver.
                  </div>
                </div>
                <div className="sp-safety-row">
                  <Check size={16} strokeWidth={1.8} className="sp-safety-icon" aria-hidden="true" />
                  <div>
                    <strong>Designed for real events:</strong> Wedding Mode pre-schedules pickups days in advance so midnight rescues never feel chaotic.
                  </div>
                </div>
                <div className="sp-safety-row">
                  <Check size={16} strokeWidth={1.8} className="sp-safety-icon" aria-hidden="true" />
                  <div>
                    <strong>Measured climate impact:</strong> Every completed handover updates live meal, weight, and CO2e diversion records.
                  </div>
                </div>
                <div className="sp-safety-row">
                  <Check size={16} strokeWidth={1.8} className="sp-safety-icon" aria-hidden="true" />
                  <div>
                    <strong>Open to every scale:</strong> Whether a marquee donates 250 wedding portions or a household shares 3 clean boxes, the pipeline works the same.
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Live Impact Snapshot */}
      <section className="section-wrapper sp-sunken-band">
        <div className="container">
          <SectionHeader
            eyebrow="Measurable change"
            title="Our collective footprint"
            subtitle="Transparent, real-time figures showing what happens when a city shares instead of throwing away."
            align="center"
          />
          <StatGrid>
            <Stat
              icon={<Utensils size={20} strokeWidth={1.6} />}
              tone="haldi"
              value={(impact.mealsSaved || 0).toLocaleString()}
              label="Meals shared and eaten"
            />
            <Stat
              icon={<Scale size={20} strokeWidth={1.6} />}
              tone="green"
              value={`${(impact.kgDiverted || 0).toLocaleString()} kg`}
              label="Food diverted from landfill"
            />
            <Stat
              icon={<Leaf size={20} strokeWidth={1.6} />}
              tone="brick"
              value={`${(impact.co2SavedKg || (impact.kgDiverted || 0) * 2.5).toLocaleString()} kg`}
              label="CO2e emissions prevented"
            />
            <Stat
              icon={<Handshake size={20} strokeWidth={1.6} />}
              tone="indigo"
              value={`${impact.partnerNGOs || 0} NGOs`}
              label="Active partner shelters"
            />
          </StatGrid>
          <div className="sp-center-actions sp-mt-md">
            <Link to="/impact">
              <Button variant="outline">Explore live impact charts & CO2 calculator</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="section-wrapper">
        <div className="container">
          <SectionHeader
            eyebrow="Our values"
            title="Six principles guiding every rescue"
            subtitle="Technology is only the tool. These values decide how we design features, vet partners, and show up for neighbors."
            align="center"
          />
          <div className="grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, body }) => (
              <Card key={title} padding="lg">
                <div className="sp-primary-icon">
                  <Icon size={28} strokeWidth={1.6} aria-hidden="true" />
                </div>
                <h3 className="sp-card-h3">{title}</h3>
                <p className="sp-muted-sm" style={{ lineHeight: 1.65 }}>
                  {body}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <div className="container">
        <JaliDivider />
      </div>

      {/* Who We Serve / Ecosystem */}
      <section className="section-wrapper">
        <div className="container">
          <SectionHeader
            eyebrow="The ecosystem"
            title="Four roles, one shared table"
            subtitle="SharePlate works because kitchens, shelters, riders, and coordinators each have clear tools built around their reality."
          />
          <div className="grid-cols-2">
            {ECOSYSTEM_ROLES.map(({ icon: Icon, badge, title, body, points }) => (
              <Card key={title} padding="lg">
                <div className="flex-between sp-mb-sm">
                  <div className="sp-primary-icon" style={{ marginBottom: 0 }}>
                    <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <StatusPill status="delivered" label={badge} showDot={false} />
                </div>
                <h3 className="sp-card-h3">{title}</h3>
                <p className="sp-muted-sm sp-mb-sm" style={{ lineHeight: 1.65 }}>
                  {body}
                </p>
                <ul className="sp-check-list">
                  {points.map((point) => (
                    <li key={point}>
                      <Check size={14} strokeWidth={1.8} aria-hidden="true" /> {point}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Journey & Milestones */}
      <section className="section-wrapper sp-sunken-band">
        <div className="container">
          <SectionHeader
            eyebrow="Our journey"
            title="From a single kitchen list to a citywide network"
            subtitle="Every capability on SharePlate grew out of direct feedback from chefs, shelter staff, and volunteers on the ground."
            align="center"
          />
          <div className="grid-cols-2">
            {MILESTONES.map(({ phase, title, date, body }) => (
              <Card key={phase} padding="lg">
                <div className="flex-between sp-mb-xs">
                  <span className="sp-card-h3-primary" style={{ margin: 0 }}>{phase}</span>
                  <span className="sp-muted-xs">{date}</span>
                </div>
                <h3 className="sp-card-h3">{title}</h3>
                <p className="sp-muted-sm" style={{ lineHeight: 1.65 }}>
                  {body}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Where We Operate */}
      <section className="section-wrapper">
        <div className="container">
          <SectionHeader
            eyebrow="Neighborhood coverage"
            title="Rooted across Lahore"
            subtitle="Our geospatial dispatch connects donors and receivers inside overlapping local corridors so meals travel shorter distances."
          />
          <div className="grid-cols-3">
            {SERVICE_ZONES.map(({ area, detail }) => (
              <Card key={area} padding="md">
                <div className="sp-inline-gap sp-mb-xs">
                  <MapPin size={18} strokeWidth={1.7} style={{ color: 'var(--action-primary-bg)', flexShrink: 0 }} aria-hidden="true" />
                  <h3 className="sp-card-h3" style={{ margin: 0, fontSize: 'var(--size-base, 1rem)' }}>
                    {area}
                  </h3>
                </div>
                <p className="sp-muted-sm" style={{ lineHeight: 1.6 }}>
                  {detail}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <div className="container">
        <JaliDivider />
      </div>

      {/* Commitments & Ethics */}
      <section className="section-wrapper">
        <div className="container">
          <SectionHeader
            eyebrow="Standards & ethics"
            title="Promises we keep on every handover"
            subtitle="Good intentions are not enough when feeding families. We treat safety, clarity, and fairness as non-negotiable engineering requirements."
          />
          <div className="grid-cols-2">
            {COMMITMENTS.map(({ icon: Icon, title, body }) => (
              <Card key={title} padding="lg">
                <div className="sp-inline-gap sp-mb-xs">
                  <Icon size={18} strokeWidth={1.7} style={{ color: 'var(--action-primary-bg)', flexShrink: 0 }} aria-hidden="true" />
                  <h3 className="sp-card-h3" style={{ margin: 0 }}>
                    {title}
                  </h3>
                </div>
                <p className="sp-muted-sm" style={{ lineHeight: 1.65 }}>
                  {body}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Community Leads */}
      <section className="section-wrapper sp-sunken-band">
        <div className="container">
          <SectionHeader
            eyebrow="People & partners"
            title="Stewards of the network"
            subtitle="Representative coordinators, chefs, shelter leaders, and fleet captains who shape SharePlate every week."
            align="center"
          />
          <div className="grid-cols-2">
            {COMMUNITY_LEADS.map(({ name, role, org, bio }) => (
              <Card key={name} padding="lg">
                <h3 className="sp-card-h3" style={{ marginBottom: '0.2rem' }}>{name}</h3>
                <p className="sp-card-h3-primary" style={{ marginBottom: '0.2rem' }}>{role}</p>
                <p className="sp-muted-xs sp-mb-sm">{org}</p>
                <p className="sp-muted-sm" style={{ lineHeight: 1.65 }}>
                  {bio}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact / Partner With Us */}
      <section className="section-wrapper" id="contact">
        <div className="container">
          <div className="grid-cols-2" style={{ alignItems: 'start', gap: '2rem' }}>
            <div>
              <SectionHeader
                eyebrow="Get in touch"
                title="Partner with us"
                subtitle="Whether you are a corporate campus, wedding planner, restaurant group, university society, or municipal agency, we would love to collaborate."
              />
              <div className="sp-stack-md">
                <Card padding="md">
                  <div className="sp-inline-gap sp-mb-xs">
                    <Mail size={18} strokeWidth={1.6} style={{ color: 'var(--action-primary-bg)' }} aria-hidden="true" />
                    <strong>Direct coordination</strong>
                  </div>
                  <p className="sp-muted-sm">hello@shareplate.pk</p>
                  <p className="sp-muted-xs" style={{ marginTop: '0.25rem' }}>We reply to partnership and onboarding requests within 24 hours.</p>
                </Card>

                <Card padding="md">
                  <div className="sp-inline-gap sp-mb-xs">
                    <MapPin size={18} strokeWidth={1.6} style={{ color: 'var(--action-primary-bg)' }} aria-hidden="true" />
                    <strong>Operations hub</strong>
                  </div>
                  <p className="sp-muted-sm">Gulberg III, Lahore, Pakistan</p>
                  <p className="sp-muted-xs" style={{ marginTop: '0.25rem' }}>Supporting rescues across central, eastern, and southern Lahore.</p>
                </Card>

                <Card padding="md">
                  <div className="sp-inline-gap sp-mb-xs">
                    <Clock size={18} strokeWidth={1.6} style={{ color: 'var(--action-primary-bg)' }} aria-hidden="true" />
                    <strong>Dispatch coverage</strong>
                  </div>
                  <p className="sp-muted-sm">Daily rescues: 8:00 AM – 2:00 AM PKT</p>
                  <p className="sp-muted-xs" style={{ marginTop: '0.25rem' }}>Extended Wedding Mode coverage available on pre-scheduled weekends.</p>
                </Card>
              </div>
            </div>

            <Card padding="lg">
              <h3 className="sp-card-h3 sp-mb-sm">Send us a message</h3>
              <form onSubmit={handleSubmit}>
                <Field label="Your full name" htmlFor="contact-name" required>
                  <Input
                    type="text"
                    id="contact-name"
                    placeholder="e.g. Bilal Ahmed"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    required
                  />
                </Field>

                <Field label="Email address" htmlFor="contact-email" required>
                  <Input
                    type="email"
                    id="contact-email"
                    placeholder="bilal@example.pk"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    required
                  />
                </Field>

                <Field label="Organization or role" htmlFor="contact-org">
                  <Input
                    type="text"
                    id="contact-org"
                    placeholder="e.g. Bakery, Banquet Hall, NGO, Student Club"
                    value={form.organization}
                    onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
                  />
                </Field>

                <Field label="Message or partnership inquiry" htmlFor="contact-message" required>
                  <Textarea
                    id="contact-message"
                    rows="5"
                    placeholder="Tell us about your organization, estimated surplus volume, or how you want to help..."
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    required
                  />
                </Field>

                <Button type="submit" variant="primary" fullWidth>
                  Send message
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

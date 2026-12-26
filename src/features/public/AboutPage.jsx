import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Globe, Handshake, HeartHandshake, Leaf, Mail, MapPin, Scale, Utensils, Zap } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { contactApi, getApiErrorMessage } from '@/shared/api';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { useScrollReveal } from '@/shared/hooks/useScrollReveal.js';
import {
  Button,
  Card,
  Field,
  Input,
  SectionHeader,
  Stat,
  StatGrid,
  Textarea,
} from '@/shared/components/ui';
import { JaliDivider, MehrabImageFrame } from '@/shared/components/heritage';

const PILLARS = [
  {
    icon: HeartHandshake,
    title: 'Radical dignity',
    body: 'Surplus food is freshly prepared cuisine. Every meal is sealed and handed over with care and respect.',
  },
  {
    icon: Zap,
    title: 'Fast local logistics',
    body: 'Our hyper-local dispatch pairs untouched surplus meals with nearby shelters and riders within minutes.',
  },
  {
    icon: Globe,
    title: 'Zero organic waste',
    body: 'Keeping edible food out of open landfills cuts methane emissions and feeds neighbors at the same time.',
  },
];

const COMMUNITY_CARDS = [
  {
    image: '/assets/heritage/role-donor.webp',
    alt: 'Chefs and banquet staff preparing surplus food trays for donation in Lahore',
    title: 'Donors & kitchens',
    body: 'Restaurants, bakeries, and wedding halls post untouched surplus in under 30 seconds.',
  },
  {
    image: '/assets/heritage/role-shelter.webp',
    alt: 'Verified shelter home team receiving fresh warm meals',
    title: 'Shelters & NGOs',
    body: 'Verified organizations claim what fits their capacity for free with 4-digit OTP handover.',
  },
  {
    image: '/assets/heritage/role-rider.webp',
    alt: 'Volunteer food rescue rider carrying an insulated delivery bag',
    title: 'Volunteer riders',
    body: 'Neighborhood volunteers move warm meals across Lahore using sanitized thermal bags.',
  },
];

export default function AboutPage() {
  usePageMeta({
    title: 'About SharePlate | Zero-Waste Food Rescue in Lahore',
    description:
      'Learn how SharePlate connects Lahore kitchens, bakeries, and wedding halls with verified shelters and volunteer riders — daily rescues 8:00 AM to 2:00 AM PKT.',
    canonicalPath: '/about',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About SharePlate Lahore',
      url: 'https://shareplate.online/about',
      description:
        'Mission, community pillars, and partnership contact for SharePlate surplus food rescue in Lahore, Pakistan.',
      mainEntity: { '@id': 'https://shareplate.online/#organization' },
    },
  });
  useScrollReveal();
  const { impact } = useDonations();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await contactApi.send(form);
      toast(
        res?.message || 'Thank you for reaching out. A coordinator will contact you within 24 hours.',
        'success',
        4500
      );
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      toast(getApiErrorMessage(err, 'Could not send your message. Please try again.'), 'danger', 5000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      {/* Hero with Image */}
      <section className="section-wrapper sp-surface-band">
        <div className="container">
          <div className="grid-cols-2" style={{ alignItems: 'center', gap: '2rem' }}>
            <div className="sp-hero-copy">
              <h1 className="sp-section-title" style={{ marginBottom: '0.75rem' }}>
                Dignity in every morsel
              </h1>
              <p className="sp-muted-sm" style={{ maxWidth: '52ch', lineHeight: 1.7 }}>
                Hunger is not a scarcity problem—it is a logistics and compassion problem. SharePlate connects Lahore’s restaurants, bakeries, and wedding halls with verified shelters and volunteer riders in minutes.
              </p>
              <div className="sp-inline-wrap sp-mt-md">
                <Link to="/signup" className="sp-btn sp-btn--primary sp-btn--md">
                  Join SharePlate
                </Link>
                <Link to="/how-it-works" className="sp-btn sp-btn--outline sp-btn--md">
                  How it works
                </Link>
              </div>
            </div>

            <div className="sp-hero-media" style={{ display: 'flex', justifyContent: 'center' }}>
              <MehrabImageFrame
                src="/assets/hero-biryani-plate.webp"
                alt="Freshly prepared biryani served on a traditional plate in Lahore"
                width={480}
                height={340}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="section-wrapper">
        <div className="container">
          <div className="grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, body }, idx) => (
              <div key={title} data-reveal="" data-delay={String(idx + 1)}>
                <Card padding="lg" className="sp-card-lift">
                  <div className="sp-primary-icon">
                    <Icon size={28} strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <h3 className="sp-card-h3">{title}</h3>
                  <p className="sp-muted-sm">{body}</p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who We Connect (Image Cards) */}
      <section className="section-wrapper sp-sunken-band">
        <div className="container">
          <div data-reveal="">
            <SectionHeader
              eyebrow="Our community"
              title="Three roles, one shared table"
              subtitle="Every rescue brings together kitchens, shelters, and local volunteers across Lahore."
              align="center"
            />
          </div>
          <div className="grid-cols-3">
            {COMMUNITY_CARDS.map(({ image, alt, title, body }, idx) => (
              <div key={title} data-reveal="media" data-delay={String(idx + 1)}>
                <Card padding="md" className="sp-card-lift">
                  <div className="sp-mb-sm">
                    <MehrabImageFrame
                      src={image}
                      alt={alt}
                      width={360}
                      height={230}
                    />
                  </div>
                  <h3 className="sp-card-h3">{title}</h3>
                  <p className="sp-muted-sm">{body}</p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Impact Snapshot */}
      <section className="section-wrapper" data-reveal="">
        <div className="container">
          <StatGrid>
            <Stat
              icon={<Utensils size={20} strokeWidth={1.6} />}
              tone="haldi"
              value={(impact.mealsSaved || 0).toLocaleString()}
              label="Meals shared"
            />
            <Stat
              icon={<Scale size={20} strokeWidth={1.6} />}
              tone="green"
              value={`${(impact.kgDiverted || 0).toLocaleString()} kg`}
              label="Diverted from landfill"
            />
            <Stat
              icon={<Leaf size={20} strokeWidth={1.6} />}
              tone="brick"
              value={`${(impact.co2SavedKg || (impact.kgDiverted || 0) * 2.5).toLocaleString()} kg`}
              label="CO2e prevented"
            />
            <Stat
              icon={<Handshake size={20} strokeWidth={1.6} />}
              tone="indigo"
              value={`${impact.partnerNGOs || 0} NGOs`}
              label="Partner shelters"
            />
          </StatGrid>
        </div>
      </section>

      <div className="container">
        <JaliDivider />
      </div>

      {/* Contact Form */}
      <section className="section-wrapper" id="contact">
        <div className="container">
          <div className="grid-cols-2" style={{ alignItems: 'start', gap: '2rem' }}>
            <div data-reveal="">
              <SectionHeader
                eyebrow="Get in touch"
                title="Partner with us"
                subtitle="Whether you are a restaurant, wedding planner, NGO, or volunteer group, we would love to work with you."
              />
              <div className="sp-stack-sm">
                <div className="sp-inline-gap sp-muted-sm">
                  <Mail size={16} strokeWidth={1.6} style={{ color: 'var(--action-primary-bg)' }} aria-hidden="true" />
                  <a href="mailto:hello@shareplate.online" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
                    hello@shareplate.online
                  </a>
                </div>
                <div className="sp-inline-gap sp-muted-sm">
                  <MapPin size={16} strokeWidth={1.6} style={{ color: 'var(--action-primary-bg)' }} aria-hidden="true" />
                  <span>Gulberg III, Lahore, Pakistan</span>
                </div>
                <div className="sp-inline-gap sp-muted-sm">
                  <Clock size={16} strokeWidth={1.6} style={{ color: 'var(--action-primary-bg)' }} aria-hidden="true" />
                  <span>Daily rescues: 8:00 AM – 2:00 AM PKT</span>
                </div>
              </div>
            </div>

            <div data-reveal="media" data-delay="1">
              <Card padding="lg">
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

                <Field label="Message or partnership inquiry" htmlFor="contact-message" required>
                  <Textarea
                    id="contact-message"
                    rows="4"
                    placeholder="Tell us about your organization or how you want to help..."
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    required
                  />
                </Field>

                <Button type="submit" variant="primary" fullWidth disabled={submitting}>
                  {submitting ? 'Sending...' : 'Send message'}
                </Button>
              </form>
            </Card>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

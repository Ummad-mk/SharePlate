import { Bike, Check, Package, ShieldCheck, Smartphone, Thermometer, Utensils } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { useScrollReveal } from '@/shared/hooks/useScrollReveal.js';
import { Card, SectionHeader } from '@/shared/components/ui';
import { JaliDivider } from '@/shared/components/heritage';

const FAQS = [
  {
    q: 'Is there any charge for NGOs or shelters?',
    a: 'No. SharePlate is 100% free for charitable receivers. All food is donated freely, and volunteer rescues are powered by community goodwill.',
  },
  {
    q: 'How does wedding mode work?',
    a: 'Wedding and event hosts can pre-schedule a surplus window days ahead. Our dispatcher reserves dedicated volunteer teams to arrive at 11:30 PM with clean insulated containers.',
  },
  {
    q: 'Can individual households donate single meals?',
    a: 'Yes. Even 2 to 4 portions of clean home-cooked food can be picked up by neighborhood volunteers walking or cycling nearby.',
  },
  {
    q: 'What areas of Lahore does SharePlate cover?',
    a: 'SharePlate operates across Lahore including Gulberg III, Model Town, DHA, Johar Town, Mughalpura, and the Walled City, with daily rescues from 8:00 AM to 2:00 AM PKT.',
  },
  {
    q: 'What food safety rules does SharePlate follow?',
    a: 'SharePlate enforces a two-hour thermal window (above 60°C hot hold or below 5°C cold), requires sealed food-grade containers, prohibits plate leftovers, labels allergens, and verifies every handover with a 4-digit OTP code.',
  },
  {
    q: 'How do I volunteer as a food rescue rider in Lahore?',
    a: 'Sign up for a free volunteer account, choose your Lahore neighborhood, and accept nearby 2 to 5 km rescue routes using an insulated thermal bag with live GPS sharing.',
  },
];

const HOW_IT_WORKS_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'HowTo',
      name: 'How to Rescue Surplus Food in Lahore with SharePlate',
      description:
        'A three-step hyper-local workflow connecting surplus food donors in Lahore with verified shelters and volunteer riders in under 60 minutes.',
      totalTime: 'PT45M',
      supply: [
        { '@type': 'HowToSupply', name: 'Clean food-grade airtight containers or sealed foil trays' },
        { '@type': 'HowToSupply', name: 'Sanitized insulated thermal delivery bag' },
      ],
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Donors post surplus food',
          text: 'Restaurants, wedding halls, bakeries, or households snap a photo, enter portion quantity, log preparation time, and set a safe consumption window in under 60 seconds.',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Verified shelters claim meals',
          text: 'Registered NGOs, orphanages, and community pantries receive real-time alerts and claim exact portion counts matching their capacity at zero cost.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Volunteer riders deliver and verify',
          text: 'Vetted local volunteers pick up the food in insulated bags, share live GPS coordinates, and complete handover using a 4-digit OTP verification code.',
        },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    },
  ],
};

export default function HowItWorksPage() {
  usePageMeta({
    title: 'How SharePlate Works & Food Safety FAQ | Lahore Food Rescue',
    description:
      'Learn how SharePlate rescues surplus food in Lahore in under 60 minutes: 2-hour thermal rule, Wedding Mode, 4-digit OTP handover, and FAQs for donors, shelters, and volunteers.',
    canonicalPath: '/how-it-works',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'How It Works', path: '/how-it-works' },
    ],
    jsonLd: HOW_IT_WORKS_SCHEMA,
    jsonLdId: 'sp-faq-jsonld',
  });
  useScrollReveal();

  return (
    <PublicLayout>
      <section className="section-wrapper sp-surface-band sp-brick-band">
        <div className="container sp-narrow-center">
          <h1 className="sp-section-title" style={{ marginBottom: '0.5rem' }}>
            How SharePlate rescues food
          </h1>
          <p className="sp-muted-sm" style={{ maxWidth: '60ch', marginInline: 'auto' }}>
            Our hyper-local digital pipeline ensures surplus meals go from commercial kitchens and homes directly to families in under 45 minutes.
          </p>
        </div>
      </section>

      <section className="section-wrapper">
        <div className="container">
          <h2 className="sr-only">Three-step rescue process</h2>
          <div className="grid-cols-3" data-reveal="">
            <Card padding="lg">
              <div className="sp-primary-icon"><Utensils size={28} strokeWidth={1.6} aria-hidden="true" /></div>
              <h3 className="sp-card-h3">1. Donors post</h3>
              <p className="sp-muted-sm">
                When banquets or restaurants have untouched surplus food, staff take 30 seconds to snap a photo, enter portions, and log preparation time.
              </p>
              <ul className="sp-check-list">
                <li><Check size={14} strokeWidth={1.8} /> Thermal safety verification</li>
                <li><Check size={14} strokeWidth={1.8} /> Wedding pre-schedule toggle</li>
                <li><Check size={14} strokeWidth={1.8} /> Automatic nearest hub broadcast</li>
              </ul>
            </Card>

            <Card padding="lg">
              <div className="sp-primary-icon"><Smartphone size={28} strokeWidth={1.6} aria-hidden="true" /></div>
              <h3 className="sp-card-h3">2. Receivers claim</h3>
              <p className="sp-muted-sm">
                Registered shelters, orphanages, and community pantries receive real-time alerts, review portion sizes, and claim what matches their capacity.
              </p>
              <ul className="sp-check-list">
                <li><Check size={14} strokeWidth={1.8} /> 4-digit verification code</li>
                <li><Check size={14} strokeWidth={1.8} /> Fair distribution matching</li>
                <li><Check size={14} strokeWidth={1.8} /> Zero cost to verified shelters</li>
              </ul>
            </Card>

            <Card padding="lg">
              <div className="sp-primary-icon"><Bike size={28} strokeWidth={1.6} aria-hidden="true" /></div>
              <h3 className="sp-card-h3">3. Volunteers deliver</h3>
              <p className="sp-muted-sm">
                Vetted local volunteers accept rescue tasks nearby, pick up food in insulated transport bags, and complete verified handover.
              </p>
              <ul className="sp-check-list">
                <li><Check size={14} strokeWidth={1.8} /> Live route navigation</li>
                <li><Check size={14} strokeWidth={1.8} /> OTP confirmation on arrival</li>
                <li><Check size={14} strokeWidth={1.8} /> Community impact badges</li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      <div className="container">
        <JaliDivider />
      </div>

      <section className="section-wrapper sp-sunken-band">
        <div className="container">
          <SectionHeader
            eyebrow="Quality first"
            title="Food safety standards"
            subtitle="Food dignity means serving meals you would gladly feed your own family."
          />

          <div className="grid-cols-2" style={{ alignItems: 'center' }} data-reveal="">
            <div className="sp-stack-md">
              <div>
                <h3 className="sp-chart-heading sp-mb-xs">
                  <Thermometer size={18} strokeWidth={1.6} aria-hidden="true" />
                  <span>The two-hour rule</span>
                </h3>
                <p className="sp-muted-sm">
                  Cooked food must be kept above 60°C (hot hold) or cooled below 5°C. Hot food must be consumed or refrigerated within 2 hours of leaving thermal control.
                </p>
              </div>

              <div>
                <h3 className="sp-chart-heading sp-mb-xs">
                  <Package size={18} strokeWidth={1.6} aria-hidden="true" />
                  <span>Hygiene packaging checklist</span>
                </h3>
                <p className="sp-muted-sm">
                  All surplus must be placed in clean, food-grade airtight containers or sealed foil catering trays. Unsealed or partially eaten plate waste is strictly prohibited.
                </p>
              </div>

              <div>
                <h3 className="sp-chart-heading sp-mb-xs">
                  <ShieldCheck size={18} strokeWidth={1.6} aria-hidden="true" />
                  <span>Good Samaritan protection</span>
                </h3>
                <p className="sp-muted-sm">
                  Donors acting in good faith who comply with hygienic standard procedures are shielded under surplus food donation guidelines.
                </p>
              </div>
            </div>

            <Card padding="lg">
              <div className="flex-between sp-mb-sm">
                <h3 className="sp-card-h3" style={{ margin: 0 }}>Safety verification protocol</h3>
              </div>
              <div className="sp-stack-sm" data-reveal="">
                <div className="sp-safety-row">
                  <Check size={16} strokeWidth={1.8} className="sp-safety-icon" />
                  <div><strong>Smell, visual and texture check:</strong> Confirmed fresh before listing.</div>
                </div>
                <div className="sp-safety-row">
                  <Check size={16} strokeWidth={1.8} className="sp-safety-icon" />
                  <div><strong>Allergen labeling:</strong> Nuts, dairy, gluten, and non-veg labeled distinctly.</div>
                </div>
                <div className="sp-safety-row">
                  <Check size={16} strokeWidth={1.8} className="sp-safety-icon" />
                  <div><strong>Volunteer sanitization:</strong> Thermal delivery kits cleaned after every drop.</div>
                </div>
                <div className="sp-safety-row">
                  <Check size={16} strokeWidth={1.8} className="sp-safety-icon" />
                  <div><strong>Receiver confirmation:</strong> Temperature check recorded on handover.</div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="section-wrapper sp-brick-band">
        <div className="container sp-narrow-faq">
          <SectionHeader eyebrow="Common inquiries" title="Frequently asked questions" />

          <div className="sp-stack-sm" data-reveal="">
            {FAQS.map((item) => (
              <Card key={item.q} padding="lg">
                <h3 className="sp-card-h3-primary">{item.q}</h3>
                <p className="sp-muted-sm">{item.a}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

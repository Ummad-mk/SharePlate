import { Bike, Check, Package, ShieldCheck, Smartphone, Thermometer, Utensils } from 'lucide-react';
import { useEffect } from 'react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { Card, SectionHeader } from '@/shared/components/ui';
import { JaliDivider } from '@/shared/components/heritage';

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is there any charge for NGOs or shelters?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. SharePlate is 100% free for charitable receivers. All food is donated freely, and volunteer rescues are powered by community goodwill.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does wedding mode work?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Wedding and event hosts can pre-schedule a surplus window days ahead. Our dispatcher reserves dedicated volunteer teams to arrive at 11:30 PM with clean insulated containers.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can individual households donate single meals?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Even 2 to 4 portions of clean home-cooked food can be picked up by neighborhood volunteers walking or cycling nearby.',
      },
    },
  ],
};

export default function HowItWorksPage() {
  usePageMeta({
    title: 'How SharePlate Works | Lahore Food Rescue Pipeline',
    description:
      'See how donors post surplus food, shelters claim verified meals with a 4-digit OTP, and volunteer riders deliver in under 60 minutes.',
    canonicalPath: '/how-it-works',
  });

  useEffect(() => {
    const id = 'sp-faq-jsonld';
    let script = document.getElementById(id);
    if (!script) {
      script = document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(FAQ_SCHEMA);
    return () => {
      script.remove();
    };
  }, []);

  return (
    <PublicLayout>
      <section className="section-wrapper sp-surface-band">
        <div className="container sp-narrow-center">
          <h1 className="sp-section-title" style={{ marginBottom: '0.5rem' }}>
            How SharePlate rescues food
          </h1>
          <p className="sp-muted-sm" style={{ maxWidth: '60ch', marginInline: 'auto' }}>
            Our hyper-local digital pipeline ensures surplus meals go from commercial kitchens and homes directly to families in under 60 minutes.
          </p>
        </div>
      </section>

      <section className="section-wrapper">
        <div className="container">
          <h2 className="sr-only">Three-step rescue process</h2>
          <div className="grid-cols-3">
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

          <div className="grid-cols-2" style={{ alignItems: 'center' }}>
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
              <div className="sp-stack-sm">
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

      <section className="section-wrapper">
        <div className="container sp-narrow-faq">
          <SectionHeader eyebrow="Common inquiries" title="Frequently asked questions" />

          <div className="sp-stack-sm">
            <Card padding="lg">
              <h3 className="sp-card-h3-primary">Is there any charge for NGOs or shelters?</h3>
              <p className="sp-muted-sm">
                No. SharePlate is 100% free for charitable receivers. All food is donated freely, and volunteer rescues are powered by community goodwill.
              </p>
            </Card>

            <Card padding="lg">
              <h3 className="sp-card-h3-primary">How does wedding mode work?</h3>
              <p className="sp-muted-sm">
                Wedding and event hosts can pre-schedule a surplus window days ahead. Our dispatcher reserves dedicated volunteer teams to arrive at 11:30 PM with clean insulated containers.
              </p>
            </Card>

            <Card padding="lg">
              <h3 className="sp-card-h3-primary">Can individual households donate single meals?</h3>
              <p className="sp-muted-sm">
                Yes. Even 2 to 4 portions of clean home-cooked food can be picked up by neighborhood volunteers walking or cycling nearby.
              </p>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

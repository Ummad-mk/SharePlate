import { Link } from 'react-router-dom';
import { Bike, Check, Package, ShieldCheck, Smartphone, Thermometer, Utensils } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';

export default function HowItWorksPage() {
  return (
    <PublicLayout>
      <section className="section-wrapper" style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container text-center" style={{ textAlign: 'center', maxWidth: '760px', marginInline: 'auto' }}>
          <span className="section-tag">Zero Waste Architecture</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBlock: 'var(--space-xs)' }}>
            How SharePlate Rescues Food
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-text-secondary)' }}>
            Our hyper-local digital pipeline ensures surplus meals go from commercial kitchens and homes directly to hungry bellies in under 60 minutes.
          </p>
        </div>
      </section>

      <section className="section-wrapper">
        <div className="container">
          <div className="grid-cols-3">
            <div className="card" style={{ padding: 'var(--space-xl)' }}>
              <div style={{ color: 'var(--color-primary)', marginBottom: 'var(--space-md)' }}>
                <Utensils size={28} strokeWidth={1.6} />
              </div>
              <h3 style={{ marginBottom: 'var(--space-xs)' }}>1. Donors Post Instantly</h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                When banquets or restaurants have leftover untouched food, staff take 30 seconds to snap a photo, enter approximate portions, and log the time prepared.
              </p>
              <ul style={{ marginTop: 'var(--space-md)', fontSize: 'var(--font-size-xs)', color: 'var(--color-primary)', fontWeight: 500, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={14} strokeWidth={1.8} /> Thermal safety verification</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={14} strokeWidth={1.8} /> Wedding pre-schedule toggle</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={14} strokeWidth={1.8} /> Automatic nearest hub broadcast</li>
              </ul>
            </div>

            <div className="card" style={{ padding: 'var(--space-xl)' }}>
              <div style={{ color: 'var(--color-primary)', marginBottom: 'var(--space-md)' }}>
                <Smartphone size={28} strokeWidth={1.6} />
              </div>
              <h3 style={{ marginBottom: 'var(--space-xs)' }}>2. Receivers Claim</h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                Registered shelters, orphanages, and community food pantries receive real-time push alerts. They review portion size and claim what matches their capacity.
              </p>
              <ul style={{ marginTop: 'var(--space-md)', fontSize: 'var(--font-size-xs)', color: 'var(--color-primary)', fontWeight: 500, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={14} strokeWidth={1.8} /> Secure 4-digit verification code</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={14} strokeWidth={1.8} /> Fair distribution algorithm</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={14} strokeWidth={1.8} /> Zero cost to verified beneficiaries</li>
              </ul>
            </div>

            <div className="card" style={{ padding: 'var(--space-xl)' }}>
              <div style={{ color: 'var(--color-primary)', marginBottom: 'var(--space-md)' }}>
                <Bike size={28} strokeWidth={1.6} />
              </div>
              <h3 style={{ marginBottom: 'var(--space-xs)' }}>3. Volunteers Deliver</h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                Vetted local volunteers accept rescue tasks nearby, pick up food in temperature-controlled transport bags, and complete contactless handover.
              </p>
              <ul style={{ marginTop: 'var(--space-md)', fontSize: 'var(--font-size-xs)', color: 'var(--color-primary)', fontWeight: 500, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={14} strokeWidth={1.8} /> Live GPS navigation</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={14} strokeWidth={1.8} /> Digital signature &amp; photo proof</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={14} strokeWidth={1.8} /> Community karma &amp; badges</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section-wrapper" style={{ background: 'var(--color-bg-alt)', borderBlock: '1px solid var(--color-border)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Quality First</span>
            <h2 className="section-title">Strict Food Safety Standards</h2>
            <p className="section-subtitle">Food dignity means serving meals you would gladly feed your own family.</p>
          </div>

          <div className="grid-cols-2" style={{ alignItems: 'center' }}>
            <div>
              <div style={{ marginBottom: 'var(--space-md)' }}>
                <h3 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Thermometer size={18} strokeWidth={1.6} /> The Two-Hour Rule
                </h3>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                  Cooked food must be kept above 60°C (hot hold) or cooled below 5°C. Hot food must be consumed or refrigerated within 2 hours of leaving thermal control.
                </p>
              </div>

              <div style={{ marginBottom: 'var(--space-md)' }}>
                <h3 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Package size={18} strokeWidth={1.6} /> Hygiene Packaging Checklist
                </h3>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                  All surplus must be placed in clean, food-grade airtight containers or sealed foil catering trays. Unsealed or partially eaten plate waste is strictly prohibited.
                </p>
              </div>

              <div>
                <h3 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={18} strokeWidth={1.6} /> Good Samaritan Protection
                </h3>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                  Donors acting in good faith who comply with hygienic standard procedures are legally shielded under national surplus food donation guidelines.
                </p>
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-xl)', background: 'var(--color-surface)' }}>
              <h3 style={{ marginBottom: 'var(--space-sm)', fontSize: 'var(--font-size-md)' }}>Safety Verification Protocol</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', fontSize: 'var(--font-size-sm)' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <Check size={16} strokeWidth={1.8} style={{ color: 'var(--color-success)', marginTop: '3px', flexShrink: 0 }} />
                  <div><strong style={{ fontWeight: 600 }}>Smell, Visual &amp; Texture Check:</strong> Confirmed fresh before listing.</div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <Check size={16} strokeWidth={1.8} style={{ color: 'var(--color-success)', marginTop: '3px', flexShrink: 0 }} />
                  <div><strong style={{ fontWeight: 600 }}>Allergen Labeling:</strong> Nuts, dairy, gluten, and non-veg labeled distinctly.</div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <Check size={16} strokeWidth={1.8} style={{ color: 'var(--color-success)', marginTop: '3px', flexShrink: 0 }} />
                  <div><strong style={{ fontWeight: 600 }}>Volunteer Sanitization:</strong> Thermal delivery kits cleaned after every drop.</div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <Check size={16} strokeWidth={1.8} style={{ color: 'var(--color-success)', marginTop: '3px', flexShrink: 0 }} />
                  <div><strong style={{ fontWeight: 600 }}>Receiver Confirmation:</strong> Temperature check recorded on handover.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-wrapper">
        <div className="container" style={{ maxWidth: '800px' }}>
          <div className="section-header">
            <span className="section-tag">Common Inquiries</span>
            <h2 className="section-title">Frequently Asked Questions</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            <div className="card" style={{ padding: 'var(--space-lg)' }}>
              <h3 style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-primary)', marginBottom: '4px' }}>
                Is there any charge for NGOs or shelters?
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>
                No. SharePlate is 100% free for charitable receivers. All food is donated freely, and volunteer rescues are powered by community goodwill.
              </p>
            </div>

            <div className="card" style={{ padding: 'var(--space-lg)' }}>
              <h3 style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-primary)', marginBottom: '4px' }}>
                How does wedding mode work?
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>
                Wedding and event hosts can pre-schedule a surplus window days ahead. Our dispatcher reserves dedicated volunteer teams to arrive at 11:30 PM with clean insulated barrels.
              </p>
            </div>

            <div className="card" style={{ padding: 'var(--space-lg)' }}>
              <h3 style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-primary)', marginBottom: '4px' }}>
                Can individual households donate single meals?
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>
                Yes. Even 2 to 4 portions of clean home-cooked food can be picked up by neighborhood volunteers walking or cycling nearby.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

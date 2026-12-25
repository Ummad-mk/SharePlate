import { useState } from 'react';
import { Globe, HeartHandshake, Zap } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { Button, Card, Field, Input, SectionHeader, Textarea } from '@/shared/components/ui';

export default function AboutPage() {
  usePageMeta({
    title: 'About SharePlate | Zero-Waste Food Rescue in Lahore',
    description:
      'Learn how SharePlate connects Lahore kitchens, bakeries, and wedding halls with verified shelters and volunteer riders.',
    canonicalPath: '/about',
  });
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast('Thank you for reaching out. A coordinator will contact you within 24 hours.', 'success', 4000);
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <PublicLayout>
      <section className="section-wrapper sp-surface-band">
        <div className="container sp-narrow-center">
          <h1 className="sp-section-title" style={{ marginBottom: '0.5rem' }}>
            Dignity in every morsel
          </h1>
          <p className="sp-muted-sm" style={{ maxWidth: '60ch', marginInline: 'auto' }}>
            We believe hunger is not a food scarcity problem; it is a logistics and compassion problem. SharePlate bridges that gap with code, community, and care.
          </p>
        </div>
      </section>

      <section className="section-wrapper">
        <div className="container">
          <div className="grid-cols-3">
            <Card padding="lg">
              <div className="sp-primary-icon"><HeartHandshake size={28} strokeWidth={1.6} aria-hidden="true" /></div>
              <h3 className="sp-card-h3">Radical dignity</h3>
              <p className="sp-muted-sm">
                Surplus food is freshly prepared cuisine. Every receiver receives meals presented with respect and verified safe handling.
              </p>
            </Card>

            <Card padding="lg">
              <div className="sp-primary-icon"><Zap size={28} strokeWidth={1.6} aria-hidden="true" /></div>
              <h3 className="sp-card-h3">Fast local logistics</h3>
              <p className="sp-muted-sm">
                Traditional charities can take 24–48 hours to mobilize. Our micro-dispatch pairs surplus meals with local volunteers within minutes.
              </p>
            </Card>

            <Card padding="lg">
              <div className="sp-primary-icon"><Globe size={28} strokeWidth={1.6} aria-hidden="true" /></div>
              <h3 className="sp-card-h3">Zero organic waste</h3>
              <p className="sp-muted-sm">
                When food rots in open landfills, it generates methane gas. Preventing food loss is one of the highest-impact climate solutions.
              </p>
            </Card>
          </div>
        </div>
      </section>

      <section className="section-wrapper">
        <div className="container sp-narrow-form">
          <Card padding="lg">
            <SectionHeader
              eyebrow="Get in touch"
              title="Partner with us"
              subtitle="Whether you are a corporate campus, wedding planner, or municipal agency, we would love to collaborate."
            />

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

              <Button type="submit" variant="primary" fullWidth>
                Send message
              </Button>
            </form>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}

import { useState } from 'react';
import { Globe, HeartHandshake, Zap } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';

export default function AboutPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast('Thank you for reaching out. A coordinator will contact you within 24 hours.', 'success', 4000);
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <PublicLayout>
      <section className="section-wrapper" style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container text-center" style={{ textAlign: 'center', maxWidth: '760px', marginInline: 'auto' }}>
          <span className="section-tag">Our Vision</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBlock: 'var(--space-xs)' }}>
            Dignity In Every Morsel
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-text-secondary)' }}>
            We believe hunger is not a food scarcity problem; it is a logistics and compassion problem. SharePlate bridges that gap with code, community, and heart.
          </p>
        </div>
      </section>

      <section className="section-wrapper">
        <div className="container">
          <div className="grid-cols-3">
            <div className="card" style={{ padding: 'var(--space-xl)' }}>
              <div style={{ color: 'var(--color-primary)', marginBottom: 'var(--space-sm)' }}>
                <HeartHandshake size={28} strokeWidth={1.6} />
              </div>
              <h3 style={{ marginBottom: 'var(--space-xs)' }}>Radical Dignity</h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                Surplus food is not charity scrap; it is delicious, pristine cuisine cooked with joy. Every receiver receives meals presented with utmost respect.
              </p>
            </div>

            <div className="card" style={{ padding: 'var(--space-xl)' }}>
              <div style={{ color: 'var(--color-primary)', marginBottom: 'var(--space-sm)' }}>
                <Zap size={28} strokeWidth={1.6} />
              </div>
              <h3 style={{ marginBottom: 'var(--space-xs)' }}>Fast Local Logistics</h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                Traditional charities take 24–48 hours to mobilize. Our micro-dispatch algorithm pairs surplus meals with local volunteers within minutes.
              </p>
            </div>

            <div className="card" style={{ padding: 'var(--space-xl)' }}>
              <div style={{ color: 'var(--color-primary)', marginBottom: 'var(--space-sm)' }}>
                <Globe size={28} strokeWidth={1.6} />
              </div>
              <h3 style={{ marginBottom: 'var(--space-xs)' }}>Zero Organic Waste</h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                When food rots in open landfills, it generates lethal methane gas. Preventing food loss is the #1 climate solution identified by Project Drawdown.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-wrapper">
        <div className="container" style={{ maxWidth: '640px' }}>
          <div className="form-card">
            <div className="section-header" style={{ marginBottom: 'var(--space-md)' }}>
              <span className="section-tag">Get In Touch</span>
              <h2 style={{ fontSize: 'var(--font-size-xl)' }}>Partner With Us</h2>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                Whether you are a corporate campus, wedding planner, or municipal agency, we’d love to collaborate.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="contact-name">
                  Your Full Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="contact-name"
                  className="form-control"
                  placeholder="e.g. Bilal Ahmed"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-email">
                  Email Address <span className="required">*</span>
                </label>
                <input
                  type="email"
                  id="contact-email"
                  className="form-control"
                  placeholder="bilal@example.pk"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-message">
                  Message or Partnership Inquiry <span className="required">*</span>
                </label>
                <textarea
                  id="contact-message"
                  className="form-control"
                  rows="4"
                  placeholder="Tell us about your organization or how you want to help..."
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

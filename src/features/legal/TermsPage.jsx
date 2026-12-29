import { Link } from 'react-router-dom';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';

const SECTIONS = [
  { id: 'acceptance', title: '1. Acceptance of Terms' },
  { id: 'accounts', title: '2. Accounts & Verification' },
  { id: 'food-safety', title: '3. Food Safety Responsibilities' },
  { id: 'handover', title: '4. Claims, OTP & Handovers' },
  { id: 'prohibited', title: '5. Prohibited Conduct' },
  { id: 'liability', title: '6. Disclaimers & Liability' },
  { id: 'changes', title: '7. Changes & Contact' },
];

export default function TermsPage() {
  usePageMeta({
    title: 'Terms of Service | SharePlate Lahore',
    description:
      'Terms of service governing food donors, verified shelters, and volunteer riders using SharePlate across Lahore.',
    canonicalPath: '/terms',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Terms of Service', path: '/terms' },
    ],
  });
  return (
    <PublicLayout>
      <section className="sp-legal sp-brick-band sp-brick-band--soft" aria-labelledby="terms-title">
        <div className="container">
          <header className="sp-legal-head">
            <h1 id="terms-title">Terms of Service</h1>
            <p className="sp-legal-meta">
              Effective date: December 25, 2026 &bull; SharePlate Lahore (shareplate.online)
            </p>
          </header>

          <div className="sp-legal-layout">
            <nav className="sp-legal-toc" aria-label="On this page">
              <h2>Contents</h2>
              <ol>
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>{s.title}</a>
                  </li>
                ))}
              </ol>
            </nav>

            <article className="sp-legal-body">
              <p className="sp-legal-callout">
                <strong>Plain-language summary:</strong> SharePlate connects restaurants, banquet halls, and households with surplus food to verified shelters and volunteer riders—free of charge. Donors must post only safe, wholesome food, and recipients must inspect food upon handover.
              </p>

              <section id="acceptance" className="sp-legal-section">
                <h2>1. Acceptance of Terms</h2>
                <p>
                  By creating an account or using SharePlate at <strong>shareplate.online</strong>, you agree to these Terms of Service and our{' '}
                  <Link to="/privacy">Privacy Policy</Link>. If you do not agree, please do not use the platform.
                </p>
              </section>

              <section id="accounts" className="sp-legal-section">
                <h2>2. Accounts &amp; Verification</h2>
                <ul>
                  <li>You must provide accurate name, email, and organization details when registering.</li>
                  <li>Email verification is required to activate platform features when mail delivery is enabled.</li>
                  <li>You are responsible for keeping your password secure and for all activity under your account.</li>
                  <li>NGOs and volunteer riders may be subject to additional manual verification by platform administrators before claiming high-volume batches.</li>
                </ul>
              </section>

              <section id="food-safety" className="sp-legal-section">
                <h2>3. Food Safety Responsibilities</h2>
                <p>Donors confirm on every listing that posted food:</p>
                <ul>
                  <li>Was freshly prepared, stored hygienically, and properly covered.</li>
                  <li>Is not expired, spoiled, or collected from plate leftovers.</li>
                  <li>Carries an accurate safe-pickup window (&ldquo;best before&rdquo;) and honest allergen notes.</li>
                </ul>
                <p>
                  SharePlate aligns its checklists with Punjab Food Authority (PFA) hygiene best practices, but SharePlate does not physically prepare, store, or inspect donated meals.
                </p>
              </section>

              <section id="handover" className="sp-legal-section">
                <h2>4. Claims, OTP &amp; Handovers</h2>
                <ul>
                  <li>All food on SharePlate is donated <strong>free of charge</strong>. Reselling donated food is strictly prohibited.</li>
                  <li>Recipients and riders must confirm pickups using the 4-digit handover OTP so both parties have an auditable rescue record.</li>
                  <li>If a donor or recipient cannot complete a confirmed pickup, they must cancel promptly so another shelter can rescue the batch before expiry.</li>
                </ul>
              </section>

              <section id="prohibited" className="sp-legal-section">
                <h2>5. Prohibited Conduct</h2>
                <ul>
                  <li>Selling, bartering, or diverting donated food for commercial gain.</li>
                  <li>Posting unsafe, misrepresented, or prank food listings.</li>
                  <li>Harassing donors, riders, or shelter staff, or abusing chat/notification features.</li>
                  <li>Attempting to scrape private contact details, bypass access controls, or disrupt the service.</li>
                </ul>
                <p>Accounts violating these rules may be suspended or permanently removed without notice.</p>
              </section>

              <section id="liability" className="sp-legal-section">
                <h2>6. Disclaimers &amp; Liability</h2>
                <p>
                  SharePlate is a coordination platform provided &ldquo;as is&rdquo; without warranties of uninterrupted availability or food quality. Recipients are responsible for inspecting food temperature, smell, packaging, and condition before accepting or distributing any batch.
                </p>
              </section>

              <section id="changes" className="sp-legal-section">
                <h2>7. Changes &amp; Contact</h2>
                <p>
                  We may update these Terms as the platform grows. Material changes will be reflected by an updated effective date at the top of this page.
                </p>
                <p>
                  Questions? Visit our <Link to="/about">About page</Link> to reach the SharePlate team.
                </p>
              </section>
            </article>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

import { Link } from 'react-router-dom';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';

export default function PrivacyPage() {
  usePageMeta({
    title: 'Privacy Policy | SharePlate Lahore',
    description:
      'How SharePlate protects donor, shelter, and volunteer privacy and approximates pickup locations across Lahore.',
    canonicalPath: '/privacy',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy' },
    ],
  });
  return (
    <PublicLayout>
      <section className="sp-legal sp-brick-band sp-brick-band--soft" aria-labelledby="privacy-title">
        <div className="container">
          <header className="sp-legal-head">
            <h1 id="privacy-title">Privacy Policy</h1>
            <p className="sp-legal-meta">
              Effective date: December 25, 2026 &bull; SharePlate Lahore (shareplate.online)
            </p>
          </header>

          <article className="sp-legal-body" style={{ maxWidth: '820px' }}>
            <section className="sp-legal-section">
              <h2>What we collect</h2>
              <ul>
                <li><strong>Account details:</strong> name, email address, phone number (optional), organization name, and role.</li>
                <li><strong>Location:</strong> approximate neighborhood coordinates for matching donors, shelters, and riders. Exact pickup addresses are hidden from public listings until a claim is confirmed.</li>
                <li><strong>Donation &amp; rescue activity:</strong> food listings, claims, OTP handovers, messages, and ratings needed to run the platform.</li>
              </ul>
            </section>

            <section className="sp-legal-section">
              <h2>How we use your data</h2>
              <ul>
                <li>To verify your email address and secure your account.</li>
                <li>To match surplus food with nearby verified shelters and volunteer riders in real time.</li>
                <li>To send pickup alerts, handover confirmations, and password-reset emails.</li>
                <li>To compute anonymized neighborhood impact stats, leaderboards, and heatmaps.</li>
              </ul>
            </section>

            <section className="sp-legal-section">
              <h2>What we don&rsquo;t do</h2>
              <p>
                We never sell your personal information to third parties or display your private contact details publicly. You can opt out of the public leaderboard from your profile settings at any time.
              </p>
            </section>

            <section className="sp-legal-section">
              <h2>Contact</h2>
              <p>
                To request account or data deletion, contact the SharePlate team via the{' '}
                <Link to="/about">About page</Link>. Also see our{' '}
                <Link to="/terms">Terms of Service</Link>.
              </p>
            </section>
          </article>
        </div>
      </section>
    </PublicLayout>
  );
}

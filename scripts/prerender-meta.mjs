/**
 * Zero-dependency post-build static HTML generator for SharePlate SEO, GEO & AEO.
 *
 * For every public indexable route, writes dist/<route>/index.html with:
 *   - Route-specific <title>, <meta name="description">, canonical, OG & Twitter tags
 *   - Route-specific Schema.org JSON-LD (BreadcrumbList, HowTo, FAQPage, AboutPage, Dataset)
 *   - Rich semantic HTML fallback inside <div id="root"> so non-JS crawlers
 *     (OAI-SearchBot, GPTBot, ClaudeBot, PerplexityBot, WhatsApp, Slack, X) read
 *     complete, accurate, answer-first content.
 *
 * React's createRoot(...).render() cleanly replaces #root on client boot.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const SITE_URL = 'https://shareplate.online';

const ROUTES = [
  {
    route: '/how-it-works',
    title: 'How SharePlate Works & Food Safety FAQ | Lahore Food Rescue',
    description:
      'Learn how SharePlate rescues surplus food in Lahore in under 60 minutes: 2-hour thermal rule, Wedding Mode, 4-digit OTP handover, and FAQs for donors, shelters, and volunteers.',
    breadcrumb: 'How It Works',
    ogImage: `${SITE_URL}/assets/heritage/how-step-1.webp?v=2`,
    ogImageAlt: 'Posting surplus food on SharePlate in Lahore',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'HowTo',
          name: 'How to Rescue Surplus Food in Lahore with SharePlate',
          description:
            'A three-step hyper-local workflow connecting surplus food donors in Lahore with verified shelters and volunteer riders in under 60 minutes.',
          totalTime: 'PT45M',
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
            {
              '@type': 'Question',
              name: 'What areas of Lahore does SharePlate cover?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'SharePlate operates across Lahore including Gulberg III, Model Town, DHA, Johar Town, Mughalpura, and the Walled City, with daily rescues from 8:00 AM to 2:00 AM PKT.',
              },
            },
            {
              '@type': 'Question',
              name: 'What food safety rules does SharePlate follow?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'SharePlate enforces a two-hour thermal window (above 60°C hot hold or below 5°C cold), requires sealed food-grade containers, prohibits plate leftovers, labels allergens, and verifies every handover with a 4-digit OTP code.',
              },
            },
            {
              '@type': 'Question',
              name: 'How do I volunteer as a food rescue rider in Lahore?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Sign up for a free volunteer account, choose your Lahore neighborhood, and accept nearby 2 to 5 km rescue routes using an insulated thermal bag with live GPS sharing.',
              },
            },
          ],
        },
      ],
    },
    bodyHtml: `
      <main>
        <h1>How SharePlate rescues food in Lahore</h1>
        <p>Our hyper-local digital pipeline ensures untouched surplus meals go from commercial kitchens and homes directly to families in under 60 minutes (average 45 minutes).</p>
        <h2>Three-step rescue process</h2>
        <ol>
          <li><strong>1. Donors post:</strong> Snap a photo, enter portion count, log preparation time, and toggle Wedding Mode for pre-scheduled late-night pickups.</li>
          <li><strong>2. Receivers claim:</strong> Registered shelters, orphanages, and community pantries claim exact portions for free with a 4-digit verification code.</li>
          <li><strong>3. Volunteers deliver:</strong> Vetted local volunteers deliver with insulated thermal bags, live GPS tracking, and OTP handover confirmation.</li>
        </ol>
        <h2>Food safety standards</h2>
        <ul>
          <li><strong>Two-hour thermal rule:</strong> Cooked food kept above 60°C (hot hold) or below 5°C (cold).</li>
          <li><strong>Hygiene packaging:</strong> Clean, food-grade airtight containers or sealed foil trays; no plate leftovers.</li>
          <li><strong>Allergen labeling:</strong> Nuts, dairy, gluten, and non-veg clearly labeled.</li>
          <li><strong>Verified handover:</strong> Arrival temperature check and 4-digit OTP code.</li>
        </ul>
        <h2>Frequently asked questions</h2>
        <dl>
          <dt>Is there any charge for NGOs or shelters?</dt>
          <dd>No. SharePlate is 100% free for charitable receivers.</dd>
          <dt>How does wedding mode work?</dt>
          <dd>Wedding and event hosts pre-schedule surplus pickups days ahead for dedicated late-night volunteer teams (e.g. 11:30 PM).</dd>
          <dt>Can individual households donate single meals?</dt>
          <dd>Yes. Even 2 to 4 portions of clean home-cooked food can be picked up by nearby volunteers.</dd>
          <dt>What areas of Lahore does SharePlate cover?</dt>
          <dd>Gulberg III, Model Town, DHA, Johar Town, Mughalpura, and the Walled City, daily from 8:00 AM to 2:00 AM PKT.</dd>
        </dl>
        <p><a href="/">Home</a> | <a href="/impact">Impact</a> | <a href="/about">About</a></p>
      </main>`,
  },
  {
    route: '/impact',
    title: 'Impact Metrics & CO2 Calculator | SharePlate Lahore',
    description:
      'Live meals rescued, landfill diversion, and annual CO2e emissions saved across Lahore on SharePlate.',
    breadcrumb: 'Impact',
    ogImage: `${SITE_URL}/assets/hero-biryani-plate.jpg`,
    ogImageAlt: 'SharePlate Lahore food rescue environmental impact metrics',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: 'SharePlate Lahore Food Rescue Impact Metrics',
      description:
        'Real-time anonymized counts of surplus meals rescued, kilograms of food diverted from landfill, estimated CO2e prevented, and active partner NGOs across Lahore.',
      url: `${SITE_URL}/impact`,
      creator: { '@id': `${SITE_URL}/#organization` },
      spatialCoverage: { '@type': 'Place', name: 'Lahore, Punjab, Pakistan' },
      isAccessibleForFree: true,
    },
    bodyHtml: `
      <main>
        <h1>Numbers that feed families</h1>
        <p>Live meals shared, kilograms of surplus food diverted from Lahore landfills, estimated CO2e emissions prevented, and active partner NGOs updated in real time.</p>
        <p>Restaurants, bakeries, and wedding halls can use the interactive CO2 calculator on this page to estimate annual meals nourished and landfill emissions saved.</p>
        <p><a href="/">Home</a> | <a href="/how-it-works">How It Works</a> | <a href="/about">About</a></p>
      </main>`,
  },
  {
    route: '/about',
    title: 'About SharePlate | Zero-Waste Food Rescue in Lahore',
    description:
      'Learn how SharePlate connects Lahore kitchens, bakeries, and wedding halls with verified shelters and volunteer riders — daily rescues 8:00 AM to 2:00 AM PKT.',
    breadcrumb: 'About',
    ogImage: `${SITE_URL}/assets/heritage/role-shelter.webp?v=2`,
    ogImageAlt: 'Verified shelter home team receiving fresh warm meals in Lahore',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About SharePlate Lahore',
      url: `${SITE_URL}/about`,
      description:
        'Mission, community pillars, and partnership contact for SharePlate surplus food rescue in Lahore, Pakistan.',
      mainEntity: { '@id': `${SITE_URL}/#organization` },
    },
    bodyHtml: `
      <main>
        <h1>About SharePlate — Dignity in every morsel</h1>
        <p>Hunger is not a scarcity problem — it is a logistics and compassion problem. SharePlate connects Lahore's restaurants, bakeries, and wedding halls with verified shelters and volunteer riders in minutes.</p>
        <ul>
          <li><strong>Radical dignity:</strong> Freshly prepared surplus meals sealed and handed over with respect.</li>
          <li><strong>Fast local logistics:</strong> Hyper-local dispatch pairs surplus meals with nearby shelters and riders within minutes.</li>
          <li><strong>Zero organic waste:</strong> Keeping edible food out of open landfills cuts methane emissions.</li>
        </ul>
        <p>Location: Gulberg III, Lahore, Pakistan &bull; Daily rescues: 8:00 AM – 2:00 AM PKT &bull; Email: <a href="mailto:hello@shareplate.online">hello@shareplate.online</a></p>
        <p><a href="/">Home</a> | <a href="/how-it-works">How It Works</a> | <a href="/impact">Impact</a></p>
      </main>`,
  },
  {
    route: '/leaderboard',
    title: 'Community Leaderboard | SharePlate Lahore',
    description: 'Top volunteer food rescue heroes and partner kitchens across Lahore.',
    breadcrumb: 'Leaderboard',
    ogImage: `${SITE_URL}/assets/heritage/role-rider.webp?v=2`,
    ogImageAlt: 'Volunteer food rescue rider delivering meals in Lahore',
    bodyHtml: `
      <main>
        <h1>SharePlate Lahore Community Leaderboard</h1>
        <p>Celebrating top volunteer food rescue heroes and partner donor kitchens across Lahore ranked by meals rescued and confirmed handovers.</p>
        <p><a href="/">Home</a> | <a href="/impact">Impact</a> | <a href="/flow-map">Food Flow Map</a></p>
      </main>`,
  },
  {
    route: '/flow-map',
    title: 'Food Flow Map | SharePlate Lahore',
    description: 'Explore surplus food rescue corridors connecting Lahore kitchens and shelters.',
    breadcrumb: 'Food Flow Map',
    ogImage: `${SITE_URL}/assets/hero-biryani-plate.jpg`,
    ogImageAlt: 'Lahore surplus food rescue flow corridors on SharePlate',
    bodyHtml: `
      <main>
        <h1>Lahore food flow map</h1>
        <p>Neighborhood-to-shelter meal corridors across Lahore derived from confirmed surplus food handovers.</p>
        <p><a href="/">Home</a> | <a href="/heatmap">Rescue Heatmap</a> | <a href="/impact">Impact</a></p>
      </main>`,
  },
  {
    route: '/heatmap',
    title: 'Lahore Food Rescue Heatmap | SharePlate',
    description: 'Neighborhood-level giving and food rescue density across Lahore.',
    breadcrumb: 'Heatmap',
    ogImage: `${SITE_URL}/assets/hero-biryani-plate.jpg`,
    ogImageAlt: 'Lahore neighborhood food rescue heatmap on SharePlate',
    bodyHtml: `
      <main>
        <h1>Lahore surplus and need heatmap</h1>
        <p>Neighborhood-level view of food giving, receiving, and rescue gaps across Lahore, aggregated to protect donor and household privacy.</p>
        <p><a href="/">Home</a> | <a href="/flow-map">Food Flow Map</a> | <a href="/impact">Impact</a></p>
      </main>`,
  },
  {
    route: '/terms',
    title: 'Terms of Service | SharePlate Lahore',
    description:
      'Terms of service governing food donors, verified shelters, and volunteer riders using SharePlate across Lahore.',
    breadcrumb: 'Terms of Service',
    ogImage: `${SITE_URL}/assets/hero-biryani-plate.jpg`,
    ogImageAlt: 'SharePlate Lahore Terms of Service',
    bodyHtml: `
      <main>
        <h1>Terms of Service</h1>
        <p>Effective date: December 25, 2026 &bull; SharePlate Lahore (shareplate.online).</p>
        <p>SharePlate connects restaurants, banquet halls, and households with surplus food to verified shelters and volunteer riders free of charge. Donors must post only safe, wholesome food, and recipients inspect food upon handover.</p>
        <p><a href="/">Home</a> | <a href="/privacy">Privacy Policy</a></p>
      </main>`,
  },
  {
    route: '/privacy',
    title: 'Privacy Policy | SharePlate Lahore',
    description:
      'How SharePlate protects donor, shelter, and volunteer privacy and approximates pickup locations across Lahore.',
    breadcrumb: 'Privacy Policy',
    ogImage: `${SITE_URL}/assets/hero-biryani-plate.jpg`,
    ogImageAlt: 'SharePlate Lahore Privacy Policy',
    bodyHtml: `
      <main>
        <h1>Privacy Policy</h1>
        <p>Effective date: December 25, 2026 &bull; SharePlate Lahore (shareplate.online).</p>
        <p>Exact pickup addresses are hidden from public listings until a claim is confirmed. SharePlate never sells personal data and aggregates public maps and analytics by neighborhood only.</p>
        <p><a href="/">Home</a> | <a href="/terms">Terms of Service</a></p>
      </main>`,
  },
];

function escapeHtmlAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function replaceMeta(html, regex, replacement) {
  return regex.test(html) ? html.replace(regex, replacement) : html;
}

function run() {
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error(`Expected built index.html at ${indexPath}. Run "vite build" first.`);
  }
  const baseHtml = fs.readFileSync(indexPath, 'utf8');

  for (const page of ROUTES) {
    const canonicalUrl = `${SITE_URL}${page.route}`;
    const safeTitle = escapeHtmlAttr(page.title);
    const safeDesc = escapeHtmlAttr(page.description);
    const safeImage = escapeHtmlAttr(page.ogImage);
    const safeImageAlt = escapeHtmlAttr(page.ogImageAlt);

    let html = baseHtml;
    html = replaceMeta(html, /<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
    html = replaceMeta(
      html,
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${safeDesc}" />`
    );
    html = replaceMeta(
      html,
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${canonicalUrl}" />`
    );
    html = replaceMeta(
      html,
      /<link\s+rel="alternate"\s+hreflang="en-PK"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="en-PK" href="${canonicalUrl}" />`
    );
    html = replaceMeta(
      html,
      /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="x-default" href="${canonicalUrl}" />`
    );
    html = replaceMeta(
      html,
      /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`
    );
    html = replaceMeta(
      html,
      /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:description" content="${safeDesc}" />`
    );
    html = replaceMeta(
      html,
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${canonicalUrl}" />`
    );
    html = replaceMeta(
      html,
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image" content="${safeImage}" />`
    );
    html = replaceMeta(
      html,
      /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:image:alt" content="${safeImageAlt}" />`
    );
    html = replaceMeta(
      html,
      /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`
    );
    html = replaceMeta(
      html,
      /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:description" content="${safeDesc}" />`
    );
    html = replaceMeta(
      html,
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:image" content="${safeImage}" />`
    );
    html = replaceMeta(
      html,
      /<meta\s+name="twitter:image:alt"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:image:alt" content="${safeImageAlt}" />`
    );

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: page.breadcrumb, item: canonicalUrl },
      ],
    };

    const webPageSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: page.title,
      description: page.description,
      inLanguage: 'en-PK',
      dateModified: '2026-12-26',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      ...(page.route === '/how-it-works'
        ? {
            speakable: {
              '@type': 'SpeakableSpecification',
              cssSelector: ['h1', 'h2', 'h3'],
            },
          }
        : {}),
    };

    const extraScripts = [
      `<script id="sp-webpage-jsonld" type="application/ld+json">${JSON.stringify(webPageSchema)}</script>`,
      `<script id="sp-breadcrumb-jsonld" type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>`,
      page.jsonLd
        ? `<script id="sp-prerender-jsonld" type="application/ld+json">${JSON.stringify(page.jsonLd)}</script>`
        : '',
    ]
      .filter(Boolean)
      .join('\n    ');

    html = html.replace('</head>', `    ${extraScripts}\n  </head>`);
    html = html.replace(
      /<div id="root">[\s\S]*?<\/div>/,
      `<div id="root">\n      <noscript>${page.bodyHtml}\n      </noscript>\n    </div>`
    );

    const outDir = path.join(DIST_DIR, page.route.slice(1));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }

  console.log(`[prerender-meta] Generated ${ROUTES.length} static SEO/GEO/AEO route HTML files.`);
}

run();

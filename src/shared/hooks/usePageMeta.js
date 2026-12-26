import { useEffect } from 'react';

const SITE_URL = 'https://shareplate.online';
const DEFAULT_TITLE = 'SharePlate - Good food deserves a plate, not a bin';
const DEFAULT_DESCRIPTION =
  'SharePlate connects restaurants, wedding halls, bakeries, and households across Lahore with surplus food to verified NGOs, shelters, and volunteer riders in under 60 minutes.';
const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/hero-biryani-plate.jpg`;
const DEFAULT_OG_IMAGE_ALT =
  'Freshly prepared biryani representing dignified surplus food rescue in Lahore on SharePlate';

function setMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => {
      if (k !== 'content') el.setAttribute(k, v);
    });
    document.head.appendChild(el);
  }
  el.setAttribute('content', attrs.content);
}

/**
 * Updates per-route document title, meta description, canonical URL, Open Graph tags,
 * robots indexing directive, optional BreadcrumbList, and custom JSON-LD for SPA navigation.
 */
export function usePageMeta({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  canonicalPath = '/',
  noIndex = false,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  ogImageAlt = DEFAULT_OG_IMAGE_ALT,
  breadcrumbs = null,
  jsonLd = null,
  jsonLdId = 'sp-page-jsonld',
} = {}) {
  const breadcrumbsKey = breadcrumbs ? JSON.stringify(breadcrumbs) : '';
  const jsonLdKey = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const canonicalUrl = `${SITE_URL}${canonicalPath}`;
    document.title = title;

    setMeta('meta[name="description"]', { name: 'description', content: description });
    setMeta('meta[property="og:type"]', { property: 'og:type', content: ogType });
    setMeta('meta[property="og:title"]', { property: 'og:title', content: title });
    setMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    setMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
    setMeta('meta[property="og:image"]', { property: 'og:image', content: ogImage });
    setMeta('meta[property="og:image:alt"]', { property: 'og:image:alt', content: ogImageAlt });
    setMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
    setMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });
    setMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: ogImage });
    setMeta('meta[name="twitter:image:alt"]', { name: 'twitter:image:alt', content: ogImageAlt });

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    if (!noIndex) {
      ['en-PK', 'x-default'].forEach((hreflang) => {
        const selector = `link[rel="alternate"][hreflang="${hreflang}"]`;
        let altLink = document.head.querySelector(selector);
        if (!altLink) {
          altLink = document.createElement('link');
          altLink.setAttribute('rel', 'alternate');
          altLink.setAttribute('hreflang', hreflang);
          document.head.appendChild(altLink);
        }
        altLink.setAttribute('href', canonicalUrl);
      });
    }

    setMeta('meta[name="robots"]', {
      name: 'robots',
      content: noIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    });

    const injectedIds = [];

    if (breadcrumbsKey && !noIndex) {
      const bcId = 'sp-breadcrumb-jsonld';
      const parsedCrumbs = JSON.parse(breadcrumbsKey);
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: parsedCrumbs.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: item.path.startsWith('http') ? item.path : `${SITE_URL}${item.path}`,
        })),
      };
      let bcScript = document.getElementById(bcId);
      if (!bcScript) {
        bcScript = document.createElement('script');
        bcScript.id = bcId;
        bcScript.type = 'application/ld+json';
        document.head.appendChild(bcScript);
      }
      bcScript.textContent = JSON.stringify(schema);
      injectedIds.push(bcId);
    }

    if (jsonLdKey && !noIndex) {
      let ldScript = document.getElementById(jsonLdId);
      if (!ldScript) {
        ldScript = document.createElement('script');
        ldScript.id = jsonLdId;
        ldScript.type = 'application/ld+json';
        document.head.appendChild(ldScript);
      }
      ldScript.textContent = jsonLdKey;
      injectedIds.push(jsonLdId);
    }

    return () => {
      injectedIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
    };
  }, [
    title,
    description,
    canonicalPath,
    noIndex,
    ogType,
    ogImage,
    ogImageAlt,
    breadcrumbsKey,
    jsonLdKey,
    jsonLdId,
  ]);
}

export default usePageMeta;

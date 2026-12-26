import { useEffect } from 'react';

/**
 * Lightweight IntersectionObserver hook that reveals elements with `[data-reveal]`
 * inside the document using Apple-style critically damped motion.
 * Immediately reveals visible/above-fold elements and falls back quickly so
 * no card or section can ever remain stuck invisible.
 */
export function useScrollReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('[data-reveal]'));
    if (nodes.length === 0) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((el) => el.classList.add('is-revealed'));
      return undefined;
    }

    const vh = window.innerHeight || 800;
    nodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.05) {
        el.classList.add('is-revealed');
      }
    });

    const pending = nodes.filter((el) => !el.classList.contains('is-revealed'));
    if (pending.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 40px 0px' }
    );

    pending.forEach((el) => observer.observe(el));

    // Safety net: ensure nothing stays hidden after navigation/layout shifts
    const fallbackTimer = window.setTimeout(() => {
      pending.forEach((el) => el.classList.add('is-revealed'));
      observer.disconnect();
    }, 600);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, []);
}

export default useScrollReveal;

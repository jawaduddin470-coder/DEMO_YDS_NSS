import { useEffect, useRef, useState } from 'react';

/**
 * Observes an element entering the viewport and applies `.is-visible`
 * for controlled upward/downward architectural reveal transitions.
 * Uses `.yds-motion-ready` on <html> so content never stays hidden if JS fails.
 * Respects `prefers-reduced-motion` and falls back to visible if
 * IntersectionObserver is unavailable.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(threshold = 0.12) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    document.documentElement.classList.add('yds-motion-ready');

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    let lastY = window.scrollY;

    const observer = new IntersectionObserver(
      (entries) => {
        const currentY = window.scrollY;
        const dir = currentY < lastY ? 'down' : 'up';
        lastY = currentY;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset['revealDir'] = dir;
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold, rootMargin: '0px 0px -36px 0px' },
    );

    observer.observe(el);

    const fallbackTimer = window.setTimeout(() => setVisible(true), 1600);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, [threshold]);

  return { ref, visible };
}

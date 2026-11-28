import { useEffect, type RefObject } from 'react';

export function useEditorialMotion(rootRef: RefObject<HTMLElement | null>, depsKey: string | number) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    document.documentElement.classList.add('yds-motion-ready');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealTargets = Array.from(root.querySelectorAll<HTMLElement>('[data-editorial-reveal]'));

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      revealTargets.forEach((el) => el.classList.add('is-revealed'));
      root.style.setProperty('--scroll-y', '0');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );

    revealTargets.forEach((el) => observer.observe(el));

    const fallbackTimer = window.setTimeout(() => {
      revealTargets.forEach((el) => el.classList.add('is-revealed'));
    }, 1800);

    let rafId = 0;
    const updateScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const y = Math.min(2400, Math.max(0, window.scrollY));
        root.style.setProperty('--scroll-y', y.toFixed(1));
      });
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });

    return () => {
      window.clearTimeout(fallbackTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScroll);
      observer.disconnect();
    };
  }, [rootRef, depsKey]);
}

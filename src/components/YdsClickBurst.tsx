import { useEffect, useRef } from 'react';

const SKIP_SELECTOR = 'input, textarea, select, [contenteditable="true"]';
const RAY_COUNT = 12;
const BURST_DURATION_MS = 660;
const MAX_ACTIVE_BURSTS = 4;

export function YdsClickBurst() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotionQuery.matches) return;
      if (e.button !== undefined && e.button > 0) return;

      const target = e.target as Element | null;
      if (target?.closest(SKIP_SELECTOR)) return;

      const layer = layerRef.current;
      if (!layer) return;

      // Cap concurrent bursts so rapid repeated clicks stay crisp
      while (layer.childElementCount >= MAX_ACTIVE_BURSTS) {
        layer.firstElementChild?.remove();
      }

      const burst = document.createElement('div');
      burst.className = 'yds-click-burst';
      burst.style.left = `${e.clientX}px`;
      burst.style.top = `${e.clientY}px`;

      const flash = document.createElement('span');
      flash.className = 'yds-burst-flash';
      burst.appendChild(flash);

      const halo = document.createElement('span');
      halo.className = 'yds-burst-halo';
      burst.appendChild(halo);

      const ripple = document.createElement('span');
      ripple.className = 'yds-burst-ripple';
      burst.appendChild(ripple);

      for (let i = 0; i < RAY_COUNT; i++) {
        const ray = document.createElement('span');
        ray.className = `yds-burst-ray ${i % 2 === 0 ? 'is-gold' : 'is-emerald'}`;
        ray.style.setProperty('--ray-angle', `${i * (360 / RAY_COUNT)}deg`);
        burst.appendChild(ray);
      }

      layer.appendChild(burst);

      window.setTimeout(() => {
        burst.remove();
      }, BURST_DURATION_MS);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return <div ref={layerRef} className="yds-burst-layer" aria-hidden="true" />;
}

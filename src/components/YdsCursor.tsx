import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="option"], .yds-party-orb, .yds-portrait-card, .yds-coorg-pillar';
const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

export function YdsCursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const innerRingRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncEnabled = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    syncEnabled();
    finePointer.addEventListener('change', syncEnabled);
    reducedMotion.addEventListener('change', syncEnabled);

    return () => {
      finePointer.removeEventListener('change', syncEnabled);
      reducedMotion.removeEventListener('change', syncEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const dot = dotRef.current;
    const innerRing = innerRingRef.current;
    const ring = ringRef.current;
    if (!dot || !innerRing || !ring) return;

    let targetX = -100;
    let targetY = -100;
    let innerX = -100;
    let innerY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;
    let isVisible = false;

    const tick = () => {
      const idx = targetX - innerX;
      const idy = targetY - innerY;
      innerX += idx * 0.34;
      innerY += idy * 0.34;

      const dx = targetX - ringX;
      const dy = targetY - ringY;
      ringX += dx * 0.18;
      ringY += dy * 0.18;

      innerRing.style.transform = `translate3d(${innerX.toFixed(1)}px, ${innerY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%)`;

      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15 || Math.abs(idx) > 0.15 || Math.abs(idy) > 0.15) {
        rafId = requestAnimationFrame(tick);
      } else {
        innerX = targetX;
        innerY = targetY;
        ringX = targetX;
        ringY = targetY;
        innerRing.style.transform = `translate3d(${innerX.toFixed(1)}px, ${innerY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        rafId = 0;
      }
    };

    const setCursorVisible = (next: boolean) => {
      if (isVisible === next) return;
      isVisible = next;
      const val = next ? '1' : '0';
      dot.style.opacity = val;
      innerRing.style.opacity = val;
      ring.style.opacity = val;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;

      targetX = e.clientX;
      targetY = e.clientY;
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;

      const target = e.target as Element | null;
      const isTextField = Boolean(target?.closest(TEXT_INPUT_SELECTOR));
      const isInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));

      setCursorVisible(!isTextField);
      const active = isInteractive && !isTextField;
      ring.classList.toggle('is-interactive', active);
      innerRing.classList.toggle('is-interactive', active);
      dot.classList.toggle('is-interactive', active);

      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerDown = () => {
      ring.classList.add('is-pressed');
      innerRing.classList.add('is-pressed');
    };
    const onPointerUp = () => {
      ring.classList.remove('is-pressed');
      innerRing.classList.remove('is-pressed');
    };
    const onMouseLeave = () => setCursorVisible(false);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="yds-cursor-root" aria-hidden="true">
      <div ref={ringRef} className="yds-cursor-ring" />
      <div ref={innerRingRef} className="yds-cursor-inner-ring" />
      <div ref={dotRef} className="yds-cursor-dot" />
    </div>
  );
}

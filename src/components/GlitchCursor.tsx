import React, { useEffect, useRef } from 'react';

/**
 * Custom Glitch tactical cursor for fine-pointer desktop viewports.
 * Respects prefers-reduced-motion and never blocks clicks.
 */
export function GlitchCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const burstRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mqFine.matches || mqReduced.matches) return;

    const root = document.documentElement;
    root.classList.add('mm-cursor-enabled');

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let lastX = -100;
    let lastY = -100;
    let visible = false;
    let rafId = 0;
    let glitchTimer = 0;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const burst = burstRef.current;

    const setHoverState = (target: EventTarget | null) => {
      if (!ring || !dot) return;
      const el = target instanceof Element ? target : null;
      const interactive = el?.closest(
        'a, button, [role="button"], input, select, textarea, .mm-glitch-banner, .sa-navbar-tab',
      );
      const isBanner = Boolean(el?.closest('.mm-glitch-banner'));
      ring.classList.toggle('is-hover', Boolean(interactive));
      ring.classList.toggle('is-banner', isBanner);
      dot.classList.toggle('is-hover', Boolean(interactive));
    };

    const pulseGlitch = (ms = 220) => {
      if (!ring || !dot) return;
      ring.classList.add('is-glitch');
      dot.classList.add('is-glitch');
      window.clearTimeout(glitchTimer);
      glitchTimer = window.setTimeout(() => {
        ring.classList.remove('is-glitch');
        dot.classList.remove('is-glitch');
      }, ms);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        visible = true;
        if (dot) dot.style.opacity = '1';
        if (ring) ring.style.opacity = '1';
      }
      const speed = Math.hypot(targetX - lastX, targetY - lastY);
      lastX = targetX;
      lastY = targetY;
      if (speed > 26) pulseGlitch(160);
      if (dot) {
        dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      if (ring && speed > 140) {
        ringX = targetX;
        ringY = targetY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      setHoverState(e.target);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pulseGlitch(280);
      if (ring) ring.classList.add('is-down');
      if (burst) {
        burst.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
        burst.classList.remove('is-firing');
        // Force reflow to restart burst animation cleanly
        void burst.offsetWidth;
        burst.classList.add('is-firing');
      }
    };

    const onUp = () => {
      if (ring) ring.classList.remove('is-down');
    };

    const onLeave = () => {
      visible = false;
      if (dot) dot.style.opacity = '0';
      if (ring) ring.style.opacity = '0';
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.42;
      ringY += (targetY - ringY) * 0.42;
      if (ring) {
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      root.classList.remove('mm-cursor-enabled');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(glitchTimer);
    };
  }, []);

  return (
    <div className="mm-cursor-layer" aria-hidden="true">
      <div ref={ringRef} className="mm-cursor-ring" />
      <div ref={dotRef} className="mm-cursor-dot" />
      <div ref={burstRef} className="mm-cursor-burst" />
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { BRAND_ASSETS } from '../data/storeData';

interface GlitchBootScreenProps {
  storeName?: string;
  onComplete: () => void;
}

export function GlitchBootScreen({ storeName = 'MixMart', onComplete }: GlitchBootScreenProps) {
  const [exiting, setExiting] = useState(false);
  const doneRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const clearTimers = () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };

    const finish = (exitDelayMs: number) => {
      if (doneRef.current) return;
      doneRef.current = true;
      setExiting(true);
      const t = window.setTimeout(onComplete, exitDelayMs);
      timersRef.current.push(t);
    };

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const holdTimer = window.setTimeout(() => finish(reduced ? 180 : 420), reduced ? 400 : 1850);
    timersRef.current.push(holdTimer);

    return clearTimers;
  }, [onComplete]);

  const handleSkip = () => {
    if (doneRef.current || exiting) return;
    doneRef.current = true;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setExiting(true);
    const t = window.setTimeout(onComplete, 260);
    timersRef.current.push(t);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${storeName}`}
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#07080b] text-[#eceef2] select-none overflow-hidden cursor-pointer mm-boot-stage ${
        exiting ? 'mm-boot-exit' : ''
      }`}
    >
      {/* Full-screen RGB glitch & scanline backdrop layers */}
      <div className="mm-boot-grid" aria-hidden="true" />
      <div className="mm-boot-scanlines" aria-hidden="true" />
      <div className="mm-boot-flash" aria-hidden="true" />
      <div className="mm-boot-tear mm-boot-tear-1" aria-hidden="true" />
      <div className="mm-boot-tear mm-boot-tear-2" aria-hidden="true" />
      <div className="mm-boot-tear mm-boot-tear-3" aria-hidden="true" />
      <div className="mm-boot-tear mm-boot-tear-4" aria-hidden="true" />
      <div className="mm-boot-rgb-edge" aria-hidden="true" />
      <div className="mm-boot-sweep" aria-hidden="true" />

      {/* Center Minimal Composition: Spinning Green Circle + MixMart Icon + MixMart Label */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6">
        <div className="relative size-32 sm:size-36 flex items-center justify-center mb-6 mm-boot-logo-glitch">
          {/* Soft ambient glow */}
          <div
            className="absolute inset-0 rounded-full bg-[rgb(var(--cl-accent))]/18 blur-2xl"
            aria-hidden="true"
          />

          {/* Outer dim circular track */}
          <div
            className="absolute inset-0 rounded-full border-2 border-[rgb(var(--cl-accent))]/15"
            aria-hidden="true"
          />

          {/* Primary spinning green circle */}
          <div
            className="absolute inset-0 rounded-full mm-boot-ring-spin"
            aria-hidden="true"
          />

          {/* Subtle counter-rotating inner arc */}
          <div
            className="absolute inset-2.5 rounded-full mm-boot-ring-reverse"
            aria-hidden="true"
          />

          {/* MixMart Icon */}
          <div className="relative size-22 sm:size-24 rounded-full overflow-hidden bg-black border border-white/10 shadow-[0_0_32px_rgba(var(--cl-accent),0.22)]">
            <img
              src={BRAND_ASSETS.logo}
              alt={storeName}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Store Name directly beneath icon */}
        <div className="pr-0 -mr-[0.26em]">
          <h1
            data-text={storeName.toUpperCase()}
            className="mm-boot-title font-mono text-3xl sm:text-4xl font-bold uppercase tracking-[0.26em] text-white"
          >
            {storeName.toUpperCase()}
          </h1>
        </div>
      </div>

      {/* Bottom Click to Skip */}
      <p className="absolute bottom-8 sm:bottom-10 left-0 right-0 text-center z-10 font-mono text-xs uppercase tracking-[0.24em] text-[#9aa2b2] hover:text-white transition-colors">
        Click to skip
      </p>
    </div>
  );
}

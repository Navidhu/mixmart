import React from 'react';
import { Clock, Shield, Wrench } from 'lucide-react';
import { BRAND_ASSETS } from '../data/storeData';
import { GlitchButton, SocialGlyph } from './GlitchUI';

export function MaintenanceScreen({
  storeName,
  message,
  eta,
  discordUrl,
  showPoweredBy = true,
  onOpenAdminLogin,
}: {
  storeName: string;
  message: string;
  eta: string;
  discordUrl: string;
  showPoweredBy?: boolean;
  onOpenAdminLogin: () => void;
}) {
  return (
    <div className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center p-6 bg-[#07080b] text-[#eceef2] overflow-hidden mm-boot-stage">
      {/* Full-screen glitch backdrop matching GlitchBootScreen */}
      <div className="mm-boot-grid" aria-hidden="true" />
      <div className="mm-boot-scanlines" aria-hidden="true" />
      <div className="mm-boot-flash" aria-hidden="true" />
      <div className="mm-boot-tear mm-boot-tear-1" aria-hidden="true" />
      <div className="mm-boot-tear mm-boot-tear-2" aria-hidden="true" />
      <div className="mm-boot-tear mm-boot-tear-3" aria-hidden="true" />
      <div className="mm-boot-tear mm-boot-tear-4" aria-hidden="true" />
      <div className="mm-boot-rgb-edge" aria-hidden="true" />
      <div className="mm-boot-sweep" aria-hidden="true" />

      <div className="relative z-10 max-w-xl w-full flex flex-col items-center text-center">
        {/* Spinning green circle around MixMart Icon */}
        <div className="relative size-28 sm:size-32 flex items-center justify-center mb-6 mm-boot-logo-glitch">
          <div
            className="absolute inset-0 rounded-full bg-[rgb(var(--cl-accent))]/20 blur-2xl"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 rounded-full border-2 border-[rgb(var(--cl-accent))]/18"
            aria-hidden="true"
          />
          <div className="absolute inset-0 rounded-full mm-boot-ring-spin" aria-hidden="true" />
          <div className="absolute inset-2.5 rounded-full mm-boot-ring-reverse" aria-hidden="true" />
          <div className="relative size-20 sm:size-22 rounded-full overflow-hidden bg-black border border-white/10 shadow-[0_0_32px_rgba(var(--cl-accent),0.25)]">
            <img
              src={BRAND_ASSETS.logo}
              alt={storeName}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-accent-text mb-3 px-3 py-1 corner-xs bg-accent-500/15 border border-accent-500/40">
          <Wrench className="size-3.5" />
          <span>System Maintenance</span>
        </p>

        {/* RGB Glitch Headline */}
        <div className="-mr-[0.18em] mb-4">
          <h1
            data-text={storeName.toUpperCase()}
            className="mm-boot-title font-mono text-3xl sm:text-5xl font-bold uppercase tracking-[0.18em] text-white"
          >
            {storeName.toUpperCase()}
          </h1>
        </div>

        <p className="text-sm sm:text-base text-[#c7cdd9] leading-relaxed max-w-md mb-5">
          {message}
        </p>

        {eta && (
          <p className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm text-white bg-[#12151d]/90 border border-accent-500/40 px-4 py-2 corner-xs mb-7">
            <Clock className="size-4 text-accent-text" />
            <span>ETA: {eta}</span>
          </p>
        )}

        <div className="flex flex-wrap gap-3 justify-center">
          <a
            href={discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glitch-btn glitch-btn-primary glitch-btn-sm"
          >
            <span className="anim" aria-hidden="true" />
            <SocialGlyph name="discord" className="size-4" />
            <span>Join Discord</span>
          </a>
          <GlitchButton variant="secondary" size="sm" onClick={onOpenAdminLogin}>
            <Shield className="size-4" />
            <span>Admin Access</span>
          </GlitchButton>
        </div>

        {showPoweredBy && (
          <p className="mt-10 text-xs font-mono uppercase tracking-[0.2em] text-[#8d96a6]">
            Powered by{' '}
            <span className="text-accent-text font-semibold">Navidhu</span>
          </p>
        )}
      </div>
    </div>
  );
}

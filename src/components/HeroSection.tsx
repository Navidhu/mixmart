import React from 'react';
import { Search, ShoppingCart } from 'lucide-react';
import {
  ABOUT_PILLARS,
  BRAND_ASSETS,
  HOW_IT_WORKS_STEPS,
  MARQUEE_ITEMS,
  type PaymentDetailsConfig,
} from '../data/storeData';
import { GlitchButton, Rail, ScrollReveal, SectionHeading, StoreIcon } from './GlitchUI';

interface HeroSectionProps {
  storeName: string;
  paymentDetails: PaymentDetailsConfig;
  onOpenSearch: () => void;
  onShopNow: () => void;
  onReadReviews: () => void;
  onCopy: (text: string, label: string) => void;
}

export function HeroSection({
  storeName,
  paymentDetails,
  onOpenSearch,
  onShopNow,
  onReadReviews,
}: HeroSectionProps) {

  return (
    <>
      {/* Main Hero */}
      <section className="relative z-10 min-h-[calc(100vh-6.75rem)] flex items-center justify-center py-16 px-4">
        <div className="max-w-4xl mx-auto text-center w-full mm-hero-enter">
          {/* Floating Brand Logo Mark */}
          <div className="mb-6 flex justify-center">
            <div className="relative size-16 sm:size-20 corner-sm chamfer chamfer-accent bg-black overflow-hidden mm-float mm-glitch-banner cursor-pointer">
              <img
                src={BRAND_ASSETS.logo}
                alt={storeName}
                className="w-full h-full object-cover mm-glitch-banner-img"
              />
              <span
                className="mm-glitch-banner-layer mm-glitch-banner-layer-r"
                style={{ backgroundImage: `url(${BRAND_ASSETS.logo})` }}
                aria-hidden="true"
              />
              <span
                className="mm-glitch-banner-layer mm-glitch-banner-layer-c"
                style={{ backgroundImage: `url(${BRAND_ASSETS.logo})` }}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Kicker with animated underline */}
          <p className="inline-block font-mono text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-t-muted mb-5 relative pb-1">
            <span className="relative z-10">{storeName} Official Store</span>
            <span
              className="block mx-auto mt-1 h-[2px] w-20 bg-gradient-to-r from-transparent via-accent-500 to-transparent mm-pulse-line"
              aria-hidden="true"
            />
          </p>

          {/* Headline with exact Glitch highlight */}
          <h1 className="font-mono font-bold uppercase tracking-tight leading-[1.06] text-4xl sm:text-5xl lg:text-[4.25rem] text-t-primary">
            <span className="block mb-2">Boosts, accounts &amp;</span>
            <span className="glitch" data-glitch="minecraft capes">
              minecraft capes
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-base sm:text-lg text-t-muted max-w-xl mx-auto leading-relaxed">
            Discord Server Boosts, Minecraft Premium Accounts, and 6 rare capes. Pay via{' '}
            {paymentDetails.bank.bankName} or Ez Cash and upload your receipt right at checkout.
          </p>

          {/* Search trigger chamfered bar */}
          <div className="mt-9 max-w-xl mx-auto">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search for products (Ctrl K)"
              className="w-full chamfer chamfer-sm chamfer-hover text-start cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:py-4">
                <span className="inline-flex items-center gap-3 text-t-muted text-sm sm:text-[0.95rem]">
                  <Search className="size-4.5 text-t-muted group-hover:text-accent-text transition-colors shrink-0" />
                  <span>Search Discord boosts, accounts, capes...</span>
                </span>
                <kbd className="font-mono text-[10px] font-semibold uppercase tracking-widest px-2 py-1 bg-b-primary border border-border text-t-muted rounded-sm shrink-0">
                  Ctrl K
                </kbd>
              </div>
            </button>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <GlitchButton variant="primary" size="default" onClick={onShopNow} className="text-sm px-7 py-2.5">
              <span>Shop now</span>
              <ShoppingCart className="size-4" />
            </GlitchButton>
            <GlitchButton variant="secondary" size="default" onClick={onReadReviews} className="text-sm px-7 py-2.5">
              <span>Read reviews</span>
            </GlitchButton>
          </div>
        </div>
      </section>

      {/* Smooth Live Price Ticker Marquee */}
      <div className="relative z-10 border-y border-border/80 bg-b-secondary/60 backdrop-blur-xs overflow-hidden py-3 mb-14 lg:mb-20 mm-marquee-wrap">
        <div className="mm-marquee-track gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.16em] text-t-muted whitespace-nowrap"
            >
              <span className="size-1.5 rounded-full bg-accent-500" aria-hidden="true" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Brand Banner Showcase (Interactive Glitch on Hover) */}
      <ScrollReveal className="relative z-10 container mx-auto px-4 lg:px-8 mb-10 lg:mb-14">
        <div className="chamfer chamfer-hover group overflow-hidden">
          <div className="relative aspect-[21/7] w-full overflow-hidden bg-black corner-inner mm-glitch-banner">
            <img
              src={BRAND_ASSETS.banner}
              alt={`${storeName} official banner`}
              className="w-full h-full object-cover mm-glitch-banner-img"
            />
            <span
              className="mm-glitch-banner-layer mm-glitch-banner-layer-r"
              style={{ backgroundImage: `url(${BRAND_ASSETS.banner})` }}
              aria-hidden="true"
            />
            <span
              className="mm-glitch-banner-layer mm-glitch-banner-layer-c"
              style={{ backgroundImage: `url(${BRAND_ASSETS.banner})` }}
              aria-hidden="true"
            />
            <span className="mm-glitch-banner-scan" aria-hidden="true" />
            <span className="mm-glitch-banner-bar mm-glitch-banner-bar-1" aria-hidden="true" />
            <span className="mm-glitch-banner-bar mm-glitch-banner-bar-2" aria-hidden="true" />
          </div>
        </div>
      </ScrollReveal>

      {/* About / Who We Are Chamfered Card */}
      <ScrollReveal className="relative z-10 container mx-auto px-4 lg:px-8 mb-10 lg:mb-14">
        <div id="about" className="chamfer scroll-mt-24">
          <div className="p-6 sm:p-8 lg:p-10 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 lg:border-e lg:border-border lg:pe-8">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-t-muted mb-2">
                <span className="text-accent-text font-bold" aria-hidden="true">&gt;_</span>
                <span>About {storeName}</span>
              </p>
              <p className="text-sm sm:text-base text-t-muted leading-relaxed">
                Built for Sri Lankan gamers who want clean LKR pricing, clear boost warranties, and
                fast verification. Transfer via {paymentDetails.bank.bankName} or Ez Cash, upload
                your receipt, and claim your order smoothly.
              </p>
            </div>
            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
              {ABOUT_PILLARS.map((item) => (
                <div key={item.title} className="flex items-start gap-4">
                  <span className="size-11 shrink-0 corner-sm bg-accent-500/15 text-accent-text corner-b corner-b-soft flex items-center justify-center">
                    <StoreIcon name={item.icon} className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-t-muted leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Steps: How It Works */}
      <ScrollReveal>
        <section id="steps" className="relative z-10 container mx-auto px-4 lg:px-8 mb-16 lg:mb-28">
          <SectionHeading kicker="Three steps" lead="How it" glitchWord="Works" />
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
            {HOW_IT_WORKS_STEPS.map((step, idx) => (
              <div key={step.num} className="chamfer chamfer-hover h-full">
                <div className="p-6 flex flex-col h-full">
                  <div className="flex items-center gap-3 mb-5">
                    <span className="font-mono text-xs text-t-muted tracking-widest">{step.num}</span>
                    <Rail delay={`${idx * 1.4}s`} />
                  </div>
                  <div className="flex items-center gap-3.5 mb-3">
                    <span className="size-10 corner-xs bg-b-tertiary border border-border text-accent-text flex items-center justify-center shrink-0">
                      <StoreIcon name={step.icon} className="size-4.5" />
                    </span>
                    <h3 className="font-mono text-base font-bold uppercase tracking-wider text-t-primary">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-sm text-t-muted">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>
    </>
  );
}

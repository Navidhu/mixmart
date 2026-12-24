import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Cpu,
  CreditCard,
  Globe,
  HardDrive,
  Landmark,
  MapPin,
  Server,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_VPS_LOCATIONS,
  VPS_DEFAULT_PRODUCT,
  type CurrencyCode,
  type Product,
  type VpsConfig,
} from '../data/storeData';
import { formatMoney } from '../utils/store';
import { GlitchButton, ScrollReveal, SectionHeading, SocialGlyph } from './GlitchUI';

const VPS_FAQ_ITEMS = [
  {
    q: 'Which Linode VPS plan should I start with?',
    a: 'For small bots, V2Ray nodes, or test sites, start with the 2 TB Bandwidth plan (LKR 400). If you run Minecraft servers, heavy scripts, or high-traffic apps, pick the 4 TB or 5 TB plan.',
  },
  {
    q: "What's the difference between NVMe storage and bandwidth?",
    a: 'NVMe storage is the high-speed disk space for your OS, files, and databases. Bandwidth (2 TB, 4 TB, or 5 TB) is the total monthly data your cloud server can transfer.',
  },
  {
    q: 'How long is a VPS term & can it be renewed?',
    a: 'Every Linode VPS plan is valid for 30 days working (no renewal). When your 30-day term ends, simply place a new order for a fresh server.',
  },
  {
    q: 'What happens after I request a server?',
    a: "Pay via Bank Transfer, Card Payment, or Ez Cash and upload your receipt at checkout. An admin verifies your payment quickly and delivers your server IP & root credentials in Order Chat.",
  },
  {
    q: 'Where can I find my VPS login details?',
    a: 'Open the Orders tab in the top bar (sign in with Google or email code) and click Order Chat on your order to view your server IP, password, and setup instructions.',
  },
] as const;

export function VpsPage({
  currency,
  discordUrl,
  vpsProduct,
  vpsConfig,
  onOrderPlan,
}: {
  currency: CurrencyCode;
  discordUrl: string;
  vpsProduct?: Product;
  vpsConfig?: VpsConfig;
  onOrderPlan: (product: Product, variantId: string) => void;
}) {
  const locations =
    vpsConfig?.locations && vpsConfig.locations.length > 0
      ? vpsConfig.locations
      : DEFAULT_VPS_LOCATIONS;

  const [selectedLoc, setSelectedLoc] = useState<string>(
    `${locations[0]?.flag ?? '🇸🇬'} ${locations[0]?.name ?? 'Singapore'}`,
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const liveProduct = vpsProduct ?? VPS_DEFAULT_PRODUCT;
  const livePlans =
    liveProduct.variants.length > 0 ? liveProduct.variants : VPS_DEFAULT_PRODUCT.variants;

  const activeLocValid = locations.some((l) => `${l.flag} ${l.name}`.trim() === selectedLoc);
  const effectiveLoc = activeLocValid
    ? selectedLoc
    : `${locations[0]?.flag ?? '🇸🇬'} ${locations[0]?.name ?? 'Singapore'}`.trim();

  const handleSelectPlan = (plan: {
    id: string;
    label: string;
    priceLkr: number;
    warranty?: string;
    image?: string;
  }) => {
    const locSlug = effectiveLoc
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const variantId = `${plan.id}-${locSlug || 'sg'}`;
    const orderProduct: Product = {
      ...liveProduct,
      image: plan.image || liveProduct.image || '/images/mixmart/vps-hero.png',
      variants: [
        {
          id: variantId,
          label: `${plan.label} · ${effectiveLoc}`,
          priceLkr: plan.priceLkr,
          warranty: plan.warranty || '30 Days (No Renew)',
          stock: null,
        },
      ],
    };
    onOrderPlan(orderProduct, variantId);
  };

  return (
    <section className="relative z-10 container mx-auto px-4 lg:px-8 py-12 lg:py-20 space-y-16">
      {/* Split Hero Showcase (inspired by reference, styled in MixMart cyber theme) */}
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 corner-xs border border-accent-500/45 bg-accent-500/12 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-accent-text">
            <span className="size-2 rounded-full bg-accent-500 animate-pulse" aria-hidden="true" />
            <span>Linode Cloud VPS · 30-Day Working</span>
          </div>

          <h1 className="font-mono text-3xl sm:text-5xl font-bold uppercase tracking-tight text-t-primary leading-[1.08]">
            Linode VPS,{' '}
            <span className="text-accent-text">Built for Speed.</span>
          </h1>

          <p className="text-sm sm:text-base text-t-muted max-w-xl leading-relaxed">
            {liveProduct.summary ||
              'High-performance Linode cloud servers across Singapore, USA, Canada, UK & Australia. 30-day working guarantee (no renewal) starting from LKR 400.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <GlitchButton
              variant="primary"
              onClick={() => document.getElementById('vps-plans')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <span>View VPS Plans</span>
              <ArrowRight className="size-4" />
            </GlitchButton>
            <GlitchButton
              variant="secondary"
              onClick={() => document.getElementById('vps-payment')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <span>Payment Methods</span>
            </GlitchButton>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-xs text-t-muted">
            <span className="inline-flex items-center gap-1.5 text-success">
              <ShieldCheck className="size-4" /> 30-Day Working (No Renew)
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5 text-accent-text">
              <Zap className="size-4" /> Fast NVMe SSD
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5 text-t-primary">
              <Globe className="size-4" /> {locations.length} Regions
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center justify-center">
          <img
            src={
              !liveProduct.image || liveProduct.image === '/images/mixmart/vps-hero.jpg'
                ? '/images/mixmart/vps-hero.png'
                : liveProduct.image
            }
            alt={liveProduct.name}
            className="w-full max-w-[440px] h-auto object-contain drop-shadow-[0_18px_42px_rgba(99,102,241,0.35)] select-none"
          />
        </div>
      </div>

      {/* Server Locations Selector */}
      <ScrollReveal className="max-w-6xl mx-auto">
        <div className="chamfer p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-text flex items-center gap-1.5">
                <MapPin className="size-3.5" /> Step 1 · Choose Server Location
              </p>
              <h2 className="font-mono text-lg sm:text-xl font-bold uppercase text-t-primary mt-0.5">
                Server Locations
              </h2>
            </div>
            <span className="font-mono text-xs text-t-muted">
              Selected: <strong className="text-accent-text">{effectiveLoc}</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {locations.map((loc) => {
              const full = `${loc.flag} ${loc.name}`.trim();
              const active = effectiveLoc === full;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedLoc(full)}
                  className={`p-3 text-start corner-xs border transition-colors cursor-pointer flex items-center gap-2.5 ${
                    active
                      ? 'border-accent-500 bg-accent-500/15 text-accent-text'
                      : 'border-border bg-b-tertiary text-t-primary hover:border-accent-500/50'
                  }`}
                >
                  <span className="text-base leading-none">{loc.flag}</span>
                  <span className="font-mono text-xs font-semibold truncate">{loc.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* 3-Column Plans & Pricing */}
      <ScrollReveal className="max-w-6xl mx-auto">
        <div id="vps-plans" className="scroll-mt-24">
          <SectionHeading
            kicker="Step 2 · 30-Day Working (No Renew)"
            lead="Plans &"
            glitchWord="Pricing"
            subtitle="Pick your Linode VPS bandwidth tier. All 3 plans include a 30-day working guarantee."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {livePlans.map((plan, idx) => {
              const isPick = idx === 1 || plan.label.toLowerCase().includes('4 tb');
              const specs = (plan.description || '').split('·').map((s) => s.trim()).filter(Boolean);
              const rawImg = plan.image || liveProduct.image || '/images/mixmart/vps-hero.png';
              const cardImg = rawImg === '/images/mixmart/vps-hero.jpg' ? '/images/mixmart/vps-hero.png' : rawImg;
              const isTransparentHero = cardImg === '/images/mixmart/vps-hero.png';
              return (
                <div
                  key={plan.id}
                  className={`group chamfer chamfer-hover flex flex-col justify-between overflow-hidden mm-snow-cap ${
                    isPick ? 'chamfer-accent' : ''
                  }`}
                >
                  <span className="mm-snow-drift" aria-hidden="true" />
                  <div>
                    {cardImg && (
                      <div className="aspect-video w-full overflow-hidden bg-b-tertiary corner-inner mm-card-shine flex items-center justify-center">
                        <img
                          src={cardImg}
                          alt={plan.label}
                          className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                            isTransparentHero ? 'object-contain p-3 drop-shadow-[0_10px_22px_rgba(99,102,241,0.35)]' : 'object-cover'
                          }`}
                        />
                      </div>
                    )}
                    <div className="p-6 pb-0 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-mono text-sm font-bold uppercase text-t-primary">
                          <span className="size-8 corner-xs bg-accent-500/15 text-accent-text flex items-center justify-center">
                            <Server className="size-4" />
                          </span>
                          <span>{plan.label}</span>
                        </span>
                        <span className="px-2 py-0.5 corner-xs corner-b corner-b-soft font-mono text-[10px] font-bold uppercase tracking-wider text-accent-text">
                          {isPick ? 'Popular' : '30 Days'}
                        </span>
                      </div>

                      <div className="pb-4 border-b border-border/80 flex items-baseline gap-2">
                        <span className="font-mono text-3xl font-bold text-accent-text tabular-nums">
                          {formatMoney(plan.priceLkr, currency)}
                        </span>
                        <span className="font-mono text-xs text-t-muted">/ 30 days (no renew)</span>
                      </div>

                      <ul className="space-y-2 text-xs text-t-muted">
                        {(specs.length > 0
                          ? specs
                          : ['High-Performance Linode Cloud', '30-Day Working Guarantee', 'No Auto-Renewal']
                        ).map((sp, sIdx) => (
                          <li key={sIdx} className="flex items-center gap-2.5">
                            {sIdx === 0 ? (
                              <Cpu className="size-3.5 text-accent-text shrink-0" />
                            ) : sIdx === 1 ? (
                              <HardDrive className="size-3.5 text-accent-text shrink-0" />
                            ) : (
                              <ShieldCheck className="size-3.5 text-accent-text shrink-0" />
                            )}
                            <span>{sp}</span>
                          </li>
                        ))}
                        <li className="flex items-center gap-2.5 text-t-primary font-mono text-[11px]">
                          <MapPin className="size-3.5 text-accent-text shrink-0" />
                          <span>Region: {effectiveLoc}</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="p-6 pt-6">
                    <GlitchButton variant="primary" size="block" onClick={() => handleSelectPlan(plan)}>
                      <ShoppingCart className="size-4" />
                      <span>Select Plan</span>
                      <ArrowRight className="size-4" />
                    </GlitchButton>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* Supported VPS Payment Methods */}
      <ScrollReveal className="max-w-5xl mx-auto">
        <div id="vps-payment" className="chamfer p-6 sm:p-7 scroll-mt-24">
          <h2 className="font-mono text-base font-bold uppercase tracking-wider text-t-primary mb-4">
            VPS Payment Methods
          </h2>
          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-b-tertiary border border-border corner-sm flex items-start gap-3">
              <Landmark className="size-5 text-accent-text shrink-0 mt-0.5" />
              <div>
                <p className="font-mono font-bold uppercase text-t-primary">Bank Transfer</p>
                <p className="text-t-muted mt-0.5">
                  {vpsConfig?.paymentNotes?.bank || "People's Bank Transfer · Upload slip at checkout."}
                </p>
              </div>
            </div>
            <div className="p-4 bg-b-tertiary border border-border corner-sm flex items-start gap-3">
              <CreditCard className="size-5 text-accent-text shrink-0 mt-0.5" />
              <div>
                <p className="font-mono font-bold uppercase text-t-primary">Card Payment</p>
                <p className="text-t-muted mt-0.5">
                  {vpsConfig?.paymentNotes?.card || 'Contact WhatsApp / Discord for instant card pay link.'}
                </p>
              </div>
            </div>
            <div className="p-4 bg-b-tertiary border border-border corner-sm flex items-start gap-3">
              <Smartphone className="size-5 text-accent-text shrink-0 mt-0.5" />
              <div>
                <p className="font-mono font-bold uppercase text-t-primary">Ez Cash</p>
                <p className="text-t-muted mt-0.5">
                  {vpsConfig?.paymentNotes?.ezCash || 'Direct Ez Cash transfer & screenshot upload.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* VPS Frequently Asked Questions (adapted from reference) */}
      <ScrollReveal className="max-w-4xl mx-auto">
        <div className="chamfer p-6 sm:p-8 space-y-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-text">
              VPS Guide
            </p>
            <h2 className="font-mono text-xl sm:text-2xl font-bold uppercase text-t-primary mt-0.5">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-border/80">
            {VPS_FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-3.5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-start cursor-pointer group"
                  >
                    <span className="font-mono text-xs sm:text-sm font-bold text-t-primary group-hover:text-accent-text transition-colors">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`size-4 text-t-muted shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-accent-text' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-xs sm:text-sm text-t-muted leading-relaxed pe-6">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-border/80 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-t-muted">
              Need custom specs or Card Payment link? Reach out directly:
            </span>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://wa.me/94787912230"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-border bg-b-secondary hover:border-accent-500 text-accent-text font-mono text-[11px] uppercase corner-xs"
              >
                <SocialGlyph name="whatsapp" className="size-3.5" />
                <span>WhatsApp 0787912230</span>
              </a>
              <a
                href={discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-accent-500 text-t-accent font-mono text-[11px] font-bold uppercase corner-xs"
              >
                <SocialGlyph name="discord" className="size-3.5" />
                <span>Discord Support</span>
              </a>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

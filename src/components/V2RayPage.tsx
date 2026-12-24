import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Gamepad2,
  Gauge,
  Globe,
  Landmark,
  Monitor,
  Router,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Tv,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  DEFAULT_V2RAY_NETWORKS,
  V2RAY_DEFAULT_PRODUCT,
  type CurrencyCode,
  type Product,
  type V2RayConfig,
} from '../data/storeData';
import { formatMoney } from '../utils/store';
import { GlitchButton, ScrollReveal, SectionHeading, SocialGlyph } from './GlitchUI';

const V2RAY_FEATURES = [
  { icon: Download, title: 'High Speed Download', desc: 'Optimized Singapore & regional nodes for max throughput.' },
  { icon: Zap, title: 'High Speed Upload', desc: 'Consistent upstream bandwidth for calls, backups & streams.' },
  { icon: Tv, title: 'YouTube 4K Streaming', desc: 'Buffer-free 2160p 60fps playback on supported packages.' },
  { icon: Monitor, title: 'Netflix 2K / 4K Supported', desc: 'Clean residential-grade routing for HD & UHD streaming.' },
  { icon: Gamepad2, title: 'Online Gaming Supported', desc: 'Stable low-ping routing for Valorant, PUBG, Roblox & MC.' },
  { icon: Router, title: 'Router Supported', desc: 'Works on OpenWrt / Passwall routers as well as mobile & PC.' },
] as const;

const V2RAY_NETWORKS = [
  { id: 'dialog-mobile-zoom', name: 'Dialog Mobile Zoom', tag: 'Mobile' },
  { id: 'dialog-zoom-router', name: 'Dialog Zoom (Router)', tag: 'Router' },
  { id: 'hutch-zoom', name: 'Hutch Zoom', tag: 'Mobile' },
  { id: 'airtel-260-yt', name: 'Airtel 260 YouTube', tag: 'Mobile' },
  { id: 'airtel-tiktok', name: 'Airtel TikTok', tag: 'Mobile' },
  { id: 'slt-fiber-zoom', name: 'SLT Fiber Zoom', tag: 'Fiber' },
  { id: 'slt-fiber-netflix', name: 'SLT Fiber Netflix', tag: 'Fiber' },
] as const;

const V2RAY_PLANS = [
  { id: '100gb', label: '100GB', priceLkr: 150, badge: 'Starter', desc: '30 Days validity · Ideal for daily browsing & Zoom' },
  { id: '200gb', label: '200GB', priceLkr: 250, badge: 'Value', desc: '30 Days validity · Great for HD streaming & gaming' },
  { id: '300gb', label: '300GB', priceLkr: 350, badge: 'Popular', desc: '30 Days validity · Heavy 4K YouTube & downloads' },
  { id: 'unlimited', label: 'Unlimited', priceLkr: 500, badge: 'Best Seller', desc: '30 Days validity · Uncapped data for power users' },
] as const;

type TutorialPlatform = 'netmod' | 'ios' | 'router';

export function V2RayPage({
  currency,
  discordUrl,
  v2rayProduct,
  v2rayConfig,
  onOrderPlan,
}: {
  currency: CurrencyCode;
  discordUrl: string;
  v2rayProduct?: Product;
  v2rayConfig?: V2RayConfig;
  onOrderPlan: (product: Product, variantId: string) => void;
}) {
  const networks =
    v2rayConfig?.networks && v2rayConfig.networks.length > 0
      ? v2rayConfig.networks
      : DEFAULT_V2RAY_NETWORKS;
  const [selectedNetwork, setSelectedNetwork] = useState<string>(networks[0]?.name ?? 'Dialog Mobile Zoom');
  const [platform, setPlatform] = useState<TutorialPlatform>('netmod');

  const activeNetworkName = networks.some((n) => n.name === selectedNetwork)
    ? selectedNetwork
    : (networks[0]?.name ?? selectedNetwork);

  const liveProduct = v2rayProduct ?? V2RAY_DEFAULT_PRODUCT;
  const livePlans = liveProduct.variants.length > 0 ? liveProduct.variants : V2RAY_PLANS.map((p) => ({
    id: p.id,
    label: p.label,
    priceLkr: p.priceLkr,
    warranty: '30 Days',
    stock: null as number | null,
    description: p.desc as string | undefined,
    image: undefined as string | undefined,
  }));

  const handleBuy = (plan: { id: string; label: string; priceLkr: number; image?: string }) => {
    const netSlug = activeNetworkName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const variantId = `${plan.id}-${netSlug}`;
    const orderProduct: Product = {
      ...liveProduct,
      image: plan.image || liveProduct.image || BRAND_ASSETS.banner,
      variants: [
        {
          id: variantId,
          label: `${plan.label} · ${activeNetworkName}`,
          priceLkr: plan.priceLkr,
          warranty: '30 Days',
          stock: null,
        },
      ],
    };
    onOrderPlan(orderProduct, variantId);
  };

  return (
    <section className="relative z-10 container mx-auto px-4 lg:px-8 py-12 lg:py-20 space-y-16">
      {/* Hero Banner */}
      <div className="max-w-5xl mx-auto text-center space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 corner-xs border border-accent-500/40 bg-accent-500/10 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-accent-text">
          <Gauge className="size-3.5" />
          <span>Fast · Stable · Low Ping</span>
        </div>

        <SectionHeading
          kicker="30 Days High Speed"
          lead={liveProduct.name.replace(/\s*\(VPN\)\s*/i, '')}
          glitchWord="VPN"
          subtitle={liveProduct.summary}
        />

        {liveProduct.image && (
          <div className="max-w-3xl mx-auto chamfer overflow-hidden">
            <div className="aspect-[21/7] w-full overflow-hidden bg-black corner-inner flex items-center justify-center">
              <img
                src={liveProduct.image}
                alt={liveProduct.name}
                className={`w-full h-full ${liveProduct.imageFit === 'contain' ? 'object-contain p-4' : 'object-cover'}`}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 chamfer chamfer-xs font-mono text-xs text-success">
            <Zap className="size-3.5" /> Instant Activation
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 chamfer chamfer-xs font-mono text-xs text-accent-text">
            <ShieldCheck className="size-3.5" /> 100% Trusted Service
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 chamfer chamfer-xs font-mono text-xs text-t-primary">
            <Wifi className="size-3.5" /> 30 Days Validity
          </span>
        </div>
      </div>

      {/* 6 Core Features */}
      <ScrollReveal className="max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {V2RAY_FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="chamfer chamfer-hover p-5 flex items-start gap-3.5 mm-snow-cap">
              <span className="size-10 shrink-0 corner-xs bg-accent-500/15 text-accent-text corner-b corner-b-soft flex items-center justify-center">
                <Icon className="size-5" />
              </span>
              <div>
                <h3 className="font-mono text-xs sm:text-sm font-bold uppercase tracking-wider text-t-primary">
                  {title}
                </h3>
                <p className="mt-1 text-xs text-t-muted leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* Available Networks Selector + Pricing Grid */}
      <ScrollReveal className="max-w-6xl mx-auto space-y-8">
        <div className="chamfer p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-text">
                Step 1 · Select Your ISP Package
              </p>
              <h2 className="font-mono text-lg sm:text-xl font-bold uppercase text-t-primary mt-0.5">
                Available Networks
              </h2>
            </div>
            <span className="font-mono text-xs text-t-muted">
              Selected: <strong className="text-accent-text">{activeNetworkName}</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {networks.map((net) => {
              const active = activeNetworkName === net.name;
              return (
                <button
                  key={net.id}
                  type="button"
                  onClick={() => setSelectedNetwork(net.name)}
                  className={`p-3 text-start corner-xs border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    active
                      ? 'border-accent-500 bg-accent-500/15 text-accent-text'
                      : 'border-border bg-b-tertiary text-t-primary hover:border-accent-500/50'
                  }`}
                >
                  <span className="font-mono text-xs font-semibold truncate">{net.name}</span>
                  <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase bg-b-primary border border-border/80 text-t-muted shrink-0">
                    {net.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Price List */}
        <div>
          <div className="text-center mb-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-text">
              Step 2 · Choose Data Plan (30 Days)
            </p>
            <h2 className="font-mono text-2xl sm:text-3xl font-bold uppercase text-t-primary mt-1">
              V2Ray Price List
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {livePlans.map((plan, idx) => {
              const isBest = plan.id.includes('unlimited') || idx === livePlans.length - 1;
              const badgeText = V2RAY_PLANS[idx]?.badge ?? (isBest ? 'Best Seller' : '30 Days');
              const cardImage = plan.image || liveProduct.image;
              return (
                <div
                  key={plan.id}
                  className={`group chamfer chamfer-hover flex flex-col justify-between overflow-hidden mm-snow-cap ${
                    isBest ? 'chamfer-accent' : ''
                  }`}
                >
                  <span className="mm-snow-drift" aria-hidden="true" />
                  <div>
                    {cardImage && (
                      <div className="aspect-video w-full overflow-hidden bg-black corner-inner mm-card-shine flex items-center justify-center">
                        <img
                          src={cardImage}
                          alt={plan.label}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="p-6 pb-0">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2 py-0.5 corner-xs corner-b corner-b-soft font-mono text-[10px] font-bold uppercase tracking-wider text-accent-text">
                          {badgeText}
                        </span>
                        <span className="font-mono text-[11px] text-t-muted">{plan.warranty || '30 DAYS'}</span>
                      </div>
                      <h3 className="font-mono text-2xl font-bold uppercase text-t-primary">{plan.label}</h3>
                      <p className="mt-2 font-mono text-3xl font-bold text-accent-text tabular-nums">
                        {formatMoney(plan.priceLkr, currency)}
                      </p>
                      <p className="mt-2 text-xs text-t-muted leading-relaxed">
                        {plan.description || V2RAY_PLANS[idx]?.desc || 'High speed, stable & low ping V2Ray config.'}
                      </p>
                      <p className="mt-3 font-mono text-[11px] text-t-primary truncate">
                        Network: <span className="text-accent-text">{activeNetworkName}</span>
                      </p>
                    </div>
                  </div>

                  <div className="p-6 pt-5">
                    <GlitchButton
                      variant="primary"
                      size="block"
                      onClick={() => handleBuy(plan)}
                    >
                      <ShoppingCart className="size-4" />
                      <span>Order Now</span>
                    </GlitchButton>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* Payment Methods Note */}
      <ScrollReveal className="max-w-5xl mx-auto">
        <div className="chamfer p-6 sm:p-7">
          <h2 className="font-mono text-base font-bold uppercase tracking-wider text-t-primary mb-4">
            Supported V2Ray Payment Methods
          </h2>
          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-b-tertiary border border-border corner-sm flex items-start gap-3">
              <Landmark className="size-5 text-accent-text shrink-0 mt-0.5" />
              <div>
                <p className="font-mono font-bold uppercase text-t-primary">Bank Transfer</p>
                <p className="text-t-muted mt-0.5">
                  {v2rayConfig?.paymentNotes?.bank || 'No extra fee · Upload slip at checkout.'}
                </p>
              </div>
            </div>
            <div className="p-4 bg-b-tertiary border border-border corner-sm flex items-start gap-3">
              <Smartphone className="size-5 text-accent-text shrink-0 mt-0.5" />
              <div>
                <p className="font-mono font-bold uppercase text-t-primary">Dialog Reload</p>
                <p className="text-t-muted mt-0.5">
                  {v2rayConfig?.paymentNotes?.dialogReload || '+Rs. 50 Service Charge applies.'}
                </p>
              </div>
            </div>
            <div className="p-4 bg-b-tertiary border border-border corner-sm flex items-start gap-3">
              <Globe className="size-5 text-accent-text shrink-0 mt-0.5" />
              <div>
                <p className="font-mono font-bold uppercase text-t-primary">eZ Cash</p>
                <p className="text-t-muted mt-0.5">
                  {v2rayConfig?.paymentNotes?.ezCash || '+Rs. 20 Service Charge applies.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* NetMod Syna & Setup Tutorial */}
      <ScrollReveal className="max-w-5xl mx-auto">
        <div className="chamfer p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-text">
                Setup Guide
              </p>
              <h2 className="font-mono text-xl sm:text-2xl font-bold uppercase text-t-primary mt-0.5">
                How to Connect with NetMod App
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['netmod', 'Android / PC (NetMod)'],
                  ['ios', 'iPhone (V2Box)'],
                  ['router', 'Router (OpenWrt)'],
                ] as [TutorialPlatform, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPlatform(id)}
                  className={`px-3 py-1.5 font-mono text-xs uppercase corner-xs border cursor-pointer transition-colors ${
                    platform === id
                      ? 'border-accent-500 bg-accent-500/15 text-accent-text font-bold'
                      : 'border-border bg-b-secondary text-t-muted hover:text-t-primary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {platform === 'netmod' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  step: '01',
                  title: 'Install NetMod Syna',
                  desc: 'Download NetMod Syna (VPN Client) from Google Play Store on Android or GitHub on Windows PC.',
                },
                {
                  step: '02',
                  title: 'Copy Your Config',
                  desc: 'After placing your order, copy the V2Ray (VMess / VLESS) config link sent in your Order Chat.',
                },
                {
                  step: '03',
                  title: 'Import to NetMod',
                  desc: 'Open NetMod → Tap the "+" button at the top/bottom → Select "Import from Clipboard".',
                },
                {
                  step: '04',
                  title: 'Connect & Enjoy',
                  desc: 'Select the imported profile, make sure your ISP Zoom/TikTok/YouTube package is active, and tap Start!',
                },
              ].map((s) => (
                <div key={s.step} className="p-4 bg-b-tertiary border border-border corner-sm space-y-2">
                  <span className="font-mono text-xs font-bold text-accent-text">STEP {s.step}</span>
                  <h3 className="font-mono text-sm font-bold uppercase text-t-primary">{s.title}</h3>
                  <p className="text-xs text-t-muted leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          )}

          {platform === 'ios' && (
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                {
                  step: '01',
                  title: 'Install V2Box / Shadowrocket',
                  desc: 'Download V2Box (free) from the Apple App Store on your iPhone or iPad.',
                },
                {
                  step: '02',
                  title: 'Import Config URI',
                  desc: 'Copy your MixMart V2Ray link → Open V2Box → Configs → "+" → Import v2ray uri from clipboard.',
                },
                {
                  step: '03',
                  title: 'Tap to Connect',
                  desc: 'Select the server and slide to connect. Allow VPN permission on first launch.',
                },
              ].map((s) => (
                <div key={s.step} className="p-4 bg-b-tertiary border border-border corner-sm space-y-2">
                  <span className="font-mono text-xs font-bold text-accent-text">STEP {s.step}</span>
                  <h3 className="font-mono text-sm font-bold uppercase text-t-primary">{s.title}</h3>
                  <p className="text-xs text-t-muted leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          )}

          {platform === 'router' && (
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                {
                  step: '01',
                  title: 'OpenWrt / Passwall',
                  desc: 'Access your router admin panel (e.g. 192.168.1.1) and open Services → Passwall or SSR Plus.',
                },
                {
                  step: '02',
                  title: 'Paste Config Node',
                  desc: 'Add Node → Paste the MixMart VLESS / VMess link we provide for Dialog Zoom Router or SLT Fiber.',
                },
                {
                  step: '03',
                  title: 'Save & Apply',
                  desc: 'Enable the main switch, select the node, and click Save & Apply — all connected devices get high-speed routing.',
                },
              ].map((s) => (
                <div key={s.step} className="p-4 bg-b-tertiary border border-border corner-sm space-y-2">
                  <span className="font-mono text-xs font-bold text-accent-text">STEP {s.step}</span>
                  <h3 className="font-mono text-sm font-bold uppercase text-t-primary">{s.title}</h3>
                  <p className="text-xs text-t-muted leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-border/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-t-muted">
              <CheckCircle2 className="size-4 text-success shrink-0" />
              <span>Need help setting up NetMod or Router? Message us anytime!</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="https://play.google.com/store/apps/details?id=com.netmod.syna"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-border bg-b-secondary hover:border-accent-500 text-t-primary font-mono text-[11px] uppercase corner-xs"
              >
                <span>Get NetMod App</span>
                <ExternalLink className="size-3" />
              </a>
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

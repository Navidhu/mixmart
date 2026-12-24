import React from 'react';
import { BRAND_ASSETS, type SocialLinkItem } from '../data/storeData';
import { type PageRoute } from './Navbar';
import { SocialGlyph } from './GlitchUI';

export function Footer({
  storeName,
  socialLinks,
  showPoweredBy = true,
  onNavigate,
}: {
  storeName: string;
  socialLinks: SocialLinkItem[];
  showPoweredBy?: boolean;
  onNavigate: (route: PageRoute) => void;
}) {
  const activeSocials = socialLinks.filter((s) => s.enabled && s.href.trim());

  return (
    <footer className="relative z-10 border-t border-border/80 bg-b-primary/95 overflow-hidden">
      <div className="container mx-auto px-4 lg:px-8 pt-14 pb-6">
        <div className="relative overflow-hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10">
          {/* Huge Full-Width Transparent Wordmark Banner inside upper box */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center overflow-hidden select-none z-0 -mb-2 sm:-mb-4"
            aria-hidden="true"
          >
            <span className="mm-footer-watermark">{storeName}</span>
          </div>

          {/* Brand Summary */}
          <div className="relative z-10 lg:col-span-6">
            <div className="inline-flex items-center gap-3 mb-3">
              <span className="size-8 corner-xs overflow-hidden bg-black block shrink-0">
                <img src={BRAND_ASSETS.logo} alt={storeName} className="w-full h-full object-cover" />
              </span>
              <p className="font-mono text-lg font-bold tracking-tight text-t-primary uppercase">
                {storeName}
              </p>
            </div>
            <p className="text-sm text-t-muted max-w-sm leading-relaxed">
              Discord Server Boosts (30/90 day warranty), Minecraft Premium Accounts, and 6 official
              capes. Pay in LKR via People&apos;s Bank or Ez Cash and upload your receipt directly.
            </p>
            {activeSocials.length > 0 && (
              <div className="mt-5 flex items-center gap-2">
                {activeSocials.map((s) => (
                  <a
                    key={s.id}
                    href={s.href}
                    target={s.href.startsWith('http') ? '_blank' : undefined}
                    rel={s.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    aria-label={s.name}
                    title={s.name}
                    className="inline-flex items-center gap-2 h-10 px-3.5 chamfer chamfer-xs chamfer-hover text-t-muted hover:text-accent-text transition-colors"
                  >
                    <SocialGlyph name={s.key} className="size-4" />
                    {activeSocials.length === 1 && (
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                        {s.name}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            )}

            <div className="mt-6 space-y-1.5">
              <p className="text-xs text-t-muted leading-relaxed">
                © 2026 {storeName}. All rights reserved.
              </p>
              {showPoweredBy && (
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-t-muted/65">
                  Powered by{' '}
                  <span className="text-accent-text/85 font-semibold">Navidhu</span>
                </p>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="relative z-10 lg:col-span-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-t-primary mb-4">
              Navigation
            </h2>
            <ul className="space-y-2.5 text-sm text-t-muted">
              {(
                [
                  ['home', 'Home'],
                  ['products', 'Products'],
                  ['v2ray', 'V2Ray Configs'],
                  ['vps', 'Linode VPS'],
                  ['payment', 'Payment'],
                  ['feedback', 'Feedback'],
                  ['status', 'Status'],
                  ['blog', 'Blog'],
                ] as [PageRoute, string][]
              ).map(([route, label]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="sa-footer-link hover:text-t-primary cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="relative z-10 lg:col-span-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-t-primary mb-4">
              Legal &amp; account
            </h2>
            <ul className="space-y-2.5 text-sm text-t-muted">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('account')}
                  className="sa-footer-link hover:text-t-primary cursor-pointer"
                >
                  My orders &amp; receipts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('terms')}
                  className="sa-footer-link hover:text-t-primary cursor-pointer"
                >
                  Terms of service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="sa-footer-link hover:text-t-primary cursor-pointer"
                >
                  Privacy policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('refund')}
                  className="sa-footer-link hover:text-t-primary cursor-pointer"
                >
                  Refund policy
                </button>
              </li>
            </ul>
          </div>
        </div>

      </div>
    </footer>
  );
}

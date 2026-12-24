import React, { useState } from 'react';
import { Cookie, X } from 'lucide-react';
import type { PageRoute } from './Navbar';

const STORAGE_COOKIE_CONSENT_KEY = 'mixmart_cookie_consent_v1';

export function CookieConsentBanner({
  storeName,
  onNavigate,
}: {
  storeName: string;
  onNavigate: (route: PageRoute) => void;
}) {
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      return !localStorage.getItem(STORAGE_COOKIE_CONSENT_KEY);
    } catch {
      return false;
    }
  });

  if (!visible) return null;

  const choose = (choice: 'essential' | 'all') => {
    try {
      localStorage.setItem(STORAGE_COOKIE_CONSENT_KEY, choice);
    } catch {
      // ignore storage quota errors
    }
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie and storage consent"
      className="fixed inset-x-0 bottom-4 z-40 px-4 pointer-events-none"
    >
      <div className="max-w-4xl mx-auto pointer-events-auto chamfer chamfer-bg-primary shadow-2xl p-4 sm:px-6 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <span className="size-10 shrink-0 corner-xs bg-accent-500/15 text-accent-text corner-b corner-b-soft flex items-center justify-center mt-0.5">
            <Cookie className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-xs sm:text-sm font-bold uppercase tracking-wider text-t-primary">
              We use cookies to improve your experience
            </p>
            <p className="mt-1 text-xs text-t-muted leading-relaxed">
              {storeName} uses essential storage for your cart, theme, and sign-in session, plus
              storefront telemetry. By clicking &ldquo;Accept All&rdquo;, you consent to this.{' '}
              <button
                type="button"
                onClick={() => onNavigate('privacy')}
                className="text-accent-text hover:underline cursor-pointer font-medium"
              >
                Read our Privacy Policy.
              </button>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
          <button
            type="button"
            onClick={() => choose('essential')}
            className="px-3.5 py-2 border border-border bg-b-secondary hover:border-accent-500/60 text-t-primary font-mono text-[11px] font-semibold uppercase tracking-wider corner-xs cursor-pointer transition-colors"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => choose('all')}
            className="px-4 py-2 bg-accent-500 text-t-accent font-mono text-[11px] font-bold uppercase tracking-wider corner-xs cursor-pointer hover:opacity-90 transition-opacity"
          >
            Accept All
          </button>
          <button
            type="button"
            onClick={() => choose('essential')}
            aria-label="Dismiss cookie notice"
            className="p-1.5 text-t-muted hover:text-t-primary cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

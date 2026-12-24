import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Info,
  Menu,
  Moon,
  Palette,
  Shield,
  ShoppingCart,
  Sun,
  X,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  CURRENCIES,
  DEFAULT_ANNOUNCEMENTS,
  THEME_PRESETS,
  type AnnouncementItem,
  type CurrencyCode,
  type ThemeId,
} from '../data/storeData';
import { GlitchButton, StoreIcon } from './GlitchUI';

export type PageRoute =
  | 'home'
  | 'products'
  | 'v2ray'
  | 'vps'
  | 'feedback'
  | 'status'
  | 'blog'
  | 'account'
  | 'payment'
  | 'admin'
  | 'terms'
  | 'privacy'
  | 'refund';

interface NavbarProps {
  route: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenAbout?: () => void;
  scheme: 'dark' | 'light';
  onToggleScheme: () => void;
  activeTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  currency: CurrencyCode;
  onChangeCurrency: (code: CurrencyCode) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenLogin: () => void;
  userEmail: string | null;
  isAdmin: boolean;
  storeName: string;
  announcementEnabled?: boolean;
  announcementBg?: string;
  announcementTextColor?: string;
  announcementChristmasMode?: boolean;
  announcementBgImage?: string;
  announcements: AnnouncementItem[];
  announcementIntervalSec: number;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: 'Products' },
  { id: 'v2ray', label: 'V2Ray' },
  { id: 'vps', label: 'VPS' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'status', label: 'Status' },
];

export function Navbar({
  route,
  onNavigate,
  onOpenAbout,
  scheme,
  onToggleScheme,
  activeTheme,
  onSelectTheme,
  currency,
  onChangeCurrency,
  cartCount,
  onOpenCart,
  onOpenLogin,
  userEmail,
  isAdmin,
  storeName,
  announcementEnabled = true,
  announcementBg,
  announcementTextColor,
  announcementChristmasMode = false,
  announcementBgImage,
  announcements,
  announcementIntervalSec,
}: NavbarProps) {
  const [annIdx, setAnnIdx] = useState(0);
  const [currOpen, setCurrOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const currRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);

  const list = announcements.filter((a) => a.text.trim().length > 0);
  const effectiveList = list.length > 0 ? list : DEFAULT_ANNOUNCEMENTS;
  const safeIdx = annIdx % effectiveList.length;

  useEffect(() => {
    if (effectiveList.length <= 1) return;
    const ms = Math.max(1500, Math.round((announcementIntervalSec || 3.2) * 1000));
    const id = window.setInterval(() => {
      setAnnIdx((prev) => (prev + 1) % effectiveList.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [effectiveList.length, announcementIntervalSec]);

  useEffect(() => {
    if (cartCount > 0) {
      setCartBump(true);
      const t = window.setTimeout(() => setCartBump(false), 400);
      return () => window.clearTimeout(t);
    }
  }, [cartCount]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (currRef.current && !currRef.current.contains(e.target as Node)) {
        setCurrOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setThemeOpen(false);
      }
      if (aboutRef.current && !aboutRef.current.contains(e.target as Node)) {
        setAboutOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentAnn = effectiveList[safeIdx];

  const handleNav = (id: PageRoute) => {
    onNavigate(id);
    setMobileOpen(false);
    setCurrOpen(false);
    setThemeOpen(false);
    setAboutOpen(false);
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Editable Rotating Accent Announcement Bar */}
      {announcementEnabled && (() => {
        const activeBgImg = !announcementChristmasMode
          ? (currentAnn.bgImage || announcementBgImage)
          : announcementBgImage;
        return (
        <div
          className={`text-xs sm:text-sm font-medium relative z-30 overflow-hidden ${
            announcementChristmasMode ? 'text-white' : 'bg-accent-500 text-t-accent'
          }`}
          style={{
            ...(announcementChristmasMode
              ? {
                  background: activeBgImg
                    ? `linear-gradient(rgba(8, 45, 25, 0.55), rgba(8, 45, 25, 0.55)), url(${activeBgImg}) center/cover no-repeat`
                    : 'linear-gradient(90deg, #0b5330 0%, #157a44 50%, #0b5330 100%)',
                }
              : activeBgImg
                ? {
                    background: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${activeBgImg}) center/cover no-repeat`,
                  }
                : announcementBg
                  ? { backgroundColor: announcementBg }
                  : {}),
            ...(announcementTextColor
              ? { color: announcementTextColor }
              : activeBgImg && !announcementChristmasMode
                ? { color: '#ffffff' }
                : {}),
          }}
        >
          {announcementChristmasMode && (
            <>
              {/* Left festive ornaments & snowflakes */}
              <svg
                className="pointer-events-none hidden sm:block absolute left-2 top-0 h-full w-44 opacity-90"
                viewBox="0 0 180 36"
                fill="none"
                aria-hidden="true"
              >
                <line x1="22" y1="0" x2="22" y2="12" stroke="#d1fae5" strokeWidth="1" opacity="0.7" />
                <circle cx="22" cy="21" r="8.5" fill="#dc2626" />
                <circle cx="19" cy="18" r="2" fill="#fca5a5" opacity="0.7" />
                <path d="M18 12.5h8" stroke="#fbbf24" strokeWidth="2" />
                <path d="M44 4c6 4 12 4 18 0-4 6-14 6-18 0z" fill="#166534" />
                <circle cx="53" cy="6" r="2" fill="#ef4444" />
                <line x1="82" y1="0" x2="82" y2="14" stroke="#d1fae5" strokeWidth="1" opacity="0.6" />
                <polygon points="82,13 84,18 89,18 85,21 86,26 82,23 78,26 79,21 75,18 80,18" fill="#facc15" />
                <text x="114" y="25" fontSize="13" fill="#e2e8f0" opacity="0.85">❄</text>
                <text x="150" y="16" fontSize="9" fill="#e2e8f0" opacity="0.7">❄</text>
              </svg>

              {/* Right festive ornaments & candy cane */}
              <svg
                className="pointer-events-none hidden sm:block absolute right-2 top-0 h-full w-44 opacity-90"
                viewBox="0 0 180 36"
                fill="none"
                aria-hidden="true"
              >
                <text x="18" y="24" fontSize="12" fill="#e2e8f0" opacity="0.75">❄</text>
                <line x1="56" y1="0" x2="56" y2="11" stroke="#d1fae5" strokeWidth="1" opacity="0.6" />
                <polygon points="56,10 58,15 63,15 59,18 60,23 56,20 52,23 53,18 49,15 54,15" fill="#facc15" />
                <text x="84" y="26" fontSize="14" fill="#e2e8f0" opacity="0.9">❄</text>
                <path d="M120 26V14a5 5 0 0 1 10 0" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M120 26V14a5 5 0 0 1 10 0" stroke="#dc2626" strokeWidth="3.2" strokeDasharray="3 3" strokeLinecap="round" />
                <line x1="156" y1="0" x2="156" y2="12" stroke="#d1fae5" strokeWidth="1" opacity="0.7" />
                <circle cx="156" cy="21" r="8.5" fill="#dc2626" />
                <circle cx="153" cy="18" r="2" fill="#fca5a5" opacity="0.7" />
                <path d="M152 12.5h8" stroke="#fbbf24" strokeWidth="2" />
              </svg>
            </>
          )}
          <div className="container mx-auto px-4 py-1.5 flex items-center justify-center min-h-[2.15rem] relative z-10">
            <p
              key={announcementChristmasMode ? 'xmas' : `${currentAnn.id}-${safeIdx}`}
              className="inline-flex items-center gap-2 transition-opacity duration-500 mm-hero-enter text-center"
            >
              {announcementChristmasMode ? (
                <>
                  <span aria-hidden="true">🎄</span>
                  <span>
                    {announcements.length === 1 && announcements[0].id === 'custom-ann'
                      ? announcements[0].text
                      : `Merry Christmas from ${storeName.toUpperCase()}! Enjoy the holiday season & special deals!`}
                  </span>
                  <span aria-hidden="true">❄️</span>
                </>
              ) : (
                <>
                  <StoreIcon name={currentAnn.icon} className="size-3.5 shrink-0" />
                  <span>{currentAnn.text}</span>
                </>
              )}
            </p>
          </div>
        </div>
        );
      })()}

      {/* Main Sticky Header */}
      <nav
        aria-label="Primary navigation"
        className="border-b border-border/80 bg-b-primary/88 backdrop-blur-md"
      >
        <div className="container mx-auto px-4 lg:px-8 h-[4.5rem] flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="inline-flex items-center gap-3 shrink-0 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
          >
            <span className="size-9 corner-xs corner-b corner-b-group-hover bg-black flex items-center justify-center overflow-hidden">
              <img
                src={BRAND_ASSETS.logo}
                alt={`${storeName} logo`}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
            </span>
            <span
              className="mm-nav-glitch font-mono text-lg font-bold tracking-tight text-t-primary whitespace-nowrap uppercase"
              data-text={storeName.toUpperCase()}
            >
              {storeName}
            </span>
          </button>

          {/* Center Nav Links (Desktop) */}
          <div className="hidden lg:flex items-center h-full gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`sa-navbar-tab relative h-full px-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'is-active text-accent-text'
                      : 'text-t-muted hover:text-t-primary'
                  }`}
                >
                  <span className="mm-nav-glitch" data-text={item.label.toUpperCase()}>
                    {item.label}
                  </span>
                </button>
              );
            })}

            {/* About Dropdown (takes Blog's slot, does not navigate on click) */}
            <div ref={aboutRef} className="relative h-full flex items-center">
              <button
                type="button"
                aria-expanded={aboutOpen}
                onClick={() => {
                  setAboutOpen((o) => !o);
                  setCurrOpen(false);
                  setThemeOpen(false);
                }}
                className={`relative px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 corner-xs ${
                  aboutOpen
                    ? 'border border-accent-500/80 bg-b-secondary/90 text-t-primary'
                    : route === 'blog' || route === 'payment'
                      ? 'text-accent-text'
                      : 'text-t-muted hover:text-t-primary'
                }`}
              >
                <span className="mm-nav-glitch" data-text="ABOUT">
                  About
                </span>
                {aboutOpen ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
              </button>

              {aboutOpen && (
                <div className="absolute start-0 top-full mt-2 w-80 bg-b-primary/95 backdrop-blur-md border border-accent-500/45 rounded-xl shadow-2xl p-2.5 z-50 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAboutOpen(false);
                      if (onOpenAbout) onOpenAbout();
                      else handleNav('home');
                    }}
                    className="w-full flex items-start gap-3.5 p-3 rounded-lg hover:bg-b-secondary/90 transition-colors text-start cursor-pointer group"
                  >
                    <span className="size-8 rounded-md bg-accent-500/12 border border-accent-500/30 text-accent-text flex items-center justify-center shrink-0 mt-0.5">
                      <Info className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-t-primary group-hover:text-accent-text transition-colors">
                        About
                      </p>
                      <p className="text-xs text-t-muted mt-0.5">
                        Learn more about {storeName}.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNav('blog')}
                    className={`w-full flex items-start gap-3.5 p-3 rounded-lg hover:bg-b-secondary/90 transition-colors text-start cursor-pointer group ${
                      route === 'blog' ? 'bg-accent-500/10' : ''
                    }`}
                  >
                    <span className="size-8 rounded-md bg-accent-500/12 border border-accent-500/30 text-accent-text flex items-center justify-center shrink-0 mt-0.5">
                      <BookOpen className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-t-primary group-hover:text-accent-text transition-colors">
                        Blog
                      </p>
                      <p className="text-xs text-t-muted mt-0.5">
                        Read our latest news &amp; guides.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNav('payment')}
                    className={`w-full flex items-start gap-3.5 p-3 rounded-lg hover:bg-b-secondary/90 transition-colors text-start cursor-pointer group ${
                      route === 'payment' ? 'bg-accent-500/10' : ''
                    }`}
                  >
                    <span className="size-8 rounded-md bg-accent-500/12 border border-accent-500/30 text-accent-text flex items-center justify-center shrink-0 mt-0.5">
                      <CreditCard className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-t-primary group-hover:text-accent-text transition-colors">
                        Payment
                      </p>
                      <p className="text-xs text-t-muted mt-0.5">
                        Bank Transfer, Ez Cash &amp; LTC details.
                      </p>
                    </div>
                  </button>
                </div>
              )}
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className={`sa-navbar-tab relative h-full px-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                  route === 'admin'
                    ? 'is-active text-accent-text'
                    : 'text-accent-text/85 hover:text-accent-text'
                }`}
              >
                <Shield className="size-3.5" />
                <span className="mm-nav-glitch" data-text="ADMIN">
                  Admin
                </span>
              </button>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Public Theme Color Picker */}
            <div ref={themeRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => {
                  setThemeOpen((o) => !o);
                  setCurrOpen(false);
                }}
                aria-expanded={themeOpen}
                aria-label="Choose theme color"
                title="Change theme"
                className="inline-flex size-9 items-center justify-center text-t-muted hover:text-accent-text transition-colors cursor-pointer corner-xs hover:bg-b-secondary"
              >
                <Palette className="size-4" />
              </button>
              {themeOpen && (
                <div className="absolute end-0 top-full mt-2 w-48 bg-b-tertiary border border-border corner-sm shadow-2xl p-2 z-50 space-y-1">
                  <p className="px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-t-muted">
                    Store Theme
                  </p>
                  {(Object.keys(THEME_PRESETS) as ThemeId[]).map((tid) => {
                    const preset = THEME_PRESETS[tid];
                    const selected = activeTheme === tid;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => {
                          onSelectTheme(tid);
                          setThemeOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-mono transition-colors cursor-pointer corner-xs ${
                          selected
                            ? 'bg-accent-500/15 text-accent-text font-semibold'
                            : 'text-t-muted hover:text-t-primary hover:bg-b-secondary'
                        }`}
                      >
                        <span
                          className="size-3.5 rounded-xs border border-border shrink-0"
                          style={{
                            background:
                              tid === 'bw'
                                ? 'linear-gradient(135deg, #ffffff 50%, #111216 50%)'
                                : preset.hex,
                          }}
                        />
                        <span className="truncate">{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={onToggleScheme}
              aria-label={scheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={scheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="hidden sm:inline-flex size-9 items-center justify-center text-t-muted hover:text-t-primary transition-colors cursor-pointer corner-xs hover:bg-b-secondary"
            >
              {scheme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            {/* Currency Selector */}
            <div ref={currRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => {
                  setCurrOpen((o) => !o);
                  setThemeOpen(false);
                }}
                aria-expanded={currOpen}
                aria-label="Select currency"
                className="inline-flex items-center gap-1.5 px-2.5 h-9 font-mono text-xs font-semibold uppercase tracking-wider text-t-muted hover:text-t-primary transition-colors cursor-pointer"
              >
                <span>{CURRENCIES[currency].label}</span>
                <ChevronDown
                  className={`size-3.5 transition-transform duration-200 ${currOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {currOpen && (
                <div className="absolute end-0 top-full mt-2 w-36 bg-b-tertiary border border-border corner-sm shadow-2xl py-1 z-50 max-h-72 overflow-y-auto">
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                    const cfg = CURRENCIES[code];
                    const active = currency === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          onChangeCurrency(code);
                          setCurrOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 text-xs font-mono transition-colors cursor-pointer ${
                          active
                            ? 'bg-accent-500/15 text-accent-text font-semibold'
                            : 'text-t-muted hover:text-t-primary hover:bg-b-secondary'
                        }`}
                      >
                        <span>{cfg.label}</span>
                        <span className="opacity-70">{cfg.symbol.trim()}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <span className="hidden sm:block h-5 w-px bg-border" aria-hidden="true" />

            {/* Login / Account Button */}
            <div className="hidden sm:block">
              <GlitchButton
                variant="secondary"
                size="sm"
                onClick={() => (userEmail ? handleNav('account') : onOpenLogin())}
                className="min-w-[5.2rem] h-10 text-xs tracking-[0.14em]"
              >
                {userEmail ? 'Orders' : 'Login'}
              </GlitchButton>
            </div>

            {/* Cart Button */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping cart (${cartCount} items)`}
              className={`relative size-10 chamfer chamfer-sm chamfer-hover flex items-center justify-center text-t-primary hover:text-accent-text transition-colors cursor-pointer shrink-0 ${
                cartBump ? 'mm-bump' : ''
              }`}
            >
              <ShoppingCart className="size-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -end-1.5 min-w-[1.2rem] h-[1.2rem] px-1 rounded-sm bg-accent-500 text-t-accent font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden size-10 corner-xs corner-b bg-b-secondary flex items-center justify-center text-t-primary cursor-pointer"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-border bg-b-tertiary px-4 py-4 space-y-3">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full text-start px-3 py-2.5 font-mono text-xs uppercase tracking-[0.14em] corner-xs transition-colors cursor-pointer ${
                    route === item.id
                      ? 'bg-accent-500/15 text-accent-text font-semibold'
                      : 'text-t-muted hover:text-t-primary hover:bg-b-secondary'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              {/* Mobile About Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileAboutOpen((o) => !o)}
                  className="w-full text-start px-3 py-2.5 font-mono text-xs uppercase tracking-[0.14em] corner-xs transition-colors cursor-pointer flex items-center justify-between text-t-muted hover:text-t-primary hover:bg-b-secondary"
                >
                  <span>About</span>
                  {mobileAboutOpen ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                </button>
                {mobileAboutOpen && (
                  <div className="ps-4 mt-1 space-y-1 border-s border-border/70 ms-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        setMobileAboutOpen(false);
                        if (onOpenAbout) onOpenAbout();
                        else handleNav('home');
                      }}
                      className="w-full text-start px-3 py-2 font-mono text-xs uppercase tracking-wider text-t-muted hover:text-accent-text cursor-pointer block"
                    >
                      About {storeName}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('blog')}
                      className={`w-full text-start px-3 py-2 font-mono text-xs uppercase tracking-wider cursor-pointer block ${
                        route === 'blog' ? 'text-accent-text font-semibold' : 'text-t-muted hover:text-accent-text'
                      }`}
                    >
                      Blog
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('payment')}
                      className={`w-full text-start px-3 py-2 font-mono text-xs uppercase tracking-wider cursor-pointer block ${
                        route === 'payment' ? 'text-accent-text font-semibold' : 'text-t-muted hover:text-accent-text'
                      }`}
                    >
                      Payment
                    </button>
                  </div>
                )}
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className={`w-full text-start px-3 py-2.5 font-mono text-xs uppercase tracking-[0.14em] corner-xs transition-colors cursor-pointer inline-flex items-center gap-2 ${
                    route === 'admin'
                      ? 'bg-accent-500/15 text-accent-text font-semibold'
                      : 'text-accent-text/90 hover:text-accent-text hover:bg-b-secondary'
                  }`}
                >
                  <Shield className="size-3.5" />
                  <span>Admin Panel</span>
                </button>
              )}
            </div>

            {/* Public Theme Picker (Mobile) */}
            <div className="pt-3 border-t border-border">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-t-muted mb-2 flex items-center gap-1.5">
                <Palette className="size-3.5" /> Theme Color
              </p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(THEME_PRESETS) as ThemeId[]).map((tid) => {
                  const preset = THEME_PRESETS[tid];
                  const selected = activeTheme === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => onSelectTheme(tid)}
                      aria-label={preset.label}
                      className={`px-2.5 py-1.5 corner-xs border font-mono text-[10px] uppercase inline-flex items-center gap-1.5 cursor-pointer ${
                        selected ? 'border-accent-500 bg-accent-500/15 text-accent-text' : 'border-border bg-b-secondary text-t-muted'
                      }`}
                    >
                      <span
                        className="size-3 rounded-xs border border-border"
                        style={{
                          background:
                            tid === 'bw'
                              ? 'linear-gradient(135deg, #ffffff 50%, #111216 50%)'
                              : preset.hex,
                        }}
                      />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-border gap-3">
              <button
                type="button"
                onClick={onToggleScheme}
                className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-t-muted hover:text-t-primary cursor-pointer"
              >
                {scheme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
                <span>{scheme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
              </button>
              <select
                aria-label="Currency"
                value={currency}
                onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
                className="bg-b-secondary border border-border text-t-primary font-mono text-xs px-2 py-1.5 rounded-sm"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCIES[code].label}
                  </option>
                ))}
              </select>
            </div>
            <GlitchButton
              variant="secondary"
              size="block"
              onClick={() => {
                setMobileOpen(false);
                if (userEmail) handleNav('account');
                else onOpenLogin();
              }}
            >
              {userEmail ? 'My Account' : 'Login'}
            </GlitchButton>
          </div>
        )}
      </nav>
    </header>
  );
}

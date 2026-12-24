import React, { useEffect, useState } from 'react';
import {
  Activity,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Info,
  KeyRound,
  Landmark,
  LogOut,
  MessageSquare,
  PackageCheck,
  Receipt,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Star,
  Ticket,
  User,
  UserCircle2,
  X,
  Zap,
} from 'lucide-react';
import {
  BLOG_POSTS,
  DISCORD_URL,
  REVIEWS,
  SERVICE_STATUS,
  type BlogPost,
  type CurrencyCode,
  type OrderChatMessage,
  type OrderDeliveryPayload,
  type OrderStatus,
  type PaymentDetailsConfig,
  type SocialLinkItem,
  type SupportTicket,
} from '../data/storeData';
import { formatMoney } from '../utils/store';
import { getSubscriptionInfo } from '../utils/subscription';
import { GlitchButton, ScrollReveal, SectionHeading, SocialGlyph } from './GlitchUI';

export interface DemoOrder {
  id: string;
  date: string;
  totalLkr: number;
  discountLkr?: number;
  redeemCode?: string;
  itemsSummary: string;
  paymentMethod: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  discordUser?: string;
  note?: string;
  adminNote?: string;
  receiptName: string;
  receiptType: string;
  receiptPreviewUrl?: string;
  status: OrderStatus;
  messages?: OrderChatMessage[];
  deliveries?: OrderDeliveryPayload[];
}

const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  'Pending Verification': 'bg-yellow-500/15 text-yellow-400',
  Verified: 'bg-sky-500/15 text-sky-400',
  Completed: 'bg-accent-500/15 text-accent-text',
  Rejected: 'bg-error/15 text-error',
};

export function PaymentPage({
  paymentDetails,
  socialLinks,
  onCopy,
}: {
  paymentDetails: PaymentDetailsConfig;
  socialLinks: SocialLinkItem[];
  onCopy: (text: string, label: string) => void;
}) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const activeLinks = socialLinks.filter((l) => l.enabled && l.href.trim());

  const handleCopy = (key: string, value: string, label: string) => {
    onCopy(value, label);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <section className="relative z-10 container mx-auto px-4 lg:px-8 py-14 lg:py-20">
      <SectionHeading
        kicker="Local Payments"
        lead="Payment"
        glitchWord="Details"
        subtitle={`Pay in LKR via ${paymentDetails.bank.bankName} Transfer or Ez Cash, then upload your receipt right inside checkout.`}
      />

      <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6 mb-12">
        {/* Bank Transfer Card */}
        <ScrollReveal>
          <div className="chamfer chamfer-hover h-full">
            <div className="p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="size-11 corner-xs bg-accent-500/15 text-accent-text flex items-center justify-center">
                  <Landmark className="size-5" />
                </span>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-text">
                    Method 01
                  </p>
                  <h3 className="font-mono text-lg font-bold uppercase text-t-primary">
                    Bank Transfer
                  </h3>
                </div>
              </div>

              <div className="divide-y divide-border/70 border border-border bg-b-tertiary corner-sm text-sm">
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-t-muted text-xs uppercase font-mono">Bank</span>
                  <strong className="font-mono text-t-primary">{paymentDetails.bank.bankName}</strong>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-t-muted text-xs uppercase font-mono">Branch</span>
                  <strong className="font-mono text-t-primary">{paymentDetails.bank.branch}</strong>
                </div>
                <div className="px-4 py-3 flex items-start justify-between gap-2">
                  <span className="text-t-muted text-xs uppercase font-mono shrink-0">Account Name</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('name', paymentDetails.bank.accountName, 'Account name')}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-t-primary hover:text-accent-text text-end cursor-pointer"
                  >
                    <span>{paymentDetails.bank.accountName}</span>
                    {copiedKey === 'name' ? <Check className="size-3.5 text-success shrink-0" /> : <Copy className="size-3.5 shrink-0" />}
                  </button>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-2">
                  <span className="text-t-muted text-xs uppercase font-mono">Account No.</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('acc', paymentDetails.bank.accountNumber, 'Account number')}
                    className="inline-flex items-center gap-2 font-mono text-base font-bold text-accent-text hover:underline cursor-pointer tabular-nums"
                  >
                    <span>{paymentDetails.bank.accountNumber}</span>
                    {copiedKey === 'acc' ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
                  </button>
                </div>
              </div>

              <GlitchButton
                variant="secondary"
                size="block"
                onClick={() =>
                  handleCopy(
                    'bank-all',
                    `Bank: ${paymentDetails.bank.bankName}\nBranch: ${paymentDetails.bank.branch}\nAccount Name: ${paymentDetails.bank.accountName}\nAccount Number: ${paymentDetails.bank.accountNumber}`,
                    'All bank details',
                  )
                }
              >
                {copiedKey === 'bank-all' ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
                <span>Copy full bank details</span>
              </GlitchButton>
            </div>
          </div>
        </ScrollReveal>

        {/* Ez Cash Card */}
        <ScrollReveal>
          <div className="chamfer chamfer-hover h-full">
            <div className="p-6 sm:p-7 flex flex-col h-full gap-4">
              <div className="flex items-center gap-3">
                <span className="size-11 corner-xs bg-accent-500/15 text-accent-text flex items-center justify-center">
                  <Smartphone className="size-5" />
                </span>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-text">
                    Method 02
                  </p>
                  <h3 className="font-mono text-lg font-bold uppercase text-t-primary">
                    Ez Cash
                  </h3>
                </div>
              </div>

              <div className="p-6 border border-border bg-b-tertiary corner-sm text-center flex-1 flex flex-col justify-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-t-muted mb-2">
                  Send LKR total directly to
                </p>
                <p className="font-mono text-3xl sm:text-4xl font-bold text-accent-text tracking-wider tabular-nums mb-2">
                  {paymentDetails.ezCash.number}
                </p>
                <p className="text-xs text-t-muted">
                  Save the confirmation SMS or screenshot and upload it inside checkout.
                </p>
              </div>

              <GlitchButton
                variant="secondary"
                size="block"
                onClick={() => handleCopy('ez', paymentDetails.ezCash.number, 'Ez Cash number')}
              >
                {copiedKey === 'ez' ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
                <span>Copy Ez Cash number</span>
              </GlitchButton>
            </div>
          </div>

          {/* Custom Payment Methods (e.g. LTC) */}
          {(paymentDetails.customMethods ?? []).filter((m) => m.enabled).length > 0 && (
            <div className="mt-6 grid sm:grid-cols-2 gap-6">
              {(paymentDetails.customMethods ?? [])
                .filter((m) => m.enabled)
                .map((m) => (
                  <div key={m.id} className="chamfer p-6 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <span className="size-10 corner-xs bg-accent-500/15 text-accent-text corner-b corner-b-soft flex items-center justify-center shrink-0">
                          <KeyRound className="size-5" />
                        </span>
                        <div>
                          <h3 className="font-mono text-base font-bold uppercase tracking-wider text-t-primary">
                            {m.name}
                          </h3>
                          <p className="text-xs text-t-muted">Copy address / ID &amp; upload screenshot</p>
                        </div>
                      </div>
                      <div className="p-3.5 border border-border bg-b-tertiary corner-sm">
                        <p className="font-mono text-xs sm:text-sm font-bold text-accent-text break-all select-all">
                          {m.details}
                        </p>
                        {m.note && <p className="mt-1.5 text-xs text-t-muted">{m.note}</p>}
                      </div>
                    </div>
                    <GlitchButton
                      variant="secondary"
                      size="block"
                      onClick={() => handleCopy(`custom-${m.id}`, m.details, m.name)}
                    >
                      {copiedKey === `custom-${m.id}` ? (
                        <Check className="size-4 text-success" />
                      ) : (
                        <Copy className="size-4" />
                      )}
                      <span>Copy {m.name}</span>
                    </GlitchButton>
                  </div>
                ))}
            </div>
          )}
        </ScrollReveal>
      </div>

      {/* Community / Discord Support Links */}
      {activeLinks.length > 0 && (
        <div className="max-w-4xl mx-auto">
          <h3 className="font-mono text-sm font-bold uppercase tracking-[0.18em] text-accent-text mb-4 text-center">
            Official Support Channels
          </h3>
          <div className={`grid gap-4 ${activeLinks.length === 1 ? 'max-w-sm mx-auto' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
            {activeLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                target={link.href.startsWith('http') ? '_blank' : undefined}
                rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="group chamfer chamfer-xs chamfer-hover p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <SocialGlyph name={link.key} className="size-5 text-accent-text" />
                  <span className="font-mono text-xs font-bold uppercase text-t-primary">{link.name}</span>
                </div>
                <ExternalLink className="size-3.5 text-t-muted group-hover:text-accent-text transition-colors" />
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function FeedbackPage() {
  return (
    <section className="relative z-10 container mx-auto px-4 lg:px-8 py-14 lg:py-20">
      <SectionHeading
        kicker="Reviews"
        lead="Verified"
        glitchWord="Feedback"
        subtitle="4.9 average rating from MixMart buyers."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {REVIEWS.map((r) => (
          <article key={r.id} className="chamfer chamfer-hover h-full flex flex-col">
            <div className="p-6 flex flex-col h-full">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`size-4 ${
                        n <= r.rating ? 'fill-accent-500 text-accent-500' : 'text-t-muted/50'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-[10px] tracking-[0.14em] text-t-muted">{r.date}</span>
              </div>
              <p className="inline-flex items-center gap-1.5 font-mono text-xs text-t-primary mb-3">
                <User className="size-3.5 text-t-muted" />
                <span>{r.author}</span>
              </p>
              <p className="text-sm text-t-muted leading-relaxed flex-1 mb-4">{r.text}</p>
              {r.reply && (
                <div className="mb-4 p-3 bg-b-tertiary border border-border text-xs text-t-muted">
                  <p>{r.reply.text}</p>
                  <p className="mt-1 font-mono text-[10px] text-accent-text">
                    - {r.reply.author}, {r.reply.date}
                  </p>
                </div>
              )}
              <p className="pt-3 border-t border-border/80 text-xs text-t-muted font-mono">
                {r.productLabel}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function StatusPage() {
  const [checking, setChecking] = useState(false);
  const [apiLatencyMs, setApiLatencyMs] = useState<number | null>(null);
  const [emailReady, setEmailReady] = useState<boolean | null>(null);
  const [discordReady, setDiscordReady] = useState<boolean | null>(null);
  const [lastChecked, setLastChecked] = useState<string>(() =>
    new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  );

  const runHealthProbe = async () => {
    setChecking(true);
    const start = performance.now();
    try {
      const [emailRes, discordRes] = await Promise.all([
        fetch('/api/email-status').then((r) => r.json()).catch(() => null),
        fetch('/api/discord-status').then((r) => r.json()).catch(() => null),
      ]);
      const elapsed = Math.max(1, Math.round(performance.now() - start));
      setApiLatencyMs(elapsed);
      setEmailReady(Boolean(emailRes?.configured));
      setDiscordReady(Boolean(discordRes?.configured));
    } finally {
      setLastChecked(
        new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      );
      setChecking(false);
    }
  };

  useEffect(() => {
    void runHealthProbe();
  }, []);

  const uptimeSegments = Array.from({ length: 30 }, (_, idx) => idx);

  return (
    <section className="relative z-10 container mx-auto px-4 lg:px-8 py-14 lg:py-20">
      <SectionHeading
        kicker="Live Telemetry"
        lead="Service"
        glitchWord="Status"
        subtitle="Real-time MixMart storefront, receipt intake, and payment verification desk health."
      />

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Live Banner */}
        <div className="p-5 sm:p-6 chamfer mm-snow-cap flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="relative flex size-3.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
              <span className="relative inline-flex rounded-full size-3.5 bg-success" />
            </span>
            <div>
              <p className="font-mono text-sm sm:text-base font-bold uppercase tracking-wider text-t-primary">
                All Systems Operational
              </p>
              <p className="text-xs font-mono text-t-muted mt-0.5">
                Last probe: <span className="text-t-primary">{lastChecked}</span> · 30-day average uptime{' '}
                <span className="text-success font-semibold">99.97%</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void runHealthProbe()}
            disabled={checking}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 chamfer chamfer-xs chamfer-hover font-mono text-xs font-semibold uppercase tracking-wider text-accent-text cursor-pointer disabled:opacity-60 shrink-0"
          >
            <RefreshCw className={`size-3.5 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Probing...' : 'Re-Check Ping'}</span>
          </button>
        </div>

        {/* 3 Telemetry Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 chamfer chamfer-hover mm-snow-cap">
            <div className="flex items-center justify-between text-t-muted mb-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">API Response</span>
              <Activity className="size-4 text-accent-text" />
            </div>
            <p className="font-mono text-2xl font-bold text-t-primary tabular-nums">
              {apiLatencyMs !== null ? `${apiLatencyMs} ms` : '—'}
            </p>
            <p className="text-xs text-t-muted mt-1">Live edge round-trip latency</p>
          </div>

          <div className="p-5 chamfer chamfer-hover mm-snow-cap">
            <div className="flex items-center justify-between text-t-muted mb-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">Verification Speed</span>
              <Clock className="size-4 text-accent-text" />
            </div>
            <p className="font-mono text-2xl font-bold text-t-primary tabular-nums">5 – 15 min</p>
            <p className="text-xs text-t-muted mt-1">People&apos;s Bank &amp; Ez Cash fast check</p>
          </div>

          <div className="p-5 chamfer chamfer-hover mm-snow-cap">
            <div className="flex items-center justify-between text-t-muted mb-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">Alert Bridges</span>
              <Zap className="size-4 text-accent-text" />
            </div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase mt-1">
              <span
                className={`px-2 py-0.5 corner-xs border ${
                  discordReady
                    ? 'border-success/50 bg-success/10 text-success'
                    : 'border-border bg-b-tertiary text-t-muted'
                }`}
              >
                Discord: {discordReady === null ? '...' : discordReady ? 'Online' : 'Standby'}
              </span>
              <span
                className={`px-2 py-0.5 corner-xs border ${
                  emailReady
                    ? 'border-success/50 bg-success/10 text-success'
                    : 'border-border bg-b-tertiary text-t-muted'
                }`}
              >
                SMTP: {emailReady === null ? '...' : emailReady ? 'Online' : 'Standby'}
              </span>
            </div>
            <p className="text-xs text-t-muted mt-2">Order &amp; OTP notification relays</p>
          </div>
        </div>

        {/* Service Matrix + 30-Day Uptime Bars */}
        <div className="chamfer overflow-hidden">
          <div className="px-5 sm:px-7 py-3.5 border-b border-border/80 bg-b-tertiary/60 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-t-muted">
              Core Infrastructure · 30-Day History
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-success">
              0 Active Incidents
            </span>
          </div>
          <div className="divide-y divide-border/80">
            {SERVICE_STATUS.map((svc, svcIdx) => (
              <div key={svc.name} className="p-5 sm:px-7 space-y-3 hover:bg-b-tertiary/30 transition-colors">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="size-5 text-success shrink-0" />
                    <div>
                      <p className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
                        {svc.name}
                      </p>
                      <p className="text-xs text-t-muted font-mono tabular-nums">
                        Uptime {svc.uptime} ·{' '}
                        {svcIdx === 0 && apiLatencyMs !== null ? `${apiLatencyMs}ms live` : svc.latency}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 corner-xs border border-success/40 bg-success/10 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-success shrink-0">
                    {svc.status}
                  </span>
                </div>

                {/* 30-bar cyber uptime strip */}
                <div className="flex items-center gap-1 pt-0.5" aria-hidden="true">
                  {uptimeSegments.map((seg) => (
                    <span
                      key={seg}
                      className="h-2 flex-1 rounded-[1px] bg-success/75 hover:bg-accent-500 transition-colors"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Incident / Support Notice */}
        <div className="p-5 sm:px-7 chamfer flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="size-5 text-accent-text shrink-0 mt-0.5" />
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-t-primary">
                No Active Incidents Reported
              </p>
              <p className="text-xs text-t-muted mt-0.5">
                All checkout, receipt upload, and delivery queues are running normally. Need urgent help?
              </p>
            </div>
          </div>
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 chamfer chamfer-xs chamfer-hover font-mono text-xs font-semibold uppercase tracking-wider text-accent-text shrink-0"
          >
            <span>Join Discord</span>
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function BlogPage({
  blogPosts = BLOG_POSTS,
  onOpenPost,
}: {
  blogPosts?: BlogPost[];
  onOpenPost: (post: BlogPost) => void;
}) {
  return (
    <section className="relative z-10 container mx-auto px-4 lg:px-8 py-14 lg:py-20">
      <SectionHeading
        kicker="Guides"
        lead="MixMart"
        glitchWord="Blog"
        subtitle="Payment instructions, cape showcase, and warranty guides."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {blogPosts.map((post) => {
          const isNitro = post.image.includes('discord-nitro-official');
          const isBoost = post.image.includes('discord-boost-levels');
          const isContain = isNitro || isBoost;
          return (
            <button
              key={post.id}
              type="button"
              onClick={() => onOpenPost(post)}
              className="group h-full w-full text-start flex flex-col chamfer chamfer-hover mm-snow-cap cursor-pointer"
            >
              <span className="mm-snow-drift" aria-hidden="true" />
              <div
                className="aspect-video w-full overflow-hidden bg-[#2b2d31] corner-inner mm-card-shine flex items-center justify-center"
                style={
                  isNitro
                    ? {
                        background:
                          'radial-gradient(circle at 50% 42%, rgba(217, 70, 239, 0.36), rgba(88, 101, 242, 0.34) 48%, rgba(16, 17, 26, 0.98) 88%)',
                      }
                    : undefined
                }
              >
                <img
                  src={post.image}
                  alt={post.title}
                  className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                    isContain ? 'object-contain p-4 drop-shadow-[0_12px_28px_rgba(88,101,242,0.5)]' : 'object-cover'
                  }`}
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <span className="inline-block self-start px-2 py-[0.28rem] corner-xs corner-b corner-b-soft font-mono text-[0.625rem] font-medium uppercase tracking-[0.18em] text-accent-text mb-3">
                  {post.date}
                </span>
                <h3 className="font-mono text-base font-bold uppercase text-t-primary leading-snug mb-2">
                  {post.title}
                </h3>
                <p className="text-sm text-t-muted leading-relaxed mb-6 flex-1">{post.excerpt}</p>
                <span className="mt-auto glitch-btn glitch-btn-secondary glitch-btn-block">
                  <span className="anim" aria-hidden="true" />
                  Read guide
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function AccountPage({
  userEmail,
  isLiveSynced = false,
  orders,
  tickets,
  socialLinks,
  currency,
  onOpenLogin,
  onConnectGoogle,
  onLogout,
  onCreateTicket,
  onReplyTicket,
  onOpenOrderChat,
  onViewInvoice,
}: {
  userEmail: string | null;
  isLiveSynced?: boolean;
  orders: DemoOrder[];
  tickets: SupportTicket[];
  socialLinks: SocialLinkItem[];
  currency: CurrencyCode;
  onOpenLogin: () => void;
  onConnectGoogle?: () => void;
  onLogout: () => void;
  onCreateTicket: (
    subject: string,
    orderId: string | undefined,
    message: string,
    emailOverride?: string,
  ) => void;
  onReplyTicket: (ticketId: string, text: string) => void;
  onOpenOrderChat: (order: DemoOrder) => void;
  onViewInvoice: (order: DemoOrder) => void;
}) {
  const [dashTab, setDashTab] = useState<'dashboard' | 'orders' | 'subscriptions' | 'tickets'>('dashboard');
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketEmail, setTicketEmail] = useState(userEmail ?? '');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketOrderId, setTicketOrderId] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [previewOrder, setPreviewOrder] = useState<DemoOrder | null>(null);

  const activeLinks = socialLinks.filter((l) => l.enabled && l.href.trim());
  const visibleTickets = userEmail
    ? tickets.filter((t) => t.buyerEmail.toLowerCase() === userEmail.toLowerCase())
    : tickets;

  const userOrders = userEmail
    ? orders.filter((o) => o.buyerEmail.toLowerCase() === userEmail.toLowerCase())
    : orders;
  const displayOrders = userOrders.length > 0 ? userOrders : orders;

  const subscriptions = displayOrders.filter((o) =>
    /boost|nitro|month/i.test(o.itemsSummary),
  );
  const completedCount = displayOrders.filter((o) => o.status === 'Completed').length;
  const pendingCount = displayOrders.filter((o) => o.status === 'Pending Verification').length;
  const openTicketCount = visibleTickets.filter((t) => t.status !== 'Resolved').length;
  const accountInitial = (userEmail?.trim()[0] ?? 'M').toUpperCase();

  if (!userEmail && orders.length === 0 && tickets.length === 0) {
    return (
      <section className="relative z-10 container mx-auto px-4 lg:px-8 py-20">
        <div className="max-w-md mx-auto chamfer">
          <div className="p-8 text-center">
            <h2 className="font-mono text-xl font-bold uppercase text-t-primary mb-2">
              Customer Dashboard
            </h2>
            <p className="text-sm text-t-muted mb-6 leading-relaxed">
              Sign in with your email to view submitted MixMart orders, active subscriptions, uploaded payment receipts, and support tickets.
            </p>
            <GlitchButton variant="primary" size="block" onClick={onOpenLogin}>
              Log in
            </GlitchButton>
          </div>
        </div>
      </section>
    );
  }

  const sidebarItems: { id: 'dashboard' | 'orders' | 'subscriptions' | 'tickets'; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <UserCircle2 className="size-4.5" /> },
    { id: 'orders', label: 'Orders', icon: <FileText className="size-4.5" />, badge: displayOrders.length },
    { id: 'subscriptions', label: 'Subscriptions', icon: <RefreshCw className="size-4.5" />, badge: subscriptions.length || undefined },
    { id: 'tickets', label: 'My tickets', icon: <Ticket className="size-4.5" />, badge: visibleTickets.length || undefined },
  ];

  const headerMeta: Record<typeof dashTab, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Customer Dashboard',
      subtitle: 'Overview of your orders, deliveries, and active MixMart support.',
    },
    orders: {
      title: 'My Orders',
      subtitle: 'Track payment checks, receipts, and receive digital items via Order Chat.',
    },
    subscriptions: {
      title: 'Subscriptions',
      subtitle: 'Active Discord Server Boost and Nitro plans with warranty tracking.',
    },
    tickets: {
      title: 'Support Tickets',
      subtitle: 'Your conversations with our support team.',
    },
  };

  return (
    <section className="relative z-10 container mx-auto px-4 lg:px-8 py-12 lg:py-16">
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Sidebar Card (matches demo-glitch customer sidebar) */}
        <aside className="lg:col-span-3 lg:sticky lg:top-28">
          <div className="chamfer chamfer-accent">
            <div className="p-5 space-y-5">
              {/* Account Header */}
              <div className="flex items-center gap-3 pb-4 border-b border-border/80">
                <div className="size-11 shrink-0 corner-xs bg-accent-500 text-t-accent font-mono text-lg font-bold flex items-center justify-center">
                  {accountInitial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm font-bold text-t-primary leading-tight">
                    My account
                  </p>
                  <p className="text-xs text-t-muted truncate mt-0.5">
                    {userEmail ?? 'Guest session'}
                  </p>
                </div>
              </div>

              {/* Navigation Buttons */}
              <nav aria-label="Customer dashboard navigation" className="space-y-1.5">
                {sidebarItems.map((item) => {
                  const active = dashTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setDashTab(item.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 corner-xs font-mono text-sm cursor-pointer border ${
                        active
                          ? 'bg-accent-500/15 border-accent-500 text-accent-text font-semibold'
                          : 'bg-b-tertiary/60 border-border/70 text-t-muted hover:text-t-primary hover:bg-b-tertiary'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {item.icon}
                        <span>{item.label}</span>
                      </span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span
                          className={`text-xs px-1.5 py-0.5 corner-xs tabular-nums ${
                            active ? 'bg-accent-500/25 text-accent-text' : 'bg-b-primary text-t-muted'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Logout / Login */}
              <div className="pt-4 border-t border-border/80 space-y-2.5">
                {activeLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target={link.href.startsWith('http') ? '_blank' : undefined}
                    rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="w-full flex items-center justify-between px-3 py-2 corner-xs text-xs font-mono uppercase text-t-muted hover:text-accent-text bg-b-primary/60 border border-border/60 transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <SocialGlyph name={link.key} className="size-4 text-accent-text" />
                      <span>{link.name}</span>
                    </span>
                    <ExternalLink className="size-3.5" />
                  </a>
                ))}
                {userEmail ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 corner-xs font-mono text-sm text-t-muted hover:text-error hover:bg-error/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="size-4.5" />
                    <span>Logout</span>
                  </button>
                ) : (
                  <GlitchButton variant="primary" size="block" onClick={onOpenLogin}>
                    Log in
                  </GlitchButton>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Main Content Panel */}
        <div className="lg:col-span-9 space-y-6">
          {/* Page Heading */}
          <div>
            <h2 className="font-mono text-3xl sm:text-4xl font-bold uppercase tracking-tight text-t-primary">
              {headerMeta[dashTab].title}
            </h2>
            <p className="text-sm sm:text-base text-t-muted mt-1.5">
              {headerMeta[dashTab].subtitle}
            </p>
          </div>

          {/* Info Callout Banner (mirrors SellAuth lime info strip) */}
          <div className="px-4 py-3 corner-xs border border-accent-500/45 bg-accent-500/10 flex flex-wrap items-center justify-between gap-3 text-sm text-t-primary">
            <p className="inline-flex items-center gap-2.5">
              <Info className="size-4.5 text-accent-text shrink-0" />
              <span>
                {dashTab === 'tickets' ? (
                  <>
                    You can open a new ticket from any order on{' '}
                    <button
                      type="button"
                      onClick={() => setDashTab('orders')}
                      className="text-accent-text font-semibold underline underline-offset-4 cursor-pointer"
                    >
                      Orders
                    </button>{' '}
                    or create one below.
                  </>
                ) : (
                  <>
                    Received account details &amp; cape codes appear securely inside each order&apos;s{' '}
                    <button
                      type="button"
                      onClick={() => setDashTab('orders')}
                      className="text-accent-text font-semibold underline underline-offset-4 cursor-pointer"
                    >
                      Order Chat
                    </button>
                    .
                  </>
                )}
              </span>
            </p>
            {dashTab === 'tickets' && (
              <button
                type="button"
                onClick={() => setShowTicketForm((v) => !v)}
                className="font-mono text-xs font-bold uppercase tracking-wider px-3.5 py-2 corner-xs bg-accent-500 text-t-accent cursor-pointer hover:opacity-90 transition-opacity"
              >
                {showTicketForm ? 'Hide Form' : 'New Ticket'}
              </button>
            )}
          </div>

          {/* DASHBOARD OVERVIEW */}
          {dashTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Orders', value: displayOrders.length, accent: true },
                  { label: 'Completed', value: completedCount, accent: false },
                  { label: 'Pending Check', value: pendingCount, accent: false },
                  { label: 'Open Tickets', value: openTicketCount, accent: false },
                ].map((stat) => (
                  <div key={stat.label} className={`chamfer chamfer-sm ${stat.accent ? 'chamfer-accent' : ''}`}>
                    <div className="p-5">
                      <p className="font-mono text-xs uppercase tracking-[0.16em] text-t-muted">
                        {stat.label}
                      </p>
                      <p className="font-mono text-3xl font-bold text-t-primary tabular-nums mt-2">
                        {stat.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="chamfer">
                <div className="p-6 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <h3 className="font-mono text-lg font-bold uppercase tracking-wider text-t-primary">
                      Recent Orders
                    </h3>
                    <button
                      type="button"
                      onClick={() => setDashTab('orders')}
                      className="font-mono text-xs uppercase tracking-wider text-accent-text hover:underline cursor-pointer"
                    >
                      View all orders &rarr;
                    </button>
                  </div>
                  {displayOrders.length === 0 ? (
                    <div className="py-10 text-center">
                      <div className="size-12 mx-auto mb-3 corner-xs bg-accent-500/12 border border-accent-500/35 flex items-center justify-center">
                        <PackageCheck className="size-6 text-accent-text" />
                      </div>
                      <p className="font-mono text-base font-bold text-t-primary">No orders yet</p>
                      <p className="text-sm text-t-muted mt-1">
                        Your completed checkouts and receipts will show up here.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {displayOrders.slice(0, 3).map((o) => (
                        <li
                          key={o.id}
                          className="p-4 bg-b-tertiary border border-border corner-sm flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-sm sm:text-base font-bold text-t-primary">
                              {o.id} · <span className="text-accent-text">{formatMoney(o.totalLkr, currency)}</span>
                            </p>
                            <p className="text-sm text-t-muted truncate max-w-md mt-0.5">
                              {o.itemsSummary}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`font-mono text-xs font-semibold uppercase px-2.5 py-1 corner-xs ${
                                ORDER_STATUS_STYLE[o.status] ?? 'bg-accent-500/15 text-accent-text'
                              }`}
                            >
                              {o.status}
                            </span>
                            <button
                              type="button"
                              onClick={() => onOpenOrderChat(o)}
                              className="px-3.5 py-2 corner-xs bg-accent-500 text-t-accent font-mono text-xs font-bold uppercase cursor-pointer"
                            >
                              {(o.deliveries?.length ?? 0) > 0 ? 'Delivery' : 'Chat'}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {dashTab === 'orders' && (
            <div className="chamfer">
              <div className="p-6 sm:p-7">
                {displayOrders.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="size-12 mx-auto mb-3 corner-xs bg-accent-500/12 border border-accent-500/35 flex items-center justify-center">
                      <PackageCheck className="size-6 text-accent-text" />
                    </div>
                    <p className="font-mono text-base font-bold text-t-primary">No orders yet</p>
                    <p className="text-sm text-t-muted mt-1">
                      Add any product to your cart, pay via People&apos;s Bank or Ez Cash, and upload your receipt at checkout.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {displayOrders.map((o) => (
                      <li key={o.id} className="p-5 bg-b-tertiary border border-border corner-sm space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <span className="inline-flex items-center gap-2 font-mono text-sm sm:text-base font-bold text-t-primary">
                            <PackageCheck className="size-4.5 text-accent-text" />
                            {o.id}
                          </span>
                          <span
                            className={`font-mono text-xs font-semibold uppercase tracking-wider px-2.5 py-1 corner-xs ${
                              ORDER_STATUS_STYLE[o.status] ?? 'bg-accent-500/15 text-accent-text'
                            }`}
                          >
                            {o.status}
                          </span>
                        </div>

                        {/* Visual Order Progress Tracker */}
                        {o.status === 'Rejected' ? (
                          <div className="p-2.5 border border-error/40 bg-error/10 corner-xs font-mono text-[11px] uppercase tracking-wider text-error">
                            Order Rejected · Check MixMart Note or open a ticket for help.
                          </div>
                        ) : (() => {
                          const isConfirmed = o.status === 'Verified' || o.status === 'Completed';
                          const isDelivered = o.status === 'Completed' || (o.deliveries?.length ?? 0) > 0;
                          const steps = [
                            { label: 'Pending Verification', done: true },
                            { label: 'Payment Confirmed', done: isConfirmed },
                            { label: 'Delivered', done: isDelivered },
                          ];
                          return (
                            <div className="p-3 bg-b-primary/70 border border-border/80 corner-xs">
                              <div className="grid grid-cols-3 gap-2">
                                {steps.map((st, idx) => (
                                  <div key={st.label} className="space-y-1.5">
                                    <div className="flex items-center gap-1.5">
                                      <span
                                        className={`size-4 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 ${
                                          st.done
                                            ? 'bg-accent-500 text-t-accent'
                                            : 'bg-b-tertiary border border-border text-t-muted'
                                        }`}
                                      >
                                        {st.done ? '✓' : idx + 1}
                                      </span>
                                      <div
                                        className={`h-1 flex-1 rounded-full ${
                                          st.done ? 'bg-accent-500' : 'bg-border/70'
                                        }`}
                                      />
                                    </div>
                                    <p
                                      className={`font-mono text-[10px] uppercase tracking-wider leading-tight ${
                                        st.done ? 'text-accent-text font-semibold' : 'text-t-muted'
                                      }`}
                                    >
                                      {st.label}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })()}

                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="text-t-muted">
                            {o.date} ·{' '}
                            {o.paymentMethod === 'bank'
                              ? "People's Bank Transfer"
                              : o.paymentMethod === 'ezcash'
                                ? 'Ez Cash'
                                : o.paymentMethod.toUpperCase()}
                          </span>
                          <span className="font-mono text-base font-bold text-t-primary tabular-nums">
                            {formatMoney(o.totalLkr, currency)}
                          </span>
                        </div>

                        {o.redeemCode && o.discountLkr ? (
                          <p className="font-mono text-xs font-semibold text-success">
                            Promo {o.redeemCode}: - {formatMoney(o.discountLkr, 'lkr')}
                          </p>
                        ) : null}

                        <p className="text-sm sm:text-[15px] font-medium text-t-primary leading-snug">
                          {o.itemsSummary}
                        </p>

                        <div className="text-xs sm:text-[13px] text-t-muted font-mono">
                          {o.buyerName} · {o.buyerPhone}
                          {o.discordUser ? ` · ${o.discordUser}` : ''}
                        </div>

                        {o.adminNote && (
                          <div className="p-3 bg-b-primary border border-accent-500/40 corner-xs text-sm text-t-primary">
                            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent-text block mb-1">
                              MixMart Note
                            </span>
                            {o.adminNote}
                          </div>
                        )}

                        <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-3">
                          {o.receiptPreviewUrl ? (
                            <button
                              type="button"
                              onClick={() => setPreviewOrder(o)}
                              className="inline-flex items-center gap-3 text-xs sm:text-sm font-mono text-accent-text hover:underline cursor-pointer"
                            >
                              <img
                                src={o.receiptPreviewUrl}
                                alt={`Receipt for ${o.id}`}
                                className="size-11 object-cover corner-xs border border-border bg-black"
                              />
                              <span className="truncate max-w-[260px] sm:max-w-[340px]">
                                View receipt: {o.receiptName}
                              </span>
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-t-muted">
                              <FileText className="size-4.5 text-accent-text" />
                              <span>Receipt: {o.receiptName}</span>
                            </span>
                          )}

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onViewInvoice(o)}
                              className="inline-flex items-center gap-1.5 px-3 py-2.5 corner-xs border border-border bg-b-secondary hover:border-accent-500 text-t-primary font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
                            >
                              <Receipt className="size-3.5 text-accent-text" />
                              <span>Invoice</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setTicketOrderId(o.id);
                                setTicketSubject(`Support for order ${o.id}`);
                                setShowTicketForm(true);
                                setDashTab('tickets');
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-2.5 corner-xs border border-border bg-b-secondary hover:border-accent-500 text-t-muted hover:text-t-primary font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
                            >
                              <Ticket className="size-3.5" />
                              <span>Ticket</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenOrderChat(o)}
                              className={`inline-flex items-center gap-2 px-4 py-2.5 corner-xs font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                                (o.deliveries?.length ?? 0) > 0
                                  ? 'bg-accent-500 text-t-accent hover:bg-accent-600'
                                  : 'border border-accent-500/50 bg-accent-500/12 text-accent-text hover:bg-accent-500/20'
                              }`}
                            >
                              {(o.deliveries?.length ?? 0) > 0 ? (
                                <KeyRound className="size-4" />
                              ) : (
                                <MessageSquare className="size-4" />
                              )}
                              <span>
                                {(o.deliveries?.length ?? 0) > 0
                                  ? `View Delivery (${o.deliveries!.length})`
                                  : `Order Chat${(o.messages?.length ?? 0) > 0 ? ` (${o.messages!.length})` : ''}`}
                              </span>
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* SUBSCRIPTIONS TAB */}
          {dashTab === 'subscriptions' && (
            <div className="chamfer">
              <div className="p-6 sm:p-7">
                {subscriptions.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="size-12 mx-auto mb-3 corner-xs bg-accent-500/12 border border-accent-500/35 flex items-center justify-center">
                      <RefreshCw className="size-6 text-accent-text" />
                    </div>
                    <p className="font-mono text-base font-bold text-t-primary">
                      No active subscriptions
                    </p>
                    <p className="text-sm text-t-muted mt-1">
                      Discord Server Boosts and Nitro orders with warranty coverage will show up here.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {subscriptions.map((o) => {
                      const subInfo = getSubscriptionInfo(o.date, o.itemsSummary);
                      return (
                        <li key={o.id} className="p-5 bg-b-tertiary border border-border corner-sm space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="space-y-1">
                              <p className="font-mono text-sm sm:text-base font-bold text-t-primary">
                                {o.itemsSummary}
                              </p>
                              <p className="text-xs sm:text-sm text-t-muted font-mono">
                                Order {o.id} · Purchased {o.date}
                                {subInfo ? ` · ${subInfo.durationLabel}` : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-2.5 flex-wrap">
                              {subInfo && (
                                <span
                                  className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase px-2.5 py-1 corner-xs ${
                                    subInfo.status === 'expired'
                                      ? 'bg-error/15 text-error'
                                      : subInfo.status === 'expiring_soon'
                                        ? 'bg-yellow-500/15 text-yellow-400'
                                        : 'bg-sky-500/15 text-sky-400'
                                  }`}
                                >
                                  <CalendarClock className="size-3.5" />
                                  {subInfo.daysRemaining < 0
                                    ? `Expired ${Math.abs(subInfo.daysRemaining)}d ago`
                                    : subInfo.daysRemaining === 0
                                      ? 'Expires today'
                                      : `${subInfo.daysRemaining}d left`}
                                </span>
                              )}
                              <span
                                className={`font-mono text-xs font-semibold uppercase px-2.5 py-1 corner-xs ${
                                  ORDER_STATUS_STYLE[o.status] ?? 'bg-accent-500/15 text-accent-text'
                                }`}
                              >
                                {o.status}
                              </span>
                              <button
                                type="button"
                                onClick={() => onViewInvoice(o)}
                                className="px-3 py-2 corner-xs border border-border bg-b-secondary hover:border-accent-500 text-t-primary font-mono text-xs font-bold uppercase cursor-pointer"
                              >
                                Invoice
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenOrderChat(o)}
                                className="px-3.5 py-2 corner-xs border border-accent-500/50 bg-accent-500/12 text-accent-text font-mono text-xs font-bold uppercase cursor-pointer"
                              >
                                Order Chat
                              </button>
                            </div>
                          </div>
                          {subInfo && (
                            <div className="space-y-1.5 pt-2 border-t border-border/60">
                              <div className="flex justify-between text-[11px] font-mono text-t-muted">
                                <span>Coverage until {subInfo.expiryDateLabel}</span>
                                <span>{subInfo.progressPct}% used</span>
                              </div>
                              <div className="h-1.5 bg-b-primary rounded-xs overflow-hidden">
                                <div
                                  className={`h-full transition-all ${
                                    subInfo.status === 'expired'
                                      ? 'bg-error'
                                      : subInfo.status === 'expiring_soon'
                                        ? 'bg-yellow-400'
                                        : 'bg-accent-500'
                                  }`}
                                  style={{ width: `${subInfo.progressPct}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* SUPPORT TICKETS TAB (matches screenshot layout exactly!) */}
          {dashTab === 'tickets' && (
            <div className="space-y-6">
              {!isLiveSynced && (
                <div className="p-4 corner-xs border border-yellow-500/45 bg-yellow-500/10 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                  <p className="text-t-primary">
                    <strong className="font-mono uppercase text-yellow-400 me-1.5">Live Sync Off:</strong>
                    Connect Google with your ticket email to receive instant staff replies directly in real time.
                  </p>
                  {onConnectGoogle && (
                    <button
                      type="button"
                      onClick={onConnectGoogle}
                      className="px-3.5 py-2 corner-xs bg-accent-500 text-t-accent font-mono text-xs font-bold uppercase cursor-pointer hover:opacity-90"
                    >
                      Connect Google
                    </button>
                  )}
                </div>
              )}

              {showTicketForm && (
                <div className="chamfer">
                  <div className="p-6 sm:p-7">
                    <h3 className="font-mono text-lg font-bold uppercase tracking-wider text-t-primary mb-4">
                      Open Support Ticket
                    </h3>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const resolvedEmail = (userEmail ?? ticketEmail).trim().toLowerCase();
                        if (!resolvedEmail || !resolvedEmail.includes('@')) return;
                        if (!ticketSubject.trim() || !ticketMsg.trim()) return;
                        onCreateTicket(
                          ticketSubject.trim(),
                          ticketOrderId.trim() || undefined,
                          ticketMsg.trim(),
                          userEmail ? undefined : resolvedEmail,
                        );
                        setTicketSubject('');
                        setTicketOrderId('');
                        setTicketMsg('');
                        setShowTicketForm(false);
                      }}
                      className="space-y-3.5"
                    >
                      {!userEmail && (
                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-wider text-t-muted mb-1">
                            Your Email (for staff replies) *
                          </label>
                          <input
                            type="email"
                            required
                            value={ticketEmail}
                            onChange={(e) => setTicketEmail(e.target.value)}
                            placeholder="you@gmail.com"
                            className="w-full px-4 py-3 bg-b-tertiary border border-border text-sm text-t-primary focus:outline-none focus:border-accent-500"
                          />
                        </div>
                      )}
                      <div className="grid sm:grid-cols-2 gap-3.5">
                        <input
                          type="text"
                          required
                          value={ticketSubject}
                          onChange={(e) => setTicketSubject(e.target.value)}
                          placeholder="Subject (e.g. Boost delivery / Cape claim)"
                          className="w-full px-4 py-3 bg-b-tertiary border border-border text-sm text-t-primary focus:outline-none focus:border-accent-500"
                        />
                        <input
                          type="text"
                          value={ticketOrderId}
                          onChange={(e) => setTicketOrderId(e.target.value)}
                          placeholder="Order ID (optional, e.g. MM-123456)"
                          className="w-full px-4 py-3 bg-b-tertiary border border-border font-mono text-sm text-t-primary focus:outline-none focus:border-accent-500"
                        />
                      </div>
                      <textarea
                        rows={4}
                        required
                        value={ticketMsg}
                        onChange={(e) => setTicketMsg(e.target.value)}
                        placeholder="Describe your question or Discord username..."
                        className="w-full p-4 bg-b-tertiary border border-border text-sm text-t-primary focus:outline-none focus:border-accent-500"
                      />
                      <GlitchButton type="submit" variant="primary" size="sm">
                        Submit ticket
                      </GlitchButton>
                    </form>
                  </div>
                </div>
              )}

              <div className="chamfer">
                <div className="p-6 sm:p-8">
                  {visibleTickets.length === 0 ? (
                    <div className="py-14 text-center">
                      <div className="size-12 mx-auto mb-3.5 corner-xs bg-accent-500/12 border border-accent-500/35 flex items-center justify-center">
                        <Ticket className="size-6 text-accent-text" />
                      </div>
                      <p className="font-mono text-lg font-bold text-t-primary">No tickets yet</p>
                      <p className="text-sm text-t-muted mt-1.5 mb-5">
                        Support conversations will show up here.
                      </p>
                      <GlitchButton
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowTicketForm(true)}
                      >
                        Open your first ticket
                      </GlitchButton>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {visibleTickets.map((t) => (
                        <div key={t.id} className="p-5 bg-b-tertiary border border-border corner-sm space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="font-mono text-sm sm:text-base font-bold text-t-primary">
                                {t.id} · {t.subject}
                              </p>
                              <p className="text-xs font-mono text-t-muted mt-0.5">
                                {t.orderId ? `Order ${t.orderId} · ` : ''}Updated {t.updatedAt}
                              </p>
                            </div>
                            <span
                              className={`font-mono text-xs font-semibold uppercase tracking-wider px-2.5 py-1 corner-xs ${
                                t.status === 'Resolved'
                                  ? 'bg-success/15 text-success'
                                  : t.status === 'In Progress'
                                    ? 'bg-sky-500/15 text-sky-400'
                                    : 'bg-accent-500/15 text-accent-text'
                              }`}
                            >
                              {t.status}
                            </span>
                          </div>

                          <div className="space-y-2.5 max-h-56 overflow-y-auto pe-1">
                            {t.messages.map((m) => (
                              <div
                                key={m.id}
                                className={`p-3 corner-xs text-sm border ${
                                  m.sender === 'admin'
                                    ? 'bg-accent-500/10 border-accent-500/40 text-t-primary'
                                    : 'bg-b-primary border-border text-t-muted'
                                }`}
                              >
                                <p className="font-mono text-[11px] uppercase tracking-wider mb-1 text-accent-text">
                                  {m.sender === 'admin' ? 'MixMart Staff' : m.author} · {m.date}
                                </p>
                                <p className="text-t-primary leading-relaxed">{m.text}</p>
                              </div>
                            ))}
                          </div>

                          {t.status !== 'Resolved' && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const draft = (replyDrafts[t.id] ?? '').trim();
                                if (!draft) return;
                                onReplyTicket(t.id, draft);
                                setReplyDrafts((prev) => ({ ...prev, [t.id]: '' }));
                              }}
                              className="flex gap-2 pt-2 border-t border-border/60"
                            >
                              <input
                                type="text"
                                value={replyDrafts[t.id] ?? ''}
                                onChange={(e) =>
                                  setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                                }
                                placeholder="Write a reply..."
                                className="flex-1 px-3.5 py-2 bg-b-secondary border border-border text-sm text-t-primary focus:outline-none focus:border-accent-500"
                              />
                              <button
                                type="submit"
                                aria-label="Send ticket reply"
                                className="px-4 py-2 bg-accent-500 text-t-accent font-mono text-xs font-bold uppercase cursor-pointer inline-flex items-center gap-1"
                              >
                                <Send className="size-4" />
                              </button>
                            </form>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Receipt Preview Lightbox (Outer chamfer stays non-scrolling) */}
      {previewOrder && previewOrder.receiptPreviewUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPreviewOrder(null);
          }}
        >
          <div className="max-w-xl w-full max-h-[88dvh] flex flex-col overflow-hidden chamfer chamfer-bg-primary shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between shrink-0">
              <p className="font-mono text-xs font-bold uppercase text-t-primary truncate pe-3">
                {previewOrder.id} · {previewOrder.receiptName}
              </p>
              <button
                type="button"
                onClick={() => setPreviewOrder(null)}
                aria-label="Close receipt preview"
                className="p-1 text-t-muted hover:text-t-primary cursor-pointer shrink-0"
              >
                <X className="size-4.5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 min-h-0 flex items-center justify-center bg-black">
              <img
                src={previewOrder.receiptPreviewUrl}
                alt={`Receipt for ${previewOrder.id}`}
                className="max-w-full max-h-[70dvh] object-contain corner-xs"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function LegalPage({
  type,
  paymentDetails,
}: {
  type: 'terms' | 'privacy' | 'refund';
  paymentDetails: PaymentDetailsConfig;
}) {
  if (type === 'terms') {
    const sections = [
      {
        num: '01',
        title: 'General Terms',
        items: [
          'Treat all customers and staff respectfully.',
          'Do not abuse, exploit, or attempt to manipulate MixMart services.',
          'MixMart reserves the right to refuse service in cases of abuse or suspicious activity.',
        ],
      },
      {
        num: '02',
        title: 'Payments',
        items: [
          'All payments must be completed before products or services are delivered, unless otherwise agreed.',
          'Customers are responsible for providing accurate payment information.',
          'Orders will only be processed after payment has been verified.',
        ],
      },
      {
        num: '03',
        title: 'Refund Policy',
        items: [
          'All sales are generally final once a digital product has been delivered.',
          'Refund requests may be considered if a product is defective, not delivered, or significantly different from its description.',
          'Approved refunds will be handled by MixMart staff.',
        ],
      },
      {
        num: '04',
        title: 'Digital Products',
        items: [
          'Digital products are delivered electronically.',
          'Customers are responsible for checking product descriptions before purchasing.',
          'Do not redistribute, resell, or share purchased products without permission.',
        ],
      },
      {
        num: '05',
        title: 'Stock & Availability',
        items: [
          'Products may have limited availability.',
          'Some products may be available through limited-stock or ticket-based releases.',
          'MixMart reserves the right to update prices, stock, and product listings.',
        ],
      },
      {
        num: '06',
        title: 'Customer Support',
        items: [
          'Customers can contact MixMart support for assistance with orders, payments, or product-related issues.',
          'Please provide valid order information when requesting support.',
        ],
      },
      {
        num: '07',
        title: 'Account & Service Abuse',
        intro: 'The following activities are prohibited:',
        items: [
          'Fraudulent payments or chargebacks.',
          'Scamming or attempting to scam other customers.',
          'Exploiting bugs or vulnerabilities.',
          'Misusing MixMart services.',
        ],
      },
      {
        num: '08',
        title: 'Changes to Terms',
        text: 'MixMart reserves the right to update these Terms of Service at any time. Continued use of our services means acceptance of the updated terms.',
      },
      {
        num: '09',
        title: 'Agreement',
        text: 'By purchasing from or using MixMart, you confirm that you have read, understood, and agreed to these Terms of Service.',
      },
    ];

    return (
      <section className="relative z-10 container mx-auto px-4 lg:px-8 py-14 lg:py-20">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="chamfer">
            <div className="p-7 sm:p-10 space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-text">
                MixMart Legal · Last Updated: December 18, 2026
              </p>
              <h2 className="font-mono text-2xl sm:text-3xl font-bold uppercase text-t-primary">
                MixMart — Terms of Service
              </h2>
              <p className="text-sm sm:text-base text-t-muted leading-relaxed">
                By purchasing, accessing, or using MixMart services, you agree to the following Terms of Service.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {sections.map((sec) => (
              <div key={sec.num} className="chamfer">
                <div className="p-6 space-y-3 h-full">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] font-bold text-accent-text">
                      {sec.num}
                    </span>
                    <h3 className="font-mono text-base font-bold uppercase text-t-primary">
                      {sec.title}
                    </h3>
                  </div>
                  {'intro' in sec && sec.intro && (
                    <p className="text-xs sm:text-sm text-t-muted">{sec.intro}</p>
                  )}
                  {'text' in sec && sec.text && (
                    <p className="text-sm text-t-muted leading-relaxed">{sec.text}</p>
                  )}
                  {'items' in sec && sec.items && (
                    <ul className="space-y-2 text-sm text-t-muted leading-relaxed list-disc ps-5">
                      {sec.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Warranty and Refund Highlight */}
          <div className="chamfer chamfer-accent">
            <div className="p-7 sm:p-8 space-y-5">
              <h3 className="font-mono text-xl font-bold uppercase text-t-primary">
                Warranty and Refund
              </h3>
              <div className="grid md:grid-cols-2 gap-5">
                <div className="p-5 bg-success/8 border border-success/35 corner-sm space-y-3">
                  <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-success">
                    <ShieldCheck className="size-4" />
                    Covered
                  </p>
                  <ul className="space-y-2.5 text-sm text-t-primary leading-relaxed list-disc ps-5">
                    <li>
                      Accounts recovered by the old owner (never happens, if it happens) or not working within 24h → one free replacement of the same type
                    </li>
                    <li>
                      Cape codes that don&apos;t work, reported within 12h with a screenshot → a new code once we confirm it wasn&apos;t used
                    </li>
                  </ul>
                </div>

                <div className="p-5 bg-error/8 border border-error/35 corner-sm space-y-3">
                  <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-error">
                    <ShieldAlert className="size-4" />
                    Not Covered
                  </p>
                  <ul className="space-y-2.5 text-sm text-t-muted leading-relaxed list-disc ps-5">
                    <li>Problems reported after 24 hours</li>
                    <li>Bans caused by how you play (cheating, breaking server rules)</li>
                    <li>Losing access because you didn&apos;t secure the account or shared it</li>
                    <li>Codes redeemed on the wrong account</li>
                  </ul>
                </div>
              </div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text pt-1">
                Thank you for choosing MixMart!
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (type === 'refund') {
    return (
      <section className="relative z-10 container mx-auto px-4 lg:px-8 py-14 lg:py-20">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="chamfer chamfer-accent">
            <div className="p-7 sm:p-10 space-y-5">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-text">
                MixMart Legal · Last Updated: December 18, 2026
              </p>
              <h2 className="font-mono text-2xl sm:text-3xl font-bold uppercase text-t-primary">
                Warranty &amp; Refund Policy
              </h2>
              <ul className="space-y-2 text-sm sm:text-base text-t-muted leading-relaxed list-disc ps-5">
                <li>All sales are generally final once a digital product has been delivered.</li>
                <li>
                  Refund requests may be considered if a product is defective, not delivered, or significantly different from its description.
                </li>
                <li>Approved refunds will be handled by MixMart staff.</li>
                <li>
                  Discord Server Boost plans also include 30-day warranty (1 Month) or 90-day warranty (3 Months).
                </li>
              </ul>

              <div className="grid md:grid-cols-2 gap-5 pt-2">
                <div className="p-5 bg-success/8 border border-success/35 corner-sm space-y-3">
                  <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-success">
                    <ShieldCheck className="size-4" />
                    Covered
                  </p>
                  <ul className="space-y-2 text-sm text-t-primary leading-relaxed list-disc ps-5">
                    <li>
                      Accounts recovered by the old owner (never happens, if it happens) or not working within 24h → one free replacement of the same type
                    </li>
                    <li>
                      Cape codes that don&apos;t work, reported within 12h with a screenshot → a new code once we confirm it wasn&apos;t used
                    </li>
                  </ul>
                </div>

                <div className="p-5 bg-error/8 border border-error/35 corner-sm space-y-3">
                  <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-error">
                    <ShieldAlert className="size-4" />
                    Not Covered
                  </p>
                  <ul className="space-y-2 text-sm text-t-muted leading-relaxed list-disc ps-5">
                    <li>Problems reported after 24 hours</li>
                    <li>Bans caused by how you play (cheating, breaking server rules)</li>
                    <li>Losing access because you didn&apos;t secure the account or shared it</li>
                    <li>Codes redeemed on the wrong account</li>
                  </ul>
                </div>
              </div>
              <p className="text-xs text-t-muted pt-2">
                To submit a warranty claim, message MixMart staff directly inside your Order Chat with your Order ID and screenshot proof, or open a ticket on{' '}
                <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="text-accent-text hover:underline">
                  our Discord server
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative z-10 container mx-auto px-4 lg:px-8 py-14 lg:py-20">
      <div className="max-w-4xl mx-auto chamfer">
        <div className="p-7 sm:p-10 space-y-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-text mb-2">
              MixMart Legal · Last Updated: December 18, 2026
            </p>
            <h2 className="font-mono text-2xl sm:text-3xl font-bold uppercase text-t-primary">
              Privacy Policy
            </h2>
          </div>

          <div className="space-y-5 text-sm sm:text-base text-t-muted leading-relaxed">
            <div>
              <h3 className="font-mono text-sm font-bold uppercase text-t-primary mb-1.5">
                1. Information We Collect
              </h3>
              <p>
                When you place an order, submit a support ticket, or use Order Chat on MixMart, we only collect the details needed to verify your payment and deliver your product: your name, email address, phone number, optional Discord username, order items, and uploaded payment confirmation receipt.
              </p>
            </div>

            <div>
              <h3 className="font-mono text-sm font-bold uppercase text-t-primary mb-1.5">
                2. Payment Safety &amp; Receipts
              </h3>
              <p>
                Payments are completed directly via {paymentDetails.bank.bankName} Transfer ({paymentDetails.bank.branch}) or Ez Cash ({paymentDetails.ezCash.number}). MixMart never asks for your banking passwords, PINs, OTP codes, or card CVVs. Please blur or hide unrelated personal bank details before uploading receipts.
              </p>
            </div>

            <div>
              <h3 className="font-mono text-sm font-bold uppercase text-t-primary mb-1.5">
                3. Order Chat &amp; Digital Delivery
              </h3>
              <p>
                Account details, Nitro links, and cape redeem codes are delivered inside your private Order Chat so you can copy them safely. Delivered credentials are not sent in plain text inside notification emails. Please change passwords immediately upon delivery.
              </p>
            </div>

            <div>
              <h3 className="font-mono text-sm font-bold uppercase text-t-primary mb-1.5">
                4. Local Storage &amp; Preferences
              </h3>
              <p>
                Your shopping cart, theme color, light/dark preference, currency choice, and session references are stored in your browser so your storefront stays fast and personalized. We do not sell, rent, or trade your personal information to third parties.
              </p>
            </div>

            <div>
              <h3 className="font-mono text-sm font-bold uppercase text-t-primary mb-1.5">
                5. Abuse Prevention &amp; Contact
              </h3>
              <p>
                Order and screenshot records may be retained briefly to resolve warranty claims (24h accounts / 12h cape codes) and prevent fraudulent chargebacks or scams. For data removal requests or privacy questions, contact MixMart staff through{' '}
                <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="text-accent-text hover:underline">
                  Discord Support
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import React from 'react';
import { CalendarClock, Printer, X } from 'lucide-react';
import type { CurrencyCode } from '../data/storeData';
import type { DemoOrder } from './SubPages';
import { formatMoney } from '../utils/store';
import { getSubscriptionInfo, parseInvoiceLineItems } from '../utils/subscription';
import { GlitchButton } from './GlitchUI';

export function InvoiceModal({
  order,
  storeName,
  currency,
  showPoweredBy = true,
  onClose,
}: {
  order: DemoOrder | null;
  storeName: string;
  currency: CurrencyCode;
  showPoweredBy?: boolean;
  onClose: () => void;
}) {
  if (!order) return null;

  const lineItems = parseInvoiceLineItems(order.itemsSummary);
  const subInfo = getSubscriptionInfo(order.date, order.itemsSummary);
  const subtotalLkr = order.totalLkr + (order.discountLkr ?? 0);
  const isPaid = order.status === 'Completed' || order.status === 'Verified';
  const isRejected = order.status === 'Rejected';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Invoice for ${order.id}`}
        className="w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden chamfer chamfer-bg-primary shadow-2xl"
      >
        {/* Header Bar */}
        <div className="p-4 sm:px-6 border-b border-border flex items-center justify-between gap-3 shrink-0 print:hidden">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-accent-text">
            Invoice · {order.id}
          </p>
          <div className="flex items-center gap-2">
            <GlitchButton variant="primary" size="sm" onClick={() => window.print()}>
              <Printer className="size-3.5" />
              <span>Print / PDF</span>
            </GlitchButton>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="p-1.5 text-t-muted hover:text-t-primary cursor-pointer"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Invoice Document */}
        <div className="overflow-y-auto flex-1 min-h-0 p-6 sm:p-8 bg-b-primary space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-border">
            <div>
              <h2 className="font-mono text-2xl font-extrabold uppercase tracking-[0.14em] text-t-primary">
                {storeName}
              </h2>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-t-muted mt-1">
                Official Digital Order Invoice
              </p>
            </div>
            <div className="text-start sm:text-end">
              <span
                className={`inline-block font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-1 corner-xs ${
                  isPaid
                    ? 'bg-accent-500 text-t-accent'
                    : isRejected
                      ? 'bg-error/20 text-error border border-error/40'
                      : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
                }`}
              >
                {isPaid ? 'Paid & Verified' : isRejected ? 'Rejected' : 'Pending Verification'}
              </span>
              <p className="font-mono text-xs text-t-muted mt-2">Invoice #: {order.id}</p>
              <p className="font-mono text-xs text-t-muted">Date: {order.date}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5 text-xs">
            <div className="p-4 bg-b-tertiary border border-border corner-xs space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-wider text-accent-text mb-1.5">
                Billed To
              </p>
              <p className="font-semibold text-sm text-t-primary">{order.buyerName}</p>
              <p className="text-t-muted font-mono">{order.buyerEmail}</p>
              <p className="text-t-muted font-mono">{order.buyerPhone}</p>
              {order.discordUser && (
                <p className="text-t-muted font-mono">Discord: {order.discordUser}</p>
              )}
            </div>
            <div className="p-4 bg-b-tertiary border border-border corner-xs space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-wider text-accent-text mb-1.5">
                Payment Details
              </p>
              <p className="font-semibold text-sm text-t-primary">
                {order.paymentMethod === 'bank'
                  ? "People's Bank Transfer"
                  : order.paymentMethod === 'ezcash'
                    ? 'Ez Cash'
                    : order.paymentMethod.toUpperCase()}
              </p>
              <p className="text-t-muted font-mono break-all">Receipt: {order.receiptName}</p>
              <p className="text-t-muted font-mono">Status: {order.status}</p>
            </div>
          </div>

          {subInfo && (
            <div
              className={`p-4 border corner-xs flex flex-wrap items-center justify-between gap-3 ${
                subInfo.status === 'expired'
                  ? 'bg-error/10 border-error/40'
                  : subInfo.status === 'expiring_soon'
                    ? 'bg-yellow-500/10 border-yellow-500/40'
                    : 'bg-sky-500/10 border-sky-500/40'
              }`}
            >
              <div className="flex items-center gap-2.5 text-xs">
                <CalendarClock
                  className={`size-4 shrink-0 ${
                    subInfo.status === 'expired'
                      ? 'text-error'
                      : subInfo.status === 'expiring_soon'
                        ? 'text-yellow-400'
                        : 'text-sky-400'
                  }`}
                />
                <div>
                  <p className="font-mono font-bold text-t-primary uppercase">
                    {subInfo.durationLabel} Coverage
                  </p>
                  <p className="text-t-muted font-mono">
                    Valid until {subInfo.expiryDateLabel}
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold uppercase text-t-primary">
                {subInfo.daysRemaining < 0
                  ? `Expired ${Math.abs(subInfo.daysRemaining)}d ago`
                  : subInfo.daysRemaining === 0
                    ? 'Expires today'
                    : `${subInfo.daysRemaining} days left`}
              </span>
            </div>
          )}

          {/* Itemized Table */}
          <div className="border border-border corner-xs overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-b-tertiary border-b border-border font-mono uppercase text-[10px] tracking-wider text-t-muted">
                <tr>
                  <th className="p-3 text-start">Item / Plan</th>
                  <th className="p-3 text-center w-16">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {(lineItems.length > 0 ? lineItems : [{ qty: 1, label: order.itemsSummary }]).map(
                  (row, idx) => (
                    <tr key={`${row.label}-${idx}`}>
                      <td className="p-3 text-t-primary font-medium">{row.label}</td>
                      <td className="p-3 text-center font-mono text-t-muted tabular-nums">
                        {row.qty}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-xs font-mono">
              {order.discountLkr && order.discountLkr > 0 ? (
                <>
                  <div className="flex justify-between text-t-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatMoney(subtotalLkr, currency)}</span>
                  </div>
                  <div className="flex justify-between text-success">
                    <span>Promo {order.redeemCode ? `(${order.redeemCode})` : ''}</span>
                    <span className="tabular-nums">-{formatMoney(order.discountLkr, currency)}</span>
                  </div>
                </>
              ) : null}
              <div className="pt-2 border-t border-border flex justify-between items-baseline text-sm">
                <span className="font-bold uppercase text-t-primary">Grand Total</span>
                <span className="font-bold text-lg text-accent-text tabular-nums">
                  {formatMoney(order.totalLkr, currency)}
                </span>
              </div>
            </div>
          </div>

          {order.adminNote && (
            <div className="p-3.5 bg-b-tertiary border border-accent-500/40 corner-xs text-xs">
              <p className="font-mono text-[10px] uppercase tracking-wider text-accent-text mb-1">
                Store Note
              </p>
              <p className="text-t-primary leading-relaxed">{order.adminNote}</p>
            </div>
          )}

          <p className="pt-4 border-t border-border text-center font-mono text-[10px] uppercase tracking-[0.18em] text-t-muted">
            © 2026 {storeName}
            {showPoweredBy ? ' · Powered by Navidhu' : ''}
          </p>
        </div>
      </div>
    </div>
  );
}

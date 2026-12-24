import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  MessageSquare,
  PackageCheck,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  CurrencyCode,
  OrderChatMessage,
  OrderDeliveryPayload,
  OrderStatus,
} from '../data/storeData';
import type { DemoOrder } from './SubPages';
import { formatMoney } from '../utils/store';
import { GlitchButton } from './GlitchUI';

const STATUS_BADGE: Record<OrderStatus, string> = {
  'Pending Verification': 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30',
  Verified: 'bg-sky-500/15 text-sky-400 border border-sky-500/30',
  Completed: 'bg-accent-500/15 text-accent-text border border-accent-500/40',
  Rejected: 'bg-error/15 text-error border border-error/30',
};

const ORDER_STATUSES: OrderStatus[] = [
  'Pending Verification',
  'Verified',
  'Completed',
  'Rejected',
];

function CredentialCard({
  delivery,
  onCopy,
}: {
  delivery: OrderDeliveryPayload;
  onCopy: (text: string, label: string) => void;
}) {
  const [revealPass, setRevealPass] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleFieldCopy = (key: string, value: string, label: string) => {
    onCopy(value, label);
    setCopiedField(key);
    window.setTimeout(() => setCopiedField(null), 1500);
  };

  const fullText = [
    `Item: ${delivery.label}`,
    delivery.username ? `Email / Username: ${delivery.username}` : '',
    delivery.password ? `Password: ${delivery.password}` : '',
    delivery.code ? `Code / Key: ${delivery.code}` : '',
    delivery.instructions ? `Notes: ${delivery.instructions}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <div className="bg-b-primary border border-accent-500/60 corner-sm overflow-hidden shadow-lg">
      <div className="px-4 py-2.5 bg-accent-500/15 border-b border-accent-500/30 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-accent-text">
          <Lock className="size-3.5" />
          Digital Delivery · {delivery.label}
        </span>
        <button
          type="button"
          onClick={() => handleFieldCopy('all', fullText, 'all delivery details')}
          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase text-t-primary hover:text-accent-text cursor-pointer"
        >
          {copiedField === 'all' ? (
            <Check className="size-3.5 text-success" />
          ) : (
            <Copy className="size-3.5" />
          )}
          Copy all
        </button>
      </div>

      <div className="p-4 space-y-2.5 text-sm font-mono">
        {delivery.username && (
          <div className="flex items-center justify-between gap-2 bg-b-tertiary border border-border/80 px-3.5 py-2.5 corner-xs">
            <div className="min-w-0">
              <span className="block text-[10px] uppercase tracking-wider text-t-muted mb-0.5">
                Email / Username
              </span>
              <span className="text-t-primary break-all select-all">{delivery.username}</span>
            </div>
            <button
              type="button"
              onClick={() => handleFieldCopy('user', delivery.username!, 'username')}
              aria-label="Copy username"
              className="p-1.5 text-t-muted hover:text-accent-text cursor-pointer shrink-0"
            >
              {copiedField === 'user' ? (
                <Check className="size-4 text-success" />
              ) : (
                <Copy className="size-4" />
              )}
            </button>
          </div>
        )}

        {delivery.password && (
          <div className="flex items-center justify-between gap-2 bg-b-tertiary border border-border/80 px-3.5 py-2.5 corner-xs">
            <div className="min-w-0">
              <span className="block text-[10px] uppercase tracking-wider text-t-muted mb-0.5">
                Password / Secret
              </span>
              <span className="text-t-primary break-all select-all">
                {revealPass ? delivery.password : '••••••••••••'}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setRevealPass((v) => !v)}
                aria-label={revealPass ? 'Hide password' : 'Show password'}
                className="p-1.5 text-t-muted hover:text-t-primary cursor-pointer"
              >
                {revealPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
              <button
                type="button"
                onClick={() => handleFieldCopy('pass', delivery.password!, 'password')}
                aria-label="Copy password"
                className="p-1.5 text-t-muted hover:text-accent-text cursor-pointer"
              >
                {copiedField === 'pass' ? (
                  <Check className="size-4 text-success" />
                ) : (
                  <Copy className="size-4" />
                )}
              </button>
            </div>
          </div>
        )}

        {delivery.code && (
          <div className="flex items-center justify-between gap-2 bg-b-tertiary border border-border/80 px-3.5 py-2.5 corner-xs">
            <div className="min-w-0">
              <span className="block text-[10px] uppercase tracking-wider text-t-muted mb-0.5">
                Code / Redeem Key
              </span>
              <span className="text-accent-text font-bold break-all select-all">
                {delivery.code}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleFieldCopy('code', delivery.code!, 'redeem code')}
              aria-label="Copy code"
              className="p-1.5 text-t-muted hover:text-accent-text cursor-pointer shrink-0"
            >
              {copiedField === 'code' ? (
                <Check className="size-4 text-success" />
              ) : (
                <Copy className="size-4" />
              )}
            </button>
          </div>
        )}

        {delivery.instructions && (
          <div className="px-3.5 py-2.5 bg-b-secondary/70 border border-border/60 corner-xs text-xs sm:text-[13px] font-sans text-t-primary leading-relaxed">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-accent-text block mb-0.5">
              Instructions / Warranty Note
            </span>
            {delivery.instructions}
          </div>
        )}

        <p className="flex items-center gap-2 text-xs font-sans text-t-muted pt-1">
          <ShieldCheck className="size-4 text-accent-text shrink-0" />
          <span>
            Change password &amp; secure immediately. Accounts covered 24h · Cape codes 12h (with
            screenshot).
          </span>
        </p>
      </div>
    </div>
  );
}

export function OrderChatDrawer({
  order,
  role,
  currency,
  onClose,
  onSendMessage,
  onSendDelivery,
  onUpdateStatus,
  onCopy,
}: {
  order: DemoOrder | null;
  role: 'admin' | 'buyer';
  currency: CurrencyCode;
  onClose: () => void;
  onSendMessage: (orderId: string, text: string, sender: 'admin' | 'buyer') => void;
  onSendDelivery?: (
    orderId: string,
    payload: OrderDeliveryPayload,
    messageText: string,
    markCompleted: boolean,
  ) => void;
  onUpdateStatus?: (orderId: string, status: OrderStatus) => void;
  onCopy: (text: string, label: string) => void;
}) {
  const [composerTab, setComposerTab] = useState<'chat' | 'deliver'>('chat');
  const [draft, setDraft] = useState('');
  const [label, setLabel] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [instructions, setInstructions] = useState('');
  const [markCompleted, setMarkCompleted] = useState(true);
  const [showReceipt, setShowReceipt] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const messages: OrderChatMessage[] = order?.messages ?? [];

  useEffect(() => {
    if (!order) return;
    setLabel(order.itemsSummary);
    setComposerTab(role === 'admin' ? 'deliver' : 'chat');
    setShowReceipt(false);
  }, [order?.id, role]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, order?.id]);

  if (!order) return null;

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(order.id, trimmed, role);
    setDraft('');
  };

  const handleSendVault = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSendDelivery) return;
    if (!username.trim() && !password.trim() && !code.trim()) return;
    const payload: OrderDeliveryPayload = {
      label: label.trim() || order.itemsSummary,
      username: username.trim() || undefined,
      password: password.trim() || undefined,
      code: code.trim() || undefined,
      instructions: instructions.trim() || undefined,
    };
    const msgText =
      draft.trim() ||
      `Delivered ${payload.label}. Click show/copy above to access your credentials safely.`;
    onSendDelivery(order.id, payload, msgText, markCompleted);
    setUsername('');
    setPassword('');
    setCode('');
    setInstructions('');
    setDraft('');
    setComposerTab('chat');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex justify-end"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Order chat for ${order.id}`}
        className="w-full max-w-xl h-full bg-b-primary border-s border-border flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-border bg-b-secondary shrink-0 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-t-primary">
                  <PackageCheck className="size-4 text-accent-text" />
                  {order.id}
                </span>
                <span
                  className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 corner-xs ${
                    STATUS_BADGE[order.status] ?? 'bg-accent-500/15 text-accent-text'
                  }`}
                >
                  {order.status}
                </span>
              </div>
              <p className="text-xs text-t-muted truncate">{order.itemsSummary}</p>
              <p className="font-mono text-[11px] text-t-muted mt-0.5">
                {formatMoney(order.totalLkr, currency)} ·{' '}
                {order.paymentMethod === 'bank'
                  ? "People's Bank"
                  : order.paymentMethod === 'ezcash'
                    ? 'Ez Cash'
                    : order.paymentMethod.toUpperCase()}{' '}
                · {order.buyerName} (
                {order.buyerEmail})
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order chat"
              className="p-1.5 text-t-muted hover:text-t-primary cursor-pointer shrink-0"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
            {role === 'admin' && onUpdateStatus ? (
              <select
                value={order.status}
                onChange={(e) => onUpdateStatus(order.id, e.target.value as OrderStatus)}
                aria-label="Update order status"
                className="px-2.5 py-1.5 bg-b-tertiary border border-border font-mono text-[11px] text-t-primary focus:outline-none focus:border-accent-500"
              >
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-wider text-accent-text">
                Private Order Chat &amp; Delivery Vault
              </span>
            )}

            {order.receiptPreviewUrl && (
              <button
                type="button"
                onClick={() => setShowReceipt((v) => !v)}
                className="font-mono text-[11px] uppercase text-accent-text hover:underline cursor-pointer"
              >
                {showReceipt ? 'Hide receipt' : 'View payment receipt'}
              </button>
            )}
          </div>

          {showReceipt && order.receiptPreviewUrl && (
            <div className="p-2 bg-black border border-border corner-xs flex items-center justify-center">
              <img
                src={order.receiptPreviewUrl}
                alt={`Receipt ${order.id}`}
                className="max-h-44 object-contain"
              />
            </div>
          )}
        </div>

        {/* Messages Thread */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-b-primary">
          {order.note && (
            <div className="p-3 bg-b-tertiary border border-border corner-xs text-xs text-t-muted">
              <span className="font-mono text-[10px] uppercase tracking-wider text-t-primary block mb-0.5">
                Buyer Checkout Note
              </span>
              {order.note}
            </div>
          )}

          {order.adminNote && messages.length === 0 && (
            <div className="p-3 bg-accent-500/10 border border-accent-500/40 corner-xs text-xs text-t-primary">
              <span className="font-mono text-[10px] uppercase tracking-wider text-accent-text block mb-0.5">
                MixMart Staff Note
              </span>
              {order.adminNote}
            </div>
          )}

          {messages.length === 0 ? (
            <div className="py-10 text-center space-y-2 border border-dashed border-border corner-sm px-4">
              <MessageSquare className="size-7 text-accent-text mx-auto opacity-80" />
              <p className="font-mono text-xs uppercase text-t-primary">No messages yet</p>
              <p className="text-xs text-t-muted max-w-xs mx-auto">
                {role === 'admin'
                  ? 'Use "Send Account / Code" below to deliver account credentials or cape codes directly into this order.'
                  : 'Ask a question here anytime. When verified, your account details or code will appear securely inside this chat.'}
              </p>
            </div>
          ) : (
            messages.map((m) => {
              const isMine = m.sender === role;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'} gap-1.5`}
                >
                  <span className="font-mono text-[10px] uppercase tracking-wider text-t-muted px-1">
                    {m.sender === 'admin' ? 'MixMart Staff' : m.author} · {m.createdAt}
                  </span>
                  <div
                    className={`max-w-[92%] space-y-2 ${
                      m.delivery ? 'w-full' : ''
                    }`}
                  >
                    {m.delivery && <CredentialCard delivery={m.delivery} onCopy={onCopy} />}
                    {m.text && (
                      <div
                        className={`px-4 py-3 corner-xs text-sm leading-relaxed border ${
                          m.sender === 'admin'
                            ? 'bg-accent-500/12 border-accent-500/40 text-t-primary'
                            : 'bg-b-tertiary border-border text-t-primary'
                        }`}
                      >
                        {m.text}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {/* Composer */}
        <div className="border-t border-border bg-b-secondary shrink-0">
          {role === 'admin' && onSendDelivery && (
            <div className="grid grid-cols-2 border-b border-border">
              <button
                type="button"
                onClick={() => setComposerTab('chat')}
                className={`py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  composerTab === 'chat'
                    ? 'bg-b-primary text-accent-text border-b-2 border-accent-500'
                    : 'text-t-muted hover:text-t-primary'
                }`}
              >
                <MessageSquare className="size-3.5" />
                Chat Reply
              </button>
              <button
                type="button"
                onClick={() => setComposerTab('deliver')}
                className={`py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  composerTab === 'deliver'
                    ? 'bg-b-primary text-accent-text border-b-2 border-accent-500'
                    : 'text-t-muted hover:text-t-primary'
                }`}
              >
                <KeyRound className="size-3.5" />
                Send Account / Code
              </button>
            </div>
          )}

          {composerTab === 'deliver' && role === 'admin' && onSendDelivery ? (
            <form onSubmit={handleSendVault} className="p-4 space-y-2.5">
              <div className="grid sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                    Item / Label
                  </label>
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Minecraft Premium Account"
                    className="w-full px-3 py-2 bg-b-tertiary border border-border text-xs text-t-primary focus:outline-none focus:border-accent-500"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                    Email / Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="account@email.com"
                    className="w-full px-3 py-2 bg-b-tertiary border border-border font-mono text-xs text-t-primary focus:outline-none focus:border-accent-500"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                    Password / Secret
                  </label>
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password123!"
                    className="w-full px-3 py-2 bg-b-tertiary border border-border font-mono text-xs text-t-primary focus:outline-none focus:border-accent-500"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                    Redeem Code / Key
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="CAPE-XXXX-XXXX or Nitro link"
                    className="w-full px-3 py-2 bg-b-tertiary border border-border font-mono text-xs text-t-primary focus:outline-none focus:border-accent-500"
                  />
                </div>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                  Instructions / Warranty Note
                </label>
                <input
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Change password immediately. 24h replacement warranty applies."
                  className="w-full px-3 py-2 bg-b-tertiary border border-border text-xs text-t-primary focus:outline-none focus:border-accent-500"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-t-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={markCompleted}
                    onChange={(e) => setMarkCompleted(e.target.checked)}
                    className="accent-[rgb(var(--cl-accent))]"
                  />
                  Mark order Completed
                </label>
                <GlitchButton type="submit" variant="primary" size="sm">
                  <KeyRound className="size-3.5" />
                  Deliver to buyer
                </GlitchButton>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSendChat} className="p-4 flex gap-2">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  role === 'admin'
                    ? 'Message buyer (e.g. Verified! Sending details now...)'
                    : 'Write a message or question about your order...'
                }
                className="flex-1 px-3.5 py-2.5 bg-b-tertiary border border-border text-xs text-t-primary focus:outline-none focus:border-accent-500"
              />
              <GlitchButton type="submit" variant="primary" size="sm">
                <Send className="size-3.5" />
                Send
              </GlitchButton>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Infinity as InfinityIcon,
  Landmark,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  type BlogPost,
  type BundleGroup,
  type CategoryInfo,
  type CurrencyCode,
  type PaymentDetailsConfig,
  type Product,
  type RedeemCode,
} from '../data/storeData';
import {
  formatMoney,
  formatPriceRange,
  getCartSubtotalLkr,
  type CartItem,
} from '../utils/store';
import { evaluateRedeemCode } from '../utils/admin';
import { requestLoginCode, verifyLoginCode } from '../utils/emailClient';
import { signInWithGoogle } from '../utils/firebase';
import { GlitchButton, SocialGlyph } from './GlitchUI';

export interface CheckoutSubmission {
  paymentMethod: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  discordUser: string;
  note: string;
  receiptName: string;
  receiptType: string;
  receiptPreviewUrl?: string;
  discountLkr: number;
  redeemCode?: string;
  finalLkr: number;
}

function Backdrop({
  onClose,
  children,
  align = 'center',
}: {
  onClose: () => void;
  children: React.ReactNode;
  align?: 'center' | 'right';
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex ${
        align === 'right' ? 'justify-end' : 'items-center justify-center p-4'
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {children}
    </div>
  );
}

/* ---------------- Ctrl+K Search Modal ---------------- */
export function SearchModal({
  open,
  onClose,
  allProducts,
  categories = [],
  currency,
  onSelectProduct,
  onSelectCategory,
  onApplyQuery,
}: {
  open: boolean;
  onClose: () => void;
  allProducts: Product[];
  categories?: CategoryInfo[];
  currency: CurrencyCode;
  onSelectProduct: (p: Product) => void;
  onSelectCategory?: (categoryId: string) => void;
  onApplyQuery: (q: string) => void;
}) {
  const [query, setQuery] = useState('');
  if (!open) return null;

  const q = query.trim().toLowerCase();
  const catLabelMap = new Map(categories.map((c) => [c.id, c.label]));
  const matchingCategories = q
    ? categories.filter(
        (c) =>
          c.count > 0 &&
          (c.label.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)),
      )
    : [];
  const matches = q
    ? allProducts.filter((p) => {
        const catLabel = catLabelMap.get(p.category) ?? '';
        return `${p.name} ${p.summary} ${p.category} ${catLabel}`.toLowerCase().includes(q);
      })
    : allProducts;

  return (
    <Backdrop onClose={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search products"
        className="w-full max-w-xl chamfer chamfer-bg-primary shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]"
      >
        <div className="p-4 sm:p-5 flex flex-col min-h-0 flex-1">
          <div className="flex items-center gap-3 pb-4 border-b border-border shrink-0">
            <Search className="size-4.5 text-accent-text shrink-0" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && query.trim()) {
                  onApplyQuery(query);
                  onClose();
                }
              }}
              placeholder="Search Discord boosts, Minecraft accounts, capes..."
              className="w-full bg-transparent text-sm sm:text-base text-t-primary placeholder:text-t-muted focus:outline-none"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="p-1.5 text-t-muted hover:text-t-primary cursor-pointer"
            >
              <X className="size-4.5" />
            </button>
          </div>

          <div className="mt-3 overflow-y-auto flex-1 min-h-0 divide-y divide-border/60 pe-1">
            {matchingCategories.length > 0 && onSelectCategory && (
              <div className="pb-3 pt-1 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-t-muted me-1">
                  Categories:
                </span>
                {matchingCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      onClose();
                    }}
                    className="px-2.5 py-1 corner-xs border border-accent-500/50 bg-accent-500/10 text-accent-text font-mono text-[11px] uppercase tracking-wider hover:bg-accent-500/20 cursor-pointer"
                  >
                    {cat.label} ({cat.count})
                  </button>
                ))}
              </div>
            )}
            {matches.length === 0 && matchingCategories.length === 0 ? (
              <p className="py-10 text-center text-sm text-t-muted">
                No products match &ldquo;{query}&rdquo;.
              </p>
            ) : (
              matches.map((p) => {
                const isContain = p.imageFit === 'contain';
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(p);
                      onClose();
                    }}
                    className="w-full flex items-center gap-3.5 py-3 px-2 hover:bg-b-secondary transition-colors text-start cursor-pointer"
                  >
                    <div
                      className="w-16 h-10 rounded-xs shrink-0 overflow-hidden bg-b-tertiary flex items-center justify-center"
                      style={p.imageBg ? { background: p.imageBg } : undefined}
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className={`w-full h-full ${isContain ? 'object-contain p-1' : 'object-cover'}`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs font-bold uppercase tracking-wide text-t-primary truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-t-muted truncate">{p.summary}</p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-accent-text shrink-0 tabular-nums">
                      {formatPriceRange(p.priceLkr, p.priceMaxLkr, currency)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </Backdrop>
  );
}

/* ---------------- Bundle Modal (Minecraft Capes) ---------------- */
export function BundleModal({
  bundle,
  allProducts,
  onClose,
  currency,
  onSelectProduct,
}: {
  bundle: BundleGroup | null;
  allProducts: Product[];
  onClose: () => void;
  currency: CurrencyCode;
  onSelectProduct: (p: Product) => void;
}) {
  if (!bundle) return null;
  const items = allProducts.filter(
    (p) => bundle.productIds.includes(p.id) || p.bundleId === bundle.id,
  );

  return (
    <Backdrop onClose={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={bundle.name}
        className="w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden chamfer chamfer-bg-primary shadow-2xl"
      >
        {/* Fixed header inside chamfer shell */}
        <div className="p-5 sm:px-7 sm:pt-6 sm:pb-4 border-b border-border flex items-start justify-between gap-4 shrink-0">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-text mb-1">
              Collection · {items.length} capes
            </p>
            <h3 className="font-mono text-xl sm:text-2xl font-bold uppercase text-t-primary">
              {bundle.name}
            </h3>
            <p className="mt-1 text-sm text-t-muted">{bundle.summary}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bundle modal"
            className="p-2 text-t-muted hover:text-t-primary cursor-pointer shrink-0"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable inner content so chamfer borders never slice text */}
        <div className="overflow-y-auto flex-1 min-h-0 p-5 sm:p-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((p) => {
              const isContain = p.imageFit === 'contain';
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectProduct(p);
                  }}
                  className="group chamfer chamfer-sm chamfer-hover text-start flex flex-col cursor-pointer"
                >
                  <div
                    className="aspect-video w-full overflow-hidden bg-b-tertiary corner-inner mm-card-shine flex items-center justify-center"
                    style={p.imageBg ? { background: p.imageBg } : undefined}
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className={`w-full h-full transition-transform duration-300 group-hover:scale-105 ${
                        isContain ? 'object-contain p-2.5 drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]' : 'object-cover'
                      }`}
                    />
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className={`font-mono text-[10px] uppercase tracking-wider ${
                          p.inStock ? 'text-accent-text' : 'text-error'
                        }`}
                      >
                        {p.inStock ? 'In stock' : 'Out of stock'}
                      </span>
                      {p.badge && (
                        <span className="font-mono text-[10px] uppercase tracking-wider text-t-primary">
                          {p.badge}
                        </span>
                      )}
                    </div>
                    <h4 className="font-mono text-sm font-bold uppercase text-t-primary mb-1.5">
                      {p.name}
                    </h4>
                    <span className="mt-auto font-mono text-sm font-bold text-t-primary tabular-nums">
                      {formatMoney(p.priceLkr, currency)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Backdrop>
  );
}

/* ---------------- Product Detail Modal ---------------- */
export function ProductModal({
  product,
  onClose,
  currency,
  discordUrl,
  defaultEmail,
  onAddToCart,
  onRequestRestock,
}: {
  product: Product | null;
  onClose: () => void;
  currency: CurrencyCode;
  discordUrl: string;
  defaultEmail?: string | null;
  onAddToCart: (product: Product, variantId: string) => void;
  onRequestRestock?: (product: Product, email: string, discordUser?: string) => void;
}) {
  const [variantId, setVariantId] = useState<string>('');
  const [notifyEmail, setNotifyEmail] = useState<string>(defaultEmail ?? '');
  const [notifyDiscord, setNotifyDiscord] = useState<string>('');
  const [notifySent, setNotifySent] = useState<boolean>(false);

  useEffect(() => {
    if (product) {
      setVariantId(product.variants[0]?.id ?? '');
      setNotifySent(false);
    }
  }, [product]);

  useEffect(() => {
    if (defaultEmail && !notifyEmail) setNotifyEmail(defaultEmail);
  }, [defaultEmail, notifyEmail]);

  if (!product) return null;
  const activeVariant =
    product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const outOfStock = !product.inStock || activeVariant.stock === 0;
  const isContain = product.imageFit === 'contain';

  return (
    <Backdrop onClose={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="relative w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden chamfer chamfer-bg-primary shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 end-3 z-20 size-9 bg-b-primary/90 border border-border corner-xs flex items-center justify-center text-t-primary hover:text-accent-text cursor-pointer"
        >
          <X className="size-4.5" />
        </button>

        {/* Scrollable inner wrapper so chamfer borders remain intact */}
        <div className="overflow-y-auto flex-1 min-h-0">
          <div className="grid md:grid-cols-12">
            {/* Image & features */}
            <div className="md:col-span-5 bg-b-tertiary p-5 flex flex-col gap-4 border-b md:border-b-0 md:border-e border-border">
              <div
                className="aspect-video w-full overflow-hidden corner-sm bg-b-primary mm-card-shine flex items-center justify-center"
                style={product.imageBg ? { background: product.imageBg } : undefined}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className={`w-full h-full ${
                    isContain ? 'object-contain p-3 drop-shadow-[0_10px_22px_rgba(0,0,0,0.55)]' : 'object-cover'
                  }`}
                />
              </div>
              <ul className="space-y-2 text-xs text-t-muted">
                {product.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="size-3.5 text-accent-text shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Info & Variant selector */}
            <div className="md:col-span-7 p-5 sm:p-7 flex flex-col">
              <div className="flex flex-wrap items-center gap-2.5 mb-2 pe-8">
                <span
                  className={`font-mono text-[10px] font-semibold uppercase tracking-[0.18em] px-2 py-0.5 corner-xs corner-b ${
                    outOfStock ? 'text-error' : 'corner-b-soft text-accent-text'
                  }`}
                >
                  {outOfStock ? 'Out of stock' : 'In stock'}
                </span>
                {activeVariant.warranty && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] px-2 py-0.5 corner-xs bg-accent-500/15 text-accent-text">
                    <ShieldCheck className="size-3" />
                    {activeVariant.warranty} warranty
                  </span>
                )}
                {!outOfStock && (
                  <span className="font-mono text-xs text-t-muted inline-flex items-center gap-1 tabular-nums">
                    {activeVariant.stock === null ? (
                      <>
                        <InfinityIcon className="size-3.5" /> Available
                      </>
                    ) : (
                      `[${activeVariant.stock}] left`
                    )}
                  </span>
                )}
              </div>

              <h3 className="font-mono text-xl sm:text-2xl font-bold uppercase text-t-primary pe-8">
                {product.name}
              </h3>

              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="font-mono text-2xl font-bold text-t-primary tabular-nums">
                  {formatMoney(activeVariant.priceLkr, currency)}
                </span>
                {currency !== 'lkr' && (
                  <span className="font-mono text-xs text-t-muted tabular-nums">
                    ({formatMoney(activeVariant.priceLkr, 'lkr')})
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-2 text-sm text-t-muted leading-relaxed">
                {product.description.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {product.variants.length > 1 && (
                <div className="mt-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-t-muted mb-2.5">
                    Select plan
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {product.variants.map((v) => {
                      const active = v.id === activeVariant.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setVariantId(v.id)}
                          className={`chamfer chamfer-xs text-start cursor-pointer transition-colors ${
                            active ? 'chamfer-accent' : 'chamfer-hover'
                          }`}
                        >
                          <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-mono">
                            <span className={active ? 'text-accent-text font-semibold' : 'text-t-primary'}>
                              {v.label}
                            </span>
                            <span className="text-t-primary font-bold tabular-nums shrink-0">
                              {formatMoney(v.priceLkr, currency)}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-7 pt-4 border-t border-border space-y-3">
                {!outOfStock ? (
                  <GlitchButton
                    variant="primary"
                    size="block"
                    onClick={() => {
                      onAddToCart(product, activeVariant.id);
                      onClose();
                    }}
                  >
                    <ShoppingCart className="size-4" />
                    <span>Add to cart</span>
                  </GlitchButton>
                ) : (
                  <div className="p-4 bg-b-tertiary border border-accent-500/40 corner-sm space-y-3">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-accent-text">
                      Out of Stock · Notify Me When Restocked
                    </p>
                    {notifySent ? (
                      <p className="text-xs font-mono text-success">
                        ✓ You&apos;re on the waitlist! We&apos;ll email you as soon as {product.name} is back in stock.
                      </p>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!notifyEmail.trim() || !notifyEmail.includes('@')) return;
                          onRequestRestock?.(product, notifyEmail.trim(), notifyDiscord.trim() || undefined);
                          setNotifySent(true);
                        }}
                        className="space-y-2.5"
                      >
                        <div className="grid sm:grid-cols-2 gap-2">
                          <input
                            type="email"
                            required
                            value={notifyEmail}
                            onChange={(e) => setNotifyEmail(e.target.value)}
                            placeholder="your@gmail.com *"
                            className="w-full px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary focus:outline-none focus:border-accent-500"
                          />
                          <input
                            type="text"
                            value={notifyDiscord}
                            onChange={(e) => setNotifyDiscord(e.target.value)}
                            placeholder="Discord @username (optional)"
                            className="w-full px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary focus:outline-none focus:border-accent-500"
                          />
                        </div>
                        <GlitchButton type="submit" variant="primary" size="block">
                          <span>Notify Me on Restock</span>
                        </GlitchButton>
                      </form>
                    )}
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-t-muted">
                  <span>People&apos;s Bank &amp; Ez Cash · Upload receipt</span>
                  {discordUrl && (
                    <a
                      href={discordUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-accent-text hover:underline"
                    >
                      <SocialGlyph name="discord" className="size-3.5" />
                      <span>Ask on Discord</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Backdrop>
  );
}

/* ---------------- Cart Drawer ---------------- */
export function CartDrawer({
  open,
  onClose,
  items,
  currency,
  onUpdateQty,
  onRemove,
  onClear,
  onCheckout,
}: {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: CurrencyCode;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
  onCheckout: () => void;
}) {
  if (!open) return null;
  const subtotalLkr = getCartSubtotalLkr(items);

  return (
    <Backdrop onClose={onClose} align="right">
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="w-full max-w-md h-full bg-b-primary border-s border-border flex flex-col shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h3 className="font-mono text-base font-bold uppercase tracking-wider text-t-primary">
            Shopping cart ({items.reduce((s, i) => s + i.quantity, 0)})
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="p-1.5 text-t-muted hover:text-t-primary cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingCart className="size-10 mx-auto text-t-muted/50 mb-3" />
              <p className="font-mono text-sm uppercase tracking-wider text-t-primary">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-t-muted">
                Add Discord Boosts, Minecraft Account, or Capes to continue.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="chamfer chamfer-xs">
                <div className="p-3 flex gap-3">
                  <div className="w-20 h-14 rounded-xs shrink-0 bg-b-tertiary overflow-hidden flex items-center justify-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`w-full h-full ${
                        item.image.includes('-art.png') ||
                        item.image.includes('-je.png') ||
                        item.image.includes('discord-boost-levels')
                          ? 'object-contain p-1'
                          : 'object-cover'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold uppercase text-t-primary truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-t-muted truncate">
                          {item.variantLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-t-muted hover:text-error cursor-pointer shrink-0"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-border bg-b-primary">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="size-6 flex items-center justify-center text-t-muted hover:text-t-primary cursor-pointer"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="size-6 flex items-center justify-center text-t-muted hover:text-t-primary cursor-pointer"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                      <span className="font-mono text-xs font-bold text-t-primary tabular-nums">
                        {formatMoney(item.unitPriceLkr * item.quantity, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-5 border-t border-border bg-b-tertiary space-y-3">
          <div className="flex items-center justify-between text-xs text-t-muted font-mono">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatMoney(subtotalLkr, currency)}</span>
          </div>
          <div className="flex items-center justify-between text-sm text-t-primary font-mono font-bold">
            <span>Total</span>
            <span className="tabular-nums">
              {formatMoney(subtotalLkr, currency)}
              {currency !== 'lkr' && (
                <span className="ms-1.5 text-[11px] font-normal text-t-muted">
                  ({formatMoney(subtotalLkr, 'lkr')})
                </span>
              )}
            </span>
          </div>
          <GlitchButton
            variant="primary"
            size="block"
            disabled={items.length === 0}
            onClick={onCheckout}
          >
            Checkout &amp; Upload Receipt
          </GlitchButton>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="w-full py-1.5 text-xs font-mono uppercase tracking-wider text-t-muted hover:text-error cursor-pointer"
            >
              Clear cart
            </button>
          )}
        </div>
      </aside>
    </Backdrop>
  );
}

/* ---------------- Checkout Modal (Bank Transfer / Ez Cash + Redeem Code + Receipt Upload) ---------------- */
export function CheckoutModal({
  open,
  onClose,
  items,
  currency,
  defaultEmail,
  paymentDetails,
  redeemCodes,
  discordUrl,
  onCopy,
  onCompleteOrder,
}: {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: CurrencyCode;
  defaultEmail: string | null;
  paymentDetails: PaymentDetailsConfig;
  redeemCodes: RedeemCode[];
  discordUrl: string;
  onCopy: (text: string, label: string) => void;
  onCompleteOrder: (submission: CheckoutSubmission) => void;
}) {
  const [paymentMethod, setPaymentMethod] = useState<string>('bank');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState(defaultEmail ?? '');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [discordUser, setDiscordUser] = useState('');
  const [note, setNote] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | undefined>(undefined);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (defaultEmail && !buyerEmail) {
      setBuyerEmail(defaultEmail);
    }
  }, [defaultEmail, buyerEmail]);

  if (!open) return null;

  const subtotalLkr = getCartSubtotalLkr(items);
  const discountEval = appliedCode
    ? evaluateRedeemCode(appliedCode, subtotalLkr, redeemCodes)
    : null;
  const discountLkr = discountEval?.valid ? discountEval.discountLkr : 0;
  const finalLkr = discountEval?.valid ? discountEval.finalLkr : subtotalLkr;

  const handleApplyPromo = () => {
    const res = evaluateRedeemCode(promoInput, subtotalLkr, redeemCodes);
    if (res.valid && res.applied) {
      setAppliedCode(res.applied.code);
      setPromoMsg({ ok: true, text: res.message });
    } else {
      setAppliedCode(null);
      setPromoMsg({ ok: false, text: res.message });
    }
  };

  const handleCopy = (key: string, value: string, label: string) => {
    onCopy(value, label);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1500);
  };

  const processFile = (file: File | null) => {
    if (!file) return;
    const isValidType = file.type.startsWith('image/') || file.type === 'application/pdf';
    if (!isValidType) {
      setError('Please upload an image (PNG, JPG, WEBP) or PDF receipt.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Receipt file must be 3 MB or smaller.');
      return;
    }
    setError('');
    setReceiptFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        const rawUrl = typeof reader.result === 'string' ? reader.result : '';
        if (!rawUrl) return;
        if (rawUrl.length <= 220000) {
          setReceiptPreviewUrl(rawUrl);
          return;
        }
        const img = new Image();
        img.onload = () => {
          const maxWidth = 1000;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            setReceiptPreviewUrl(rawUrl.slice(0, 240000));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.78);
          setReceiptPreviewUrl(compressed.length <= 250000 ? compressed : canvas.toDataURL('image/jpeg', 0.55));
        };
        img.onerror = () => setReceiptPreviewUrl(undefined);
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    } else {
      setReceiptPreviewUrl(undefined);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!buyerEmail.trim() || !buyerEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!buyerPhone.trim() || buyerPhone.trim().length < 7) {
      setError('Please enter your phone or WhatsApp number.');
      return;
    }
    if (!receiptFile) {
      setError('Please upload your Bank Transfer or Ez Cash payment receipt.');
      return;
    }
    setError('');
    onCompleteOrder({
      paymentMethod,
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      buyerPhone: buyerPhone.trim(),
      discordUser: discordUser.trim(),
      note: note.trim(),
      receiptName: receiptFile.name,
      receiptType: receiptFile.type || 'application/octet-stream',
      receiptPreviewUrl,
      discountLkr,
      redeemCode: discountEval?.valid ? appliedCode ?? undefined : undefined,
      finalLkr,
    });
    setReceiptFile(null);
    setReceiptPreviewUrl(undefined);
    setNote('');
    setPromoInput('');
    setAppliedCode(null);
    setPromoMsg(null);
  };

  return (
    <Backdrop onClose={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Checkout and upload payment receipt"
        className="w-full max-w-6xl max-h-[96dvh] flex flex-col overflow-hidden chamfer chamfer-bg-primary shadow-2xl"
      >
        {/* Fixed header inside chamfer shell */}
        <div className="p-4 sm:px-6 sm:py-4 border-b border-border flex items-start justify-between gap-4 shrink-0">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-text mb-1">
              MixMart Checkout · Step 2 of 2
            </p>
            <h3 className="font-mono text-xl sm:text-2xl font-bold uppercase text-t-primary">
              Pay &amp; Upload Receipt
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-t-muted">
              Transfer the exact LKR amount using {paymentDetails.bank.bankName} or Ez Cash, then attach your slip below.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="p-2 text-t-muted hover:text-t-primary cursor-pointer shrink-0"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable inner body so chamfer frame never clips scrolled content */}
        <div className="overflow-y-auto flex-1 min-h-0 p-4 sm:p-6">
          <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-5">
            {/* Left column: Payment details + Redeem code + Order summary */}
            <div className="lg:col-span-5 space-y-3.5">
              {/* Order Summary */}
              <div className="p-4 bg-b-tertiary border border-border corner-sm">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-t-muted mb-3">
                  Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
                </p>
                <ul className="space-y-2 text-xs mb-3 max-h-40 overflow-y-auto pe-1">
                  {items.map((item) => (
                    <li key={item.key} className="flex items-start justify-between gap-3">
                      <span className="text-t-muted">
                        <strong className="text-t-primary">{item.quantity}×</strong> {item.name}
                        <span className="block text-[10px]">{item.variantLabel}</span>
                      </span>
                      <span className="font-mono text-t-primary font-semibold shrink-0 tabular-nums">
                        {formatMoney(item.unitPriceLkr * item.quantity, currency)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Redeem Code */}
                <div className="pt-3 border-t border-border mb-3">
                  <label htmlFor="chk-promo" className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-t-muted mb-1.5">
                    <Tag className="size-3 text-accent-text" />
                    <span>Redeem / Promo Code</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="chk-promo"
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      placeholder="e.g. MIXMART10"
                      className="flex-1 min-w-0 px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-xs text-t-primary uppercase focus:outline-none focus:border-accent-500"
                    />
                    {appliedCode ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCode(null);
                          setPromoInput('');
                          setPromoMsg(null);
                        }}
                        className="px-3 py-1.5 border border-border bg-b-secondary text-xs font-mono uppercase text-t-muted hover:text-error cursor-pointer"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="px-3 py-1.5 bg-accent-500 text-t-accent text-xs font-mono font-bold uppercase cursor-pointer hover:opacity-90"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                  {promoMsg && (
                    <p
                      className={`mt-1.5 text-[11px] font-mono ${
                        promoMsg.ok ? 'text-success' : 'text-error'
                      }`}
                    >
                      {promoMsg.text}
                    </p>
                  )}
                </div>

                {discountLkr > 0 && (
                  <div className="flex items-center justify-between text-xs font-mono text-success mb-2">
                    <span>Discount ({appliedCode})</span>
                    <span className="tabular-nums">- {formatMoney(discountLkr, 'lkr')}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-border flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-t-primary font-bold">
                    Amount to Pay
                  </span>
                  <div className="text-end">
                    <span className="font-mono text-lg font-bold text-accent-text tabular-nums block">
                      {formatMoney(finalLkr, 'lkr')}
                    </span>
                    {currency !== 'lkr' && (
                      <span className="font-mono text-[10px] text-t-muted tabular-nums">
                        ≈ {formatMoney(finalLkr, currency)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Payment Method Tabs */}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-t-muted mb-2.5">
                  Choose payment method
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank')}
                    className={`chamfer chamfer-xs cursor-pointer transition-colors ${
                      paymentMethod === 'bank' ? 'chamfer-accent' : 'chamfer-hover'
                    }`}
                  >
                    <div className="px-3 py-2.5 flex items-center justify-center gap-2 font-mono text-[11px] font-bold uppercase">
                      <Landmark className={`size-4 ${paymentMethod === 'bank' ? 'text-accent-text' : 'text-t-muted'}`} />
                      <span className={paymentMethod === 'bank' ? 'text-accent-text' : 'text-t-primary'}>
                        Bank Transfer
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('ezcash')}
                    className={`chamfer chamfer-xs cursor-pointer transition-colors ${
                      paymentMethod === 'ezcash' ? 'chamfer-accent' : 'chamfer-hover'
                    }`}
                  >
                    <div className="px-3 py-2.5 flex items-center justify-center gap-2 font-mono text-[11px] font-bold uppercase">
                      <Smartphone className={`size-4 ${paymentMethod === 'ezcash' ? 'text-accent-text' : 'text-t-muted'}`} />
                      <span className={paymentMethod === 'ezcash' ? 'text-accent-text' : 'text-t-primary'}>
                        Ez Cash
                      </span>
                    </div>
                  </button>
                  {(paymentDetails.customMethods ?? [])
                    .filter((m) => m.enabled)
                    .map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`chamfer chamfer-xs cursor-pointer transition-colors ${
                          paymentMethod === m.id ? 'chamfer-accent' : 'chamfer-hover'
                        }`}
                      >
                        <div className="px-3 py-2.5 flex items-center justify-center gap-2 font-mono text-[11px] font-bold uppercase truncate">
                          <span className={`truncate ${paymentMethod === m.id ? 'text-accent-text' : 'text-t-primary'}`}>
                            {m.name}
                          </span>
                        </div>
                      </button>
                    ))}
                </div>

                {paymentMethod === 'bank' ? (
                  <div className="p-4 bg-b-tertiary border border-accent-500/40 corner-sm space-y-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-t-muted">Bank</span>
                      <strong className="font-mono text-t-primary">{paymentDetails.bank.bankName}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-t-muted">Branch</span>
                      <strong className="font-mono text-t-primary">{paymentDetails.bank.branch}</strong>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-t-muted shrink-0">Account Name</span>
                      <button
                        type="button"
                        onClick={() => handleCopy('name', paymentDetails.bank.accountName, 'Account name')}
                        className="inline-flex items-center gap-1.5 text-end font-mono font-bold text-t-primary hover:text-accent-text cursor-pointer"
                      >
                        <span>{paymentDetails.bank.accountName}</span>
                        {copiedKey === 'name' ? <Check className="size-3.5 text-success shrink-0" /> : <Copy className="size-3.5 shrink-0" />}
                      </button>
                    </div>
                    <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                      <span className="text-t-muted">Account No.</span>
                      <button
                        type="button"
                        onClick={() => handleCopy('acc', paymentDetails.bank.accountNumber, 'Account number')}
                        className="inline-flex items-center gap-2 font-mono text-sm font-bold text-accent-text hover:underline cursor-pointer tabular-nums"
                      >
                        <span>{paymentDetails.bank.accountNumber}</span>
                        {copiedKey === 'acc' ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
                      </button>
                    </div>
                  </div>
                ) : paymentMethod === 'ezcash' ? (
                  <div className="p-4 bg-b-tertiary border border-accent-500/40 corner-sm space-y-2.5 text-xs">
                    <p className="text-t-muted">
                      Send <strong className="text-t-primary font-mono">{formatMoney(finalLkr, 'lkr')}</strong> to our Ez Cash number and attach the confirmation screenshot.
                    </p>
                    <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                      <span className="text-t-muted">Ez Cash Number</span>
                      <button
                        type="button"
                        onClick={() => handleCopy('ez', paymentDetails.ezCash.number, 'Ez Cash number')}
                        className="inline-flex items-center gap-2 font-mono text-base font-bold text-accent-text hover:underline cursor-pointer tabular-nums"
                      >
                        <span>{paymentDetails.ezCash.number}</span>
                        {copiedKey === 'ez' ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
                      </button>
                    </div>
                  </div>
                ) : (() => {
                  const custom = (paymentDetails.customMethods ?? []).find((m) => m.id === paymentMethod);
                  if (!custom) return null;
                  return (
                    <div className="p-4 bg-b-tertiary border border-accent-500/40 corner-sm space-y-2.5 text-xs">
                      <p className="text-t-muted">
                        {custom.note || `Send ${formatMoney(finalLkr, 'lkr')} equivalent via ${custom.name} and attach your receipt.`}
                      </p>
                      <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                        <span className="text-t-muted shrink-0">{custom.name}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(`custom-${custom.id}`, custom.details, custom.name)}
                          className="inline-flex items-center gap-2 font-mono text-xs font-bold text-accent-text hover:underline cursor-pointer break-all text-end"
                        >
                          <span>{custom.details}</span>
                          {copiedKey === `custom-${custom.id}` ? <Check className="size-4 text-success shrink-0" /> : <Copy className="size-4 shrink-0" />}
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Discord & WhatsApp Support Links */}
              <div className="grid sm:grid-cols-2 gap-2.5">
                {discordUrl && (
                  <a
                    href={discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2.5 p-3 border border-border bg-b-secondary/70 hover:border-accent-500/60 corner-sm transition-colors text-xs"
                  >
                    <span className="text-t-muted">
                      Discord{' '}
                      <strong className="block text-t-primary">Open Ticket</strong>
                    </span>
                    <SocialGlyph name="discord" className="size-4 text-accent-text shrink-0" />
                  </a>
                )}
                <a
                  href="https://wa.me/94787912230"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2.5 p-3 border border-border bg-b-secondary/70 hover:border-accent-500/60 corner-sm transition-colors text-xs"
                >
                  <span className="text-t-muted">
                    WhatsApp{' '}
                    <strong className="block text-t-primary tabular-nums">0787912230</strong>
                  </span>
                  <SocialGlyph name="whatsapp" className="size-4 text-accent-text shrink-0" />
                </a>
              </div>
            </div>

            {/* Right column: Buyer info + Receipt upload */}
            <div className="lg:col-span-7 space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="chk-name" className="block font-mono text-[10px] uppercase tracking-wider text-t-muted mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Kasun Perera"
                    className="w-full px-3 py-2.5 bg-b-secondary border border-border text-sm text-t-primary focus:outline-none focus:border-accent-500"
                  />
                </div>
                <div>
                  <label htmlFor="chk-phone" className="block font-mono text-[10px] uppercase tracking-wider text-t-muted mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="07X XXX XXXX"
                    className="w-full px-3 py-2.5 bg-b-secondary border border-border text-sm text-t-primary focus:outline-none focus:border-accent-500"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="chk-email" className="block font-mono text-[10px] uppercase tracking-wider text-t-muted mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full px-3 py-2.5 bg-b-secondary border border-border text-sm text-t-primary focus:outline-none focus:border-accent-500"
                  />
                </div>
                <div>
                  <label htmlFor="chk-discord" className="block font-mono text-[10px] uppercase tracking-wider text-t-muted mb-1.5">
                    Discord Username
                  </label>
                  <input
                    id="chk-discord"
                    type="text"
                    value={discordUser}
                    onChange={(e) => setDiscordUser(e.target.value)}
                    placeholder="@username"
                    className="w-full px-3 py-2.5 bg-b-secondary border border-border text-sm text-t-primary focus:outline-none focus:border-accent-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="chk-note" className="block font-mono text-[10px] uppercase tracking-wider text-t-muted mb-1.5">
                  Order Note / Payment Reference (Invite link, IGN, or Bank/EzCash Ref)
                </label>
                <input
                  id="chk-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. discord.gg/..., MC IGN, or Transfer Ref #"
                  className="w-full px-3 py-2.5 bg-b-secondary border border-border text-sm text-t-primary focus:outline-none focus:border-accent-500"
                />
                <p className="mt-1 text-[11px] text-t-muted">
                  Tip: Include your email or phone in your Bank Transfer / Ez Cash remark for faster verification.
                </p>
              </div>

              {/* Payment Receipt Upload Dropzone */}
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-t-muted mb-1.5">
                  Upload Payment Receipt (Image or PDF) *
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => processFile(e.target.files?.[0] ?? null)}
                  className="hidden"
                />

                {!receiptFile ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragging(false);
                      processFile(e.dataTransfer.files?.[0] ?? null);
                    }}
                    className={`w-full p-4 border-2 border-dashed corner-sm text-center cursor-pointer transition-colors ${
                      dragging
                        ? 'border-accent-500 bg-accent-500/10'
                        : 'border-border bg-b-tertiary hover:border-accent-500/70'
                    }`}
                  >
                    <Upload className="size-7 mx-auto text-accent-text mb-2" />
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-t-primary">
                      Click or drag receipt here
                    </p>
                    <p className="mt-1 text-[11px] text-t-muted">
                      PNG, JPG, WEBP or PDF · Max 3 MB
                    </p>
                  </button>
                ) : (
                  <div className="p-3 bg-b-tertiary border border-accent-500/50 corner-sm flex items-center gap-3">
                    {receiptPreviewUrl ? (
                      <img
                        src={receiptPreviewUrl}
                        alt="Uploaded payment receipt preview"
                        className="size-16 object-cover corner-xs border border-border bg-black shrink-0"
                      />
                    ) : (
                      <div className="size-16 corner-xs border border-border bg-b-primary flex items-center justify-center shrink-0">
                        <FileText className="size-6 text-accent-text" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs font-bold text-t-primary truncate">
                        {receiptFile.name}
                      </p>
                      <p className="text-[11px] text-success font-mono">
                        Receipt attached · {(receiptFile.size / 1024).toFixed(0)} KB
                      </p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-1 text-[11px] font-mono text-accent-text hover:underline cursor-pointer"
                      >
                        Replace file
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setReceiptFile(null);
                        setReceiptPreviewUrl(undefined);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      aria-label="Remove uploaded receipt"
                      className="p-1.5 text-t-muted hover:text-error cursor-pointer"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <p role="alert" className="text-xs font-mono text-error">
                  {error}
                </p>
              )}

              <div className="pt-2">
                <GlitchButton type="submit" variant="primary" size="block">
                  <Check className="size-4" />
                  <span>Submit Order &amp; Receipt</span>
                </GlitchButton>
                <p className="mt-2 text-center text-[11px] text-t-muted">
                  Saved in your MixMart Orders dashboard for instant reference.
                </p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Backdrop>
  );
}

/* ---------------- Login Modal (OTP Flow) ---------------- */
export function LoginModal({
  open,
  onClose,
  discordUrl,
  onLoginSuccess,
  onOtpRequested,
}: {
  open: boolean;
  onClose: () => void;
  discordUrl: string;
  onLoginSuccess: (email: string) => void;
  onOtpRequested?: (email: string, otpCode: string) => void;
}) {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [code, setCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [token, setToken] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const resetFlow = () => {
    setStep('email');
    setEmail('');
    setCode('');
    setGeneratedOtp('');
    setToken('');
    setPreviewMode(false);
    setError('');
  };

  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    setError('');
    const result = await requestLoginCode(email.trim());
    setBusy(false);

    if (result.ok) {
      setToken(result.token);
      setPreviewMode(false);
      setGeneratedOtp('');
      setCode('');
      setStep('code');
      return;
    }
    if (result.notConfigured) {
      // Local preview only: email server isn't connected, so show the code on screen.
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      setGeneratedOtp(otp);
      setPreviewMode(true);
      setStep('code');
      onOtpRequested?.(email.trim(), otp);
      return;
    }
    setError(result.error);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const entered = code.trim();
    if (entered.length < 6) {
      setError('Enter the 6-digit code from your email.');
      return;
    }
    if (previewMode) {
      if (entered !== generatedOtp) {
        setError('Incorrect code.');
        return;
      }
    } else {
      setBusy(true);
      const result = await verifyLoginCode(email.trim(), entered, token);
      setBusy(false);
      if (!result.ok) {
        setError(result.error || 'Incorrect code.');
        return;
      }
    }
    setError('');
    onLoginSuccess(email.trim());
    resetFlow();
    onClose();
  };

  return (
    <Backdrop onClose={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Log in to your MixMart account"
        className="w-full max-w-md chamfer chamfer-bg-primary shadow-2xl overflow-hidden"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <h3 className="font-mono text-lg font-bold uppercase text-t-primary">
              MixMart Account Login
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close login modal"
              className="p-1 text-t-muted hover:text-t-primary cursor-pointer"
            >
              <X className="size-4.5" />
            </button>
          </div>

          {step === 'email' ? (
            <form onSubmit={handleSubmitEmail} className="space-y-4">
              <p className="text-sm text-t-muted">
                Sign in with Google for live synced orders, support tickets, and Admin Panel access.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setError('');
                  try {
                    const user = await signInWithGoogle();
                    const verifiedEmail = user.email?.trim();
                    if (!verifiedEmail) {
                      setError('Could not read email from Google account.');
                      return;
                    }
                    onLoginSuccess(verifiedEmail);
                    resetFlow();
                    onClose();
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : 'Google sign-in failed. Please try again.',
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
                className="w-full px-4 py-3 bg-accent-500 text-t-accent font-mono text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <SocialGlyph name="google" className="size-4" />
                <span>Continue with Google (Live Sync)</span>
              </button>
              <div className="relative flex items-center py-1">
                <div className="flex-1 border-t border-border" />
                <span className="px-3 font-mono text-[10px] uppercase tracking-wider text-t-muted">
                  Or Email Code
                </span>
                <div className="flex-1 border-t border-border" />
              </div>
              <div>
                <label
                  htmlFor="login-email"
                  className="block font-mono text-[11px] uppercase tracking-wider text-t-muted mb-1.5"
                >
                  E-mail address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full px-3.5 py-2.5 bg-b-secondary border border-border text-sm text-t-primary focus:outline-none focus:border-accent-500"
                />
              </div>
              {error && <p className="text-xs text-error">{error}</p>}
              <GlitchButton type="submit" variant="secondary" size="block" disabled={busy}>
                {busy ? 'Sending code...' : 'Send Email Code'}
              </GlitchButton>
              <p className="text-[11px] text-t-muted text-center">
                Email code lets you view local session info. Use Google Sign-In above for real-time ticket replies &amp; admin sync.
              </p>
              {discordUrl && (
                <a
                  href={discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 text-xs text-accent-text hover:underline pt-1"
                >
                  <SocialGlyph name="discord" className="size-3.5" />
                  <span>Need help? Join our Discord</span>
                </a>
              )}
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-4">
              <p className="text-sm text-t-muted">
                {previewMode ? 'Verification code prepared for ' : 'We sent a 6-digit code to '}
                <strong className="text-t-primary">{email}</strong>.
                {!previewMode && ' Check your inbox (and spam folder).'}
              </p>
              {previewMode && (
                <div className="bg-b-secondary border border-border p-3 text-xs text-t-muted space-y-1">
                  <p>
                    Email server not connected (preview mode). Preview code:{' '}
                    <button
                      type="button"
                      onClick={() => setCode(generatedOtp)}
                      className="font-mono font-bold text-accent-text hover:underline cursor-pointer"
                    >
                      {generatedOtp}
                    </button>{' '}
                    (click to fill).
                  </p>
                </div>
              )}
              <input
                type="text"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                maxLength={6}
                className="w-full px-3.5 py-2.5 bg-b-secondary border border-border font-mono text-center tracking-[0.4em] text-t-primary focus:outline-none focus:border-accent-500"
              />
              {error && <p className="text-xs text-error">{error}</p>}
              <GlitchButton type="submit" variant="primary" size="block" disabled={busy}>
                {busy ? 'Verifying...' : 'Verify & Sign In'}
              </GlitchButton>
              <button
                type="button"
                onClick={resetFlow}
                className="w-full text-center font-mono text-[11px] uppercase tracking-wider text-t-muted hover:text-t-primary cursor-pointer"
              >
                Use a different email
              </button>
            </form>
          )}
        </div>
      </div>
    </Backdrop>
  );
}

/* ---------------- Blog Post Modal (Scroll clipping fixed!) ---------------- */
export function BlogPostModal({
  post,
  onClose,
}: {
  post: BlogPost | null;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  if (!post) return null;
  const isContain = post.image.includes('discord-boost-levels');

  const shareText = `${post.title}\n${post.excerpt || ''}\n${typeof window !== 'undefined' ? window.location.origin : ''}`.trim();

  const handleCopyShare = () => {
    void navigator.clipboard?.writeText(shareText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Backdrop onClose={onClose}>
      <article
        role="dialog"
        aria-modal="true"
        aria-label={post.title}
        className="relative w-full max-w-2xl max-h-[88dvh] flex flex-col overflow-hidden chamfer chamfer-bg-primary shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close article"
          className="absolute top-3 end-3 z-20 size-9 bg-b-primary/90 border border-border corner-xs flex items-center justify-center text-t-primary hover:text-accent-text cursor-pointer"
        >
          <X className="size-4.5" />
        </button>

        {/* Scroll inside this child so the outer .chamfer frame & corner brackets stay locked cleanly */}
        <div className="overflow-y-auto flex-1 min-h-0">
          <div className="aspect-video w-full overflow-hidden bg-[#2b2d31] flex items-center justify-center">
            <img
              src={post.image}
              alt={post.title}
              className={`w-full h-full ${isContain ? 'object-contain p-6' : 'object-cover'}`}
            />
          </div>
          <div className="p-6 sm:p-8">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text mb-2">
              {post.date} · {post.readTime}
            </p>
            <h3 className="font-mono text-xl sm:text-2xl font-bold uppercase text-t-primary mb-5">
              {post.title}
            </h3>
            <div className="space-y-4 text-sm sm:text-base text-t-muted leading-relaxed">
              {post.content.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="mt-7 pt-5 border-t border-border/80 flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-t-muted">
                Share this update
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-border bg-b-secondary hover:border-accent-500 text-t-primary hover:text-accent-text font-mono text-[11px] uppercase tracking-wider corner-xs cursor-pointer transition-colors"
                >
                  {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Post'}</span>
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-accent-500 text-t-accent font-mono text-[11px] font-bold uppercase tracking-wider corner-xs hover:opacity-90 transition-opacity"
                >
                  <SocialGlyph name="whatsapp" className="size-3.5" />
                  <span>Share WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </article>
    </Backdrop>
  );
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import {
  ALL_PRODUCTS,
  BLOG_POSTS,
  BOOTSTRAP_ADMIN_EMAILS,
  BUNDLES,
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_ANALYTICS,
  DEFAULT_REDEEM_CODES,
  DEFAULT_STORE_CATEGORIES,
  DEFAULT_TICKETS,
  DISCORD_URL,
  OWNER_ADMIN_EMAIL,
  POWERED_BY_OWNER_EMAIL,
  THEME_PRESETS,
  type AdminSettings,
  type AnalyticsState,
  type BlogPost,
  type BundleGroup,
  type CatalogEntry,
  type CategoryId,
  type CategoryInfo,
  type CurrencyCode,
  type OrderChatMessage,
  type OrderDeliveryPayload,
  type OrderStatus,
  type Product,
  type RedeemCode,
  type RestockRequest,
  type SupportTicket,
  type TicketStatus,
} from './data/storeData';
import {
  addOrIncrementCartItem,
  filterCatalog,
  getCartTotalCount,
  updateCartQuantity,
  type CartItem,
} from './utils/store';
import { isEmailAdmin } from './utils/admin';
import { getSubscriptionInfo } from './utils/subscription';
import { sendStoreEmail } from './utils/emailClient';
import { sendDiscordOrderAlert, sendDiscordTicketAlert } from './utils/discordClient';
import {
  addAdminDoc,
  createOrderDoc,
  createRestockRequestDoc,
  createTicketDoc,
  deleteAdminDoc,
  deleteBlogPostDoc,
  deleteOrderDoc,
  deleteProductDoc,
  deleteRedeemCodeDoc,
  deleteRestockRequestDoc,
  deleteTicketDoc,
  saveBlogPostDoc,
  saveProductDoc,
  saveRedeemCodeDoc,
  saveStoreConfig,
  signInWithGoogle,
  signOutFirebase,
  subscribeAdminEmails,
  subscribeBlogPosts,
  subscribeOrders,
  subscribeProducts,
  subscribeRedeemCodes,
  subscribeRestockRequests,
  subscribeStoreConfig,
  subscribeTickets,
  subscribeToAuth,
  testFirestoreConnection,
  updateOrderDoc,
  updateTicketDoc,
} from './utils/firebase';
import type { User } from 'firebase/auth';
import { CircuitBackground } from './components/CircuitBackground';
import { GlitchCursor } from './components/GlitchCursor';
import { SnowOverlay } from './components/SnowOverlay';
import { MaintenanceScreen } from './components/MaintenanceScreen';
import { Navbar, type PageRoute } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { HomeSections } from './components/HomeSections';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import { OrderChatDrawer } from './components/OrderChatDrawer';
import { InvoiceModal } from './components/InvoiceModal';
import { GlitchBootScreen } from './components/GlitchBootScreen';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { V2RayPage } from './components/V2RayPage';
import { VpsPage } from './components/VpsPage';
import {
  BlogPostModal,
  BundleModal,
  CartDrawer,
  CheckoutModal,
  LoginModal,
  ProductModal,
  SearchModal,
  type CheckoutSubmission,
} from './components/StoreModals';
import {
  AccountPage,
  BlogPage,
  FeedbackPage,
  LegalPage,
  PaymentPage,
  StatusPage,
  type DemoOrder,
} from './components/SubPages';

const STORAGE_CART_KEY = 'mixmart_cart_v1';
const STORAGE_SCHEME_KEY = 'mixmart_scheme_v1';
const STORAGE_CURRENCY_KEY = 'mixmart_currency_v1';
const STORAGE_USER_KEY = 'mixmart_user_v1';
const STORAGE_ORDERS_KEY = 'mixmart_orders_v1';
const STORAGE_PRODUCTS_KEY = 'mixmart_products_v1';
const STORAGE_BLOG_KEY = 'mixmart_blog_v1';
const STORAGE_TICKETS_KEY = 'mixmart_tickets_v1';
const STORAGE_REDEEM_KEY = 'mixmart_redeem_v1';
const STORAGE_RESTOCK_KEY = 'mixmart_restock_v1';
const STORAGE_ADMINS_KEY = 'mixmart_admins_v1';
const STORAGE_SETTINGS_KEY = 'mixmart_settings_v1';
const STORAGE_ANALYTICS_KEY = 'mixmart_analytics_v1';
const STORAGE_REMINDERS_KEY = 'mixmart_reminders_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function nowTimeStr(): string {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function todayDateLabel(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function ensureTodayInDaily(prev: AnalyticsState): AnalyticsState['daily'] {
  const todayIso = new Date().toISOString().slice(0, 10);
  if (prev.daily.some((d) => d.date === todayIso)) return prev.daily;
  return [
    ...prev.daily.slice(-6),
    { date: todayIso, visits: 0, productViews: 0, cartAdds: 0, orders: 0, revenueLkr: 0 },
  ];
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [scheme, setScheme] = useState<'dark' | 'light'>(() =>
    readStorage<'dark' | 'light'>(STORAGE_SCHEME_KEY, 'dark'),
  );
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    readStorage<CurrencyCode>(STORAGE_CURRENCY_KEY, 'lkr'),
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_CART_KEY, []));
  const [userEmail, setUserEmail] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_USER_KEY, null),
  );
  const [orders, setOrders] = useState<DemoOrder[]>(() =>
    readStorage<DemoOrder[]>(STORAGE_ORDERS_KEY, []),
  );
  const [products, setProducts] = useState<Product[]>(() => {
    const stored = readStorage<Product[]>(STORAGE_PRODUCTS_KEY, ALL_PRODUCTS);
    let next = stored;
    const nitroDeal = ALL_PRODUCTS.find((p) => p.id === 'discord-nitro-deal');
    if (nitroDeal && !next.some((p) => p.id === 'discord-nitro-deal')) {
      next = [nitroDeal, ...next];
    }
    const v2rayDefault = ALL_PRODUCTS.find((p) => p.id === 'v2ray-30d');
    if (v2rayDefault && !next.some((p) => p.id === 'v2ray-30d')) {
      next = [...next, v2rayDefault];
    }
    const vpsDefault = ALL_PRODUCTS.find((p) => p.id === 'linode-vps-30d');
    if (vpsDefault && !next.some((p) => p.id === 'linode-vps-30d')) {
      next = [...next, vpsDefault];
    }
    return next;
  });
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() =>
    readStorage<BlogPost[]>(STORAGE_BLOG_KEY, BLOG_POSTS),
  );
  const [tickets, setTickets] = useState<SupportTicket[]>(() =>
    readStorage<SupportTicket[]>(STORAGE_TICKETS_KEY, DEFAULT_TICKETS),
  );
  const [redeemCodes, setRedeemCodes] = useState<RedeemCode[]>(() =>
    readStorage<RedeemCode[]>(STORAGE_REDEEM_KEY, DEFAULT_REDEEM_CODES),
  );
  const [restockRequests, setRestockRequests] = useState<RestockRequest[]>(() =>
    readStorage<RestockRequest[]>(STORAGE_RESTOCK_KEY, []),
  );
  const [adminEmails, setAdminEmails] = useState<string[]>(() => {
    const stored = readStorage<string[]>(STORAGE_ADMINS_KEY, [...BOOTSTRAP_ADMIN_EMAILS]);
    const merged = new Set([...BOOTSTRAP_ADMIN_EMAILS.map((e) => e.toLowerCase()), ...stored.map((e) => e.toLowerCase())]);
    return Array.from(merged);
  });
  const [settings, setSettings] = useState<AdminSettings>(() => {
    const stored = readStorage<Partial<AdminSettings>>(STORAGE_SETTINGS_KEY, {});
    return {
      ...DEFAULT_ADMIN_SETTINGS,
      ...stored,
      announcementEnabled: stored.announcementEnabled ?? true,
      socialLinks:
        Array.isArray(stored.socialLinks) && stored.socialLinks.length > 0
          ? stored.socialLinks
          : DEFAULT_ADMIN_SETTINGS.socialLinks,
      paymentDetails: stored.paymentDetails ?? DEFAULT_ADMIN_SETTINGS.paymentDetails,
    };
  });
  const [analytics, setAnalytics] = useState<AnalyticsState>(() =>
    readStorage<AnalyticsState>(STORAGE_ANALYTICS_KEY, DEFAULT_ANALYTICS),
  );

  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Drawers
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedBundle, setSelectedBundle] = useState<BundleGroup | null>(null);
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [chatOrderId, setChatOrderId] = useState<string | null>(null);
  const [chatRole, setChatRole] = useState<'admin' | 'buyer'>('buyer');
  const [invoiceOrder, setInvoiceOrder] = useState<DemoOrder | null>(null);
  const [remindedOrderIds, setRemindedOrderIds] = useState<Record<string, string>>(() =>
    readStorage<Record<string, string>>(STORAGE_REMINDERS_KEY, {}),
  );
  const [bootDone, setBootDone] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const visitLoggedRef = useRef(false);

  const activeChatOrder = useMemo(
    () => (chatOrderId ? orders.find((o) => o.id === chatOrderId) ?? null : null),
    [orders, chatOrderId],
  );

  const isAdmin = useMemo(() => isEmailAdmin(userEmail, adminEmails), [userEmail, adminEmails]);
  const isVerifiedFirebaseAdmin = useMemo(
    () => Boolean(firebaseUser?.emailVerified && isEmailAdmin(firebaseUser.email ?? null, adminEmails)),
    [firebaseUser, adminEmails],
  );
  const isLiveSynced = Boolean(firebaseUser?.emailVerified);
  const canTogglePoweredBy = useMemo(
    () =>
      Boolean(
        firebaseUser?.emailVerified &&
          firebaseUser.email?.trim().toLowerCase() === POWERED_BY_OWNER_EMAIL.toLowerCase(),
      ),
    [firebaseUser],
  );
  const showPoweredBy = settings.showPoweredBy !== false;

  const activeDiscordUrl = useMemo(() => {
    const found = settings.socialLinks.find((l) => l.enabled && l.key === 'discord' && l.href.trim());
    return found?.href ?? DISCORD_URL;
  }, [settings.socialLinks]);

  const showToast = (msg: string) => setToast(msg);

  const handleCopy = (text: string, label: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(`Copied ${label}`);
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Apply color scheme to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-scheme', scheme);
    try {
      localStorage.setItem(STORAGE_SCHEME_KEY, JSON.stringify(scheme));
    } catch {}
  }, [scheme]);

  // Apply live Theme CSS variables from Admin Settings (Mono B&W adapts for light/dark)
  useEffect(() => {
    const preset = THEME_PRESETS[settings.theme] ?? THEME_PRESETS.lime;
    const isLight = scheme === 'light';
    const root = document.documentElement.style;
    root.setProperty('--cl-accent', isLight && preset.lightRgb ? preset.lightRgb : preset.rgb);
    root.setProperty('--cl-t-accent', isLight && preset.lightInkRgb ? preset.lightInkRgb : preset.inkRgb);
    root.setProperty('--cl-line-accent', isLight && preset.lightRgb ? preset.lightRgb : preset.rgb);
  }, [settings.theme, scheme]);

  // Sync snow attribute on <html> so CSS snow caps toggle with Snow Mode
  useEffect(() => {
    document.documentElement.setAttribute('data-snow', settings.snowMode ? 'on' : 'off');
  }, [settings.snowMode]);

  // Check Firestore connectivity once and subscribe to Firebase Auth
  useEffect(() => {
    void testFirestoreConnection();
    const unsub = subscribeToAuth((user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user?.email) {
        setUserEmail(user.email.toLowerCase());
      }
    });
    return unsub;
  }, []);

  // Live public config (Maintenance Mode, Payment Details, Theme, Announcements, Social Links)
  useEffect(() => {
    const unsub = subscribeStoreConfig(
      (remote) => {
        if (!remote) return;
        setSettings((prev) => ({
          ...prev,
          ...remote,
          socialLinks:
            Array.isArray(remote.socialLinks) && remote.socialLinks.length > 0
              ? remote.socialLinks
              : prev.socialLinks,
          paymentDetails: remote.paymentDetails ?? prev.paymentDetails,
        }));
      },
      (err) => {
        console.warn('Config sync skipped:', err instanceof Error ? err.message : err);
      },
    );
    return unsub;
  }, []);

  // Live public catalog products
  useEffect(() => {
    const unsub = subscribeProducts(
      (items) => {
        if (items.length > 0) setProducts(items);
      },
      (err) => {
        console.warn('Product sync skipped:', err instanceof Error ? err.message : err);
      },
    );
    return unsub;
  }, []);

  // Live public blog / news updates
  useEffect(() => {
    const unsub = subscribeBlogPosts(
      (posts) => {
        if (posts.length > 0) setBlogPosts(posts);
      },
      (err) => {
        console.warn('Blog sync skipped:', err instanceof Error ? err.message : err);
      },
    );
    return unsub;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BLOG_KEY, JSON.stringify(blogPosts));
    } catch {
      // ignore storage quota errors
    }
  }, [blogPosts]);

  // Live public redeem promo codes
  useEffect(() => {
    const unsub = subscribeRedeemCodes(
      (codes) => {
        if (codes.length > 0) setRedeemCodes(codes);
      },
      (err) => {
        console.warn('Redeem code sync skipped:', err instanceof Error ? err.message : err);
      },
    );
    return unsub;
  }, []);

  // Live admin allowlist (only when signed in as verified Firebase admin)
  useEffect(() => {
    if (!authReady || !isVerifiedFirebaseAdmin) return;
    const unsub = subscribeAdminEmails(
      true,
      (emails) => {
        const merged = new Set([
          ...BOOTSTRAP_ADMIN_EMAILS.map((e) => e.toLowerCase()),
          ...emails.map((e) => e.toLowerCase()),
        ]);
        setAdminEmails(Array.from(merged));
      },
      (err) => {
        console.warn('Admin list sync skipped:', err instanceof Error ? err.message : err);
      },
    );
    return unsub;
  }, [authReady, isVerifiedFirebaseAdmin]);

  // Live restock waitlist requests (admin only)
  useEffect(() => {
    const unsub = subscribeRestockRequests(
      isVerifiedFirebaseAdmin,
      (list) => setRestockRequests(list),
      (err) => {
        console.warn('Restock waitlist sync skipped:', err instanceof Error ? err.message : err);
      },
    );
    return unsub;
  }, [isVerifiedFirebaseAdmin]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RESTOCK_KEY, JSON.stringify(restockRequests));
    } catch {
      // ignore storage quota errors
    }
  }, [restockRequests]);

  // Live Orders (Admin sees ALL orders from every visitor; buyers see their own)
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const unsub = subscribeOrders(
      firebaseUser,
      isVerifiedFirebaseAdmin,
      (remoteOrders) => {
        setOrders(remoteOrders);
      },
      (err) => {
        console.warn('Order sync skipped:', err instanceof Error ? err.message : err);
      },
    );
    return unsub;
  }, [authReady, firebaseUser, isVerifiedFirebaseAdmin]);

  // Live Support Tickets (Admin sees ALL tickets; buyers see their own)
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const unsub = subscribeTickets(
      firebaseUser,
      isVerifiedFirebaseAdmin,
      (remoteTickets) => {
        setTickets(remoteTickets);
      },
      (err) => {
        console.warn('Ticket sync skipped:', err instanceof Error ? err.message : err);
      },
    );
    return unsub;
  }, [authReady, firebaseUser, isVerifiedFirebaseAdmin]);

  // Track single page visit per app load
  useEffect(() => {
    if (visitLoggedRef.current) return;
    visitLoggedRef.current = true;
    setAnalytics((prev) => {
      const daily = ensureTodayInDaily(prev);
      const todayIso = new Date().toISOString().slice(0, 10);
      return {
        ...prev,
        totalVisits: prev.totalVisits + 1,
        daily: daily.map((d) => (d.date === todayIso ? { ...d, visits: d.visits + 1 } : d)),
        recentEvents: [
          { id: `ev-${Date.now()}`, label: 'Storefront visited', time: nowTimeStr() },
          ...prev.recentEvents.slice(0, 24),
        ],
      };
    });
  }, []);

  // Persistence effects
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CURRENCY_KEY, JSON.stringify(currency));
    } catch {}
  }, [currency]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userEmail));
    } catch {}
  }, [userEmail]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      try {
        const lightweight = orders.map((o) => ({ ...o, receiptPreviewUrl: undefined }));
        localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(lightweight));
      } catch {}
    }
  }, [orders]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(products));
    } catch {}
  }, [products]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(tickets));
    } catch {}
  }, [tickets]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REDEEM_KEY, JSON.stringify(redeemCodes));
    } catch {}
  }, [redeemCodes]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ADMINS_KEY, JSON.stringify(adminEmails));
    } catch {}
  }, [adminEmails]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {}
  }, [settings]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ANALYTICS_KEY, JSON.stringify(analytics));
    } catch {}
  }, [analytics]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REMINDERS_KEY, JSON.stringify(remindedOrderIds));
    } catch {}
  }, [remindedOrderIds]);

  const handleConnectGoogle = async () => {
    try {
      const user = await signInWithGoogle();
      if (user.email) {
        setUserEmail(user.email.toLowerCase());
        showToast(`Live sync connected (${user.email})`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Google sign-in failed');
    }
  };

  const buildOrderEmailFields = (order: DemoOrder) => {
    const methodLabel = order.paymentMethod === 'bank' ? "People's Bank Transfer" : 'Ez Cash';
    const subtotalVal = order.totalLkr + (order.discountLkr ?? 0);
    const subInfo = getSubscriptionInfo(order.date, order.itemsSummary);
    return {
      storeName: settings.storeName,
      showPoweredBy,
      orderId: order.id,
      orderDate: order.date,
      buyerName: order.buyerName,
      buyerEmail: order.buyerEmail,
      buyerPhone: order.buyerPhone,
      discordUser: order.discordUser,
      itemsSummary: order.itemsSummary,
      subtotalLkr: `${subtotalVal.toLocaleString('en-US')} LKR`,
      discountLkr: order.discountLkr ? `${order.discountLkr.toLocaleString('en-US')} LKR` : undefined,
      redeemCode: order.redeemCode,
      totalLkr: `${order.totalLkr.toLocaleString('en-US')} LKR`,
      paymentMethod: methodLabel,
      receiptName: order.receiptName,
      durationLabel: subInfo?.durationLabel,
      expiryDate: subInfo?.expiryDateLabel,
      daysRemaining: subInfo?.daysRemaining,
    };
  };

  const handleResendInvoice = (order: DemoOrder) => {
    const fields = buildOrderEmailFields(order);
    const event =
      order.status === 'Completed' || order.status === 'Verified'
        ? 'order_completed'
        : 'order_confirmation';
    void sendStoreEmail({
      event,
      to: order.buyerEmail,
      ...fields,
      note: order.adminNote,
    }).then((ok) => {
      showToast(ok ? `Invoice emailed to ${order.buyerEmail}` : 'Could not send invoice email');
    });
  };

  const handleSendExpiryReminder = (order: DemoOrder) => {
    const subInfo = getSubscriptionInfo(order.date, order.itemsSummary);
    if (!subInfo) {
      showToast('This order is not a timed subscription');
      return;
    }
    const key = `${order.id}::${subInfo.expiryDateIso}`;
    const fields = buildOrderEmailFields(order);
    void sendStoreEmail({
      event: 'expiry_reminder',
      to: order.buyerEmail,
      ...fields,
    }).then((ok) => {
      if (ok) {
        setRemindedOrderIds((prev) => ({ ...prev, [key]: new Date().toISOString() }));
        showToast(`Renewal reminder sent to ${order.buyerEmail}`);
      } else {
        showToast('Could not send reminder email');
      }
    });
  };

  // Global Ctrl+K / Cmd+K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Build live catalog entries from Admin-editable products + capes bundle
  const liveCatalogEntries = useMemo<CatalogEntry[]>(() => {
    const capeItems = products.filter((p) => p.category === 'capes');
    const nonCapes = products.filter((p) => p.category !== 'capes');
    const entries: CatalogEntry[] = nonCapes.map((data) => ({ kind: 'product', data }));
    if (capeItems.length > 0) {
      const prices = capeItems.map((c) => c.priceLkr);
      const baseBundle = BUNDLES[0];
      entries.push({
        kind: 'bundle',
        data: {
          ...baseBundle,
          itemCount: capeItems.length,
          priceMinLkr: Math.min(...prices),
          priceMaxLkr: Math.max(...prices),
          productIds: capeItems.map((c) => c.id),
        },
      });
    }
    capeItems.forEach((data) => entries.push({ kind: 'product', data }));
    return entries;
  }, [products]);

  const specialDeals = useMemo(
    () => products.filter((p) => p.category === 'special-deals'),
    [products],
  );

  const liveCategories = useMemo<CategoryInfo[]>(() => {
    const configured =
      settings.categories && settings.categories.length > 0
        ? settings.categories
        : DEFAULT_STORE_CATEGORIES;
    return configured.map((cat) => ({
      id: cat.id,
      label: cat.label,
      count: liveCatalogEntries.filter((e) => e.data.category === cat.id).length,
    }));
  }, [liveCatalogEntries, settings.categories]);

  const handleSendOrderMessage = (orderId: string, text: string, sender: 'admin' | 'buyer') => {
    const msg: OrderChatMessage = {
      id: `om-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      sender,
      author: sender === 'admin' ? userEmail ?? OWNER_ADMIN_EMAIL : userEmail ?? 'Buyer',
      text,
      createdAt: `${todayDateLabel()} · ${nowTimeStr()}`,
    };
    const existing = orders.find((o) => o.id === orderId);
    const nextMessages = [...(existing?.messages ?? []), msg];
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, messages: nextMessages } : o)),
    );
    if (firebaseUser) {
      void updateOrderDoc(orderId, { messages: nextMessages }).catch(() => {
        showToast('Unable to sync message right now');
      });
    }
    showToast(sender === 'admin' ? 'Message sent to buyer' : 'Message sent to MixMart');
  };

  const handleSendOrderDelivery = (
    orderId: string,
    payload: OrderDeliveryPayload,
    messageText: string,
    markCompleted: boolean,
  ) => {
    const msg: OrderChatMessage = {
      id: `od-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      sender: 'admin',
      author: userEmail ?? OWNER_ADMIN_EMAIL,
      text: messageText,
      createdAt: `${todayDateLabel()} · ${nowTimeStr()}`,
      delivery: payload,
    };
    const targetOrder = orders.find((o) => o.id === orderId);
    const nextMessages = [...(targetOrder?.messages ?? []), msg];
    const nextDeliveries = [...(targetOrder?.deliveries ?? []), payload];
    const nextStatus = markCompleted ? 'Completed' : targetOrder?.status;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: markCompleted ? 'Completed' : o.status,
              messages: nextMessages,
              deliveries: nextDeliveries,
            }
          : o,
      ),
    );
    if (isVerifiedFirebaseAdmin) {
      void updateOrderDoc(orderId, {
        status: nextStatus,
        messages: nextMessages,
        deliveries: nextDeliveries,
      }).catch(() => {
        showToast('Failed to save delivery to database');
      });
    }
    if (targetOrder) {
      void sendStoreEmail({
        event: 'delivery_sent',
        to: targetOrder.buyerEmail,
        storeName: settings.storeName,
        showPoweredBy,
        orderId,
        buyerName: targetOrder.buyerName,
        deliveryLabel: payload.label,
        note: messageText,
      });
      if (markCompleted && targetOrder.status !== 'Completed') {
        const updatedOrder: DemoOrder = { ...targetOrder, status: 'Completed' };
        void sendStoreEmail({
          event: 'order_completed',
          to: targetOrder.buyerEmail,
          ...buildOrderEmailFields(updatedOrder),
          note: messageText,
        });
      }
    }
    setAnalytics((prev) => ({
      ...prev,
      recentEvents: [
        { id: `ev-${Date.now()}`, label: `Delivered ${orderId}`, time: nowTimeStr() },
        ...prev.recentEvents.slice(0, 24),
      ],
    }));
    showToast(markCompleted ? `Delivered ${orderId} & marked Completed` : `Delivered details to ${orderId}`);
  };

  const filteredEntries = useMemo(
    () => filterCatalog(liveCatalogEntries, activeCategory, searchQuery),
    [liveCatalogEntries, activeCategory, searchQuery],
  );

  const cartCount = useMemo(() => getCartTotalCount(cart), [cart]);

  const handleNavigate = (next: PageRoute) => {
    if (next === 'admin' && !isAdmin) {
      setLoginOpen(true);
      showToast('Sign in with an admin email');
      return;
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    if (route !== 'home') {
      setRoute('home');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenProduct = (product: Product) => {
    if (product.id === 'v2ray-30d' || product.category === 'v2ray') {
      handleNavigate('v2ray');
      return;
    }
    if (product.id === 'linode-vps-30d' || product.category === 'vps') {
      handleNavigate('vps');
      return;
    }
    setSelectedProduct(product);
    setAnalytics((prev) => {
      const daily = ensureTodayInDaily(prev);
      const todayIso = new Date().toISOString().slice(0, 10);
      return {
        ...prev,
        totalProductViews: prev.totalProductViews + 1,
        daily: daily.map((d) =>
          d.date === todayIso ? { ...d, productViews: d.productViews + 1 } : d,
        ),
        recentEvents: [
          { id: `ev-${Date.now()}`, label: `Viewed ${product.name}`, time: nowTimeStr() },
          ...prev.recentEvents.slice(0, 24),
        ],
      };
    });
  };

  const handleAddToCart = (product: Product, variantId: string) => {
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    setCart((prev) =>
      addOrIncrementCartItem(prev, {
        key: `${product.id}::${variant.id}`,
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        variantLabel: variant.label,
        image: product.image,
        unitPriceLkr: variant.priceLkr,
        maxStock: variant.stock,
      }),
    );
    setAnalytics((prev) => {
      const daily = ensureTodayInDaily(prev);
      const todayIso = new Date().toISOString().slice(0, 10);
      return {
        ...prev,
        totalCartAdds: prev.totalCartAdds + 1,
        daily: daily.map((d) => (d.date === todayIso ? { ...d, cartAdds: d.cartAdds + 1 } : d)),
        recentEvents: [
          { id: `ev-${Date.now()}`, label: `Added ${product.name} to cart`, time: nowTimeStr() },
          ...prev.recentEvents.slice(0, 24),
        ],
      };
    });
    showToast(`Added ${product.name} to cart`);
    setCartOpen(true);
  };

  const handleOpenCheckout = () => {
    if (cart.length === 0) return;
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handleCompleteOrder = (submission: CheckoutSubmission) => {
    if (cart.length === 0) return;
    const id = `MM-${Math.floor(100000 + Math.random() * 900000)}`;
    const summary = cart.map((i) => `${i.quantity}× ${i.name} (${i.variantLabel})`).join(', ');
    const order: DemoOrder = {
      id,
      date: todayDateLabel(),
      totalLkr: submission.finalLkr,
      discountLkr: submission.discountLkr > 0 ? submission.discountLkr : undefined,
      redeemCode: submission.redeemCode,
      itemsSummary: summary,
      paymentMethod: submission.paymentMethod,
      buyerName: submission.buyerName,
      buyerEmail: submission.buyerEmail,
      buyerPhone: submission.buyerPhone,
      discordUser: submission.discordUser || undefined,
      note: submission.note || undefined,
      receiptName: submission.receiptName,
      receiptType: submission.receiptType,
      receiptPreviewUrl: submission.receiptPreviewUrl,
      status: 'Pending Verification',
    };
    setOrders((prev) => [order, ...prev]);

    // Save order to shared Firestore database (metadata only; receipt image goes to Discord)
    void createOrderDoc(order).catch(() => {
      showToast('Order saved locally (database unreachable)');
    });

    // Send instant alert + receipt image to Discord channel via server-side webhook
    void sendDiscordOrderAlert({
      orderId: id,
      date: order.date,
      buyerName: submission.buyerName,
      buyerEmail: submission.buyerEmail,
      buyerPhone: submission.buyerPhone,
      discordUser: submission.discordUser || undefined,
      itemsSummary: summary,
      totalLkr: submission.finalLkr,
      discountLkr: submission.discountLkr > 0 ? submission.discountLkr : undefined,
      redeemCode: submission.redeemCode,
      paymentMethod: submission.paymentMethod,
      note: submission.note || undefined,
      receiptName: submission.receiptName,
      receiptType: submission.receiptType,
      receiptPreviewUrl: submission.receiptPreviewUrl,
    });

    const invoiceFields = buildOrderEmailFields(order);
    void sendStoreEmail({
      event: 'order_confirmation',
      to: submission.buyerEmail,
      ...invoiceFields,
    });
    void sendStoreEmail({
      event: 'admin_order_alert',
      ...invoiceFields,
      buyerName: `${submission.buyerName} (${submission.buyerEmail})`,
    });

    if (submission.redeemCode) {
      setRedeemCodes((prev) =>
        prev.map((c) =>
          c.code.toUpperCase() === submission.redeemCode?.toUpperCase()
            ? { ...c, usedCount: c.usedCount + 1 }
            : c,
        ),
      );
    }

    setAnalytics((prev) => {
      const daily = ensureTodayInDaily(prev);
      const todayIso = new Date().toISOString().slice(0, 10);
      return {
        ...prev,
        daily: daily.map((d) =>
          d.date === todayIso
            ? { ...d, orders: d.orders + 1, revenueLkr: d.revenueLkr + submission.finalLkr }
            : d,
        ),
        recentEvents: [
          { id: `ev-${Date.now()}`, label: `Order ${id} (${submission.finalLkr.toLocaleString('en-US')} LKR)`, time: nowTimeStr() },
          ...prev.recentEvents.slice(0, 24),
        ],
      };
    });

    setCart([]);
    setCheckoutOpen(false);
    if (!userEmail) setUserEmail(submission.buyerEmail);
    setRoute('account');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Order ${id} & receipt submitted`);
  };

  // Ticket Actions (Shared between AccountPage & AdminPanel)
  const handleCreateTicket = (
    subject: string,
    orderId: string | undefined,
    message: string,
    emailOverride?: string,
  ) => {
    const email = (emailOverride ?? userEmail ?? orders[0]?.buyerEmail ?? '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address');
      return;
    }
    const ticket: SupportTicket = {
      id: `TK-${Math.floor(1000 + Math.random() * 9000)}`,
      subject,
      orderId,
      buyerEmail: email,
      status: 'Open',
      createdAt: todayDateLabel(),
      updatedAt: nowTimeStr(),
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: 'buyer',
          author: email,
          text: message,
          date: nowTimeStr(),
        },
      ],
    };
    setTickets((prev) => [ticket, ...prev]);
    void createTicketDoc(ticket).catch(() => {
      showToast('Ticket saved locally (database unreachable)');
    });
    void sendDiscordTicketAlert({
      kind: 'created',
      ticketId: ticket.id,
      subject,
      orderId,
      buyerEmail: email,
      message,
    });
    void sendStoreEmail({
      event: 'ticket_created',
      to: email,
      storeName: settings.storeName,
      showPoweredBy,
      ticketId: ticket.id,
      subject,
      message,
    });
    void sendStoreEmail({
      event: 'admin_ticket_alert',
      storeName: settings.storeName,
      showPoweredBy,
      ticketId: ticket.id,
      buyerName: email,
      subject,
      message,
    });
    if (!userEmail) setUserEmail(email);
    showToast(`Ticket ${ticket.id} submitted`);
  };

  const handleBuyerReplyTicket = (ticketId: string, text: string) => {
    const existing = tickets.find((t) => t.id === ticketId);
    const updatedAt = nowTimeStr();
    const author = userEmail ?? existing?.buyerEmail ?? 'Buyer';
    const nextMessages = [
      ...(existing?.messages ?? []),
      {
        id: `m-${Date.now()}`,
        sender: 'buyer' as const,
        author,
        text,
        date: updatedAt,
      },
    ];
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, updatedAt, messages: nextMessages } : t,
      ),
    );
    if (firebaseUser) {
      void updateTicketDoc(ticketId, { messages: nextMessages, updatedAtLabel: updatedAt }).catch(() => {
        showToast('Could not save reply to database — please reconnect Google');
      });
    } else {
      showToast('Reply emailed to staff. Connect Google for live chat sync.');
    }
    void sendDiscordTicketAlert({
      kind: 'buyer_reply',
      ticketId,
      subject: existing?.subject ?? 'Support Ticket',
      orderId: existing?.orderId,
      buyerEmail: existing?.buyerEmail ?? author,
      message: text,
    });
    void sendStoreEmail({
      event: 'buyer_ticket_reply',
      storeName: settings.storeName,
      showPoweredBy,
      ticketId,
      buyerName: existing?.buyerEmail ?? author,
      subject: existing?.subject ?? 'Support Ticket',
      message: text,
    });
    if (firebaseUser) showToast('Reply sent');
  };

  const handleAdminReplyTicket = (ticketId: string, text: string) => {
    const targetTicket = tickets.find((t) => t.id === ticketId);
    const updatedAt = nowTimeStr();
    const nextStatus: TicketStatus | undefined =
      targetTicket?.status === 'Open' ? 'In Progress' : targetTicket?.status;
    const nextMessages = [
      ...(targetTicket?.messages ?? []),
      {
        id: `m-${Date.now()}`,
        sender: 'admin' as const,
        author: userEmail ?? OWNER_ADMIN_EMAIL,
        text,
        date: updatedAt,
      },
    ];
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: t.status === 'Open' ? 'In Progress' : t.status,
              updatedAt,
              messages: nextMessages,
            }
          : t,
      ),
    );
    if (isVerifiedFirebaseAdmin) {
      void updateTicketDoc(ticketId, {
        status: nextStatus,
        messages: nextMessages,
        updatedAtLabel: updatedAt,
      }).catch(() => {
        showToast('Failed to sync ticket reply to database');
      });
    } else {
      showToast('Reply emailed — connect Google to sync live in buyer dashboard');
    }
    if (targetTicket) {
      void sendStoreEmail({
        event: 'ticket_reply',
        to: targetTicket.buyerEmail,
        storeName: settings.storeName,
        showPoweredBy,
        ticketId,
        subject: targetTicket.subject,
        message: text,
      });
    }
    if (isVerifiedFirebaseAdmin) showToast('Admin reply sent & emailed');
  };

  // Maintenance Mode Gate (Admins always bypass)
  if (settings.maintenanceMode && !isAdmin) {
    return (
      <div className="relative min-h-screen bg-b-primary text-t-primary">
        <CircuitBackground />
        <SnowOverlay enabled={settings.snowMode} />
        <GlitchCursor />
        <MaintenanceScreen
          storeName={settings.storeName}
          message={settings.maintenanceMessage}
          eta={settings.maintenanceEta}
          discordUrl={activeDiscordUrl}
          showPoweredBy={showPoweredBy}
          onOpenAdminLogin={() => setLoginOpen(true)}
        />
        <LoginModal
          open={loginOpen}
          onClose={() => setLoginOpen(false)}
          discordUrl={activeDiscordUrl}
          onLoginSuccess={(email) => {
            setUserEmail(email);
            if (isEmailAdmin(email, adminEmails)) {
              setRoute('admin');
              showToast('Admin access granted');
            } else {
              showToast(`Signed in as ${email}`);
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-b-primary text-t-primary">
      <CircuitBackground />
      <SnowOverlay enabled={settings.snowMode} />
      <GlitchCursor />
      {!bootDone && (
        <GlitchBootScreen
          storeName={settings.storeName}
          onComplete={() => setBootDone(true)}
        />
      )}

      <Navbar
        route={route}
        onNavigate={handleNavigate}
        onOpenAbout={() => scrollToSection('about')}
        scheme={scheme}
        onToggleScheme={() => setScheme((s) => (s === 'dark' ? 'light' : 'dark'))}
        activeTheme={settings.theme}
        onSelectTheme={(theme) => setSettings((prev) => ({ ...prev, theme }))}
        currency={currency}
        onChangeCurrency={setCurrency}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenLogin={() => setLoginOpen(true)}
        userEmail={userEmail}
        isAdmin={isAdmin}
        storeName={settings.storeName}
        announcementEnabled={settings.announcementEnabled ?? true}
        announcementBg={settings.announcementBg}
        announcementTextColor={settings.announcementTextColor}
        announcementChristmasMode={settings.announcementChristmasMode}
        announcementBgImage={settings.announcementBgImage}
        announcements={
          settings.announcementText.trim()
            ? [{ id: 'custom-ann', icon: 'bolt', text: settings.announcementText.trim() }]
            : settings.announcements && settings.announcements.length > 0
              ? settings.announcements
              : []
        }
        announcementIntervalSec={3.2}
      />

      {settings.maintenanceMode && isAdmin && (
        <div className="relative z-30 bg-error/90 text-white text-center py-1.5 px-4 font-mono text-[11px] uppercase tracking-wider">
          Maintenance Mode is ACTIVE — Visible only to admins
        </div>
      )}

      <main className="relative z-10 flex-1">
        {route === 'home' && (
          <>
            <HeroSection
              storeName={settings.storeName}
              paymentDetails={settings.paymentDetails}
              onOpenSearch={() => setSearchOpen(true)}
              onShopNow={() => handleNavigate('products')}
              onReadReviews={() => scrollToSection('feedbacks')}
              onCopy={handleCopy}
            />
            <CatalogSection
              entries={filteredEntries}
              specialDeals={specialDeals}
              allCount={liveCatalogEntries.length}
              categories={liveCategories}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
              currency={currency}
              onOpenProduct={handleOpenProduct}
              onOpenBundle={setSelectedBundle}
              onViewAllProducts={() => handleNavigate('products')}
            />
            <HomeSections
              socialLinks={settings.socialLinks}
              productCount={products.length}
              blogPosts={blogPosts}
              onOpenPost={setActivePost}
              onViewAllPosts={() => handleNavigate('blog')}
            />
          </>
        )}

        {route === 'products' && (
          <CatalogSection
            entries={filteredEntries}
            allCount={liveCatalogEntries.length}
            categories={liveCategories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            currency={currency}
            onOpenProduct={handleOpenProduct}
            onOpenBundle={setSelectedBundle}
            standalone
          />
        )}

        {route === 'payment' && (
          <PaymentPage
            paymentDetails={settings.paymentDetails}
            socialLinks={settings.socialLinks}
            onCopy={handleCopy}
          />
        )}

        {route === 'v2ray' && (
          <V2RayPage
            currency={currency}
            discordUrl={activeDiscordUrl}
            v2rayProduct={products.find((p) => p.id === 'v2ray-30d' || p.category === 'v2ray')}
            v2rayConfig={settings.v2rayConfig}
            onOrderPlan={(prod, variantId) => {
              handleAddToCart(prod, variantId);
              setCartOpen(true);
            }}
          />
        )}

        {route === 'vps' && (
          <VpsPage
            currency={currency}
            discordUrl={activeDiscordUrl}
            vpsProduct={products.find((p) => p.id === 'linode-vps-30d' || p.category === 'vps')}
            vpsConfig={settings.vpsConfig}
            onOrderPlan={(prod, variantId) => {
              handleAddToCart(prod, variantId);
              setCartOpen(true);
            }}
          />
        )}
        {route === 'feedback' && <FeedbackPage />}
        {route === 'status' && <StatusPage />}
        {route === 'blog' && <BlogPage blogPosts={blogPosts} onOpenPost={setActivePost} />}
        {route === 'account' && (
          <AccountPage
            userEmail={userEmail}
            isLiveSynced={isLiveSynced}
            orders={orders}
            tickets={tickets}
            socialLinks={settings.socialLinks}
            currency={currency}
            onOpenLogin={() => setLoginOpen(true)}
            onConnectGoogle={() => void handleConnectGoogle()}
            onLogout={() => {
              setUserEmail(null);
              setOrders([]);
              setTickets([]);
              void signOutFirebase().catch(() => {});
              showToast('Signed out');
            }}
            onCreateTicket={handleCreateTicket}
            onReplyTicket={handleBuyerReplyTicket}
            onOpenOrderChat={(order) => {
              setChatRole('buyer');
              setChatOrderId(order.id);
            }}
            onViewInvoice={setInvoiceOrder}
          />
        )}
        {route === 'admin' && isAdmin && (
          <AdminPanel
            currentEmail={userEmail ?? OWNER_ADMIN_EMAIL}
            isLiveSynced={isVerifiedFirebaseAdmin}
            canTogglePoweredBy={canTogglePoweredBy}
            onConnectGoogle={() => void handleConnectGoogle()}
            products={products}
            onSaveProduct={(prod) => {
              const prevProd = products.find((p) => p.id === prod.id);
              setProducts((prev) =>
                prev.some((p) => p.id === prod.id)
                  ? prev.map((p) => (p.id === prod.id ? prod : p))
                  : [prod, ...prev],
              );
              if (isVerifiedFirebaseAdmin) {
                void saveProductDoc(prod).catch(() => {
                  showToast('Failed to save product to database');
                });
              } else {
                showToast('Sign in with Google to save changes publicly');
                return;
              }
              if (prevProd && !prevProd.inStock && prod.inStock) {
                const waiting = restockRequests.filter((r) => r.productId === prod.id);
                if (waiting.length > 0) {
                  for (const req of waiting) {
                    void sendStoreEmail({
                      event: 'order_status',
                      to: req.email,
                      storeName: settings.storeName,
                      showPoweredBy,
                      orderId: prod.name,
                      status: 'RESTOCKED',
                      itemsSummary: prod.name,
                      message: `Good news! ${prod.name} is back in stock at ${settings.storeName}. Order now before it sells out again!`,
                    });
                    void deleteRestockRequestDoc(req.id).catch(() => {});
                  }
                  setRestockRequests((prev) => prev.filter((r) => r.productId !== prod.id));
                  showToast(`Restocked ${prod.name} · Notified ${waiting.length} waiting customer(s)!`);
                  return;
                }
              }
              showToast(`Saved ${prod.name}`);
            }}
            onDeleteProduct={(id) => {
              setProducts((prev) => prev.filter((p) => p.id !== id));
              if (isVerifiedFirebaseAdmin) {
                void deleteProductDoc(id).catch(() => {
                  showToast('Failed to remove product from database');
                });
              }
              showToast('Product removed');
            }}
            blogPosts={blogPosts}
            onSaveBlogPost={(post) => {
              setBlogPosts((prev) =>
                prev.some((p) => p.id === post.id)
                  ? prev.map((p) => (p.id === post.id ? post : p))
                  : [post, ...prev],
              );
              if (isVerifiedFirebaseAdmin) {
                void saveBlogPostDoc(post).catch(() => {
                  showToast('Failed to save post to database');
                });
              } else {
                showToast('Sign in with Google to save updates publicly');
                return;
              }
              showToast(`Saved "${post.title}"`);
            }}
            onDeleteBlogPost={(id) => {
              setBlogPosts((prev) => prev.filter((p) => p.id !== id));
              if (isVerifiedFirebaseAdmin) {
                void deleteBlogPostDoc(id).catch(() => {
                  showToast('Failed to remove post from database');
                });
              }
              showToast('Post removed');
            }}
            orders={orders}
            onUpdateOrderStatus={(orderId: string, status: OrderStatus, adminNote?: string) => {
              const target = orders.find((o) => o.id === orderId);
              setOrders((prev) =>
                prev.map((o) =>
                  o.id === orderId
                    ? { ...o, status, adminNote: adminNote !== undefined ? adminNote : o.adminNote }
                    : o,
                ),
              );
              if (isVerifiedFirebaseAdmin) {
                void updateOrderDoc(orderId, {
                  status,
                  adminNote: adminNote !== undefined ? adminNote : undefined,
                }).catch(() => {
                  showToast('Failed to sync order status');
                });
              }
              if (target) {
                const updatedOrder: DemoOrder = {
                  ...target,
                  status,
                  adminNote: adminNote !== undefined ? adminNote : target.adminNote,
                };
                if (status === 'Completed' && target.status !== 'Completed') {
                  void sendStoreEmail({
                    event: 'order_completed',
                    to: target.buyerEmail,
                    ...buildOrderEmailFields(updatedOrder),
                    note: updatedOrder.adminNote,
                  });
                } else {
                  void sendStoreEmail({
                    event: 'order_status',
                    to: target.buyerEmail,
                    storeName: settings.storeName,
                    showPoweredBy,
                    orderId,
                    buyerName: target.buyerName,
                    status,
                    note: updatedOrder.adminNote,
                  });
                }
              }
              showToast(`${orderId} → ${status}`);
            }}
            onDeleteOrder={(id) => {
              setOrders((prev) => prev.filter((o) => o.id !== id));
              if (chatOrderId === id) setChatOrderId(null);
              if (isVerifiedFirebaseAdmin) {
                void deleteOrderDoc(id).catch(() => {
                  showToast('Failed to delete order from database');
                });
              }
              showToast('Order deleted');
            }}
            onOpenOrderChat={(order) => {
              setChatRole('admin');
              setChatOrderId(order.id);
            }}
            onViewInvoice={setInvoiceOrder}
            onResendInvoice={handleResendInvoice}
            onSendExpiryReminder={handleSendExpiryReminder}
            remindedOrderIds={remindedOrderIds}
            tickets={tickets}
            onUpdateTicketStatus={(ticketId: string, status: TicketStatus) => {
              const updatedAt = nowTimeStr();
              setTickets((prev) =>
                prev.map((t) => (t.id === ticketId ? { ...t, status, updatedAt } : t)),
              );
              if (isVerifiedFirebaseAdmin) {
                void updateTicketDoc(ticketId, { status, updatedAtLabel: updatedAt }).catch(() => {
                  showToast('Failed to sync ticket status');
                });
              }
              showToast(`Ticket ${ticketId} → ${status}`);
            }}
            onAdminReplyTicket={handleAdminReplyTicket}
            onDeleteTicket={(id) => {
              setTickets((prev) => prev.filter((t) => t.id !== id));
              if (isVerifiedFirebaseAdmin) {
                void deleteTicketDoc(id).catch(() => {
                  showToast('Failed to delete ticket from database');
                });
              }
              showToast('Ticket deleted');
            }}
            redeemCodes={redeemCodes}
            onAddRedeemCode={(code) => {
              setRedeemCodes((prev) => [code, ...prev]);
              if (isVerifiedFirebaseAdmin) {
                void saveRedeemCodeDoc(code).catch(() => {
                  showToast('Failed to save redeem code');
                });
              }
              showToast(`Created code ${code.code}`);
            }}
            onToggleRedeemCode={(id) => {
              const target = redeemCodes.find((c) => c.id === id);
              const updated = target ? { ...target, active: !target.active } : null;
              setRedeemCodes((prev) =>
                prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)),
              );
              if (isVerifiedFirebaseAdmin && updated) {
                void saveRedeemCodeDoc(updated).catch(() => {
                  showToast('Failed to update redeem code');
                });
              }
            }}
            onDeleteRedeemCode={(id) => {
              setRedeemCodes((prev) => prev.filter((c) => c.id !== id));
              if (isVerifiedFirebaseAdmin) {
                void deleteRedeemCodeDoc(id).catch(() => {
                  showToast('Failed to delete redeem code');
                });
              }
              showToast('Redeem code deleted');
            }}
            adminEmails={adminEmails}
            onAddAdminEmail={(email) => {
              if (adminEmails.some((e) => e.toLowerCase() === email.toLowerCase())) {
                showToast('Email is already an admin');
                return;
              }
              setAdminEmails((prev) => [...prev, email.toLowerCase()]);
              if (isVerifiedFirebaseAdmin) {
                void addAdminDoc(email).catch(() => {
                  showToast('Failed to save admin to database');
                });
              }
              showToast(`Added admin ${email}`);
            }}
            onRemoveAdminEmail={(email) => {
              if (BOOTSTRAP_ADMIN_EMAILS.some((e) => e.toLowerCase() === email.toLowerCase())) {
                showToast('Owner admin cannot be removed');
                return;
              }
              setAdminEmails((prev) => prev.filter((e) => e.toLowerCase() !== email.toLowerCase()));
              if (isVerifiedFirebaseAdmin) {
                void deleteAdminDoc(email).catch(() => {
                  showToast('Failed to remove admin from database');
                });
              }
              showToast(`Removed admin ${email}`);
            }}
            settings={settings}
            onUpdateSettings={(patch) => {
              if ('showPoweredBy' in patch && !canTogglePoweredBy) {
                showToast(`Only ${POWERED_BY_OWNER_EMAIL} can toggle Powered by Navidhu`);
                return;
              }
              setSettings((prev) => {
                const next = { ...prev, ...patch };
                if (isVerifiedFirebaseAdmin) {
                  void saveStoreConfig(next, canTogglePoweredBy).catch(() => {
                    showToast('Failed to save settings publicly');
                  });
                } else {
                  showToast('Sign in with Google for public live sync');
                }
                return next;
              });
            }}
            analytics={analytics}
            onCopy={handleCopy}
            onExit={() => handleNavigate('home')}
            onNotify={showToast}
          />
        )}
        {(route === 'terms' || route === 'privacy' || route === 'refund') && (
          <LegalPage type={route} paymentDetails={settings.paymentDetails} />
        )}
      </main>

      <Footer
        storeName={settings.storeName}
        socialLinks={settings.socialLinks}
        showPoweredBy={showPoweredBy}
        onNavigate={handleNavigate}
      />

      <CookieConsentBanner storeName={settings.storeName} onNavigate={handleNavigate} />

      {/* Modals & Cart Drawer */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        allProducts={products}
        categories={liveCategories}
        currency={currency}
        onSelectProduct={(p) => {
          setActiveCategory(p.category);
          setSearchQuery('');
          if (route !== 'products') {
            setRoute('products');
          }
          handleOpenProduct(p);
        }}
        onSelectCategory={(catId) => {
          setActiveCategory(catId);
          setSearchQuery('');
          handleNavigate('products');
        }}
        onApplyQuery={(q) => {
          setSearchQuery(q);
          setActiveCategory('all');
          if (route !== 'products' && route !== 'home') {
            setRoute('products');
          }
          window.setTimeout(() => scrollToSection('products'), 60);
        }}
      />

      <BundleModal
        bundle={selectedBundle}
        allProducts={products}
        onClose={() => setSelectedBundle(null)}
        currency={currency}
        onSelectProduct={handleOpenProduct}
      />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        currency={currency}
        discordUrl={activeDiscordUrl}
        defaultEmail={userEmail}
        onAddToCart={handleAddToCart}
        onRequestRestock={(prod, email, discordUser) => {
          const req: RestockRequest = {
            id: `rs-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`,
            productId: prod.id,
            productName: prod.name,
            email: email.trim().toLowerCase(),
            discordUser,
            createdAt: todayDateLabel(),
          };
          setRestockRequests((prev) => [req, ...prev]);
          void createRestockRequestDoc(req).catch(() => {});
          void sendDiscordTicketAlert({
            kind: 'created',
            ticketId: req.id.toUpperCase(),
            subject: `Restock Notify Request: ${prod.name}`,
            buyerEmail: req.email,
            message: `Customer wants to be notified when "${prod.name}" is back in stock.${discordUser ? ` Discord: ${discordUser}` : ''}`,
          });
          showToast(`Added to restock waitlist for ${prod.name}`);
        }}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        currency={currency}
        onUpdateQty={(key, delta) => setCart((prev) => updateCartQuantity(prev, key, delta))}
        onRemove={(key) => setCart((prev) => prev.filter((i) => i.key !== key))}
        onClear={() => setCart([])}
        onCheckout={handleOpenCheckout}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={cart}
        currency={currency}
        defaultEmail={userEmail}
        paymentDetails={settings.paymentDetails}
        redeemCodes={redeemCodes}
        discordUrl={activeDiscordUrl}
        onCopy={handleCopy}
        onCompleteOrder={handleCompleteOrder}
      />

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        discordUrl={activeDiscordUrl}
        onLoginSuccess={(email) => {
          setUserEmail(email);
          showToast(
            isEmailAdmin(email, adminEmails)
              ? `Signed in as Admin (${email})`
              : `Signed in as ${email}`,
          );
        }}
      />

      <BlogPostModal post={activePost} onClose={() => setActivePost(null)} />

      <OrderChatDrawer
        order={activeChatOrder}
        role={chatRole}
        currency={currency}
        onClose={() => setChatOrderId(null)}
        onSendMessage={handleSendOrderMessage}
        onSendDelivery={handleSendOrderDelivery}
        onUpdateStatus={(orderId, status) => {
          const target = orders.find((o) => o.id === orderId);
          setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
          if (isVerifiedFirebaseAdmin) {
            void updateOrderDoc(orderId, { status }).catch(() => {
              showToast('Failed to sync order status');
            });
          }
          if (target) {
            const updatedOrder: DemoOrder = { ...target, status };
            if (status === 'Completed' && target.status !== 'Completed') {
              void sendStoreEmail({
                event: 'order_completed',
                to: target.buyerEmail,
                ...buildOrderEmailFields(updatedOrder),
                note: target.adminNote,
              });
            } else {
              void sendStoreEmail({
                event: 'order_status',
                to: target.buyerEmail,
                storeName: settings.storeName,
                showPoweredBy,
                orderId,
                buyerName: target.buyerName,
                status,
                note: target.adminNote,
              });
            }
          }
          showToast(`${orderId} → ${status}`);
        }}
        onCopy={handleCopy}
      />

      <InvoiceModal
        order={invoiceOrder}
        storeName={settings.storeName}
        currency={currency}
        showPoweredBy={showPoweredBy}
        onClose={() => setInvoiceOrder(null)}
      />

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 end-5 z-50 chamfer chamfer-accent shadow-2xl pointer-events-none"
        >
          <div className="px-4 py-2.5 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-t-primary">
            <Check className="size-3.5 text-accent-text" />
            <span>{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}

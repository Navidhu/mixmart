import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BellRing,
  CalendarClock,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  KeyRound,
  Landmark,
  Link2,
  Mail,
  MessageSquare,
  Package,
  Palette,
  Plus,
  Receipt,
  Search,
  Send,
  Settings,
  Shield,
  Smartphone,
  Snowflake,
  Tag,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  ALL_PRODUCTS,
  BLOG_POSTS,
  BOOTSTRAP_ADMIN_EMAILS,
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_STORE_CATEGORIES,
  DEFAULT_V2RAY_NETWORKS,
  DEFAULT_VPS_LOCATIONS,
  formatPaymentMethodLabel,
  OWNER_ADMIN_EMAIL,
  POWERED_BY_OWNER_EMAIL,
  THEME_PRESETS,
  V2RAY_DEFAULT_PRODUCT,
  VPS_DEFAULT_PRODUCT,
  type AdminRole,
  type AdminSettings,
  type AnalyticsState,
  type AnnouncementItem,
  type BlogPost,
  type CategoryId,
  type OrderStatus,
  type Product,
  type RedeemCode,
  type SocialLinkItem,
  type SupportTicket,
  type ThemeId,
  type TicketStatus,
  type V2RayNetworkItem,
  type VpsLocationItem,
} from '../data/storeData';
import type { DemoOrder } from './SubPages';
import { computeAnalyticsSummary, exportOrdersCsv } from '../utils/admin';
import { fetchEmailConfigured } from '../utils/emailClient';
import { formatMoney } from '../utils/store';
import { getSubscriptionInfo } from '../utils/subscription';
import { GlitchButton, SocialGlyph } from './GlitchUI';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'tickets'
  | 'products'
  | 'v2ray'
  | 'vps'
  | 'blog'
  | 'redeem'
  | 'admins'
  | 'settings';

interface AdminPanelProps {
  currentEmail: string;
  isLiveSynced: boolean;
  canTogglePoweredBy: boolean;
  onConnectGoogle: () => void;
  products: Product[];
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  blogPosts: BlogPost[];
  onSaveBlogPost: (post: BlogPost) => void;
  onDeleteBlogPost: (postId: string) => void;
  orders: DemoOrder[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, adminNote?: string) => void;
  onDeleteOrder: (orderId: string) => void;
  onOpenOrderChat: (order: DemoOrder) => void;
  onViewInvoice: (order: DemoOrder) => void;
  onResendInvoice: (order: DemoOrder) => void;
  onSendExpiryReminder: (order: DemoOrder) => void;
  remindedOrderIds: Record<string, string>;
  tickets: SupportTicket[];
  onUpdateTicketStatus: (ticketId: string, status: TicketStatus) => void;
  onAdminReplyTicket: (ticketId: string, text: string) => void;
  onDeleteTicket: (ticketId: string) => void;
  redeemCodes: RedeemCode[];
  onAddRedeemCode: (code: RedeemCode) => void;
  onToggleRedeemCode: (id: string) => void;
  onDeleteRedeemCode: (id: string) => void;
  adminEmails: string[];
  onAddAdminEmail: (email: string) => void;
  onRemoveAdminEmail: (email: string) => void;
  settings: AdminSettings;
  onUpdateSettings: (patch: Partial<AdminSettings>) => void;
  analytics: AnalyticsState;
  onCopy: (text: string, label: string) => void;
  onExit: () => void;
  onNotify: (msg: string) => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending Verification',
  'Verified',
  'Completed',
  'Rejected',
];

const TICKET_STATUSES: TicketStatus[] = ['Open', 'In Progress', 'Resolved'];

const SOCIAL_KEYS: SocialLinkItem['key'][] = [
  'discord',
  'whatsapp',
  'tiktok',
  'instagram',
  'youtube',
  'telegram',
  'facebook',
  'x',
  'globe',
  'google',
  'map',
  'mail',
];

function downloadCsvFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function AdminPanel({
  currentEmail,
  isLiveSynced,
  canTogglePoweredBy,
  onConnectGoogle,
  products,
  onSaveProduct,
  onDeleteProduct,
  blogPosts,
  onSaveBlogPost,
  onDeleteBlogPost,
  orders,
  onUpdateOrderStatus,
  onDeleteOrder,
  onOpenOrderChat,
  onViewInvoice,
  onResendInvoice,
  onSendExpiryReminder,
  remindedOrderIds,
  tickets,
  onUpdateTicketStatus,
  onAdminReplyTicket,
  onDeleteTicket,
  redeemCodes,
  onAddRedeemCode,
  onToggleRedeemCode,
  onDeleteRedeemCode,
  adminEmails,
  onAddAdminEmail,
  onRemoveAdminEmail,
  settings,
  onUpdateSettings,
  analytics,
  onCopy,
  onExit,
  onNotify,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('overview');

  // Orders filters & lightbox
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [orderNoteDrafts, setOrderNoteDrafts] = useState<Record<string, string>>({});
  const [receiptPreview, setReceiptPreview] = useState<DemoOrder | null>(null);

  // Tickets filters & replies
  const [ticketFilter, setTicketFilter] = useState<'ALL' | TicketStatus>('ALL');
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});

  // Products editor
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodFormOpen, setProdFormOpen] = useState(false);
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<Exclude<CategoryId, 'all'>>('discord');
  const [pPrice, setPPrice] = useState('1000');
  const [pPriceMax, setPPriceMax] = useState('');
  const [pImage, setPImage] = useState('');
  const [pImageFit, setPImageFit] = useState<'cover' | 'contain'>('cover');
  const [pBadge, setPBadge] = useState<string>('');
  const [pSummary, setPSummary] = useState('');
  const [pInStock, setPInStock] = useState(true);
  const [pVariantsText, setPVariantsText] = useState('');

  // Redeem code form
  const [rcCode, setRcCode] = useState('');
  const [rcType, setRcType] = useState<'percent' | 'fixed'>('percent');
  const [rcValue, setRcValue] = useState('10');
  const [rcMaxUses, setRcMaxUses] = useState('50');
  const [rcExpiry, setRcExpiry] = useState('');

  // Admin email form
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<Exclude<AdminRole, 'owner'>>('staff');
  const [emailSuggestOpen, setEmailSuggestOpen] = useState(false);

  const currentRole: AdminRole = useMemo(() => {
    const lower = currentEmail.trim().toLowerCase();
    if (lower === OWNER_ADMIN_EMAIL.toLowerCase()) return 'owner';
    return settings.adminRoles?.[lower] ?? 'admin';
  }, [currentEmail, settings.adminRoles]);

  const allowedTabs = useMemo<AdminTab[]>(() => {
    if (currentRole === 'owner' || currentRole === 'co-owner') {
      return ['overview', 'orders', 'tickets', 'products', 'v2ray', 'vps', 'blog', 'redeem', 'admins', 'settings'];
    }
    if (currentRole === 'admin') {
      return ['overview', 'orders', 'tickets', 'products', 'v2ray', 'vps', 'blog', 'redeem'];
    }
    return ['orders', 'tickets'];
  }, [currentRole]);

  useEffect(() => {
    if (!allowedTabs.includes(tab)) {
      setTab(allowedTabs[0]);
    }
  }, [allowedTabs, tab]);

  const emailSuggestions = useMemo(() => {
    const q = newAdminEmail.trim().toLowerCase();
    const existing = new Set(adminEmails.map((e) => e.trim().toLowerCase()));
    const pool = new Set<string>();
    for (const o of orders) {
      if (o.buyerEmail) pool.add(o.buyerEmail.trim().toLowerCase());
    }
    for (const t of tickets) {
      if (t.buyerEmail) pool.add(t.buyerEmail.trim().toLowerCase());
    }
    if (q && !q.includes('@') && /^[a-z0-9._-]+$/i.test(q)) {
      pool.add(`${q}@gmail.com`);
    }
    return Array.from(pool)
      .filter((em) => !existing.has(em) && (!q || em.includes(q)))
      .slice(0, 6);
  }, [newAdminEmail, adminEmails, orders, tickets]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newPayName, setNewPayName] = useState('');
  const [newPayDetails, setNewPayDetails] = useState('');
  const [newPayNote, setNewPayNote] = useState('');
  const [newV2NetName, setNewV2NetName] = useState('');
  const [newV2NetTag, setNewV2NetTag] = useState('Mobile');
  const [newVpsLocFlag, setNewVpsLocFlag] = useState('🇯🇵');
  const [newVpsLocName, setNewVpsLocName] = useState('');

  const activeV2Networks: V2RayNetworkItem[] =
    settings.v2rayConfig?.networks && settings.v2rayConfig.networks.length > 0
      ? settings.v2rayConfig.networks
      : DEFAULT_V2RAY_NETWORKS;

  const activeVpsLocations: VpsLocationItem[] =
    settings.vpsConfig?.locations && settings.vpsConfig.locations.length > 0
      ? settings.vpsConfig.locations
      : DEFAULT_VPS_LOCATIONS;

  const liveV2Product =
    products.find((p) => p.id === 'v2ray-30d' || p.category === 'v2ray') ?? V2RAY_DEFAULT_PRODUCT;
  const [v2PlansDraft, setV2PlansDraft] = useState(liveV2Product.variants);

  useEffect(() => {
    setV2PlansDraft(liveV2Product.variants);
  }, [liveV2Product]);

  const liveVpsProduct =
    products.find((p) => p.id === 'linode-vps-30d' || p.category === 'vps') ?? VPS_DEFAULT_PRODUCT;
  const [vpsPlansDraft, setVpsPlansDraft] = useState(liveVpsProduct.variants);

  useEffect(() => {
    setVpsPlansDraft(liveVpsProduct.variants);
  }, [liveVpsProduct]);

  const activeCategories =
    settings.categories && settings.categories.length > 0
      ? settings.categories
      : DEFAULT_STORE_CATEGORIES;

  const activeAnnouncements =
    settings.announcements && settings.announcements.length > 0
      ? settings.announcements
      : DEFAULT_ANNOUNCEMENTS;

  const isCustomAnnColors = Boolean(settings.announcementBg || settings.announcementTextColor);

  // Blog / News editor
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [blogFormOpen, setBlogFormOpen] = useState(false);
  const [bTitle, setBTitle] = useState('');
  const [bDate, setBDate] = useState('');
  const [bReadTime, setBReadTime] = useState('2 min read');
  const [bImage, setBImage] = useState('');
  const [bExcerpt, setBExcerpt] = useState('');
  const [bContentText, setBContentText] = useState('');
  const blogImageInputRef = React.useRef<HTMLInputElement | null>(null);
  const productImageInputRef = React.useRef<HTMLInputElement | null>(null);

  const compressAndLoadImage = (file: File | null, onLoaded: (url: string) => void) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Please choose an image file (PNG, JPG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) return;
      const img = new Image();
      img.onload = () => {
        const maxWidth = 840;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          onLoaded(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        if (compressed.length > 240000) {
          onNotify('Image is still too large after compression. Try a smaller file or image URL.');
          return;
        }
        onLoaded(compressed);
        onNotify(`Loaded image: ${file.name}`);
      };
      img.onerror = () => {
        onNotify('Could not read that image file.');
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleBlogImageUpload = (file: File | null) => {
    compressAndLoadImage(file, setBImage);
  };

  const handleProductImageUpload = (file: File | null) => {
    compressAndLoadImage(file, setPImage);
  };

  const openNewBlogForm = () => {
    setEditingPost(null);
    setBTitle('');
    setBDate(
      new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    );
    setBReadTime('2 min read');
    setBImage('/assets/aistudio/Gemini_Generated_Image-4_815d6d91.jpeg');
    setBExcerpt('');
    setBContentText('');
    setBlogFormOpen(true);
  };

  const openEditBlogForm = (post: BlogPost) => {
    setEditingPost(post);
    setBTitle(post.title);
    setBDate(post.date);
    setBReadTime(post.readTime);
    setBImage(post.image);
    setBExcerpt(post.excerpt);
    setBContentText(post.content.join('\n\n'));
    setBlogFormOpen(true);
  };

  const handleSaveBlogForm = (e: React.FormEvent) => {
    e.preventDefault();
    const title = bTitle.trim();
    if (!title) {
      onNotify('Enter a post title.');
      return;
    }
    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 60);
    const id = editingPost?.id ?? `post-${slugBase || 'news'}-${Date.now().toString(36)}`;
    const content = bContentText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    onSaveBlogPost({
      id,
      slug: editingPost?.slug ?? (slugBase || id),
      title,
      date: bDate.trim() || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      readTime: bReadTime.trim() || '2 min read',
      image: bImage.trim() || '/assets/aistudio/Gemini_Generated_Image-4_815d6d91.jpeg',
      excerpt: bExcerpt.trim(),
      content: content.length > 0 ? content : [bExcerpt.trim() || title],
    });
    setBlogFormOpen(false);
    setEditingPost(null);
  };

  // Social link form
  const [slName, setSlName] = useState('');
  const [slKey, setSlKey] = useState<SocialLinkItem['key']>('globe');
  const [slHref, setSlHref] = useState('');

  // Server email readiness indicator (read-only, never exposes credentials)
  const [emailConfigured, setEmailConfigured] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    fetchEmailConfigured().then((ok) => {
      if (active) setEmailConfigured(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(
    () => computeAnalyticsSummary(orders, tickets, analytics, products),
    [orders, tickets, analytics, products],
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'ALL' && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      return `${o.id} ${o.buyerName} ${o.buyerEmail} ${o.buyerPhone} ${o.itemsSummary} ${o.discordUser ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => ticketFilter === 'ALL' || t.status === ticketFilter);
  }, [tickets, ticketFilter]);

  const expiringOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.status !== 'Verified' && o.status !== 'Completed') return false;
      const info = getSubscriptionInfo(o.date, o.itemsSummary);
      return info?.status === 'expiring_soon';
    });
  }, [orders]);

  const openNewProductForm = () => {
    setEditingProduct(null);
    setPName('');
    setPCategory('capes');
    setPPrice('500');
    setPPriceMax('');
    setPImage('/images/mixmart/minecraft-premium.jpg');
    setPImageFit('cover');
    setPBadge('New');
    setPSummary('');
    setPInStock(true);
    setPVariantsText('Standard | 500');
    setProdFormOpen(true);
  };

  const openEditProductForm = (p: Product) => {
    setEditingProduct(p);
    setPName(p.name);
    setPCategory(p.category);
    setPPrice(String(p.priceLkr));
    setPPriceMax(p.priceMaxLkr ? String(p.priceMaxLkr) : '');
    setPImage(p.image);
    setPImageFit(p.imageFit ?? 'cover');
    setPBadge(p.badge ?? '');
    setPSummary(p.summary);
    setPInStock(p.inStock);
    setPVariantsText(
      p.variants
        .map((v) => `${v.label} | ${v.priceLkr}${v.warranty ? ` | ${v.warranty}` : ''}`)
        .join('\n'),
    );
    setProdFormOpen(true);
  };

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Math.max(0, Number(pPrice) || 0);
    const maxNum = pPriceMax.trim() ? Math.max(priceNum, Number(pPriceMax) || priceNum) : undefined;
    const parsedVariants = pVariantsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, i) => {
        const parts = line.split('|').map((s) => s.trim());
        return {
          id: `${editingProduct?.id ?? 'prod'}-v${i + 1}`,
          label: parts[0] || `Option ${i + 1}`,
          priceLkr: Math.max(0, Number(parts[1]) || priceNum),
          warranty: parts[2] || undefined,
          stock: null,
        };
      });

    const variants =
      parsedVariants.length > 0
        ? parsedVariants
        : [{ id: `v-1-${Date.now()}`, label: pName.trim(), priceLkr: priceNum, stock: null }];

    const slug = pName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const product: Product = {
      id: editingProduct?.id ?? `custom-${Date.now()}`,
      slug: slug || `item-${Date.now()}`,
      name: pName.trim(),
      category: pCategory,
      image: pImage.trim() || '/images/mixmart/minecraft-premium.jpg',
      imageFit: pImageFit,
      imageBg: editingProduct?.imageBg,
      badge: (pBadge || undefined) as Product['badge'],
      inStock: pInStock,
      stockCount: editingProduct?.stockCount ?? null,
      priceLkr: priceNum,
      priceMaxLkr: maxNum,
      summary: pSummary.trim() || `${pName.trim()} available on MixMart.`,
      description: editingProduct?.description?.length
        ? editingProduct.description
        : [pSummary.trim() || `${pName.trim()} — fast verification via Bank Transfer or Ez Cash.`],
      features: editingProduct?.features?.length
        ? editingProduct.features
        : ['Local LKR payment', 'Receipt upload verification', 'Discord ticket support'],
      variants,
      bundleId: editingProduct?.bundleId ?? (pCategory === 'capes' ? 'minecraft-capes' : undefined),
    };

    onSaveProduct(product);
    setProdFormOpen(false);
    setEditingProduct(null);
  };

  const handleAddCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = rcCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!cleaned) {
      onNotify('Enter a valid code (letters & numbers)');
      return;
    }
    if (redeemCodes.some((c) => c.code.toUpperCase() === cleaned)) {
      onNotify('Redeem code already exists');
      return;
    }
    onAddRedeemCode({
      id: `rc-${Date.now()}`,
      code: cleaned,
      type: rcType,
      value: Math.max(1, Number(rcValue) || 1),
      maxUses: Math.max(0, Number(rcMaxUses) || 0),
      usedCount: 0,
      expiresAt: rcExpiry || undefined,
      active: true,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
    });
    setRcCode('');
    setRcExpiry('');
  };

  const handleAddSocial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slName.trim() || !slHref.trim()) return;
    const item: SocialLinkItem = {
      id: `sl-${Date.now()}`,
      name: slName.trim(),
      key: slKey,
      href: slHref.trim(),
      enabled: true,
    };
    onUpdateSettings({ socialLinks: [...settings.socialLinks, item] });
    setSlName('');
    setSlHref('');
    onNotify(`Added ${item.name} link`);
  };

  const TABS: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = (
    [
      { id: 'overview', label: 'Analytics', icon: <BarChart3 className="size-4" /> },
      { id: 'orders', label: 'Orders', icon: <Package className="size-4" />, badge: summary.pendingOrders || undefined },
      { id: 'tickets', label: 'Tickets', icon: <MessageSquare className="size-4" />, badge: summary.openTickets || undefined },
      { id: 'products', label: 'Products', icon: <Tag className="size-4" />, badge: products.length },
      { id: 'v2ray', label: 'V2Ray', icon: <Shield className="size-4" /> },
      { id: 'vps', label: 'VPS', icon: <Package className="size-4" /> },
      { id: 'blog', label: 'News / Blog', icon: <FileText className="size-4" />, badge: blogPosts.length },
      { id: 'redeem', label: 'Redeem Codes', icon: <TrendingUp className="size-4" /> },
      { id: 'admins', label: 'Admins', icon: <Users className="size-4" /> },
      { id: 'settings', label: 'Settings & Themes', icon: <Settings className="size-4" /> },
    ] as { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[]
  ).filter((t) => allowedTabs.includes(t.id));

  // Analytics Chart Scaling
  const maxDailyActivity = Math.max(
    1,
    ...analytics.daily.map((d) => Math.max(d.visits, d.productViews, d.cartAdds, d.orders * 4)),
  );
  const hasPayOrders = summary.bankOrders + summary.ezCashOrders > 0;
  const totalPayOrders = Math.max(1, summary.bankOrders + summary.ezCashOrders);
  const bankSharePct = hasPayOrders ? Math.round((summary.bankOrders / totalPayOrders) * 100) : 0;
  const ezSharePct = hasPayOrders ? 100 - bankSharePct : 0;

  return (
    <section className="relative z-10 container mx-auto px-4 lg:px-8 py-10 lg:py-14">
      {/* Admin Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-border">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-accent-text mb-1.5">
            <Shield className="size-3.5" />
            <span>{settings.storeName} Admin Control Center</span>
          </p>
          <h1 className="font-mono text-2xl sm:text-3xl font-bold uppercase text-t-primary">
            Dashboard
          </h1>
          <p className="text-xs font-mono text-t-muted mt-1">
            Signed in as <strong className="text-t-primary">{currentEmail}</strong>
            <span className="ms-2 px-1.5 py-0.5 bg-accent-500/15 text-accent-text corner-xs text-[10px] uppercase">
              {currentRole}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {(currentRole === 'owner' || currentRole === 'co-owner') && (
            <>
              <button
                type="button"
                onClick={() => onUpdateSettings({ snowMode: !settings.snowMode })}
                className={`px-3.5 py-2 corner-xs border font-mono text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  settings.snowMode
                    ? 'border-accent-500 bg-accent-500/15 text-accent-text'
                    : 'border-border bg-b-secondary text-t-muted hover:text-t-primary'
                }`}
              >
                <Snowflake className="size-3.5" />
                <span>Snow: {settings.snowMode ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ maintenanceMode: !settings.maintenanceMode })}
                className={`px-3.5 py-2 corner-xs border font-mono text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  settings.maintenanceMode
                    ? 'border-error bg-error/15 text-error'
                    : 'border-border bg-b-secondary text-t-muted hover:text-t-primary'
                }`}
              >
                <Wrench className="size-3.5" />
                <span>Maintenance: {settings.maintenanceMode ? 'ON' : 'OFF'}</span>
              </button>
            </>
          )}

          <GlitchButton variant="secondary" size="sm" onClick={onExit}>
            View Store
          </GlitchButton>
        </div>
      </div>

      {!isLiveSynced && (
        <div className="mb-6 p-4 corner-xs border border-yellow-500/50 bg-yellow-500/10 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-t-primary">
            <strong className="font-mono uppercase text-yellow-400 me-1.5">Google Sync Required:</strong>
            Connect your admin Google account to receive live orders, tickets, and send real-time replies to buyers.
          </div>
          <GlitchButton variant="primary" size="sm" onClick={onConnectGoogle}>
            Connect Google
          </GlitchButton>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-7">
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 corner-xs border font-mono text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors ${
                active
                  ? 'border-accent-500 bg-accent-500 text-t-accent'
                  : 'border-border bg-b-secondary text-t-muted hover:text-t-primary hover:border-accent-500/50'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {typeof item.badge === 'number' && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] rounded-xs tabular-nums ${
                    active ? 'bg-black/20 text-t-accent' : 'bg-b-tertiary text-accent-text'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: ANALYTICS ==================== */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Revenue', value: formatMoney(summary.totalRevenueLkr, 'lkr'), sub: `${summary.completedOrders} verified/done` },
              { label: 'Total Orders', value: String(summary.totalOrders), sub: `${summary.pendingOrders} pending check` },
              { label: 'Store Visits', value: String(analytics.totalVisits), sub: `${summary.conversionRatePct}% conversion` },
              { label: 'Avg Order Value', value: formatMoney(summary.avgOrderValueLkr, 'lkr'), sub: `${summary.openTickets} open tickets` },
            ].map((kpi) => (
              <div key={kpi.label} className="chamfer">
                <div className="p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-t-muted mb-2">
                    {kpi.label}
                  </p>
                  <p className="font-mono text-xl sm:text-2xl font-bold text-t-primary tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="text-[11px] font-mono text-accent-text mt-1">{kpi.sub}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* 7-Day Activity Bar Chart (Real SVG) */}
            <div className="lg:col-span-8 chamfer">
              <div className="p-6">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
                      7-Day Store Activity
                    </h2>
                    <p className="text-xs text-t-muted">Live tracked visits, views, cart adds &amp; orders</p>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] font-mono uppercase text-t-muted">
                    <span className="inline-flex items-center gap-1">
                      <span className="size-2 bg-accent-500 inline-block" /> Visits
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="size-2 bg-sky-400 inline-block" /> Views
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-x-auto">
                  <svg viewBox="0 0 640 200" className="w-full min-w-[420px] h-48" role="img" aria-label="7-day activity chart">
                    {[0.25, 0.5, 0.75, 1].map((g) => (
                      <line
                        key={g}
                        x1="28"
                        y1={165 - g * 135}
                        x2="625"
                        y2={165 - g * 135}
                        stroke="rgba(255,255,255,0.08)"
                        strokeDasharray="4 4"
                      />
                    ))}
                    {analytics.daily.map((day, idx) => {
                      const xBase = 48 + idx * 82;
                      const visitH = Math.max(4, Math.round((day.visits / maxDailyActivity) * 135));
                      const viewH = Math.max(4, Math.round((day.productViews / maxDailyActivity) * 135));
                      return (
                        <g key={day.date}>
                          <rect
                            x={xBase}
                            y={165 - visitH}
                            width="22"
                            height={visitH}
                            rx="2"
                            fill="rgb(var(--cl-accent))"
                            opacity="0.9"
                          />
                          <rect
                            x={xBase + 26}
                            y={165 - viewH}
                            width="22"
                            height={viewH}
                            rx="2"
                            fill="#38bdf8"
                            opacity="0.8"
                          />
                          <text
                            x={xBase + 24}
                            y="186"
                            textAnchor="middle"
                            fill="currentColor"
                            className="fill-t-muted text-[10px] font-mono"
                          >
                            {day.date.slice(5)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </div>

            {/* Payment Split & Funnel */}
            <div className="lg:col-span-4 space-y-6">
              <div className="chamfer p-6">
                <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary mb-4">
                  Payment Split
                </h2>
                <div className="w-full h-3 bg-b-tertiary rounded-xs overflow-hidden flex mb-3">
                  <div className="bg-accent-500 h-full" style={{ width: `${bankSharePct}%` }} />
                  <div className="bg-sky-400 h-full" style={{ width: `${ezSharePct}%` }} />
                </div>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-t-muted">
                      <Landmark className="size-3.5 text-accent-text" /> People&apos;s Bank ({summary.bankOrders})
                    </span>
                    <span className="text-t-primary font-bold">{formatMoney(summary.bankRevenueLkr, 'lkr')}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-t-muted">
                      <Smartphone className="size-3.5 text-sky-400" /> Ez Cash ({summary.ezCashOrders})
                    </span>
                    <span className="text-t-primary font-bold">{formatMoney(summary.ezCashRevenueLkr, 'lkr')}</span>
                  </div>
                </div>
              </div>

              <div className="chamfer p-6">
                <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary mb-3">
                  Conversion Funnel
                </h2>
                <ul className="space-y-2.5 text-xs font-mono">
                  {[
                    { label: 'Visits', val: analytics.totalVisits, max: Math.max(1, analytics.totalVisits) },
                    { label: 'Product Views', val: analytics.totalProductViews, max: Math.max(1, analytics.totalVisits, analytics.totalProductViews) },
                    { label: 'Cart Adds', val: analytics.totalCartAdds, max: Math.max(1, analytics.totalVisits, analytics.totalCartAdds) },
                    { label: 'Orders', val: orders.length, max: Math.max(1, analytics.totalVisits, orders.length) },
                  ].map((step) => (
                    <li key={step.label}>
                      <div className="flex justify-between mb-1">
                        <span className="text-t-muted">{step.label}</span>
                        <span className="text-t-primary font-bold tabular-nums">{step.val}</span>
                      </div>
                      <div className="h-2 bg-b-tertiary rounded-xs overflow-hidden">
                        <div
                          className="h-full bg-accent-500 transition-all"
                          style={{ width: `${Math.min(100, Math.round((step.val / step.max) * 100))}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Top Products + CSV Export */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="chamfer p-6">
              <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary mb-4">
                Top Ordered Products
              </h2>
              {summary.topProducts.length === 0 ? (
                <p className="text-xs text-t-muted py-4">No orders yet. Orders submitted via checkout appear here automatically.</p>
              ) : (
                <ul className="divide-y divide-border/70 text-xs font-mono">
                  {summary.topProducts.map((tp) => (
                    <li key={tp.name} className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-t-primary">{tp.name}</span>
                      <span className="text-accent-text tabular-nums">{tp.count} orders</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="chamfer p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
                  Recent Events
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    downloadCsvFile('mixmart-orders.csv', exportOrdersCsv(orders));
                    onNotify('Exported orders CSV');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-accent-text hover:underline cursor-pointer"
                >
                  <Download className="size-3.5" /> Export Orders CSV
                </button>
              </div>
              {analytics.recentEvents.length === 0 ? (
                <p className="text-xs text-t-muted py-4">Tracking live storefront interactions...</p>
              ) : (
                <ul className="space-y-2 max-h-44 overflow-y-auto text-xs font-mono pe-1">
                  {analytics.recentEvents.slice(0, 12).map((ev) => (
                    <li key={ev.id} className="flex items-center justify-between gap-3 py-1 border-b border-border/50 last:border-0">
                      <span className="text-t-primary truncate">{ev.label}</span>
                      <span className="text-t-muted shrink-0">{ev.time}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: ORDERS ==================== */}
      {tab === 'orders' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="size-4 text-t-muted absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order ID, buyer, email..."
                className="w-full ps-9 pe-3 py-2 bg-b-secondary border border-border text-xs text-t-primary focus:outline-none focus:border-accent-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['ALL', ...ORDER_STATUSES] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderStatusFilter(st)}
                  className={`px-3 py-1.5 corner-xs border font-mono text-[10px] uppercase cursor-pointer ${
                    orderStatusFilter === st
                      ? 'border-accent-500 bg-accent-500/15 text-accent-text'
                      : 'border-border bg-b-secondary text-t-muted hover:text-t-primary'
                  }`}
                >
                  {st}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  downloadCsvFile('mixmart-orders.csv', exportOrdersCsv(filteredOrders));
                  onNotify('Orders CSV downloaded');
                }}
                className="px-3 py-1.5 corner-xs border border-border bg-b-secondary font-mono text-[10px] uppercase text-accent-text inline-flex items-center gap-1.5 cursor-pointer hover:border-accent-500"
              >
                <Download className="size-3.5" /> CSV
              </button>
            </div>
          </div>

          {expiringOrders.length > 0 && (
            <div className="p-4 corner-xs border border-yellow-500/45 bg-yellow-500/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-t-primary">
                <BellRing className="size-4 text-yellow-400 shrink-0" />
                <span>
                  <strong className="font-mono text-yellow-400">{expiringOrders.length}</strong>{' '}
                  subscription order(s) expiring within 5 days. Send renewal reminders before they end.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  expiringOrders.forEach((o) => onSendExpiryReminder(o));
                }}
                className="px-3.5 py-2 corner-xs bg-yellow-400 text-black font-mono text-xs font-bold uppercase cursor-pointer hover:opacity-90"
              >
                Send All Reminders
              </button>
            </div>
          )}

          {filteredOrders.length === 0 ? (
            <div className="chamfer p-10 text-center text-sm text-t-muted">
              No matching orders found.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((o) => {
                const msgCount = o.messages?.length ?? 0;
                const delivCount = o.deliveries?.length ?? 0;
                const subInfo = getSubscriptionInfo(o.date, o.itemsSummary);
                const reminderKey = subInfo ? `${o.id}::${subInfo.expiryDateIso}` : '';
                const wasReminded = Boolean(reminderKey && remindedOrderIds[reminderKey]);
                return (
                <div key={o.id} className="chamfer">
                  <div className="p-5 sm:p-6 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-base font-bold text-t-primary flex flex-wrap items-center gap-2">
                        <span>{o.id} · <span className="text-accent-text">{formatMoney(o.totalLkr, 'lkr')}</span></span>
                        {o.redeemCode && o.discountLkr ? (
                          <span className="text-xs text-success">
                            ({o.redeemCode} -{formatMoney(o.discountLkr, 'lkr')})
                          </span>
                        ) : null}
                        {delivCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 corner-xs bg-success/15 text-success text-[11px] uppercase tracking-wider">
                            <Check className="size-3.5" /> Delivered ({delivCount})
                          </span>
                        )}
                        {subInfo && (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 corner-xs text-[10px] uppercase tracking-wider ${
                              subInfo.status === 'expired'
                                ? 'bg-error/15 text-error'
                                : subInfo.status === 'expiring_soon'
                                  ? 'bg-yellow-500/15 text-yellow-400'
                                  : 'bg-sky-500/15 text-sky-400'
                            }`}
                          >
                            <CalendarClock className="size-3" />
                            {subInfo.daysRemaining < 0
                              ? `Expired ${Math.abs(subInfo.daysRemaining)}d ago`
                              : subInfo.daysRemaining === 0
                                ? 'Expires today'
                                : `${subInfo.daysRemaining}d left (${subInfo.expiryDateLabel})`}
                          </span>
                        )}
                      </p>
                      <p className="text-xs sm:text-[13px] text-t-muted mt-1">
                        {o.date} · {formatPaymentMethodLabel(o.paymentMethod, settings.paymentDetails)} · {o.buyerName} ({o.buyerEmail}) · {o.buyerPhone}
                        {o.discordUser ? ` · ${o.discordUser}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onViewInvoice(o)}
                        title="View / Print Invoice"
                        className="px-3 py-2 corner-xs border border-border bg-b-secondary hover:border-accent-500 text-t-primary font-mono text-xs uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Receipt className="size-3.5 text-accent-text" />
                        <span>Invoice</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onResendInvoice(o)}
                        title="Email Invoice to Buyer"
                        className="px-3 py-2 corner-xs border border-border bg-b-secondary hover:border-accent-500 text-t-muted hover:text-t-primary font-mono text-xs uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Mail className="size-3.5" />
                        <span>Email Invoice</span>
                      </button>
                      {subInfo && (
                        <button
                          type="button"
                          onClick={() => onSendExpiryReminder(o)}
                          title="Send renewal reminder email"
                          className={`px-3 py-2 corner-xs border font-mono text-xs uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer ${
                            wasReminded
                              ? 'border-success/40 bg-success/10 text-success'
                              : subInfo.status === 'expiring_soon'
                                ? 'border-yellow-500/60 bg-yellow-500/15 text-yellow-400'
                                : 'border-border bg-b-secondary text-t-muted hover:border-yellow-500/50 hover:text-yellow-400'
                          }`}
                        >
                          <BellRing className="size-3.5" />
                          <span>{wasReminded ? 'Reminded' : 'Remind'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenOrderChat(o)}
                        className="px-4 py-2 corner-xs bg-accent-500 text-t-accent font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer hover:bg-accent-600 transition-colors"
                      >
                        <KeyRound className="size-4" />
                        <span>
                          Chat &amp; Deliver{msgCount > 0 ? ` (${msgCount})` : ''}
                        </span>
                      </button>
                      <select
                        aria-label={`Order status for ${o.id}`}
                        value={o.status}
                        onChange={(e) => onUpdateOrderStatus(o.id, e.target.value as OrderStatus, orderNoteDrafts[o.id])}
                        className="px-3 py-2 bg-b-tertiary border border-border font-mono text-xs text-t-primary focus:outline-none focus:border-accent-500"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onDeleteOrder(o.id)}
                        aria-label={`Delete order ${o.id}`}
                        className="p-2 text-t-muted hover:text-error cursor-pointer"
                      >
                        <Trash2 className="size-4.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-t-primary bg-b-tertiary border border-border p-3.5 corner-xs">
                    {o.itemsSummary}
                    {o.note && <span className="block mt-1.5 text-t-muted text-xs sm:text-[13px]">Buyer note: {o.note}</span>}
                  </p>

                  <div className="grid md:grid-cols-12 gap-4 items-start pt-1">
                    {o.receiptPreviewUrl ? (
                      <div className="md:col-span-5">
                        <button
                          type="button"
                          onClick={() => setReceiptPreview(o)}
                          className="group w-full text-start p-2.5 bg-b-tertiary border border-border hover:border-accent-500/60 corner-xs cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-accent-text font-bold truncate">
                              Receipt: {o.receiptName}
                            </span>
                            <span className="font-mono text-[9px] uppercase text-t-muted group-hover:text-accent-text shrink-0">
                              Click to zoom
                            </span>
                          </div>
                          <div className="w-full max-h-52 overflow-hidden bg-black/80 corner-xs flex items-center justify-center">
                            <img
                              src={o.receiptPreviewUrl}
                              alt={`Receipt ${o.id}`}
                              className="max-h-52 w-full object-contain"
                            />
                          </div>
                        </button>
                      </div>
                    ) : (
                      <div className="md:col-span-4 p-3 bg-b-tertiary border border-border corner-xs inline-flex items-center gap-2 text-xs font-mono text-t-muted">
                        <FileText className="size-4 text-accent-text shrink-0" />
                        <span className="truncate">{o.receiptName}</span>
                      </div>
                    )}

                    <div className={`${o.receiptPreviewUrl ? 'md:col-span-7' : 'md:col-span-8'} flex gap-2`}>
                      <input
                        type="text"
                        value={orderNoteDrafts[o.id] ?? o.adminNote ?? ''}
                        onChange={(e) =>
                          setOrderNoteDrafts((prev) => ({ ...prev, [o.id]: e.target.value }))
                        }
                        placeholder="Admin note visible to buyer..."
                        className="flex-1 px-2.5 py-1.5 bg-b-secondary border border-border text-xs text-t-primary focus:outline-none focus:border-accent-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateOrderStatus(o.id, o.status, orderNoteDrafts[o.id] ?? o.adminNote ?? '');
                          onNotify(`Saved note for ${o.id}`);
                        }}
                        className="px-3 py-1.5 bg-b-secondary border border-border hover:border-accent-500 font-mono text-[10px] uppercase text-t-primary cursor-pointer"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: TICKETS ==================== */}
      {tab === 'tickets' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(['ALL', ...TICKET_STATUSES] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setTicketFilter(st)}
                className={`px-3 py-1.5 corner-xs border font-mono text-[10px] uppercase cursor-pointer ${
                  ticketFilter === st
                    ? 'border-accent-500 bg-accent-500/15 text-accent-text'
                    : 'border-border bg-b-secondary text-t-muted hover:text-t-primary'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredTickets.length === 0 ? (
            <div className="chamfer p-10 text-center text-sm text-t-muted">
              No support tickets yet. Tickets submitted from the Account page appear here live.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTickets.map((t) => (
                <div key={t.id} className="chamfer p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-t-primary">
                        {t.id} · {t.subject}
                      </p>
                      <p className="text-xs text-t-muted font-mono">
                        {t.buyerEmail} {t.orderId ? `· Order ${t.orderId}` : ''} · Updated {t.updatedAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Ticket status for ${t.id}`}
                        value={t.status}
                        onChange={(e) => onUpdateTicketStatus(t.id, e.target.value as TicketStatus)}
                        className="px-2.5 py-1.5 bg-b-tertiary border border-border font-mono text-xs text-t-primary focus:outline-none focus:border-accent-500"
                      >
                        {TICKET_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onDeleteTicket(t.id)}
                        aria-label={`Delete ticket ${t.id}`}
                        className="p-2 text-t-muted hover:text-error cursor-pointer"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-52 overflow-y-auto pe-1">
                    {t.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-3 corner-xs border text-xs ${
                          m.sender === 'admin'
                            ? 'bg-accent-500/10 border-accent-500/40 text-t-primary'
                            : 'bg-b-tertiary border-border text-t-muted'
                        }`}
                      >
                        <p className="font-mono text-[10px] uppercase text-accent-text mb-1">
                          {m.sender === 'admin' ? `Admin (${m.author})` : m.author} · {m.date}
                        </p>
                        <p className="text-t-primary">{m.text}</p>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const text = (ticketReplies[t.id] ?? '').trim();
                      if (!text) return;
                      onAdminReplyTicket(t.id, text);
                      setTicketReplies((prev) => ({ ...prev, [t.id]: '' }));
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={ticketReplies[t.id] ?? ''}
                      onChange={(e) =>
                        setTicketReplies((prev) => ({ ...prev, [t.id]: e.target.value }))
                      }
                      placeholder="Reply to buyer as MixMart Admin..."
                      className="flex-1 px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary focus:outline-none focus:border-accent-500"
                    />
                    <GlitchButton type="submit" variant="primary" size="sm">
                      <Send className="size-3.5" /> Reply
                    </GlitchButton>
                  </form>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 4: PRODUCTS ==================== */}
      {tab === 'products' && (
        <div className="space-y-5">
          {/* Manage Categories */}
          <div className="chamfer p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-t-primary">
                  Product Categories ({activeCategories.length})
                </h3>
                <p className="text-[11px] text-t-muted">
                  Add or remove categories. Added categories appear in the product dropdown and storefront filter tabs.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Valorant, Steam..."
                  className="px-3 py-1.5 bg-b-secondary border border-border text-xs text-t-primary w-44"
                />
                <GlitchButton
                  type="button"
                  size="sm"
                  onClick={() => {
                    const label = newCategoryName.trim();
                    if (!label) {
                      onNotify('Enter a category name.');
                      return;
                    }
                    const id = label
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/(^-|-$)/g, '')
                      .slice(0, 48);
                    if (!id) {
                      onNotify('Use English letters or numbers for the category name.');
                      return;
                    }
                    if (activeCategories.some((c) => c.id === id || c.label.toLowerCase() === label.toLowerCase())) {
                      onNotify('That category already exists.');
                      return;
                    }
                    const next = [...activeCategories, { id, label }];
                    onUpdateSettings({ categories: next });
                    setNewCategoryName('');
                    onNotify(`Added category: ${label}`);
                  }}
                >
                  <Plus className="size-3.5" /> Add Category
                </GlitchButton>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeCategories.map((cat) => (
                <span
                  key={cat.id}
                  className="inline-flex items-center gap-2 px-2.5 py-1 bg-b-tertiary border border-border corner-xs font-mono text-[11px] text-t-primary"
                >
                  <span>{cat.label}</span>
                  {activeCategories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = activeCategories.filter((c) => c.id !== cat.id);
                        onUpdateSettings({ categories: next });
                        onNotify(`Removed category: ${cat.label}`);
                      }}
                      aria-label={`Delete ${cat.label}`}
                      className="text-t-muted hover:text-error cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-mono text-t-muted">
              Changes update the live MixMart storefront immediately.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {ALL_PRODUCTS.some((def) => !products.some((p) => p.id === def.id)) && (
                <GlitchButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    let restored = 0;
                    for (const def of ALL_PRODUCTS) {
                      if (!products.some((p) => p.id === def.id)) {
                        onSaveProduct(def);
                        restored += 1;
                      }
                    }
                    if (restored > 0) {
                      onNotify(`Restored ${restored} default product(s)`);
                    }
                  }}
                >
                  <span>Restore Defaults</span>
                </GlitchButton>
              )}
              <GlitchButton variant="primary" size="sm" onClick={openNewProductForm}>
                <Plus className="size-4" /> Add Product
              </GlitchButton>
            </div>
          </div>

          {prodFormOpen && (
            <form onSubmit={handleSubmitProduct} className="chamfer chamfer-accent p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-sm font-bold uppercase text-t-primary">
                  {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Product'}
                </h3>
                <button
                  type="button"
                  onClick={() => setProdFormOpen(false)}
                  className="p-1 text-t-muted hover:text-t-primary cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Product Name *</label>
                  <input
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g. Nitro Basic 1 Month"
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as Exclude<CategoryId, 'all'>)}
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary"
                  >
                    {activeCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Badge</label>
                  <select
                    value={pBadge}
                    onChange={(e) => setPBadge(e.target.value)}
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary"
                  >
                    <option value="">None</option>
                    <option value="Best seller">Best seller</option>
                    <option value="Popular">Popular</option>
                    <option value="New">New</option>
                    <option value="Warranty">Warranty</option>
                    <option value="Rare">Rare</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Base Price (LKR) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-b-secondary border border-border font-mono text-xs text-t-primary"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Max Price (optional)</label>
                  <input
                    type="number"
                    min="0"
                    value={pPriceMax}
                    onChange={(e) => setPPriceMax(e.target.value)}
                    placeholder="Leave blank for single price"
                    className="w-full px-3 py-2 bg-b-secondary border border-border font-mono text-xs text-t-primary"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Image Fit</label>
                  <select
                    value={pImageFit}
                    onChange={(e) => setPImageFit(e.target.value as 'cover' | 'contain')}
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary"
                  >
                    <option value="cover">Cover (full banner)</option>
                    <option value="contain">Contain (transparent render)</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-12 gap-3.5 items-center">
                <div className="sm:col-span-9">
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                    Image URL or Upload from PC *
                  </label>
                  <div className="flex gap-2">
                    <input
                      required
                      value={pImage}
                      onChange={(e) => setPImage(e.target.value)}
                      placeholder="https://... or /images/mixmart/..."
                      className="flex-1 min-w-0 px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary"
                    />
                    <input
                      ref={productImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        handleProductImageUpload(e.target.files?.[0] ?? null);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => productImageInputRef.current?.click()}
                      className="px-3 py-2 border border-border bg-b-secondary hover:border-accent-500 text-t-primary hover:text-accent-text font-mono text-[11px] uppercase tracking-wider cursor-pointer shrink-0"
                    >
                      Upload
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-3 h-16 bg-b-tertiary border border-border corner-xs flex items-center justify-center overflow-hidden">
                  {pImage ? (
                    <img
                      src={pImage}
                      alt="Preview"
                      className={`w-full h-full ${pImageFit === 'contain' ? 'object-contain p-1' : 'object-cover'}`}
                    />
                  ) : (
                    <span className="text-[10px] text-t-muted font-mono">No Preview</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Short Summary</label>
                <input
                  value={pSummary}
                  onChange={(e) => setPSummary(e.target.value)}
                  placeholder="Short description shown on cards..."
                  className="w-full px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                  Variants (one per line: Label | Price LKR | Warranty optional)
                </label>
                <textarea
                  rows={3}
                  value={pVariantsText}
                  onChange={(e) => setPVariantsText(e.target.value)}
                  className="w-full p-3 bg-b-secondary border border-border font-mono text-xs text-t-primary"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-mono text-t-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={pInStock}
                  onChange={(e) => setPInStock(e.target.checked)}
                  className="accent-lime-400"
                />
                In Stock (visible as purchasable)
              </label>

              <div className="flex gap-2">
                <GlitchButton type="submit" variant="primary" size="sm">
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </GlitchButton>
                <GlitchButton type="button" variant="secondary" size="sm" onClick={() => setProdFormOpen(false)}>
                  Cancel
                </GlitchButton>
              </div>
            </form>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p.id} className="chamfer p-4 flex flex-col gap-3">
                <div
                  className="aspect-video w-full overflow-hidden corner-xs bg-b-tertiary flex items-center justify-center"
                  style={p.imageBg ? { background: p.imageBg } : undefined}
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className={`w-full h-full ${p.imageFit === 'contain' ? 'object-contain p-2' : 'object-cover'}`}
                  />
                </div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold uppercase text-t-primary">{p.name}</p>
                    <p className="font-mono text-xs text-accent-text">
                      {formatMoney(p.priceLkr, 'lkr')}
                      {p.priceMaxLkr ? ` - ${formatMoney(p.priceMaxLkr, 'lkr')}` : ''}
                    </p>
                    <p className="text-[10px] font-mono text-t-muted uppercase mt-0.5">
                      {p.category} · {p.inStock ? 'In stock' : 'Out of stock'}
                    </p>
                  </div>
                </div>
                <div className="mt-auto pt-2 border-t border-border flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditProductForm(p)}
                    className="flex-1 py-1.5 bg-b-secondary border border-border hover:border-accent-500 font-mono text-[10px] uppercase text-t-primary cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onSaveProduct({ ...p, inStock: !p.inStock })}
                    className="flex-1 py-1.5 bg-b-secondary border border-border hover:border-accent-500 font-mono text-[10px] uppercase text-accent-text cursor-pointer"
                  >
                    {p.inStock ? 'Mark OOS' : 'Restock'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProduct(p.id)}
                    aria-label={`Remove ${p.name}`}
                    className="p-1.5 border border-border bg-b-secondary text-t-muted hover:text-error cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 5: REDEEM CODES ==================== */}
      {tab === 'redeem' && (
        <div className="space-y-6">
          <form onSubmit={handleAddCode} className="chamfer p-6 space-y-4">
            <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
              Create Redeem Code
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                required
                value={rcCode}
                onChange={(e) => setRcCode(e.target.value.toUpperCase())}
                placeholder="CODE (e.g. SAVE15)"
                className="px-3 py-2 bg-b-secondary border border-border font-mono text-xs uppercase text-t-primary"
              />
              <select
                value={rcType}
                onChange={(e) => setRcType(e.target.value as 'percent' | 'fixed')}
                className="px-3 py-2 bg-b-secondary border border-border font-mono text-xs text-t-primary"
              >
                <option value="percent">% Discount</option>
                <option value="fixed">Fixed LKR</option>
              </select>
              <input
                required
                type="number"
                min="1"
                value={rcValue}
                onChange={(e) => setRcValue(e.target.value)}
                placeholder="Value"
                className="px-3 py-2 bg-b-secondary border border-border font-mono text-xs text-t-primary"
              />
              <input
                type="number"
                min="0"
                value={rcMaxUses}
                onChange={(e) => setRcMaxUses(e.target.value)}
                placeholder="Max uses (0=∞)"
                className="px-3 py-2 bg-b-secondary border border-border font-mono text-xs text-t-primary"
              />
              <input
                type="date"
                value={rcExpiry}
                onChange={(e) => setRcExpiry(e.target.value)}
                className="px-3 py-2 bg-b-secondary border border-border font-mono text-xs text-t-primary"
              />
            </div>
            <GlitchButton type="submit" variant="primary" size="sm">
              <Plus className="size-4" /> Create Code
            </GlitchButton>
          </form>

          <div className="chamfer overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono text-start">
                <thead className="bg-b-tertiary border-b border-border text-t-muted uppercase">
                  <tr>
                    <th className="p-3 text-start">Code</th>
                    <th className="p-3 text-start">Discount</th>
                    <th className="p-3 text-start">Usage</th>
                    <th className="p-3 text-start">Expiry</th>
                    <th className="p-3 text-start">Status</th>
                    <th className="p-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {redeemCodes.map((c) => (
                    <tr key={c.id}>
                      <td className="p-3 font-bold text-t-primary">
                        <button
                          type="button"
                          onClick={() => onCopy(c.code, 'redeem code')}
                          className="inline-flex items-center gap-1.5 hover:text-accent-text cursor-pointer"
                        >
                          <span>{c.code}</span>
                          <Copy className="size-3" />
                        </button>
                      </td>
                      <td className="p-3 text-accent-text">
                        {c.type === 'percent' ? `${c.value}%` : formatMoney(c.value, 'lkr')}
                      </td>
                      <td className="p-3 tabular-nums text-t-muted">
                        {c.usedCount} / {c.maxUses === 0 ? '∞' : c.maxUses}
                      </td>
                      <td className="p-3 text-t-muted">{c.expiresAt ?? 'No expiry'}</td>
                      <td className="p-3">
                        <span className={c.active ? 'text-success' : 'text-error'}>
                          {c.active ? 'Active' : 'Paused'}
                        </span>
                      </td>
                      <td className="p-3 text-end space-x-2">
                        <button
                          type="button"
                          onClick={() => onToggleRedeemCode(c.id)}
                          className="px-2 py-1 border border-border bg-b-secondary hover:border-accent-500 uppercase text-[10px] cursor-pointer"
                        >
                          {c.active ? 'Pause' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRedeemCode(c.id)}
                          aria-label={`Delete ${c.code}`}
                          className="p-1 text-t-muted hover:text-error cursor-pointer align-middle"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 6: ADMINS ==================== */}
      {tab === 'admins' && (
        <div className="max-w-3xl space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const normalized = newAdminEmail.trim().toLowerCase();
              if (!normalized || !normalized.includes('@')) {
                onNotify('Enter a valid admin email');
                return;
              }
              onAddAdminEmail(normalized);
              onUpdateSettings({
                adminRoles: {
                  ...(settings.adminRoles ?? {}),
                  [normalized]: newAdminRole,
                },
              });
              setNewAdminEmail('');
              setEmailSuggestOpen(false);
            }}
            className="chamfer p-6 space-y-4 overflow-visible"
          >
            <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
              Add Authorized Team Email &amp; Role
            </h2>
            <p className="text-xs text-t-muted">
              Type a Gmail to see suggestions, pick a role, and grant access. They sign in via Google Sign-In.
            </p>
            <div className="flex flex-wrap gap-2 items-start">
              <div className="relative flex-1 min-w-[220px]">
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onFocus={() => setEmailSuggestOpen(true)}
                  onBlur={() => window.setTimeout(() => setEmailSuggestOpen(false), 160)}
                  onChange={(e) => {
                    setNewAdminEmail(e.target.value);
                    setEmailSuggestOpen(true);
                  }}
                  placeholder="teammate@gmail.com"
                  className="w-full px-3 py-2 bg-b-secondary border border-border text-sm text-t-primary focus:outline-none focus:border-accent-500"
                />
                {emailSuggestOpen && emailSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-b-primary border border-border shadow-xl divide-y divide-border/60">
                    {emailSuggestions.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setNewAdminEmail(sug);
                          setEmailSuggestOpen(false);
                        }}
                        className="w-full text-start px-3 py-2 font-mono text-xs text-t-primary hover:bg-accent-500/15 hover:text-accent-text cursor-pointer flex items-center justify-between"
                      >
                        <span>{sug}</span>
                        <span className="text-[10px] uppercase text-t-muted">Select</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <select
                value={newAdminRole}
                onChange={(e) => setNewAdminRole(e.target.value as Exclude<AdminRole, 'owner'>)}
                className="px-3 py-2 bg-b-secondary border border-border font-mono text-xs uppercase text-t-primary focus:outline-none focus:border-accent-500"
              >
                <option value="co-owner">Co-Owner (Full Access)</option>
                <option value="admin">Admin (No Settings/Admins)</option>
                <option value="staff">Staff (Orders &amp; Tickets Only)</option>
              </select>

              <GlitchButton type="submit" variant="primary" size="sm">
                <UserPlus className="size-4" /> Add Member
              </GlitchButton>
            </div>

            <div className="grid sm:grid-cols-3 gap-2 pt-2 text-[11px] font-mono text-t-muted">
              <div className="p-2.5 bg-b-tertiary border border-border/70 corner-xs">
                <strong className="text-accent-text block">CO-OWNER</strong>
                Full access to all tabs &amp; settings.
              </div>
              <div className="p-2.5 bg-b-tertiary border border-border/70 corner-xs">
                <strong className="text-t-primary block">ADMIN</strong>
                Orders, Tickets, Products, Blog &amp; Codes.
              </div>
              <div className="p-2.5 bg-b-tertiary border border-border/70 corner-xs">
                <strong className="text-t-primary block">STAFF</strong>
                Orders &amp; Support Tickets only.
              </div>
            </div>
          </form>

          <div className="chamfer divide-y divide-border/70">
            {adminEmails.map((em) => {
              const lower = em.toLowerCase();
              const isBootstrap = BOOTSTRAP_ADMIN_EMAILS.some((b) => b.toLowerCase() === lower);
              const isOwner = lower === OWNER_ADMIN_EMAIL.toLowerCase();
              const memberRole: AdminRole = isOwner ? 'owner' : (settings.adminRoles?.[lower] ?? 'admin');
              return (
                <div key={em} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Shield className={`size-4 shrink-0 ${isBootstrap ? 'text-accent-text' : 'text-t-muted'}`} />
                    <span className="font-mono text-xs sm:text-sm text-t-primary truncate">{em}</span>
                    {isOwner && (
                      <span className="px-2 py-0.5 bg-accent-500/15 text-accent-text font-mono text-[10px] uppercase corner-xs shrink-0">
                        Main · Owner
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {!isOwner && (
                      <select
                        value={memberRole}
                        onChange={(e) => {
                          const nextRole = e.target.value as Exclude<AdminRole, 'owner'>;
                          onUpdateSettings({
                            adminRoles: {
                              ...(settings.adminRoles ?? {}),
                              [lower]: nextRole,
                            },
                          });
                          onNotify(`Updated ${em} → ${nextRole.toUpperCase()}`);
                        }}
                        className="px-2.5 py-1 bg-b-secondary border border-border font-mono text-[11px] uppercase text-t-primary"
                      >
                        <option value="co-owner">Co-Owner</option>
                        <option value="admin">Admin</option>
                        <option value="staff">Staff</option>
                      </select>
                    )}
                    {!isBootstrap && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextRoles = { ...(settings.adminRoles ?? {}) };
                          delete nextRoles[lower];
                          onUpdateSettings({ adminRoles: nextRoles });
                          onRemoveAdminEmail(em);
                        }}
                        className="text-xs font-mono text-error hover:underline cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB: V2RAY ==================== */}
      {tab === 'v2ray' && (
        <div className="space-y-6">
          <div className="chamfer p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
                  V2Ray Plans, Prices &amp; Image ({v2PlansDraft.length})
                </h2>
                <p className="text-xs text-t-muted mt-1">
                  Edit the 4 V2Ray plans &amp; LKR prices right here, or click Edit Banner Image to change the photo.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <GlitchButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setTab('products');
                    openEditProductForm(liveV2Product);
                  }}
                >
                  <span>Edit Banner Image</span>
                </GlitchButton>
                <GlitchButton
                  size="sm"
                  onClick={() => {
                    const cleaned = v2PlansDraft
                      .map((v) => ({
                        ...v,
                        label: v.label.trim() || 'Plan',
                        priceLkr: Math.max(0, Number(v.priceLkr) || 0),
                      }))
                      .filter((v) => v.label);
                    if (cleaned.length === 0) {
                      onNotify('Keep at least 1 V2Ray plan.');
                      return;
                    }
                    const prices = cleaned.map((v) => v.priceLkr);
                    const minPrice = Math.min(...prices);
                    const maxPrice = Math.max(...prices);
                    onSaveProduct({
                      ...liveV2Product,
                      priceLkr: minPrice,
                      priceMaxLkr: maxPrice > minPrice ? maxPrice : undefined,
                      variants: cleaned,
                    });
                  }}
                >
                  <span>Save V2Ray Plans</span>
                </GlitchButton>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              {v2PlansDraft.map((plan, idx) => (
                <div key={plan.id} className="p-3.5 bg-b-tertiary border border-border corner-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase text-accent-text font-bold">
                      Plan #{idx + 1}
                    </span>
                    {v2PlansDraft.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setV2PlansDraft((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-t-muted hover:text-error cursor-pointer"
                        aria-label={`Remove ${plan.label}`}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={plan.label}
                      onChange={(e) =>
                        setV2PlansDraft((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, label: e.target.value } : p)),
                        )
                      }
                      placeholder="100GB (30 Days)"
                      className="col-span-2 px-2.5 py-1.5 bg-b-secondary border border-border font-mono font-bold text-t-primary"
                    />
                    <input
                      type="number"
                      min={0}
                      value={plan.priceLkr}
                      onChange={(e) =>
                        setV2PlansDraft((prev) =>
                          prev.map((p, i) =>
                            i === idx ? { ...p, priceLkr: Number(e.target.value) || 0 } : p,
                          ),
                        )
                      }
                      placeholder="LKR"
                      className="px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-accent-text font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={plan.warranty ?? '30 Days'}
                      onChange={(e) =>
                        setV2PlansDraft((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, warranty: e.target.value } : p)),
                        )
                      }
                      placeholder="30 Days"
                      className="px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-t-muted"
                    />
                    <input
                      type="text"
                      value={plan.description ?? ''}
                      onChange={(e) =>
                        setV2PlansDraft((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, description: e.target.value } : p)),
                        )
                      }
                      placeholder="Optional plan description..."
                      className="col-span-2 px-2.5 py-1.5 bg-b-secondary border border-border text-t-muted"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={plan.image ?? ''}
                      onChange={(e) =>
                        setV2PlansDraft((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, image: e.target.value } : p)),
                        )
                      }
                      placeholder="Card image URL or upload →"
                      className="flex-1 min-w-0 px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-t-primary"
                    />
                    <label className="px-2.5 py-1.5 border border-border bg-b-secondary hover:border-accent-500 text-t-primary hover:text-accent-text font-mono text-[10px] uppercase cursor-pointer shrink-0">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          e.target.value = '';
                          compressAndLoadImage(file, (url) => {
                            setV2PlansDraft((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, image: url } : p)),
                            );
                          });
                        }}
                      />
                    </label>
                    {plan.image && (
                      <img
                        src={plan.image}
                        alt={plan.label}
                        className="size-8 object-cover corner-xs border border-border bg-black shrink-0"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setV2PlansDraft((prev) => [
                  ...prev,
                  {
                    id: `v2ray-${Date.now().toString(36)}`,
                    label: 'New Plan (30 Days)',
                    priceLkr: 300,
                    warranty: '30 Days',
                    stock: null,
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-border bg-b-secondary hover:border-accent-500 text-accent-text font-mono text-[11px] uppercase cursor-pointer"
            >
              <Plus className="size-3.5" /> Add Plan
            </button>
          </div>

          {/* Available Networks */}
          <div className="chamfer p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
                Available Networks ({activeV2Networks.length})
              </h3>
              <p className="text-xs text-t-muted mt-0.5">
                Add, rename, or remove ISP packages shown on the V2Ray page.
              </p>
            </div>

            <div className="space-y-2">
              {activeV2Networks.map((net) => (
                <div key={net.id} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={net.name}
                    onChange={(e) => {
                      const next = activeV2Networks.map((n) =>
                        n.id === net.id ? { ...n, name: e.target.value } : n,
                      );
                      onUpdateSettings({
                        v2rayConfig: { ...(settings.v2rayConfig ?? { networks: activeV2Networks }), networks: next },
                      });
                    }}
                    className="flex-1 min-w-[180px] px-3 py-1.5 bg-b-secondary border border-border text-xs text-t-primary font-mono"
                  />
                  <select
                    value={net.tag}
                    onChange={(e) => {
                      const next = activeV2Networks.map((n) =>
                        n.id === net.id ? { ...n, tag: e.target.value } : n,
                      );
                      onUpdateSettings({
                        v2rayConfig: { ...(settings.v2rayConfig ?? { networks: activeV2Networks }), networks: next },
                      });
                    }}
                    className="px-2.5 py-1.5 bg-b-secondary border border-border text-xs font-mono uppercase text-t-primary"
                  >
                    <option value="Mobile">Mobile</option>
                    <option value="Router">Router</option>
                    <option value="Fiber">Fiber</option>
                  </select>
                  {activeV2Networks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = activeV2Networks.filter((n) => n.id !== net.id);
                        onUpdateSettings({
                          v2rayConfig: { ...(settings.v2rayConfig ?? { networks: activeV2Networks }), networks: next },
                        });
                        onNotify(`Removed network: ${net.name}`);
                      }}
                      aria-label={`Delete ${net.name}`}
                      className="p-1.5 border border-border text-t-muted hover:text-error hover:border-error cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-border/70 flex flex-wrap gap-2">
              <input
                type="text"
                value={newV2NetName}
                onChange={(e) => setNewV2NetName(e.target.value)}
                placeholder="New network (e.g. Mobitel Zoom)"
                className="flex-1 min-w-[200px] px-3 py-1.5 bg-b-secondary border border-border text-xs text-t-primary"
              />
              <select
                value={newV2NetTag}
                onChange={(e) => setNewV2NetTag(e.target.value)}
                className="px-2.5 py-1.5 bg-b-secondary border border-border text-xs font-mono uppercase text-t-primary"
              >
                <option value="Mobile">Mobile</option>
                <option value="Router">Router</option>
                <option value="Fiber">Fiber</option>
              </select>
              <GlitchButton
                type="button"
                size="sm"
                onClick={() => {
                  const name = newV2NetName.trim();
                  if (!name) {
                    onNotify('Enter a network name.');
                    return;
                  }
                  const id =
                    name
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/(^-|-$)/g, '')
                      .slice(0, 32) || `net-${Date.now().toString(36)}`;
                  const next = [...activeV2Networks, { id: `${id}-${Date.now().toString(36)}`, name, tag: newV2NetTag }];
                  onUpdateSettings({
                    v2rayConfig: { ...(settings.v2rayConfig ?? { networks: activeV2Networks }), networks: next },
                  });
                  setNewV2NetName('');
                  onNotify(`Added network: ${name}`);
                }}
              >
                <Plus className="size-3.5" /> Add Network
              </GlitchButton>
            </div>
          </div>

          {/* Payment Notes */}
          <div className="chamfer p-5 sm:p-6 space-y-3 text-xs">
            <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
              V2Ray Payment Fee Notes
            </h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Bank Transfer Note</label>
                <input
                  type="text"
                  value={settings.v2rayConfig?.paymentNotes?.bank ?? 'No extra fee · Upload slip at checkout.'}
                  onChange={(e) =>
                    onUpdateSettings({
                      v2rayConfig: {
                        networks: activeV2Networks,
                        paymentNotes: { ...(settings.v2rayConfig?.paymentNotes ?? {}), bank: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Dialog Reload Note</label>
                <input
                  type="text"
                  value={settings.v2rayConfig?.paymentNotes?.dialogReload ?? '+Rs. 50 Service Charge applies.'}
                  onChange={(e) =>
                    onUpdateSettings({
                      v2rayConfig: {
                        networks: activeV2Networks,
                        paymentNotes: { ...(settings.v2rayConfig?.paymentNotes ?? {}), dialogReload: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">eZ Cash Note</label>
                <input
                  type="text"
                  value={settings.v2rayConfig?.paymentNotes?.ezCash ?? '+Rs. 20 Service Charge applies.'}
                  onChange={(e) =>
                    onUpdateSettings({
                      v2rayConfig: {
                        networks: activeV2Networks,
                        paymentNotes: { ...(settings.v2rayConfig?.paymentNotes ?? {}), ezCash: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB: VPS ==================== */}
      {tab === 'vps' && (
        <div className="space-y-6">
          <div className="chamfer p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
                  Linode VPS Plans, Prices &amp; Images ({vpsPlansDraft.length})
                </h2>
                <p className="text-xs text-t-muted mt-1">
                  Edit your 30-day (non-renewable) Linode VPS plans, LKR prices, specs, and card images.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <GlitchButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setTab('products');
                    openEditProductForm(liveVpsProduct);
                  }}
                >
                  <span>Edit Hero Image</span>
                </GlitchButton>
                <GlitchButton
                  size="sm"
                  onClick={() => {
                    const cleaned = vpsPlansDraft
                      .map((v) => ({
                        ...v,
                        label: v.label.trim() || 'VPS Plan',
                        priceLkr: Math.max(0, Number(v.priceLkr) || 0),
                      }))
                      .filter((v) => v.label);
                    if (cleaned.length === 0) {
                      onNotify('Keep at least 1 VPS plan.');
                      return;
                    }
                    const prices = cleaned.map((v) => v.priceLkr);
                    const minPrice = Math.min(...prices);
                    const maxPrice = Math.max(...prices);
                    onSaveProduct({
                      ...liveVpsProduct,
                      priceLkr: minPrice,
                      priceMaxLkr: maxPrice > minPrice ? maxPrice : undefined,
                      variants: cleaned,
                    });
                  }}
                >
                  <span>Save VPS Plans</span>
                </GlitchButton>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              {vpsPlansDraft.map((plan, idx) => (
                <div key={plan.id} className="p-3.5 bg-b-tertiary border border-border corner-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase text-accent-text font-bold">
                      Plan #{idx + 1}
                    </span>
                    {vpsPlansDraft.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setVpsPlansDraft((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-t-muted hover:text-error cursor-pointer"
                        aria-label={`Remove ${plan.label}`}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={plan.label}
                      onChange={(e) =>
                        setVpsPlansDraft((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, label: e.target.value } : p)),
                        )
                      }
                      placeholder="2 TB Bandwidth"
                      className="col-span-2 px-2.5 py-1.5 bg-b-secondary border border-border font-mono font-bold text-t-primary"
                    />
                    <input
                      type="number"
                      min={0}
                      value={plan.priceLkr}
                      onChange={(e) =>
                        setVpsPlansDraft((prev) =>
                          prev.map((p, i) =>
                            i === idx ? { ...p, priceLkr: Number(e.target.value) || 0 } : p,
                          ),
                        )
                      }
                      placeholder="LKR"
                      className="px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-accent-text font-bold"
                    />
                  </div>
                  <input
                    type="text"
                    value={plan.description ?? ''}
                    onChange={(e) =>
                      setVpsPlansDraft((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, description: e.target.value } : p)),
                      )
                    }
                    placeholder="Specs (e.g. 1 vCPU · 2 GB RAM · 50 GB NVMe)"
                    className="w-full px-2.5 py-1.5 bg-b-secondary border border-border text-t-muted"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={plan.image ?? ''}
                      onChange={(e) =>
                        setVpsPlansDraft((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, image: e.target.value } : p)),
                        )
                      }
                      placeholder="Card image URL or upload →"
                      className="flex-1 min-w-0 px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-t-primary"
                    />
                    <label className="px-2.5 py-1.5 border border-border bg-b-secondary hover:border-accent-500 text-t-primary hover:text-accent-text font-mono text-[10px] uppercase cursor-pointer shrink-0">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          e.target.value = '';
                          compressAndLoadImage(file, (url) => {
                            setVpsPlansDraft((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, image: url } : p)),
                            );
                          });
                        }}
                      />
                    </label>
                    {plan.image && (
                      <img
                        src={plan.image}
                        alt={plan.label}
                        className="size-8 object-cover corner-xs border border-border bg-black shrink-0"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setVpsPlansDraft((prev) => [
                  ...prev,
                  {
                    id: `vps-${Date.now().toString(36)}`,
                    label: 'New VPS Plan',
                    priceLkr: 500,
                    warranty: '30 Days (No Renew)',
                    stock: null,
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-border bg-b-secondary hover:border-accent-500 text-accent-text font-mono text-[11px] uppercase cursor-pointer"
            >
              <Plus className="size-3.5" /> Add Plan
            </button>
          </div>

          {/* Server Locations */}
          <div className="chamfer p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
                Server Locations ({activeVpsLocations.length})
              </h3>
              <p className="text-xs text-t-muted mt-0.5">
                Add, rename, or remove server regions shown on the VPS page.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {activeVpsLocations.map((loc) => (
                <div key={loc.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={loc.flag}
                    onChange={(e) => {
                      const next = activeVpsLocations.map((l) =>
                        l.id === loc.id ? { ...l, flag: e.target.value } : l,
                      );
                      onUpdateSettings({
                        vpsConfig: { ...(settings.vpsConfig ?? { locations: activeVpsLocations }), locations: next },
                      });
                    }}
                    className="w-12 px-2 py-1.5 bg-b-secondary border border-border text-center text-xs"
                  />
                  <input
                    type="text"
                    value={loc.name}
                    onChange={(e) => {
                      const next = activeVpsLocations.map((l) =>
                        l.id === loc.id ? { ...l, name: e.target.value } : l,
                      );
                      onUpdateSettings({
                        vpsConfig: { ...(settings.vpsConfig ?? { locations: activeVpsLocations }), locations: next },
                      });
                    }}
                    className="flex-1 min-w-0 px-3 py-1.5 bg-b-secondary border border-border text-xs text-t-primary font-mono"
                  />
                  {activeVpsLocations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = activeVpsLocations.filter((l) => l.id !== loc.id);
                        onUpdateSettings({
                          vpsConfig: { ...(settings.vpsConfig ?? { locations: activeVpsLocations }), locations: next },
                        });
                      }}
                      className="p-1.5 border border-border text-t-muted hover:text-error cursor-pointer"
                      aria-label={`Remove ${loc.name}`}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-border/70 flex flex-wrap gap-2">
              <input
                type="text"
                value={newVpsLocFlag}
                onChange={(e) => setNewVpsLocFlag(e.target.value)}
                placeholder="🇯🇵"
                className="w-14 px-2 py-1.5 bg-b-secondary border border-border text-center text-xs"
              />
              <input
                type="text"
                value={newVpsLocName}
                onChange={(e) => setNewVpsLocName(e.target.value)}
                placeholder="New location (e.g. Japan)"
                className="flex-1 min-w-[180px] px-3 py-1.5 bg-b-secondary border border-border text-xs text-t-primary"
              />
              <GlitchButton
                type="button"
                size="sm"
                onClick={() => {
                  const name = newVpsLocName.trim();
                  if (!name) {
                    onNotify('Enter a location name.');
                    return;
                  }
                  const next = [
                    ...activeVpsLocations,
                    { id: `loc-${Date.now().toString(36)}`, flag: newVpsLocFlag.trim() || '🌐', name },
                  ];
                  onUpdateSettings({
                    vpsConfig: { ...(settings.vpsConfig ?? { locations: activeVpsLocations }), locations: next },
                  });
                  setNewVpsLocName('');
                  onNotify(`Added location: ${name}`);
                }}
              >
                <Plus className="size-3.5" /> Add Location
              </GlitchButton>
            </div>
          </div>

          {/* VPS Payment Notes */}
          <div className="chamfer p-5 sm:p-6 space-y-3 text-xs">
            <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
              VPS Payment Notes
            </h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Bank Transfer</label>
                <input
                  type="text"
                  value={settings.vpsConfig?.paymentNotes?.bank ?? "People's Bank Transfer · Upload slip at checkout."}
                  onChange={(e) =>
                    onUpdateSettings({
                      vpsConfig: {
                        locations: activeVpsLocations,
                        paymentNotes: { ...(settings.vpsConfig?.paymentNotes ?? {}), bank: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Card Payment</label>
                <input
                  type="text"
                  value={settings.vpsConfig?.paymentNotes?.card ?? 'Contact WhatsApp / Discord for instant card pay link.'}
                  onChange={(e) =>
                    onUpdateSettings({
                      vpsConfig: {
                        locations: activeVpsLocations,
                        paymentNotes: { ...(settings.vpsConfig?.paymentNotes ?? {}), card: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Ez Cash</label>
                <input
                  type="text"
                  value={settings.vpsConfig?.paymentNotes?.ezCash ?? 'Direct Ez Cash transfer & screenshot upload.'}
                  onChange={(e) =>
                    onUpdateSettings({
                      vpsConfig: {
                        locations: activeVpsLocations,
                        paymentNotes: { ...(settings.vpsConfig?.paymentNotes ?? {}), ezCash: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB: NEWS / BLOG ==================== */}
      {tab === 'blog' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary">
                News &amp; Blog Updates ({blogPosts.length})
              </h2>
              <p className="text-xs text-t-muted">
                Publish store announcements, restock news, and guides. Latest 3 appear on the Home page.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {BLOG_POSTS.some((def) => !blogPosts.some((p) => p.id === def.id)) && (
                <GlitchButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    let restored = 0;
                    for (const def of BLOG_POSTS) {
                      if (!blogPosts.some((p) => p.id === def.id)) {
                        onSaveBlogPost(def);
                        restored += 1;
                      }
                    }
                    if (restored > 0) {
                      onNotify(`Restored ${restored} default post(s)`);
                    }
                  }}
                >
                  <span>Restore Defaults</span>
                </GlitchButton>
              )}
              <GlitchButton size="sm" onClick={openNewBlogForm}>
                <Plus className="size-4" />
                <span>New Update / Post</span>
              </GlitchButton>
            </div>
          </div>

          {blogFormOpen && (
            <form onSubmit={handleSaveBlogForm} className="chamfer p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-accent-text">
                  {editingPost ? `Edit: ${editingPost.title}` : 'Create News / Blog Post'}
                </h3>
                <button
                  type="button"
                  onClick={() => setBlogFormOpen(false)}
                  className="text-t-muted hover:text-t-primary cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={bTitle}
                    onChange={(e) => setBTitle(e.target.value)}
                    placeholder="e.g. Discord Nitro Restock & New Year Deals"
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Date</label>
                  <input
                    type="text"
                    value={bDate}
                    onChange={(e) => setBDate(e.target.value)}
                    placeholder="Dec 22, 2026"
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary font-mono"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                    Image URL or Upload from Folder
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={bImage}
                      onChange={(e) => setBImage(e.target.value)}
                      placeholder="/assets/aistudio/... or https://..."
                      className="flex-1 min-w-0 px-3 py-2 bg-b-secondary border border-border text-t-primary font-mono"
                    />
                    <input
                      ref={blogImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        handleBlogImageUpload(e.target.files?.[0] ?? null);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => blogImageInputRef.current?.click()}
                      className="px-3 py-2 border border-border bg-b-secondary hover:border-accent-500 text-t-primary hover:text-accent-text font-mono text-[11px] uppercase tracking-wider cursor-pointer shrink-0"
                    >
                      Upload
                    </button>
                  </div>
                  {bImage && (
                    <div className="mt-2 flex items-center gap-2.5">
                      <img
                        src={bImage}
                        alt="Post preview"
                        className="h-10 w-16 object-cover corner-xs border border-border bg-black"
                      />
                      <span className="font-mono text-[10px] text-t-muted truncate">
                        {bImage.startsWith('data:') ? 'Uploaded image ready' : bImage}
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Read Time</label>
                  <input
                    type="text"
                    value={bReadTime}
                    onChange={(e) => setBReadTime(e.target.value)}
                    placeholder="2 min read"
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary font-mono"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Short Excerpt</label>
                <input
                  type="text"
                  value={bExcerpt}
                  onChange={(e) => setBExcerpt(e.target.value)}
                  placeholder="Short 1-2 line summary shown on cards..."
                  className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                />
              </div>

              <div className="text-xs">
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                  Full Content (separate paragraphs with an empty line)
                </label>
                <textarea
                  rows={5}
                  value={bContentText}
                  onChange={(e) => setBContentText(e.target.value)}
                  placeholder="Write your full news, update, or guide here..."
                  className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                />
              </div>

              <div className="flex justify-end gap-2">
                <GlitchButton type="button" variant="secondary" size="sm" onClick={() => setBlogFormOpen(false)}>
                  Cancel
                </GlitchButton>
                <GlitchButton type="submit" size="sm">
                  {editingPost ? 'Save Changes' : 'Publish Update'}
                </GlitchButton>
              </div>
            </form>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {blogPosts.map((post) => (
              <div key={post.id} className="chamfer p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="aspect-video w-full overflow-hidden bg-black/50 corner-xs mb-3">
                    <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-accent-text mb-1">
                    {post.date} · {post.readTime}
                  </p>
                  <h3 className="font-mono text-sm font-bold uppercase text-t-primary line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-xs text-t-muted mt-1 line-clamp-2">{post.excerpt}</p>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
                  <button
                    type="button"
                    onClick={() => openEditBlogForm(post)}
                    className="px-3 py-1.5 border border-border text-xs font-mono uppercase text-t-primary hover:border-accent-500 hover:text-accent-text cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBlogPost(post.id)}
                    aria-label={`Delete ${post.title}`}
                    className="p-1.5 border border-border text-t-muted hover:text-error hover:border-error cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 7: SETTINGS, THEMES & LINKS ==================== */}
      {tab === 'settings' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Modes & Theme */}
          <div className="space-y-6">
            <div className="chamfer p-6 space-y-4">
              <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary flex items-center gap-2">
                <Palette className="size-4 text-accent-text" />
                <span>Storefront Theme</span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {(Object.keys(THEME_PRESETS) as ThemeId[]).map((tid) => {
                  const preset = THEME_PRESETS[tid];
                  const active = settings.theme === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => {
                        onUpdateSettings({ theme: tid });
                        onNotify(`Theme set to ${preset.label}`);
                      }}
                      className={`p-3 corner-xs border text-start cursor-pointer transition-colors ${
                        active ? 'border-accent-500 bg-accent-500/15' : 'border-border bg-b-tertiary hover:border-t-muted'
                      }`}
                    >
                      <span
                        className="block size-5 rounded-xs mb-2 border border-white/20"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span className="font-mono text-[11px] font-bold text-t-primary block">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="chamfer p-6 space-y-4">
              <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary flex items-center gap-2">
                <Wrench className="size-4 text-accent-text" />
                <span>Maintenance &amp; Snow Mode</span>
              </h2>

              <div className="flex items-center justify-between gap-4 p-3 bg-b-tertiary border border-border corner-xs">
                <div>
                  <p className="font-mono text-xs font-bold text-t-primary">Snow Mode</p>
                  <p className="text-[11px] text-t-muted">Animated snowfall across the entire storefront.</p>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ snowMode: !settings.snowMode })}
                  className={`px-3 py-1.5 font-mono text-[10px] font-bold uppercase corner-xs cursor-pointer ${
                    settings.snowMode ? 'bg-accent-500 text-t-accent' : 'bg-b-secondary border border-border text-t-muted'
                  }`}
                >
                  {settings.snowMode ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 p-3 bg-b-tertiary border border-border corner-xs">
                <div>
                  <p className="font-mono text-xs font-bold text-t-primary">Maintenance Mode</p>
                  <p className="text-[11px] text-t-muted">Hides storefront for buyers; admins still bypass.</p>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ maintenanceMode: !settings.maintenanceMode })}
                  className={`px-3 py-1.5 font-mono text-[10px] font-bold uppercase corner-xs cursor-pointer ${
                    settings.maintenanceMode ? 'bg-error text-white' : 'bg-b-secondary border border-border text-t-muted'
                  }`}
                >
                  {settings.maintenanceMode ? 'ON' : 'OFF'}
                </button>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Maintenance Message</label>
                <textarea
                  rows={2}
                  value={settings.maintenanceMessage}
                  onChange={(e) => onUpdateSettings({ maintenanceMessage: e.target.value })}
                  className="w-full p-2.5 bg-b-secondary border border-border text-xs text-t-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">ETA</label>
                  <input
                    value={settings.maintenanceEta}
                    onChange={(e) => onUpdateSettings({ maintenanceEta: e.target.value })}
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Store Name</label>
                  <input
                    value={settings.storeName}
                    onChange={(e) => onUpdateSettings({ storeName: e.target.value })}
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 p-3 bg-b-tertiary border border-border corner-xs">
                <div>
                  <p className="font-mono text-xs font-bold text-t-primary">Announcement Bar</p>
                  <p className="text-[11px] text-t-muted">Show or hide the top promo bar across the site.</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ announcementEnabled: !(settings.announcementEnabled ?? true) })
                  }
                  className={`px-3 py-1.5 font-mono text-[10px] font-bold uppercase corner-xs cursor-pointer ${
                    (settings.announcementEnabled ?? true)
                      ? 'bg-accent-500 text-t-accent'
                      : 'bg-b-secondary border border-border text-t-muted'
                  }`}
                >
                  {(settings.announcementEnabled ?? true) ? 'ON' : 'OFF'}
                </button>
              </div>

              {canTogglePoweredBy && (
                <div className="flex items-center justify-between gap-4 p-3 bg-b-tertiary border border-accent-500/45 corner-xs">
                  <div>
                    <p className="font-mono text-xs font-bold text-t-primary flex items-center gap-2">
                      <span>Powered by Navidhu Credit</span>
                      <span className="px-1.5 py-0.5 text-[9px] uppercase bg-accent-500/15 text-accent-text corner-xs">
                        Main Only
                      </span>
                    </p>
                    <p className="text-[11px] text-t-muted">
                      Controls footer, maintenance screen, and email branding credit. Only visible to {POWERED_BY_OWNER_EMAIL}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ showPoweredBy: !(settings.showPoweredBy ?? true) })
                    }
                    className={`px-3 py-1.5 font-mono text-[10px] font-bold uppercase corner-xs cursor-pointer shrink-0 ${
                      (settings.showPoweredBy ?? true)
                        ? 'bg-accent-500 text-t-accent'
                        : 'bg-b-secondary border border-border text-t-muted'
                    }`}
                  >
                    {(settings.showPoweredBy ?? true) ? 'ON' : 'OFF'}
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 p-3 bg-b-tertiary border border-border corner-xs">
                <div className="flex items-center gap-2.5">
                  <Mail className="size-4 text-accent-text shrink-0" />
                  <div>
                    <p className="font-mono text-xs font-bold text-t-primary">Email Notifications</p>
                    <p className="text-[11px] text-t-muted">
                      Sent securely via server Secrets (credentials stay private).
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 font-mono text-[10px] font-bold uppercase corner-xs shrink-0 ${
                    emailConfigured === true
                      ? 'bg-success/15 text-success'
                      : emailConfigured === false
                        ? 'bg-yellow-500/15 text-yellow-400'
                        : 'bg-b-secondary text-t-muted'
                  }`}
                >
                  {emailConfigured === true ? 'Active' : emailConfigured === false ? 'Not Set' : '...'}
                </span>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                  Top Announcement Override (blank = default rotating)
                </label>
                <input
                  value={settings.announcementText}
                  onChange={(e) => onUpdateSettings({ announcementText: e.target.value })}
                  placeholder="Optional promo banner text..."
                  className="w-full px-3 py-2 bg-b-secondary border border-border text-xs text-t-primary"
                />

                {/* Rotating Announcements List */}
                <div className="mt-4 pt-3 border-t border-border/70 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="font-mono text-[10px] uppercase text-t-muted">
                      Rotating Announcements ({activeAnnouncements.length})
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const next: AnnouncementItem[] = [
                          ...activeAnnouncements,
                          {
                            id: `ann-${Date.now().toString(36)}`,
                            icon: 'bolt',
                            text: 'New MixMart announcement...',
                          },
                        ];
                        onUpdateSettings({ announcements: next });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-border bg-b-secondary hover:border-accent-500 text-accent-text font-mono text-[10px] uppercase tracking-wider cursor-pointer"
                    >
                      <Plus className="size-3" /> Add Message
                    </button>
                  </div>

                  <div className="space-y-2">
                    {activeAnnouncements.map((ann, idx) => (
                      <div key={ann.id} className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <select
                            value={ann.icon}
                            onChange={(e) => {
                              const next = activeAnnouncements.map((item, i) =>
                                i === idx ? { ...item, icon: e.target.value as AnnouncementItem['icon'] } : item,
                              );
                              onUpdateSettings({ announcements: next });
                            }}
                            className="px-2 py-1.5 bg-b-secondary border border-border font-mono text-[11px] text-t-primary shrink-0"
                          >
                            <option value="bolt">Bolt</option>
                            <option value="card">Card</option>
                            <option value="shield">Shield</option>
                            <option value="star">Star</option>
                            <option value="check">Check</option>
                          </select>
                          <input
                            type="text"
                            value={ann.text}
                            onChange={(e) => {
                              const next = activeAnnouncements.map((item, i) =>
                                i === idx ? { ...item, text: e.target.value } : item,
                              );
                              onUpdateSettings({ announcements: next });
                            }}
                            className="flex-1 min-w-0 px-2.5 py-1.5 bg-b-secondary border border-border text-xs text-t-primary"
                          />
                          <label
                            title="Upload background image for this announcement"
                            className="px-2.5 py-1.5 border border-border bg-b-secondary hover:border-accent-500 text-t-primary hover:text-accent-text font-mono text-[10px] uppercase cursor-pointer shrink-0"
                          >
                            {ann.bgImage ? 'BG ✓' : 'BG'}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                e.target.value = '';
                                compressAndLoadImage(file, (url) => {
                                  const next = activeAnnouncements.map((item, i) =>
                                    i === idx ? { ...item, bgImage: url } : item,
                                  );
                                  onUpdateSettings({ announcements: next });
                                });
                              }}
                            />
                          </label>
                          {ann.bgImage && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = activeAnnouncements.map((item, i) =>
                                  i === idx ? { ...item, bgImage: undefined } : item,
                                );
                                onUpdateSettings({ announcements: next });
                              }}
                              title="Remove background image"
                              className="px-2 py-1.5 border border-border text-t-muted hover:text-error font-mono text-[10px] uppercase cursor-pointer shrink-0"
                            >
                              Clear BG
                            </button>
                          )}
                          {activeAnnouncements.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = activeAnnouncements.filter((_, i) => i !== idx);
                                onUpdateSettings({ announcements: next });
                              }}
                              aria-label="Delete announcement"
                              className="p-1.5 border border-border text-t-muted hover:text-error hover:border-error cursor-pointer shrink-0"
                            >
                              <X className="size-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Color Mode Toggle: Auto (Match Theme) vs Custom */}
                <div className="mt-4 pt-3 border-t border-border/70">
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-2">
                    Announcement Bar Color Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ announcementBg: '', announcementTextColor: '' })}
                      className={`px-3 py-2 border font-mono text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${
                        !isCustomAnnColors
                          ? 'border-accent-500 bg-accent-500/15 text-accent-text font-bold'
                          : 'border-border bg-b-secondary text-t-muted hover:text-t-primary'
                      }`}
                    >
                      Auto (Match Store Theme)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          announcementBg: settings.announcementBg || THEME_PRESETS[settings.theme].hex,
                          announcementTextColor: settings.announcementTextColor || '#ffffff',
                        })
                      }
                      className={`px-3 py-2 border font-mono text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${
                        isCustomAnnColors
                          ? 'border-accent-500 bg-accent-500/15 text-accent-text font-bold'
                          : 'border-border bg-b-secondary text-t-muted hover:text-t-primary'
                      }`}
                    >
                      Custom Colors
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                      Announcement Bar Background
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={settings.announcementBg || '#a855f7'}
                        onChange={(e) => onUpdateSettings({ announcementBg: e.target.value })}
                        className="h-8 w-10 bg-b-secondary border border-border cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={settings.announcementBg || ''}
                        onChange={(e) => onUpdateSettings({ announcementBg: e.target.value })}
                        placeholder="Theme default"
                        className="flex-1 min-w-0 px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-xs text-t-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                      Announcement Text Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={settings.announcementTextColor || '#ffffff'}
                        onChange={(e) => onUpdateSettings({ announcementTextColor: e.target.value })}
                        className="h-8 w-10 bg-b-secondary border border-border cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={settings.announcementTextColor || ''}
                        onChange={(e) => onUpdateSettings({ announcementTextColor: e.target.value })}
                        placeholder="Theme default"
                        className="flex-1 min-w-0 px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-xs text-t-primary"
                      />
                    </div>
                  </div>
                </div>

                {(settings.announcementBg || settings.announcementTextColor) && (
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ announcementBg: '', announcementTextColor: '' })}
                    className="mt-2 font-mono text-[10px] uppercase tracking-wider text-accent-text hover:underline cursor-pointer"
                  >
                    Reset announcement colors to theme default
                  </button>
                )}

                {/* Christmas Mode & Custom Background Image */}
                <div className="mt-4 pt-3 border-t border-border/70 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-[11px] font-bold uppercase text-t-primary">
                        🎄 Christmas Announcement Mode
                      </p>
                      <p className="text-[11px] text-t-muted">
                        Switch between Normal rotating bar and Festive Christmas bar with ornaments.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          announcementChristmasMode: !settings.announcementChristmasMode,
                        })
                      }
                      className={`px-3 py-1.5 font-mono text-[11px] font-bold uppercase cursor-pointer border shrink-0 ${
                        settings.announcementChristmasMode
                          ? 'border-success bg-success/20 text-success'
                          : 'border-border bg-b-secondary text-t-muted'
                      }`}
                    >
                      {settings.announcementChristmasMode ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">
                      Announcement Background Image (URL or Upload)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={settings.announcementBgImage || ''}
                        onChange={(e) => onUpdateSettings({ announcementBgImage: e.target.value })}
                        placeholder="Optional festive background image URL..."
                        className="flex-1 min-w-0 px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-xs text-t-primary"
                      />
                      <label className="px-3 py-1.5 border border-border bg-b-secondary hover:border-accent-500 text-t-primary hover:text-accent-text font-mono text-[10px] uppercase cursor-pointer shrink-0 flex items-center">
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0] ?? null;
                            e.target.value = '';
                            compressAndLoadImage(file, (url) => {
                              onUpdateSettings({ announcementBgImage: url });
                            });
                          }}
                        />
                      </label>
                      {settings.announcementBgImage && (
                        <button
                          type="button"
                          onClick={() => onUpdateSettings({ announcementBgImage: '' })}
                          className="px-2.5 py-1.5 border border-border text-t-muted hover:text-error font-mono text-[10px] uppercase cursor-pointer shrink-0"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Community Links & Payment Details */}
          <div className="space-y-6">
            <div className="chamfer p-6 space-y-4">
              <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary flex items-center gap-2">
                <Link2 className="size-4 text-accent-text" />
                <span>Community / Social Links</span>
              </h2>
              <div className="space-y-2.5">
                {settings.socialLinks.map((link) => (
                  <div key={link.id} className="p-3 bg-b-tertiary border border-border corner-xs space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-t-primary">
                        <SocialGlyph name={link.key} className="size-4 text-accent-text" />
                        {link.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSettings({
                              socialLinks: settings.socialLinks.map((s) =>
                                s.id === link.id ? { ...s, enabled: !s.enabled } : s,
                              ),
                            })
                          }
                          className={`px-2 py-0.5 font-mono text-[10px] uppercase corner-xs cursor-pointer ${
                            link.enabled ? 'bg-success/15 text-success' : 'bg-b-secondary text-t-muted'
                          }`}
                        >
                          {link.enabled ? 'Active' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSettings({
                              socialLinks: settings.socialLinks.filter((s) => s.id !== link.id),
                            })
                          }
                          aria-label={`Remove ${link.name}`}
                          className="p-1 text-t-muted hover:text-error cursor-pointer"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={link.href}
                        onChange={(e) =>
                          onUpdateSettings({
                            socialLinks: settings.socialLinks.map((s) =>
                              s.id === link.id ? { ...s, href: e.target.value } : s,
                            ),
                          })
                        }
                        className="flex-1 px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-[11px] text-t-primary"
                      />
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 border border-border bg-b-secondary text-t-muted hover:text-accent-text flex items-center"
                      >
                        <ExternalLink className="size-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddSocial} className="pt-3 border-t border-border space-y-2.5">
                <p className="font-mono text-[10px] uppercase text-t-muted">Add Link (YouTube, Instagram, Google Form, etc.)</p>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    required
                    value={slName}
                    onChange={(e) => setSlName(e.target.value)}
                    placeholder="Label"
                    className="col-span-2 px-2.5 py-1.5 bg-b-secondary border border-border text-xs text-t-primary"
                  />
                  <select
                    value={slKey}
                    onChange={(e) => setSlKey(e.target.value as SocialLinkItem['key'])}
                    className="px-2 py-1.5 bg-b-secondary border border-border text-xs text-t-primary"
                  >
                    {SOCIAL_KEYS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    required
                    value={slHref}
                    onChange={(e) => setSlHref(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 px-2.5 py-1.5 bg-b-secondary border border-border text-xs text-t-primary"
                  />
                  <GlitchButton type="submit" variant="primary" size="sm">
                    <Plus className="size-3.5" /> Add
                  </GlitchButton>
                </div>
              </form>
            </div>

            <div className="chamfer p-6 space-y-3">
              <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-t-primary flex items-center gap-2">
                <Check className="size-4 text-accent-text" />
                <span>Payment Account Details</span>
              </h2>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Bank Name</label>
                  <input
                    value={settings.paymentDetails.bank.bankName}
                    onChange={(e) =>
                      onUpdateSettings({
                        paymentDetails: {
                          ...settings.paymentDetails,
                          bank: { ...settings.paymentDetails.bank, bankName: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Branch</label>
                  <input
                    value={settings.paymentDetails.bank.branch}
                    onChange={(e) =>
                      onUpdateSettings({
                        paymentDetails: {
                          ...settings.paymentDetails,
                          bank: { ...settings.paymentDetails.bank, branch: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Account Holder Name</label>
                  <input
                    value={settings.paymentDetails.bank.accountName}
                    onChange={(e) =>
                      onUpdateSettings({
                        paymentDetails: {
                          ...settings.paymentDetails,
                          bank: { ...settings.paymentDetails.bank, accountName: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 bg-b-secondary border border-border text-t-primary"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Account Number</label>
                  <input
                    value={settings.paymentDetails.bank.accountNumber}
                    onChange={(e) =>
                      onUpdateSettings({
                        paymentDetails: {
                          ...settings.paymentDetails,
                          bank: { ...settings.paymentDetails.bank, accountNumber: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 bg-b-secondary border border-border font-mono text-t-primary"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-t-muted mb-1">Ez Cash Number</label>
                  <input
                    value={settings.paymentDetails.ezCash.number}
                    onChange={(e) =>
                      onUpdateSettings({
                        paymentDetails: {
                          ...settings.paymentDetails,
                          ezCash: { number: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 bg-b-secondary border border-border font-mono text-t-primary"
                  />
                </div>
              </div>

              {/* Custom Payment Methods (LTC, Binance, etc.) */}
              <div className="pt-4 border-t border-border/70 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-accent-text font-bold">
                    Custom Payment Methods (LTC, Binance, etc.)
                  </span>
                </div>

                {(settings.paymentDetails.customMethods ?? []).map((m) => (
                  <div key={m.id} className="p-3 bg-b-tertiary border border-border corner-xs space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={m.name}
                        onChange={(e) => {
                          const next = (settings.paymentDetails.customMethods ?? []).map((item) =>
                            item.id === m.id ? { ...item, name: e.target.value } : item,
                          );
                          onUpdateSettings({
                            paymentDetails: { ...settings.paymentDetails, customMethods: next },
                          });
                        }}
                        className="px-2.5 py-1 bg-b-secondary border border-border font-mono font-bold text-t-primary text-xs"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next = (settings.paymentDetails.customMethods ?? []).map((item) =>
                              item.id === m.id ? { ...item, enabled: !item.enabled } : item,
                            );
                            onUpdateSettings({
                              paymentDetails: { ...settings.paymentDetails, customMethods: next },
                            });
                          }}
                          className={`px-2 py-0.5 font-mono text-[10px] uppercase cursor-pointer border ${
                            m.enabled
                              ? 'border-accent-500 bg-accent-500/15 text-accent-text'
                              : 'border-border text-t-muted'
                          }`}
                        >
                          {m.enabled ? 'ACTIVE' : 'OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = (settings.paymentDetails.customMethods ?? []).filter(
                              (item) => item.id !== m.id,
                            );
                            onUpdateSettings({
                              paymentDetails: { ...settings.paymentDetails, customMethods: next },
                            });
                          }}
                          className="text-t-muted hover:text-error cursor-pointer p-1"
                          aria-label={`Delete ${m.name}`}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={m.details}
                      onChange={(e) => {
                        const next = (settings.paymentDetails.customMethods ?? []).map((item) =>
                          item.id === m.id ? { ...item, details: e.target.value } : item,
                        );
                        onUpdateSettings({
                          paymentDetails: { ...settings.paymentDetails, customMethods: next },
                        });
                      }}
                      placeholder="Wallet address / Account ID..."
                      className="w-full px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-t-primary text-xs"
                    />
                    <input
                      type="text"
                      value={m.note ?? ''}
                      onChange={(e) => {
                        const next = (settings.paymentDetails.customMethods ?? []).map((item) =>
                          item.id === m.id ? { ...item, note: e.target.value } : item,
                        );
                        onUpdateSettings({
                          paymentDetails: { ...settings.paymentDetails, customMethods: next },
                        });
                      }}
                      placeholder="Optional buyer instructions..."
                      className="w-full px-2.5 py-1.5 bg-b-secondary border border-border text-t-muted text-xs"
                    />
                  </div>
                ))}

                <div className="p-3 border border-dashed border-border space-y-2">
                  <p className="font-mono text-[10px] uppercase text-t-muted">Add New Payment Method</p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newPayName}
                      onChange={(e) => setNewPayName(e.target.value)}
                      placeholder="Name (e.g. Binance Pay, USDT)"
                      className="px-2.5 py-1.5 bg-b-secondary border border-border text-t-primary"
                    />
                    <input
                      type="text"
                      value={newPayDetails}
                      onChange={(e) => setNewPayDetails(e.target.value)}
                      placeholder="Wallet / ID / Number"
                      className="px-2.5 py-1.5 bg-b-secondary border border-border font-mono text-t-primary"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPayNote}
                      onChange={(e) => setNewPayNote(e.target.value)}
                      placeholder="Optional note (e.g. Send TRC20 & upload TXID)"
                      className="flex-1 min-w-0 px-2.5 py-1.5 bg-b-secondary border border-border text-t-primary"
                    />
                    <GlitchButton
                      type="button"
                      size="sm"
                      onClick={() => {
                        const name = newPayName.trim();
                        const details = newPayDetails.trim();
                        if (!name || !details) {
                          onNotify('Enter payment method name and address/ID.');
                          return;
                        }
                        const id =
                          name
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')
                            .replace(/(^-|-$)/g, '')
                            .slice(0, 32) || `pay-${Date.now().toString(36)}`;
                        const existing = settings.paymentDetails.customMethods ?? [];
                        const uniqueId = existing.some((x) => x.id === id)
                          ? `${id}-${Date.now().toString(36)}`
                          : id;
                        onUpdateSettings({
                          paymentDetails: {
                            ...settings.paymentDetails,
                            customMethods: [
                              ...existing,
                              {
                                id: uniqueId,
                                name,
                                details,
                                note: newPayNote.trim() || undefined,
                                enabled: true,
                              },
                            ],
                          },
                        });
                        setNewPayName('');
                        setNewPayDetails('');
                        setNewPayNote('');
                        onNotify(`Added payment method: ${name}`);
                      }}
                    >
                      <Plus className="size-3.5" /> Add
                    </GlitchButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Preview Lightbox */}
      {receiptPreview && receiptPreview.receiptPreviewUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setReceiptPreview(null);
          }}
        >
          <div className="max-w-xl w-full max-h-[88dvh] flex flex-col overflow-hidden chamfer chamfer-bg-primary shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between shrink-0">
              <p className="font-mono text-xs font-bold uppercase text-t-primary truncate pe-3">
                {receiptPreview.id} · {receiptPreview.receiptName}
              </p>
              <button
                type="button"
                onClick={() => setReceiptPreview(null)}
                aria-label="Close receipt preview"
                className="p-1 text-t-muted hover:text-t-primary cursor-pointer"
              >
                <X className="size-4.5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 min-h-0 flex items-center justify-center bg-black">
              <img
                src={receiptPreview.receiptPreviewUrl}
                alt={`Receipt ${receiptPreview.id}`}
                className="max-w-full max-h-[70dvh] object-contain corner-xs"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

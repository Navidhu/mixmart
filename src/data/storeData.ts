export type CategoryId = string;

export interface StoreCategoryItem {
  id: string;
  label: string;
}

export const DEFAULT_STORE_CATEGORIES: StoreCategoryItem[] = [
  { id: 'special-deals', label: 'Special Deals' },
  { id: 'discord', label: 'Discord' },
  { id: 'minecraft', label: 'Minecraft' },
  { id: 'capes', label: 'Capes' },
  { id: 'v2ray', label: 'V2Ray' },
  { id: 'vps', label: 'VPS' },
];

export type CurrencyCode = 'lkr' | 'usd' | 'eur' | 'gbp' | 'btc';

export type ThemeId = 'lime' | 'bw' | 'cyan' | 'discord' | 'sakura' | 'crimson' | 'emerald' | 'purple';

export type AdminRole = 'owner' | 'co-owner' | 'admin' | 'staff';

export type OrderStatus = 'Pending Verification' | 'Verified' | 'Completed' | 'Rejected';

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';

export interface ProductVariant {
  id: string;
  label: string;
  priceLkr: number;
  warranty?: string;
  stock: number | null; // null = unlimited
  description?: string;
  image?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  image: string;
  imageFit?: 'cover' | 'contain';
  imageBg?: string;
  badge?: 'Best seller' | 'Popular' | 'New' | 'Warranty' | 'Rare';
  inStock: boolean;
  stockCount: number | null; // null = unlimited (∞)
  priceLkr: number;
  priceMaxLkr?: number;
  summary: string;
  description: string[];
  features: string[];
  variants: ProductVariant[];
  bundleId?: string;
}

export interface BundleGroup {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  image: string;
  collageImages?: string[];
  badge?: 'Bundle';
  itemCount: number;
  priceMinLkr: number;
  priceMaxLkr: number;
  summary: string;
  productIds: string[];
}

export type CatalogEntry =
  | { kind: 'bundle'; data: BundleGroup }
  | { kind: 'product'; data: Product };

export interface CategoryInfo {
  id: Exclude<CategoryId, 'all'>;
  label: string;
  count: number;
}

export interface SocialLinkItem {
  id: string;
  name: string;
  key:
    | 'discord'
    | 'whatsapp'
    | 'tiktok'
    | 'instagram'
    | 'youtube'
    | 'telegram'
    | 'facebook'
    | 'x'
    | 'google'
    | 'map'
    | 'globe'
    | 'mail';
  href: string;
  enabled: boolean;
}

export interface RestockRequest {
  id: string;
  productId: string;
  productName: string;
  email: string;
  discordUser?: string;
  createdAt: string;
}

export interface RedeemCode {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number; // percent (1-100) or fixed LKR amount
  maxUses: number; // 0 = unlimited
  usedCount: number;
  expiresAt?: string; // YYYY-MM-DD
  active: boolean;
  createdAt: string;
}

export interface TicketMessage {
  id: string;
  sender: 'buyer' | 'admin';
  author: string;
  text: string;
  date: string;
}

export interface OrderDeliveryPayload {
  label: string;
  username?: string;
  password?: string;
  code?: string;
  instructions?: string;
}

export interface OrderChatMessage {
  id: string;
  sender: 'buyer' | 'admin';
  author: string;
  text: string;
  createdAt: string;
  delivery?: OrderDeliveryPayload;
}

export interface SupportTicket {
  id: string;
  subject: string;
  orderId?: string;
  buyerEmail: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
}

export interface CustomPaymentMethod {
  id: string;
  name: string;
  details: string;
  note?: string;
  enabled: boolean;
}

export interface PaymentDetailsConfig {
  bank: {
    bankName: string;
    branch: string;
    accountName: string;
    accountNumber: string;
  };
  ezCash: {
    number: string;
  };
  customMethods?: CustomPaymentMethod[];
}

export interface V2RayNetworkItem {
  id: string;
  name: string;
  tag: string;
}

export interface V2RayConfig {
  networks: V2RayNetworkItem[];
  paymentNotes?: {
    bank?: string;
    dialogReload?: string;
    ezCash?: string;
  };
}

export interface VpsLocationItem {
  id: string;
  flag: string;
  name: string;
}

export interface VpsConfig {
  locations: VpsLocationItem[];
  paymentNotes?: {
    bank?: string;
    card?: string;
    ezCash?: string;
  };
}

export const DEFAULT_VPS_LOCATIONS: VpsLocationItem[] = [
  { id: 'sg', flag: '🇸🇬', name: 'Singapore' },
  { id: 'us', flag: '🇺🇸', name: 'USA' },
  { id: 'ca', flag: '🇨🇦', name: 'Canada' },
  { id: 'uk', flag: '🇬🇧', name: 'United Kingdom' },
  { id: 'au', flag: '🇦🇺', name: 'Australia' },
];

export const DEFAULT_V2RAY_NETWORKS: V2RayNetworkItem[] = [
  { id: 'dialog-mobile-zoom', name: 'Dialog Mobile Zoom', tag: 'Mobile' },
  { id: 'dialog-zoom-router', name: 'Dialog Zoom (Router)', tag: 'Router' },
  { id: 'hutch-zoom', name: 'Hutch Zoom', tag: 'Mobile' },
  { id: 'airtel-260-yt', name: 'Airtel 260 YouTube', tag: 'Mobile' },
  { id: 'airtel-tiktok', name: 'Airtel TikTok', tag: 'Mobile' },
  { id: 'slt-fiber-zoom', name: 'SLT Fiber Zoom', tag: 'Fiber' },
  { id: 'slt-fiber-netflix', name: 'SLT Fiber Netflix', tag: 'Fiber' },
];

export interface AdminSettings {
  storeName: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  maintenanceEta: string;
  snowMode: boolean;
  theme: ThemeId;
  announcementEnabled: boolean;
  announcementText: string;
  announcements?: AnnouncementItem[];
  announcementBg?: string;
  announcementTextColor?: string;
  announcementChristmasMode?: boolean;
  announcementBgImage?: string;
  showPoweredBy?: boolean;
  categories?: StoreCategoryItem[];
  adminRoles?: Record<string, AdminRole>;
  v2rayConfig?: V2RayConfig;
  vpsConfig?: VpsConfig;
  socialLinks: SocialLinkItem[];
  paymentDetails: PaymentDetailsConfig;
}

export interface AnalyticsDay {
  date: string; // YYYY-MM-DD
  visits: number;
  productViews: number;
  cartAdds: number;
  orders: number;
  revenueLkr: number;
}

export interface AnalyticsState {
  totalVisits: number;
  totalProductViews: number;
  totalCartAdds: number;
  daily: AnalyticsDay[];
  recentEvents: { id: string; label: string; time: string }[];
}

export interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
  productLabel: string;
  reply?: {
    text: string;
    author: string;
    date: string;
  };
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  date: string;
  image: string;
  excerpt: string;
  content: string[];
  readTime: string;
}

export interface FaqItem {
  number: string;
  question: string;
  answer: string;
}

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  rateFromLkr: number;
  decimals: number;
}

export const OWNER_ADMIN_EMAIL = 'navidhuadeesha25@gmail.com';
export const POWERED_BY_OWNER_EMAIL = 'navidhuadeesha25@gmail.com';
export const BOOTSTRAP_ADMIN_EMAILS = [
  'navidhuadeesha25@gmail.com',
] as const;
export const DISCORD_URL = 'https://discord.gg/mixmart';

export const BRAND_ASSETS = {
  logo: '/assets/aistudio/M_-_Logo_c3cdaf74.jpg',
  banner: '/assets/aistudio/Gemini_Generated_Image-4_815d6d91.jpeg',
} as const;

export const THEME_PRESETS: Record<
  ThemeId,
  {
    id: ThemeId;
    label: string;
    rgb: string;
    hex: string;
    inkRgb: string;
    lightRgb?: string;
    lightInkRgb?: string;
  }
> = {
  lime: { id: 'lime', label: 'Glitch Lime', rgb: '180, 230, 0', hex: '#b4e600', inkRgb: '13, 18, 0' },
  bw: {
    id: 'bw',
    label: 'Mono B&W',
    rgb: '244, 244, 246',
    hex: '#f4f4f6',
    inkRgb: '12, 12, 14',
    lightRgb: '18, 18, 22',
    lightInkRgb: '255, 255, 255',
  },
  cyan: { id: 'cyan', label: 'Cyber Cyan', rgb: '0, 229, 255', hex: '#00e5ff', inkRgb: '0, 18, 24' },
  discord: { id: 'discord', label: 'Discord Blurple', rgb: '88, 101, 242', hex: '#5865f2', inkRgb: '255, 255, 255' },
  sakura: { id: 'sakura', label: 'Sakura Pink', rgb: '255, 102, 178', hex: '#ff66b2', inkRgb: '24, 6, 16' },
  crimson: { id: 'crimson', label: 'Crimson Red', rgb: '255, 59, 92', hex: '#ff3b5c', inkRgb: '255, 255, 255' },
  emerald: { id: 'emerald', label: 'Emerald MC', rgb: '34, 197, 94', hex: '#22c55e', inkRgb: '5, 22, 10' },
  purple: { id: 'purple', label: 'Royal Purple', rgb: '168, 85, 247', hex: '#a855f7', inkRgb: '255, 255, 255' },
};

export const PAYMENT_DETAILS: PaymentDetailsConfig = {
  bank: {
    bankName: "People's Bank",
    branch: 'Thimbirigasyaya',
    accountName: 'BM NAVIDHU ADEESHA BANDARA',
    accountNumber: '086200240012964',
  },
  ezCash: {
    number: '0766524365',
  },
  customMethods: [
    {
      id: 'ltc',
      name: 'Litecoin (LTC)',
      details: 'LUdfHBs1mJnuUUQG5rwQKRkqURFZBaUaRZ',
      note: 'Send LTC equivalent & upload transaction screenshot / TXID.',
      enabled: true,
    },
  ],
};

export function formatPaymentMethodLabel(
  method: string,
  paymentDetails: PaymentDetailsConfig = PAYMENT_DETAILS,
): string {
  if (method === 'bank') return paymentDetails.bank.bankName || "People's Bank";
  if (method === 'ezcash') return 'Ez Cash';
  const custom = paymentDetails.customMethods?.find((m) => m.id === method);
  if (custom) return custom.name;
  return method.toUpperCase();
}

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'discord-main',
    name: 'Discord',
    key: 'discord',
    href: DISCORD_URL,
    enabled: true,
  },
];

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  storeName: 'MixMart',
  maintenanceMode: false,
  maintenanceMessage:
    'We are upgrading MixMart with fresh stock and faster checkout. Join our Discord server for live updates and urgent orders.',
  maintenanceEta: 'Back shortly',
  snowMode: false,
  theme: 'lime',
  announcementEnabled: true,
  announcementText: '',
  showPoweredBy: true,
  categories: DEFAULT_STORE_CATEGORIES,
  socialLinks: DEFAULT_SOCIAL_LINKS,
  paymentDetails: PAYMENT_DETAILS,
};

export const DEFAULT_REDEEM_CODES: RedeemCode[] = [
  {
    id: 'rc-1',
    code: 'MIXMART10',
    type: 'percent',
    value: 10,
    maxUses: 100,
    usedCount: 0,
    active: true,
    createdAt: 'Dec 21, 2026',
  },
  {
    id: 'rc-2',
    code: 'BOOST200',
    type: 'fixed',
    value: 200,
    maxUses: 50,
    usedCount: 0,
    active: true,
    createdAt: 'Dec 21, 2026',
  },
];

export const DEFAULT_TICKETS: SupportTicket[] = [];

function getLast7Days(): AnalyticsDay[] {
  const days: AnalyticsDay[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push({
      date: d.toISOString().slice(0, 10),
      visits: 0,
      productViews: 0,
      cartAdds: 0,
      orders: 0,
      revenueLkr: 0,
    });
  }
  return days;
}

export const DEFAULT_ANALYTICS: AnalyticsState = {
  totalVisits: 0,
  totalProductViews: 0,
  totalCartAdds: 0,
  daily: getLast7Days(),
  recentEvents: [],
};

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  lkr: { code: 'lkr', label: 'LKR', symbol: 'LKR', rateFromLkr: 1, decimals: 0 },
  usd: { code: 'usd', label: 'USD', symbol: '$', rateFromLkr: 1 / 295, decimals: 2 },
  eur: { code: 'eur', label: 'EUR', symbol: '€', rateFromLkr: 0.9367 / 295, decimals: 2 },
  gbp: { code: 'gbp', label: 'GBP', symbol: '£', rateFromLkr: 0.783 / 295, decimals: 2 },
  btc: { code: 'btc', label: 'BTC', symbol: '₿', rateFromLkr: 0.00002133 / 295, decimals: 6 },
};

export interface AnnouncementItem {
  id: string;
  icon: 'bolt' | 'card' | 'shield' | 'star' | 'check';
  text: string;
  bgImage?: string;
}

export const ANNOUNCEMENTS = [
  { icon: 'bolt', text: 'Discord Boosts, Minecraft Accounts & Capes in LKR' },
  { icon: 'card', text: "Pay via People's Bank Transfer or Ez Cash & upload your receipt" },
  { icon: 'shield', text: '30 / 90 Days warranty on Discord Server Boosts' },
] as const;

export const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = ANNOUNCEMENTS.map((item, idx) => ({
  id: `ann-${idx + 1}`,
  icon: item.icon,
  text: item.text,
}));

export const CATEGORIES: CategoryInfo[] = [
  { id: 'special-deals', label: 'Special Deals', count: 1 },
  { id: 'discord', label: 'Discord', count: 1 },
  { id: 'minecraft', label: 'Minecraft', count: 1 },
  { id: 'capes', label: 'Capes', count: 7 }, // 1 bundle + 6 capes
];

export const CAPE_PRODUCTS: Product[] = [
  {
    id: 'cape-home',
    slug: 'home-cape',
    name: 'Home Cape',
    category: 'capes',
    image: '/images/mixmart/cape-home-je.png',
    imageFit: 'contain',
    imageBg: 'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.28), rgba(15, 23, 42, 0.96) 75%)',
    inStock: true,
    stockCount: null,
    priceLkr: 100,
    summary: 'Official sky portal & grass themed Minecraft Home cape.',
    description: [
      'Clean blue portal design with grassy horizon accents for your Minecraft profile.',
      'After payment via Bank Transfer or Ez Cash, upload your receipt and open a Discord ticket.',
    ],
    features: ['Official Minecraft Home Cape', 'Fast Discord ticket verification', 'Bank Transfer & Ez Cash accepted', 'MixMart buyer support'],
    variants: [{ id: 'home-std', label: 'Home Cape', priceLkr: 100, stock: null }],
    bundleId: 'minecraft-capes',
  },
  {
    id: 'cape-copper',
    slug: 'copper-cape',
    name: 'Copper Cape',
    category: 'capes',
    image: '/images/mixmart/cape-copper-je.png',
    imageFit: 'contain',
    imageBg: 'radial-gradient(circle at 50% 45%, rgba(234, 128, 72, 0.28), rgba(14, 24, 26, 0.96) 75%)',
    inStock: true,
    stockCount: null,
    priceLkr: 100,
    summary: 'Official Copper Cape Quest design with oxidized teal base.',
    description: [
      'Inspired by weathered copper blocks — warm orange meets verdigris teal.',
      'Upload your payment receipt during checkout to complete your order smoothly.',
    ],
    features: ['Official Copper Cape edition', 'Fast manual verification', 'Bank Transfer & Ez Cash', 'Ticket support included'],
    variants: [{ id: 'copper-std', label: 'Copper Cape', priceLkr: 100, stock: null }],
    bundleId: 'minecraft-capes',
  },
  {
    id: 'cape-menace',
    slug: 'menace-cape',
    name: 'Menace Cape',
    category: 'capes',
    image: '/images/mixmart/cape-menace-je.png',
    imageFit: 'contain',
    imageBg: 'radial-gradient(circle at 50% 45%, rgba(192, 38, 211, 0.28), rgba(24, 10, 18, 0.96) 75%)',
    badge: 'Popular',
    inStock: true,
    stockCount: null,
    priceLkr: 600,
    summary: 'Official Menace Cape with glowing purple Nether portal core.',
    description: [
      'Fan-favorite Menace edition featuring deep crimson crest details and a glowing purple center.',
      'Verify your Bank Transfer or Ez Cash receipt right at checkout.',
    ],
    features: ['Popular Nether portal design', 'Verified claim guide', 'Fast Discord support', 'LKR direct payment'],
    variants: [{ id: 'menace-std', label: 'Menace Cape', priceLkr: 600, stock: null }],
    bundleId: 'minecraft-capes',
  },
  {
    id: 'cape-aurora',
    slug: 'aurora-cape',
    name: 'Aurora Cape',
    category: 'capes',
    image: '/images/mixmart/cape-aurora-je.png',
    imageFit: 'contain',
    imageBg: 'radial-gradient(circle at 50% 45%, rgba(94, 234, 212, 0.26), rgba(18, 16, 32, 0.96) 75%)',
    inStock: true,
    stockCount: null,
    priceLkr: 100,
    summary: 'Pastel iridescent shimmer gradient Minecraft Aurora cape.',
    description: [
      'Soft holographic aqua, lavender, mint, and rose pixel blend.',
      'Pick yours, pay 100 LKR via Bank Transfer or Ez Cash, and upload the receipt.',
    ],
    features: ['Iridescent pastel look', 'Quick ticket delivery', 'Bank Transfer & Ez Cash', 'Support via Discord'],
    variants: [{ id: 'aurora-std', label: 'Aurora Cape', priceLkr: 100, stock: null }],
    bundleId: 'minecraft-capes',
  },
  {
    id: 'cape-builder',
    slug: 'builder-cape',
    name: 'Builder Cape',
    category: 'capes',
    image: '/images/mixmart/cape-builder-je.png',
    imageFit: 'contain',
    imageBg: 'radial-gradient(circle at 50% 45%, rgba(217, 119, 6, 0.28), rgba(20, 15, 10, 0.96) 75%)',
    inStock: true,
    stockCount: null,
    priceLkr: 100,
    summary: 'Official Builder Cape with warm oak & iron crest styling.',
    description: [
      'Built for survival builders and SMP regulars who love warm earthy tones.',
      'Submit your payment slip directly on the checkout page for rapid verification.',
    ],
    features: ['Classic craft palette', 'Simple activation steps', 'Pay with Ez Cash or Bank', 'Friendly support'],
    variants: [{ id: 'builder-std', label: 'Builder Cape', priceLkr: 100, stock: null }],
    bundleId: 'minecraft-capes',
  },
  {
    id: 'cape-cherry-blossom',
    slug: 'cherry-blossom-cape',
    name: 'Cherry Blossom Cape',
    category: 'capes',
    image: '/images/mixmart/cape-cherry-je.png',
    imageFit: 'contain',
    imageBg: 'radial-gradient(circle at 50% 45%, rgba(244, 114, 182, 0.3), rgba(24, 12, 20, 0.96) 75%)',
    badge: 'Rare',
    inStock: true,
    stockCount: null,
    priceLkr: 1500,
    summary: 'Rare official sakura pink Minecraft Cherry Blossom cape.',
    description: [
      'Our standout collector cape featuring vibrant cherry blossom pinks and soft petal highlights.',
      "Complete payment using People's Bank or Ez Cash and attach your receipt at checkout.",
    ],
    features: ['Collector sakura edition', 'High-demand rare cape', 'Priority receipt check', 'Direct LKR pricing'],
    variants: [{ id: 'cherry-std', label: 'Cherry Blossom Cape', priceLkr: 1500, stock: null }],
    bundleId: 'minecraft-capes',
  },
];

export const BUNDLES: BundleGroup[] = [
  {
    id: 'minecraft-capes',
    name: 'Minecraft Capes',
    category: 'capes',
    image: '/images/mixmart/cape-cherry-blossom.jpg',
    collageImages: [
      '/images/mixmart/cape-home-je.png',
      '/images/mixmart/cape-copper-je.png',
      '/images/mixmart/cape-menace-je.png',
      '/images/mixmart/cape-aurora-je.png',
      '/images/mixmart/cape-builder-je.png',
      '/images/mixmart/cape-cherry-je.png',
    ],
    badge: 'Bundle',
    itemCount: 6,
    priceMinLkr: 100,
    priceMaxLkr: 1500,
    summary: '6 capes — Home, Copper, Menace, Aurora, Builder & Cherry Blossom. Pick yours and open a ticket.',
    productIds: CAPE_PRODUCTS.map((c) => c.id),
  },
];

export const MAIN_PRODUCTS: Product[] = [
  {
    id: 'discord-server-boost',
    slug: 'discord-server-boost',
    name: 'Discord Server Boost',
    category: 'discord',
    image: '/images/mixmart/discord-nitro-official.webp',
    imageFit: 'contain',
    imageBg: 'linear-gradient(135deg, #2b2d31 0%, #1e1f22 100%)',
    badge: 'Best seller',
    inStock: true,
    stockCount: null,
    priceLkr: 1400,
    priceMaxLkr: 2000,
    summary: 'Warranty for 30 / 90 days. Choose 1 Month (1,400 LKR) or 3 Months (2,000 LKR).',
    description: [
      'Level up your Discord community with custom invite URLs, HD streaming, extra emoji slots, and server perks.',
      'Every order includes full 30-day warranty for the 1 Month plan and 90-day warranty for the 3 Month plan.',
    ],
    features: [
      'Warranty for 30 / 90 days',
      '1 Month — 1,400 LKR',
      '3 Month — 2,000 LKR',
      'Bank Transfer & Ez Cash accepted',
    ],
    variants: [
      { id: 'boost-1m', label: '1 Month (30 Days Warranty)', priceLkr: 1400, warranty: '30 Days', stock: null },
      { id: 'boost-3m', label: '3 Month (90 Days Warranty)', priceLkr: 2000, warranty: '90 Days', stock: null },
    ],
  },
  {
    id: 'minecraft-premium-account',
    slug: 'minecraft-premium-account',
    name: 'Minecraft Premium Account',
    category: 'minecraft',
    image: '/images/mixmart/minecraft-premium.jpg',
    imageFit: 'cover',
    badge: 'Popular',
    inStock: true,
    stockCount: null,
    priceLkr: 2500,
    summary: 'Premium Minecraft account access. Payment via Bank Transfer or Ez Cash.',
    description: [
      'Get ready to jump into Hypixel, multiplayer SMPs, and official servers with a Minecraft Premium Account.',
      "Pay 2,500 LKR via People's Bank transfer or Ez Cash, upload your receipt on checkout, and our team verifies your order swiftly.",
    ],
    features: [
      'Official server access',
      'Payment: Bank Transfer, Ez Cash',
      'Fast receipt verification',
      'Dedicated Discord support',
    ],
    variants: [
      { id: 'mc-premium', label: 'Premium Account', priceLkr: 2500, stock: null },
    ],
  },
  {
    id: 'discord-nitro-deal',
    slug: 'discord-nitro-special-deal',
    name: 'Discord Nitro — Special Deal',
    category: 'special-deals',
    image: '/images/mixmart/discord-nitro-official.webp',
    imageFit: 'contain',
    imageBg:
      'radial-gradient(circle at 50% 42%, rgba(217, 70, 239, 0.36), rgba(88, 101, 242, 0.34) 48%, rgba(16, 17, 26, 0.98) 88%)',
    badge: 'New',
    inStock: true,
    stockCount: null,
    priceLkr: 1500,
    priceMaxLkr: 2800,
    summary:
      'Limited Special Deal on Discord Nitro. HD streaming, custom emojis, 2 Server Boosts & profile perks delivered via Order Chat.',
    description: [
      'Grab Discord Nitro at a MixMart special LKR deal. Enjoy custom emojis everywhere, HD 1080p/4K screen sharing, larger uploads, and custom profile banners.',
      "After paying via People's Bank Transfer or Ez Cash and uploading your receipt, your Nitro activation link or account details will be sent directly inside your MixMart Order Chat.",
    ],
    features: [
      'Special Deal LKR pricing',
      'Official Discord Nitro perks',
      'Delivered securely in Order Chat',
      'Covered by MixMart Terms & Support',
    ],
    variants: [
      { id: 'nitro-basic-1m', label: 'Nitro Basic — 1 Month', priceLkr: 1500, stock: null },
      { id: 'nitro-full-1m', label: 'Nitro Full — 1 Month', priceLkr: 2800, stock: null },
    ],
  },
];

export const V2RAY_DEFAULT_PRODUCT: Product = {
  id: 'v2ray-30d',
  slug: 'v2ray-30d',
  name: '30 Days Paid V2Ray Config (VPN)',
  category: 'v2ray',
  image: '/assets/aistudio/Gemini_Generated_Image-4_815d6d91.jpeg',
  imageFit: 'cover',
  badge: 'Best seller',
  inStock: true,
  stockCount: null,
  priceLkr: 150,
  priceMaxLkr: 500,
  summary:
    'High speed 30-day V2Ray VPN configs for Dialog, Hutch, Airtel & SLT Fiber. 4K YouTube, Netflix & low-ping gaming.',
  description: [
    'Fast, stable, low-ping 30-day V2Ray VPN configs tuned for Dialog Zoom, Hutch Zoom, Airtel 260 YouTube, Airtel TikTok & SLT Fiber.',
    'Works on Android/PC (NetMod Syna), iOS (V2Box), and OpenWrt/Passwall routers.',
  ],
  features: [
    '30 Days Validity',
    'High Speed Download & Upload',
    'YouTube 4K & Netflix 2K/4K Supported',
    'Low Ping Gaming & Router Supported',
  ],
  variants: [
    { id: 'v2ray-100gb', label: '100GB (30 Days)', priceLkr: 150, warranty: '30 Days', stock: null },
    { id: 'v2ray-200gb', label: '200GB (30 Days)', priceLkr: 250, warranty: '30 Days', stock: null },
    { id: 'v2ray-300gb', label: '300GB (30 Days)', priceLkr: 350, warranty: '30 Days', stock: null },
    { id: 'v2ray-unlimited', label: 'Unlimited (30 Days)', priceLkr: 500, warranty: '30 Days', stock: null },
  ],
};

export const VPS_DEFAULT_PRODUCT: Product = {
  id: 'linode-vps-30d',
  slug: 'linode-vps-30d',
  name: 'Linode VPS — High-Performance Cloud Servers',
  category: 'vps',
  image: '/images/mixmart/vps-hero.png',
  imageFit: 'contain',
  badge: 'Popular',
  inStock: true,
  stockCount: null,
  priceLkr: 400,
  priceMaxLkr: 800,
  summary:
    '30-Day working Linode Cloud VPS in Singapore, USA, Canada, UK & Australia. Fast NVMe storage from LKR 400.',
  description: [
    'High-performance Linode Cloud Servers with 30-day working guarantee (non-renewable).',
    'Available across Singapore, USA, Canada, United Kingdom & Australia.',
  ],
  features: [
    '30-Day Working Guarantee (No Renew)',
    '5 Global Locations (SG, US, CA, UK, AU)',
    'Fast NVMe SSD Storage',
    'Bank Transfer, Card Payment & Ez Cash',
  ],
  variants: [
    {
      id: 'vps-2tb',
      label: '2 TB Bandwidth',
      priceLkr: 400,
      warranty: '30 Days (No Renew)',
      stock: null,
      description: '1 vCPU · 2 GB RAM · 50 GB NVMe · 2 TB Bandwidth',
    },
    {
      id: 'vps-4tb',
      label: '4 TB Bandwidth',
      priceLkr: 600,
      warranty: '30 Days (No Renew)',
      stock: null,
      description: '2 vCPU · 4 GB RAM · 80 GB NVMe · 4 TB Bandwidth',
    },
    {
      id: 'vps-5tb',
      label: '5 TB Bandwidth',
      priceLkr: 800,
      warranty: '30 Days (No Renew)',
      stock: null,
      description: '4 vCPU · 8 GB RAM · 160 GB NVMe · 5 TB Bandwidth',
    },
  ],
};

export const ALL_PRODUCTS: Product[] = [...MAIN_PRODUCTS, ...CAPE_PRODUCTS, V2RAY_DEFAULT_PRODUCT, VPS_DEFAULT_PRODUCT];

export const CATALOG_ENTRIES: CatalogEntry[] = [
  { kind: 'product', data: MAIN_PRODUCTS[2] },
  { kind: 'product', data: MAIN_PRODUCTS[0] },
  { kind: 'product', data: MAIN_PRODUCTS[1] },
  { kind: 'bundle', data: BUNDLES[0] },
  ...CAPE_PRODUCTS.map((data): CatalogEntry => ({ kind: 'product', data })),
];

export const MARQUEE_ITEMS = [
  'Special Deal · Discord Nitro from 1,500 LKR',
  'Discord Server Boost · 1,400 LKR',
  '3 Month Boost (90 Days Warranty) · 2,000 LKR',
  'Minecraft Premium Account · 2,500 LKR',
  'Home / Copper / Aurora / Builder Cape · 100 LKR',
  'Menace Cape · 600 LKR',
  'Cherry Blossom Cape · 1,500 LKR',
  "People's Bank Transfer · Thimbirigasyaya",
  'Ez Cash · 0766524365',
] as const;

export const ABOUT_PILLARS = [
  { icon: 'bolt', title: 'Fast Check', desc: 'Receipts verified quickly so you start right away.' },
  { icon: 'shield', title: 'Warranty', desc: '30 / 90 days warranty included on Discord Boosts.' },
  { icon: 'card', title: 'Easy Pay', desc: "People's Bank transfer & Ez Cash supported." },
  { icon: 'chat', title: 'Discord Support', desc: 'Open a ticket directly in our Discord server.' },
] as const;

export const SPEED_FEATURES = [
  { num: '01', icon: 'bolt', title: 'Fast Delivery', desc: 'Send your slip and receive details fast after verification.' },
  { num: '02', icon: 'shield', title: '30/90 Warranty', desc: 'Protected Discord Server Boost plans with clear coverage.' },
  { num: '03', icon: 'card', title: 'Local Payments', desc: "Pay safely in LKR via People's Bank or Ez Cash." },
  { num: '04', icon: 'chat', title: 'Ticket Support', desc: 'Real people helping you pick capes & claim accounts.' },
] as const;

export const HOW_IT_WORKS_STEPS = [
  { num: '01', icon: 'search', title: 'Pick Product', desc: 'Choose Discord Boost, Minecraft Account, or any Cape.' },
  { num: '02', icon: 'card', title: 'Pay & Upload', desc: "Send LKR to People's Bank or Ez Cash and upload your receipt." },
  { num: '03', icon: 'bolt', title: 'Receive Order', desc: 'We verify your slip and deliver through your Discord ticket.' },
] as const;

export const TRUST_STATS = [
  { num: '01', icon: 'box', value: '8', label: 'Catalog items' },
  { num: '02', icon: 'shield', value: '90d', label: 'Max boost warranty' },
  { num: '03', icon: 'card', value: '2', label: 'Local pay methods' },
  { num: '04', icon: 'star', value: '4.9', label: 'Community rating' },
] as const;

export const REVIEWS: ReviewItem[] = [
  {
    id: 'r1',
    author: '@Cosmo',
    rating: 5,
    date: 'NOV 2026',
    text: 'Purchased a 1-year Gemini Pro subscription from Mix Mart Store and had an awesome experience. Their replies were super fast and the delivery was quick and legit. Definitely 100% recommend them!',
    productLabel: 'Google Gemini Pro (1 Year) · Ref #0005',
  },
  {
    id: 'r2',
    author: '@Duliya',
    rating: 5,
    date: 'NOV 2026',
    text: 'Wasiyak Navindu malli',
    productLabel: 'Verified Discord Order · Ref #0011',
  },
  {
    id: 'r3',
    author: 'Buckshot',
    rating: 5,
    date: 'DEC 2026',
    text: 'Legit seller! Bought Google AI Pro (Family Plan) for Antigravity and the process was super smooth. Seller guided me through the setup properly and even gave a 2-month warranty. 100% recommended!',
    productLabel: 'Google AI Pro (Family Plan)',
  },
  {
    id: 'r4',
    author: 'AZRAEL',
    rating: 5,
    date: 'DEC 2026',
    text: "Excellent service! I'm really happy with my Minecraft account purchase. Everything went smoothly, and the account works perfectly. The seller was helpful and trustworthy. Highly recommended! I'll definitely buy again.",
    productLabel: 'Minecraft Premium Account',
    reply: {
      text: 'Thank you! Reach out anytime in Discord if you need anything.',
      author: 'MixMart Team',
      date: 'Dec 2026',
    },
  },
  {
    id: 'r5',
    author: 'Dyphinix',
    rating: 5,
    date: 'DEC 2026',
    text: "Amazing experience! I'm extremely satisfied with my Minecraft account purchase. The whole process was quick, easy, and hassle-free. The account works perfectly, and the seller provided excellent support throughout. Definitely a trusted seller!",
    productLabel: 'Minecraft Premium Account',
  },
  {
    id: 'r6',
    author: 'Lorenzo !',
    rating: 5,
    date: 'DEC 2026',
    text: 'Best shop to buy Minecraft account! I was a bit scared at first but they delivered quickly and explained everything clearly. Account is working 100% without any issue. Very friendly and trusted service. 10/10',
    productLabel: 'Minecraft Premium Account',
  },
  {
    id: 'r7',
    author: 'Dravixor',
    rating: 5,
    date: 'DEC 2026',
    text: 'W And Legit Store.. Builder Cape Code 10/10',
    productLabel: 'Builder Cape Code',
  },
  {
    id: 'r8',
    author: 'ピストンちゃん',
    rating: 5,
    date: 'DEC 2026',
    text: "Amazing support! I'm extremely satisfied with the support and most importantly the product. It was a quick process as soon as I sent the receipt @Mr N4vi gave me the details and gave tutorial to follow too. Highly recommended!",
    productLabel: 'Google Gemini Pro',
  },
  {
    id: 'r9',
    author: '! xItzSKB_',
    rating: 5,
    date: 'DEC 2026',
    text: 'Best shop to buy discord server members',
    productLabel: 'Discord Server Members',
  },
  {
    id: 'r10',
    author: 'B2m.Pancha',
    rating: 5,
    date: 'DEC 2026',
    text: "Absolutely Amazing Service from Mix Mart! I've personally purchased a VPS and a Minecraft account from them, and honestly, everything has been amazing. The service is excellent, the quality is great, and everything works perfectly.",
    productLabel: 'VPS & Minecraft Account',
  },
  {
    id: 'r11',
    author: 'Slimy Mc',
    rating: 5,
    date: 'DEC 2026',
    text: 'Really loved the service! Super friendly customer support, no delays at all, and everything went smoothly. Keep up the awesome work, guys!',
    productLabel: 'Verified Discord Order',
  },
  {
    id: 'r12',
    author: '★MeantAlot6788★',
    rating: 5,
    date: 'DEC 2026',
    text: 'Fire i got my giveaway! Fireee',
    productLabel: 'MixMart Giveaway Winner',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    number: '01',
    question: 'How do I pay for my order?',
    answer:
      "You can transfer in LKR to our People's Bank account (Thimbirigasyaya — 086200240012964, BM NAVIDHU ADEESHA BANDARA) or send to Ez Cash (0766524365), then upload the payment receipt right inside the checkout modal.",
  },
  {
    number: '02',
    question: 'What does the warranty & refund policy cover?',
    answer:
      'Accounts recovered by the old owner or not working within 24h get one free replacement. Cape codes that do not work (reported within 12h with a screenshot) get a new code once verified unused. Discord Server Boost plans carry 30/90-day warranty. Bans from cheating, un-secured/shared accounts, and wrong-account redemptions are not covered.',
  },
  {
    number: '03',
    question: 'How will I receive my account details or cape code?',
    answer:
      'Once your payment slip is verified, our staff sends your account credentials, Nitro link, or cape code directly inside your private MixMart Order Chat on your Orders page — with one-click copy and show/hide password controls.',
  },
  {
    number: '04',
    question: 'Where can I get support or apply a promo code?',
    answer:
      'Message us directly inside your Order Chat, open a ticket from the Orders page, or join our Discord server. If you have a redeem code, enter it inside checkout before submitting.',
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'b1',
    slug: 'how-to-pay-and-upload-receipt',
    title: 'How to pay & upload your receipt on MixMart',
    date: 'Dec 21, 2026',
    image: '/images/mixmart/discord-boost-levels.png',
    excerpt: "Step-by-step guide for People's Bank transfers and Ez Cash payments in LKR.",
    readTime: '2 min read',
    content: [
      'Add your desired product (Discord Server Boost, Minecraft Premium Account, or Minecraft Capes) to the cart and click Checkout.',
      "Choose either People's Bank Transfer (Account: 086200240012964, Branch: Thimbirigasyaya, Name: BM NAVIDHU ADEESHA BANDARA) or Ez Cash (0766524365).",
      'Copy the details with one click, complete the payment in your banking app, attach your screenshot or PDF receipt, and submit your order. Your reference ID and uploaded slip will appear immediately inside your Orders dashboard.',
    ],
  },
  {
    id: 'b2',
    slug: 'picking-your-minecraft-cape',
    title: 'All 6 Minecraft Capes available at MixMart',
    date: 'Dec 21, 2026',
    image: '/images/mixmart/cape-cherry-blossom.jpg',
    excerpt: 'Home, Copper, Aurora, Builder (100 LKR), Menace (600 LKR) & Cherry Blossom (1,500 LKR).',
    readTime: '3 min read',
    content: [
      'MixMart stocks 6 distinct Minecraft capes starting from just 100 LKR each: Home, Copper, Aurora, and Builder.',
      'Looking for something bolder? Menace is available at 600 LKR with its signature obsidian and glowing violet Nether portal look.',
      'For collectors, the rare Cherry Blossom cape is available at 1,500 LKR. Pick yours, upload your receipt, and open a ticket in our Discord server.',
    ],
  },
  {
    id: 'b3',
    slug: 'minecraft-premium-and-discord-boosts',
    title: 'Discord Server Boost warranty & Minecraft Premium guide',
    date: 'Dec 21, 2026',
    image: '/images/mixmart/minecraft-premium.jpg',
    excerpt: 'Why our 30/90-day boost warranty and 2,500 LKR Minecraft accounts are trusted.',
    readTime: '2 min read',
    content: [
      'Our Discord Server Boost plans come with full duration warranty: 30 days on the 1 Month plan (1,400 LKR) and 90 days on the 3 Month plan (2,000 LKR).',
      'Minecraft Premium Accounts are priced at 2,500 LKR with Bank Transfer and Ez Cash accepted.',
      'If you ever need assistance, join our Discord server or open a support ticket from your Orders dashboard anytime.',
    ],
  },
];

export const SERVICE_STATUS = [
  { name: 'MixMart Storefront', status: 'Operational', uptime: '99.99%', latency: '21ms' },
  { name: 'Receipt Upload Intake', status: 'Operational', uptime: '99.98%', latency: '38ms' },
  { name: "People's Bank / Ez Cash Verification", status: 'Operational', uptime: '99.95%', latency: 'Manual Fast Check' },
  { name: 'Discord Support Desk', status: 'Operational', uptime: '99.97%', latency: 'Active' },
];

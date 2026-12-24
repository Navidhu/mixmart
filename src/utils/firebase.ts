import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  AdminSettings,
  BlogPost,
  OrderChatMessage,
  OrderDeliveryPayload,
  OrderStatus,
  Product,
  RedeemCode,
  RestockRequest,
  SupportTicket,
  TicketMessage,
  TicketStatus,
} from '../data/storeData';
import type { DemoOrder } from '../components/SubPages';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

export function subscribeToAuth(cb: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, cb);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export function emailToDocId(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

// ---- Public Config (Maintenance Mode, Payment Details, Theme, Social Links) ----
export function subscribeStoreConfig(
  onData: (cfg: AdminSettings | null) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'config/public';
  return onSnapshot(
    doc(db, 'config', 'public'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        storeName: String(d.storeName ?? 'MixMart'),
        maintenanceMode: Boolean(d.maintenanceMode),
        maintenanceMessage: String(d.maintenanceMessage ?? ''),
        maintenanceEta: String(d.maintenanceEta ?? ''),
        snowMode: Boolean(d.snowMode),
        theme: d.theme,
        announcementEnabled: Boolean(d.announcementEnabled ?? true),
        announcementText: String(d.announcementText ?? ''),
        announcements: Array.isArray(d.announcements) ? d.announcements : undefined,
        announcementBg: typeof d.announcementBg === 'string' ? d.announcementBg : undefined,
        announcementTextColor: typeof d.announcementTextColor === 'string' ? d.announcementTextColor : undefined,
        announcementChristmasMode: Boolean(d.announcementChristmasMode),
        announcementBgImage: typeof d.announcementBgImage === 'string' ? d.announcementBgImage : undefined,
        showPoweredBy: d.showPoweredBy === undefined ? true : Boolean(d.showPoweredBy),
        categories: Array.isArray(d.categories) && d.categories.length > 0 ? d.categories : undefined,
        adminRoles: d.adminRoles && typeof d.adminRoles === 'object' ? d.adminRoles : undefined,
        v2rayConfig: d.v2rayConfig && typeof d.v2rayConfig === 'object' ? d.v2rayConfig : undefined,
        vpsConfig: d.vpsConfig && typeof d.vpsConfig === 'object' ? d.vpsConfig : undefined,
        socialLinks: Array.isArray(d.socialLinks) ? d.socialLinks : [],
        paymentDetails: d.paymentDetails,
      });
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.GET, path);
      }
    },
  );
}

export async function saveStoreConfig(
  settings: AdminSettings,
  canEditPoweredBy = false,
): Promise<void> {
  const path = 'config/public';
  try {
    const payload: Record<string, unknown> = {
      storeName: settings.storeName.slice(0, 60),
      maintenanceMode: Boolean(settings.maintenanceMode),
      maintenanceMessage: settings.maintenanceMessage.slice(0, 500),
      maintenanceEta: settings.maintenanceEta.slice(0, 120),
      snowMode: Boolean(settings.snowMode),
      theme: settings.theme,
      announcementEnabled: Boolean(settings.announcementEnabled),
      announcementText: settings.announcementText.slice(0, 240),
      announcementBg: (settings.announcementBg ?? '').slice(0, 40),
      announcementTextColor: (settings.announcementTextColor ?? '').slice(0, 40),
      announcementChristmasMode: Boolean(settings.announcementChristmasMode),
      announcementBgImage: (settings.announcementBgImage ?? '').slice(0, 250000),
      socialLinks: settings.socialLinks.slice(0, 15),
      paymentDetails: settings.paymentDetails,
      updatedAt: serverTimestamp(),
    };
    if (settings.categories) {
      payload.categories = settings.categories.slice(0, 30);
    }
    if (settings.announcements) {
      payload.announcements = settings.announcements.slice(0, 15);
    }
    if (settings.adminRoles) {
      payload.adminRoles = settings.adminRoles;
    }
    if (settings.v2rayConfig) {
      payload.v2rayConfig = settings.v2rayConfig;
    }
    if (settings.vpsConfig) {
      payload.vpsConfig = settings.vpsConfig;
    }
    if (canEditPoweredBy) {
      payload.showPoweredBy = settings.showPoweredBy !== false;
    }
    await setDoc(doc(db, 'config', 'public'), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---- Products ----
export function subscribeProducts(
  onData: (items: Product[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'products';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => {
        const raw = d.data() as Record<string, unknown>;
        const { updatedAt: _u, ...rest } = raw;
        return rest as unknown as Product;
      });
      onData(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    },
  );
}

export async function saveProductDoc(prod: Product): Promise<void> {
  const path = `products/${prod.id}`;
  try {
    const clean = stripUndefined({
      id: prod.id,
      slug: prod.slug.slice(0, 128),
      name: prod.name.slice(0, 120),
      category: prod.category,
      image: prod.image.slice(0, 250000),
      imageFit: prod.imageFit,
      imageBg: prod.imageBg?.slice(0, 400),
      badge: prod.badge,
      inStock: Boolean(prod.inStock),
      stockCount: prod.stockCount,
      priceLkr: Number(prod.priceLkr),
      priceMaxLkr: prod.priceMaxLkr !== undefined ? Number(prod.priceMaxLkr) : undefined,
      summary: prod.summary.slice(0, 400),
      description: prod.description.slice(0, 20),
      features: prod.features.slice(0, 20),
      variants: prod.variants.slice(0, 20),
      bundleId: prod.bundleId,
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'products', prod.id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductDoc(id: string): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---- Blog / News Posts ----
export function subscribeBlogPosts(
  onData: (posts: BlogPost[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'blogPosts';
  const q = query(collection(db, path), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => {
        const raw = d.data() as Record<string, unknown>;
        const { updatedAt: _u, ...rest } = raw;
        return rest as unknown as BlogPost;
      });
      onData(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    },
  );
}

export async function saveBlogPostDoc(post: BlogPost): Promise<void> {
  const path = `blogPosts/${post.id}`;
  try {
    const clean = stripUndefined({
      id: post.id,
      slug: post.slug.slice(0, 140),
      title: post.title.slice(0, 180),
      date: post.date.slice(0, 40),
      image: post.image.slice(0, 250000),
      excerpt: post.excerpt.slice(0, 500),
      content: post.content.slice(0, 30),
      readTime: post.readTime.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'blogPosts', post.id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBlogPostDoc(id: string): Promise<void> {
  const path = `blogPosts/${id}`;
  try {
    await deleteDoc(doc(db, 'blogPosts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---- Restock Waitlist Requests ----
export function subscribeRestockRequests(
  isAdmin: boolean,
  onData: (items: RestockRequest[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  if (!isAdmin) return () => {};
  const path = 'restockRequests';
  const q = query(collection(db, path), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as RestockRequest));
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    },
  );
}

export async function createRestockRequestDoc(req: RestockRequest): Promise<void> {
  const path = `restockRequests/${req.id}`;
  try {
    const clean = stripUndefined({
      id: req.id,
      productId: req.productId,
      productName: req.productName.slice(0, 120),
      email: req.email.trim().toLowerCase().slice(0, 180),
      discordUser: req.discordUser?.trim().slice(0, 80) || undefined,
      createdAt: req.createdAt.slice(0, 40),
    });
    await setDoc(doc(db, 'restockRequests', req.id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteRestockRequestDoc(id: string): Promise<void> {
  const path = `restockRequests/${id}`;
  try {
    await deleteDoc(doc(db, 'restockRequests', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---- Redeem Codes ----
export function subscribeRedeemCodes(
  onData: (codes: RedeemCode[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'redeemCodes';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as RedeemCode));
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    },
  );
}

export async function saveRedeemCodeDoc(code: RedeemCode): Promise<void> {
  const path = `redeemCodes/${code.id}`;
  try {
    const clean = stripUndefined({
      id: code.id,
      code: code.code.trim().toUpperCase().slice(0, 40),
      type: code.type,
      value: Number(code.value),
      maxUses: Number(code.maxUses),
      usedCount: Number(code.usedCount),
      expiresAt: code.expiresAt ? code.expiresAt.slice(0, 20) : undefined,
      active: Boolean(code.active),
      createdAt: code.createdAt.slice(0, 40),
    });
    await setDoc(doc(db, 'redeemCodes', code.id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteRedeemCodeDoc(id: string): Promise<void> {
  const path = `redeemCodes/${id}`;
  try {
    await deleteDoc(doc(db, 'redeemCodes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---- Orders ----
export function subscribeOrders(
  user: User | null,
  isAdmin: boolean,
  onData: (orders: DemoOrder[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  if (!user) {
    onData([]);
    return () => {};
  }
  const path = 'orders';
  const q = isAdmin
    ? query(collection(db, path), limit(200))
    : query(collection(db, path), where('buyerEmail', '==', (user.email ?? '').toLowerCase()), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            ...(data as unknown as DemoOrder),
            createdMs:
              typeof (data.createdAt as { toMillis?: () => number } | undefined)?.toMillis === 'function'
                ? (data.createdAt as { toMillis: () => number }).toMillis()
                : 0,
          };
        })
        .sort((a, b) => b.createdMs - a.createdMs)
        .map(({ createdMs: _c, ...rest }) => rest as DemoOrder);
      onData(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    },
  );
}

export async function createOrderDoc(order: DemoOrder): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    const clean = stripUndefined({
      id: order.id,
      date: order.date.slice(0, 40),
      totalLkr: Number(order.totalLkr),
      discountLkr: order.discountLkr !== undefined ? Number(order.discountLkr) : undefined,
      redeemCode: order.redeemCode?.slice(0, 40),
      itemsSummary: order.itemsSummary.slice(0, 1000),
      paymentMethod: order.paymentMethod,
      buyerName: order.buyerName.slice(0, 120),
      buyerEmail: order.buyerEmail.trim().toLowerCase().slice(0, 180),
      buyerUid: auth.currentUser?.uid,
      buyerPhone: order.buyerPhone.slice(0, 40),
      discordUser: order.discordUser?.slice(0, 80),
      note: order.note?.slice(0, 1000),
      receiptName: order.receiptName.slice(0, 200),
      receiptType: order.receiptType.slice(0, 100),
      receiptPreviewUrl:
        order.receiptPreviewUrl && order.receiptPreviewUrl.length <= 250000
          ? order.receiptPreviewUrl
          : undefined,
      status: 'Pending Verification',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'orders', order.id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderDoc(
  orderId: string,
  patch: {
    status?: OrderStatus;
    adminNote?: string;
    messages?: OrderChatMessage[];
    deliveries?: OrderDeliveryPayload[];
  },
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const clean = stripUndefined({
      status: patch.status,
      adminNote: patch.adminNote !== undefined ? patch.adminNote.slice(0, 1000) : undefined,
      messages: patch.messages ? patch.messages.slice(-50) : undefined,
      deliveries: patch.deliveries ? patch.deliveries.slice(-20) : undefined,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'orders', orderId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderDoc(id: string): Promise<void> {
  const path = `orders/${id}`;
  try {
    await deleteDoc(doc(db, 'orders', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---- Tickets ----
export function subscribeTickets(
  user: User | null,
  isAdmin: boolean,
  onData: (tickets: SupportTicket[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  if (!user) {
    onData([]);
    return () => {};
  }
  const path = 'tickets';
  const q = isAdmin
    ? query(collection(db, path), limit(200))
    : query(collection(db, path), where('buyerEmail', '==', (user.email ?? '').toLowerCase()), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          const createdMs =
            typeof (data.createdAt as { toMillis?: () => number } | undefined)?.toMillis === 'function'
              ? (data.createdAt as { toMillis: () => number }).toMillis()
              : 0;
          return {
            createdMs,
            ticket: {
              id: String(data.id),
              subject: String(data.subject),
              orderId: data.orderId ? String(data.orderId) : undefined,
              buyerEmail: String(data.buyerEmail),
              status: data.status as TicketStatus,
              createdAt: String(data.createdAtLabel ?? ''),
              updatedAt: String(data.updatedAtLabel ?? ''),
              messages: Array.isArray(data.messages) ? (data.messages as TicketMessage[]) : [],
            },
          };
        })
        .sort((a, b) => b.createdMs - a.createdMs)
        .map((x) => x.ticket);
      onData(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    },
  );
}

export async function createTicketDoc(ticket: SupportTicket): Promise<void> {
  const path = `tickets/${ticket.id}`;
  try {
    const clean = stripUndefined({
      id: ticket.id,
      subject: ticket.subject.slice(0, 180),
      orderId: ticket.orderId?.slice(0, 128),
      buyerEmail: ticket.buyerEmail.trim().toLowerCase().slice(0, 180),
      buyerUid: auth.currentUser?.uid,
      status: 'Open',
      createdAtLabel: ticket.createdAt.slice(0, 40),
      updatedAtLabel: ticket.updatedAt.slice(0, 40),
      messages: ticket.messages.slice(-50),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'tickets', ticket.id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTicketDoc(
  ticketId: string,
  patch: { status?: TicketStatus; messages?: TicketMessage[]; updatedAtLabel: string },
): Promise<void> {
  const path = `tickets/${ticketId}`;
  try {
    const clean = stripUndefined({
      status: patch.status,
      messages: patch.messages ? patch.messages.slice(-50) : undefined,
      updatedAtLabel: patch.updatedAtLabel.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'tickets', ticketId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTicketDoc(id: string): Promise<void> {
  const path = `tickets/${id}`;
  try {
    await deleteDoc(doc(db, 'tickets', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---- Admin Allowlist ----
export function subscribeAdminEmails(
  isAdmin: boolean,
  onData: (emails: string[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  if (!isAdmin) return () => {};
  const path = 'admins';
  const q = query(collection(db, path), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs
          .map((d) => String(d.data().email ?? '').trim().toLowerCase())
          .filter(Boolean),
      );
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    },
  );
}

export async function addAdminDoc(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const id = emailToDocId(normalized);
  const path = `admins/${id}`;
  try {
    await setDoc(doc(db, 'admins', id), {
      email: normalized,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAdminDoc(email: string): Promise<void> {
  const id = emailToDocId(email);
  const path = `admins/${id}`;
  try {
    await deleteDoc(doc(db, 'admins', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

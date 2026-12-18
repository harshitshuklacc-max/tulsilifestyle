import { createDefaultStorefront } from '../data/defaultStorefront.ts';
import type {
  AdminDashboardPayload,
  BookingStatus,
  CustomerEnquiry,
  EnquiryStatus,
  RepairBooking,
  StorefrontPayload,
} from '../types.ts';

const STORE_KEY = 'tulsi_local_storefront_v1';
const AUTH_KEY = 'tulsi_local_admin_auth_v1';

function createInitialAdminPayload(): AdminDashboardPayload {
  return {
    ...createDefaultStorefront(),
    repairBookings: [],
    enquiries: [],
  };
}

export function getLocalAdminPayload(): AdminDashboardPayload {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdminDashboardPayload>;
      if (parsed && parsed.storeInfo && parsed.banners && Array.isArray(parsed.products)) {
        return {
          ...createInitialAdminPayload(),
          ...parsed,
          repairBookings: Array.isArray(parsed.repairBookings) ? parsed.repairBookings : [],
          enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return createInitialAdminPayload();
}

export function saveLocalAdminPayload(next: AdminDashboardPayload): AdminDashboardPayload {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function getLocalPublicStorefront(): StorefrontPayload {
  const s = getLocalAdminPayload();
  return {
    storeInfo: s.storeInfo,
    banners: s.banners,
    brands: s.brands.filter((b) => b.active),
    categories: s.categories.filter((c) => c.active),
    products: s.products,
    offers: s.offers.filter((o) => o.active),
    repairServices: s.repairServices.filter((r) => r.active),
    reviews: s.reviews.filter((rev) => rev.visible),
  };
}

export function saveLocalBooking(input: {
  fullName: string;
  mobileNumber: string;
  watchBrand: string;
  watchModel: string;
  repairIssue: string;
  preferredDate: string;
  additionalDetails?: string;
}): RepairBooking {
  const state = getLocalAdminPayload();
  const now = new Date().toISOString();
  const randCode = Math.floor(1000 + Math.random() * 9000);
  const booking: RepairBooking = {
    id: `bk-${Date.now().toString(36)}`,
    referenceCode: `TL-${randCode}`,
    fullName: input.fullName.trim(),
    mobileNumber: input.mobileNumber.trim(),
    watchBrand: input.watchBrand.trim(),
    watchModel: input.watchModel.trim() || 'Not Specified',
    repairIssue: input.repairIssue.trim(),
    preferredDate: input.preferredDate.trim(),
    additionalDetails: (input.additionalDetails || '').trim(),
    status: 'Pending',
    createdAt: now,
    updatedAt: now,
  };
  saveLocalAdminPayload({
    ...state,
    repairBookings: [booking, ...state.repairBookings],
  });
  return booking;
}

export function saveLocalEnquiry(input: {
  customerName: string;
  mobileNumber: string;
  productId?: string;
  productName?: string;
  brand?: string;
  message: string;
}): CustomerEnquiry {
  const state = getLocalAdminPayload();
  const enquiry: CustomerEnquiry = {
    id: `enq-${Date.now().toString(36)}`,
    customerName: input.customerName.trim() || 'Showroom Visitor',
    mobileNumber: input.mobileNumber.trim() || 'WhatsApp Direct',
    productId: input.productId || '',
    productName: input.productName || '',
    brand: input.brand || '',
    message: input.message.trim(),
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  saveLocalAdminPayload({
    ...state,
    enquiries: [enquiry, ...state.enquiries],
  });
  return enquiry;
}

export function updateLocalBookingStatus(id: string, status: BookingStatus): void {
  const state = getLocalAdminPayload();
  saveLocalAdminPayload({
    ...state,
    repairBookings: state.repairBookings.map((b) =>
      b.id === id ? { ...b, status, updatedAt: new Date().toISOString() } : b,
    ),
  });
}

export function updateLocalEnquiryStatus(id: string, status: EnquiryStatus): void {
  const state = getLocalAdminPayload();
  saveLocalAdminPayload({
    ...state,
    enquiries: state.enquiries.map((e) => (e.id === id ? { ...e, status } : e)),
  });
}

// Local Web Crypto admin auth fallback when deployed statically without Express backend
async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function isLocalAdminClaimed(): boolean {
  try {
    return Boolean(window.localStorage.getItem(AUTH_KEY));
  } catch {
    return false;
  }
}

export async function claimLocalAdminPassword(password: string): Promise<boolean> {
  if (password.length < 8) return false;
  const salt = crypto.randomUUID();
  const hash = await sha256Hex(`${salt}:${password}`);
  window.localStorage.setItem(AUTH_KEY, JSON.stringify({ salt, hash }));
  return true;
}

export async function verifyLocalAdminPassword(password: string): Promise<boolean> {
  try {
    const raw = window.localStorage.getItem(AUTH_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { salt: string; hash: string };
    const candidate = await sha256Hex(`${parsed.salt}:${password}`);
    return candidate === parsed.hash;
  } catch {
    return false;
  }
}

export async function tryJsonFetch<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, init);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return null;
    }
    const json = (await res.json()) as T;
    if (!res.ok) {
      throw Object.assign(new Error((json as { error?: string }).error || 'Request failed'), {
        httpStatus: res.status,
      });
    }
    return json;
  } catch (err) {
    if (err && typeof err === 'object' && 'httpStatus' in err) {
      throw err;
    }
    return null;
  }
}

export function executeLocalAdminRequest(url: string, init: RequestInit = {}): Record<string, unknown> {
  const method = (init.method || 'GET').toUpperCase();
  const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {};
  const state = getLocalAdminPayload();

  if (url === '/api/admin/dashboard' && method === 'GET') {
    return state as unknown as Record<string, unknown>;
  }

  if (url === '/api/admin/upload' && method === 'POST') {
    const dataUrl = String(body.dataUrl || '');
    if (!/^data:image\/(?:jpeg|png|webp);base64,/.test(dataUrl)) {
      throw new Error('Only JPEG, PNG, or WebP images are supported.');
    }
    return { url: dataUrl };
  }

  if (url === '/api/admin/store-info' && method === 'PUT') {
    const storeInfo = { ...state.storeInfo, ...(body as Partial<typeof state.storeInfo>) };
    saveLocalAdminPayload({ ...state, storeInfo });
    return { storeInfo };
  }

  if (url === '/api/admin/banners' && method === 'PUT') {
    const banners = { ...state.banners, ...(body as Partial<typeof state.banners>) };
    saveLocalAdminPayload({ ...state, banners });
    return { banners };
  }

  if (url === '/api/admin/products' && method === 'POST') {
    const rawPrice = typeof body.price === 'number' ? body.price : null;
    const isDemo = Boolean(body.isDemo);
    const product = {
      id: `prod-${Date.now().toString(36)}`,
      name: String(body.name || 'Untitled Timepiece'),
      brand: String(body.brand || 'TITAN').toUpperCase(),
      category: String(body.category || "Men's Watches"),
      price: rawPrice,
      priceLabel:
        String(body.priceLabel || '') ||
        (rawPrice !== null ? `₹${rawPrice.toLocaleString('en-IN')}` : isDemo ? 'Demo Showcase — Enquire for Store Price' : 'Enquire for Price'),
      isDemo,
      description: String(body.description || ''),
      imageUrl: String(body.imageUrl || '/src/assets/images/watch_titan_mens_1797575727781.jpg'),
      inStock: body.inStock !== undefined ? Boolean(body.inStock) : true,
      featured: Boolean(body.featured),
      createdAt: new Date().toISOString(),
    };
    saveLocalAdminPayload({ ...state, products: [product, ...state.products] });
    return { product };
  }

  if (url.startsWith('/api/admin/products/')) {
    const id = url.replace('/api/admin/products/', '');
    if (method === 'PUT') {
      const products = state.products.map((p) => {
        if (p.id !== id) return p;
        const nextPrice = body.price === null ? null : typeof body.price === 'number' ? body.price : p.price;
        const nextIsDemo = body.isDemo !== undefined ? Boolean(body.isDemo) : p.isDemo;
        const nextLabel =
          nextPrice !== null
            ? `₹${nextPrice.toLocaleString('en-IN')}`
            : nextIsDemo
              ? 'Demo Showcase — Enquire for Store Price'
              : 'Enquire for Price';
        return { ...p, ...body, price: nextPrice, isDemo: nextIsDemo, priceLabel: nextLabel };
      });
      saveLocalAdminPayload({ ...state, products });
      return { product: products.find((p) => p.id === id) };
    }
    if (method === 'DELETE') {
      saveLocalAdminPayload({ ...state, products: state.products.filter((p) => p.id !== id) });
      return { deleted: true };
    }
  }

  if (url === '/api/admin/brands' && method === 'POST') {
    const brand = {
      id: `brand-${Date.now().toString(36)}`,
      name: String(body.name || 'BRAND').toUpperCase(),
      tagline: String(body.tagline || 'Curated Timepieces'),
      featured: true,
      active: true,
    };
    saveLocalAdminPayload({ ...state, brands: [...state.brands, brand] });
    return { brand };
  }
  if (url.startsWith('/api/admin/brands/') && method === 'DELETE') {
    const id = url.replace('/api/admin/brands/', '');
    saveLocalAdminPayload({ ...state, brands: state.brands.filter((b) => b.id !== id) });
    return { deleted: true };
  }

  if (url === '/api/admin/categories' && method === 'POST') {
    const name = String(body.name || 'New Category');
    const category = {
      id: `cat-${Date.now().toString(36)}`,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      active: true,
    };
    saveLocalAdminPayload({ ...state, categories: [...state.categories, category] });
    return { category };
  }
  if (url.startsWith('/api/admin/categories/') && method === 'DELETE') {
    const id = url.replace('/api/admin/categories/', '');
    saveLocalAdminPayload({ ...state, categories: state.categories.filter((c) => c.id !== id) });
    return { deleted: true };
  }

  if (url === '/api/admin/offers' && method === 'POST') {
    const offer = {
      id: `offer-${Date.now().toString(36)}`,
      title: String(body.title || 'EXCLUSIVE WATCH OFFERS'),
      discountText: String(body.discountText || 'SPECIAL OFFER'),
      brandsText: String(body.brandsText || ''),
      description: String(body.description || ''),
      validUntil: String(body.validUntil || 'Limited Time'),
      active: true,
    };
    saveLocalAdminPayload({ ...state, offers: [offer, ...state.offers] });
    return { offer };
  }
  if (url.startsWith('/api/admin/offers/')) {
    const id = url.replace('/api/admin/offers/', '');
    if (method === 'PUT') {
      const offers = state.offers.map((o) => (o.id === id ? { ...o, ...body } : o));
      saveLocalAdminPayload({ ...state, offers });
      return { offer: offers.find((o) => o.id === id) };
    }
    if (method === 'DELETE') {
      saveLocalAdminPayload({ ...state, offers: state.offers.filter((o) => o.id !== id) });
      return { deleted: true };
    }
  }

  if (url === '/api/admin/services' && method === 'POST') {
    const service = {
      id: `srv-${Date.now().toString(36)}`,
      title: String(body.title || 'Watch Service'),
      description: String(body.description || ''),
      turnaround: String(body.turnaround || 'In-Store Assessment'),
      active: true,
    };
    saveLocalAdminPayload({ ...state, repairServices: [...state.repairServices, service] });
    return { service };
  }
  if (url.startsWith('/api/admin/services/')) {
    const id = url.replace('/api/admin/services/', '');
    if (method === 'PUT') {
      const repairServices = state.repairServices.map((s) => (s.id === id ? { ...s, ...body } : s));
      saveLocalAdminPayload({ ...state, repairServices });
      return { service: repairServices.find((s) => s.id === id) };
    }
    if (method === 'DELETE') {
      saveLocalAdminPayload({ ...state, repairServices: state.repairServices.filter((s) => s.id !== id) });
      return { deleted: true };
    }
  }

  if (url === '/api/admin/reviews' && method === 'POST') {
    const review = {
      id: `rev-${Date.now().toString(36)}`,
      author: String(body.author || 'CUSTOMER').toUpperCase(),
      quote: String(body.quote || ''),
      source: String(body.source || 'Customer Review'),
      sentiment: (body.sentiment as 'positive' | 'neutral' | 'critical') || 'positive',
      visible: true,
      createdAt: new Date().toISOString(),
    };
    saveLocalAdminPayload({ ...state, reviews: [review, ...state.reviews] });
    return { review };
  }
  if (url.startsWith('/api/admin/reviews/')) {
    const id = url.replace('/api/admin/reviews/', '');
    if (method === 'PUT') {
      const reviews = state.reviews.map((r) => (r.id === id ? { ...r, ...body } : r));
      saveLocalAdminPayload({ ...state, reviews });
      return { review: reviews.find((r) => r.id === id) };
    }
    if (method === 'DELETE') {
      saveLocalAdminPayload({ ...state, reviews: state.reviews.filter((r) => r.id !== id) });
      return { deleted: true };
    }
  }

  if (url.startsWith('/api/admin/bookings/')) {
    const id = url.replace('/api/admin/bookings/', '');
    if (method === 'PUT') {
      updateLocalBookingStatus(id, body.status as BookingStatus);
      return { booking: getLocalAdminPayload().repairBookings.find((b) => b.id === id) };
    }
    if (method === 'DELETE') {
      saveLocalAdminPayload({ ...state, repairBookings: state.repairBookings.filter((b) => b.id !== id) });
      return { deleted: true };
    }
  }

  if (url.startsWith('/api/admin/enquiries/')) {
    const id = url.replace('/api/admin/enquiries/', '');
    if (method === 'PUT') {
      updateLocalEnquiryStatus(id, body.status as EnquiryStatus);
      return { enquiry: getLocalAdminPayload().enquiries.find((e) => e.id === id) };
    }
    if (method === 'DELETE') {
      saveLocalAdminPayload({ ...state, enquiries: state.enquiries.filter((e) => e.id !== id) });
      return { deleted: true };
    }
  }

  throw new Error('Unsupported local admin action.');
}


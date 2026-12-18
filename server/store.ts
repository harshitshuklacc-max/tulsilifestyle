import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  AdminDashboardPayload,
  BannersConfig,
  BookingStatus,
  BrandItem,
  CategoryItem,
  CustomerEnquiry,
  EnquiryStatus,
  OfferItem,
  ProductItem,
  RepairBooking,
  RepairServiceItem,
  ReviewItem,
  StoreInfo,
  StorefrontPayload,
} from '../src/types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'tulsi-store.json');

interface DatabaseState extends AdminDashboardPayload {}

function createInitialState(): DatabaseState {
  const now = new Date().toISOString();
  return {
    storeInfo: {
      name: 'TULSI LIFESTYLE',
      tagline: 'Best Watch Shop in Raipur | Watch Service Center | Smartwatch Repair Centre',
      address: 'Gaurav Path, Beside Fab Care, Civil Lines, Raipur, Chhattisgarh 492001, India.',
      phone: '+91 90396 92220',
      whatsappNumber: '919039692220',
      hours: 'Open until 9:00 PM (confirm other timings with owner)',
      justdialRating: '4.8',
      justdialVotes: 818,
      googleRating: '',
      googleReviewCount: '',
      mapsSearchQuery: 'Tulsi Lifestyle, Gaurav Path, Civil Lines, Raipur, Chhattisgarh 492001',
      developerCredit: 'Designed & Developed by HKS Web Development Company.',
      developerPhone: '+91 94061 12110',
    },
    banners: {
      heroEyebrow: 'Civil Lines, Raipur · Watch Boutique & Atelier',
      heroHeadline: 'TIMELESS STYLE.\nEXCEPTIONAL CRAFTSMANSHIP.',
      heroSubheading:
        'Discover premium watches, iconic brands and professional watch repair services at Tulsi Lifestyle, Raipur.',
      heroImageUrl: '/src/assets/images/hero_luxury_chronograph_1797575726442.jpg',
      heroCtaPrimary: 'EXPLORE COLLECTION',
      heroCtaSecondary: 'BOOK A REPAIR',
      serviceHeadline: 'YOUR TIMEPIECE DESERVES EXPERT CARE.',
      serviceSubheading:
        'Dedicated watch servicing, battery replacement, strap fitting, and smartwatch diagnostics at our Civil Lines repair centre.',
      serviceImageUrl: '/src/assets/images/repair_atelier_workbench_1797575729209.jpg',
    },
    brands: [
      { id: 'brand-titan', name: 'TITAN', tagline: 'Indian Horological Heritage & Edge Precision', featured: true, active: true },
      { id: 'brand-casio', name: 'CASIO', tagline: 'Edifice Chronographs, G-Shock & Classic Digital', featured: true, active: true },
      { id: 'brand-tommy', name: 'TOMMY HILFIGER', tagline: 'Signature Contemporary Dress & Sport Styling', featured: true, active: true },
      { id: 'brand-dk', name: 'DANIEL KLEIN', tagline: 'Modern European Minimalism & Everyday Elegance', featured: true, active: true },
    ],
    categories: [
      { id: 'cat-mens', name: "Men's Watches", slug: 'mens-watches', active: true },
      { id: 'cat-womens', name: "Women's Watches", slug: 'womens-watches', active: true },
      { id: 'cat-luxury', name: 'Luxury Watches', slug: 'luxury-watches', active: true },
      { id: 'cat-smart', name: 'Smartwatches', slug: 'smartwatches', active: true },
      { id: 'cat-casual', name: 'Casual Watches', slug: 'casual-watches', active: true },
      { id: 'cat-formal', name: 'Formal Watches', slug: 'formal-watches', active: true },
    ],
    products: [
      {
        id: 'prod-demo-1',
        name: 'Titan Classic Sunburst Dress (Demo Showcase)',
        brand: 'TITAN',
        category: 'Formal Watches',
        price: null,
        priceLabel: 'Demo Showcase — Enquire for Store Price',
        isDemo: true,
        description:
          'Demo showcase piece illustrating our formal dress watch curation. Visit Tulsi Lifestyle or enquire via WhatsApp for live store inventory and pricing.',
        imageUrl: '/src/assets/images/watch_titan_mens_1797575727781.jpg',
        inStock: true,
        featured: true,
        createdAt: now,
      },
      {
        id: 'prod-demo-2',
        name: 'Daniel Klein Pearl Mesh Edition (Demo Showcase)',
        brand: 'DANIEL KLEIN',
        category: "Women's Watches",
        price: null,
        priceLabel: 'Demo Showcase — Enquire for Store Price',
        isDemo: true,
        description:
          'Demo showcase piece highlighting our women’s mother-of-pearl and Milanese mesh collection. Contact the showroom for current variants.',
        imageUrl: '/src/assets/images/watch_womens_rose_1797575727049.jpg',
        inStock: true,
        featured: true,
        createdAt: now,
      },
      {
        id: 'prod-demo-3',
        name: 'Casio Precision Steel Chronograph (Demo Showcase)',
        brand: 'CASIO',
        category: "Men's Watches",
        price: null,
        priceLabel: 'Demo Showcase — Enquire for Store Price',
        isDemo: true,
        description:
          'Demo showcase piece representing our stainless-steel tachymeter chronograph lineup. Owner updates live stock and prices in Admin.',
        imageUrl: '/src/assets/images/watch_casio_chronograph_1797575727511.jpg',
        inStock: true,
        featured: true,
        createdAt: now,
      },
      {
        id: 'prod-demo-4',
        name: 'Tommy Hilfiger Heritage Automatic Style (Demo Showcase)',
        brand: 'TOMMY HILFIGER',
        category: 'Luxury Watches',
        price: null,
        priceLabel: 'Demo Showcase — Enquire for Store Price',
        isDemo: true,
        description:
          'Demo showcase piece representing flagship luxury chronographs curated at our Civil Lines boutique in Raipur.',
        imageUrl: '/src/assets/images/hero_luxury_chronograph_1797575726442.jpg',
        inStock: true,
        featured: true,
        createdAt: now,
      },
      {
        id: 'prod-demo-5',
        name: 'Connected AMOLED Titanium Smartwatch (Demo Showcase)',
        brand: 'TITAN',
        category: 'Smartwatches',
        price: null,
        priceLabel: 'Demo Showcase — Enquire for Store Price',
        isDemo: true,
        description:
          'Demo showcase piece for our smartwatch sales and dedicated Smartwatch Repair Centre offerings in Raipur.',
        imageUrl: '/src/assets/images/watch_smartwatch_editorial_1797575726487.jpg',
        inStock: true,
        featured: true,
        createdAt: now,
      },
      {
        id: 'prod-demo-6',
        name: 'Casio Minimalist Everyday Steel (Demo Showcase)',
        brand: 'CASIO',
        category: 'Casual Watches',
        price: null,
        priceLabel: 'Demo Showcase — Enquire for Store Price',
        isDemo: true,
        description:
          'Demo showcase piece illustrating our versatile casual watch assortment. Ask via WhatsApp for available dial colors.',
        imageUrl: '/src/assets/images/watch_casio_chronograph_1797575727511.jpg',
        inStock: true,
        featured: false,
        createdAt: now,
      },
    ],
    offers: [
      {
        id: 'offer-seasonal-50',
        title: 'EXCLUSIVE WATCH OFFERS',
        discountText: 'UP TO 50% OFF',
        brandsText: 'TITAN | TOMMY HILFIGER | CASIO | DANIEL KLEIN',
        description: 'Selected collection privileges available in-store at Civil Lines, Raipur. Terms apply on participating models.',
        validUntil: 'Limited Store Promotion',
        active: true,
      },
    ],
    repairServices: [
      {
        id: 'srv-1',
        title: 'Watch Servicing',
        description: 'Complete movement inspection, ultrasonic cleaning, lubrication, and accuracy regulation.',
        turnaround: 'In-Store Assessment',
        active: true,
      },
      {
        id: 'srv-2',
        title: 'Watch Battery Replacement',
        description: 'Genuine high-drain silver-oxide cell replacement with gasket seal check.',
        turnaround: 'Same-Day Service',
        active: true,
      },
      {
        id: 'srv-3',
        title: 'Smartwatch Repair',
        description: 'Display, charging module, battery, sensor diagnostics, and strap hardware support.',
        turnaround: 'Diagnostic Quote',
        active: true,
      },
      {
        id: 'srv-4',
        title: 'Watch Strap Replacement',
        description: 'Precision fitting for genuine leather, stainless steel link resizing, Milanese mesh, and silicone straps.',
        turnaround: 'While You Wait',
        active: true,
      },
      {
        id: 'srv-5',
        title: 'Watch Maintenance',
        description: 'Preventive case polishing, crown & stem alignment, water-resistance gasket renewal.',
        turnaround: 'Scheduled Care',
        active: true,
      },
      {
        id: 'srv-6',
        title: 'General Watch Repair',
        description: 'Crystal replacement, hand refitting, clasp repair, and quartz/mechanical troubleshooting.',
        turnaround: 'Bench Estimate',
        active: true,
      },
    ],
    reviews: [
      {
        id: 'rev-1',
        author: 'CAPTAIN AMERICA',
        quote: 'Overall excellent experience Staff behaviour & collection are👌👌',
        source: 'Customer Review',
        sentiment: 'positive',
        visible: true,
        createdAt: now,
      },
      {
        id: 'rev-2',
        author: 'INDRAJEET SEN',
        quote: 'Provide good quality watch and good customer communication',
        source: 'Customer Review',
        sentiment: 'positive',
        visible: true,
        createdAt: now,
      },
      {
        id: 'rev-3',
        author: 'FARAAZ PRADHAN',
        quote: 'Owner behaviour is absolute best.',
        source: 'Customer Review',
        sentiment: 'positive',
        visible: true,
        createdAt: now,
      },
    ],
    repairBookings: [],
    enquiries: [],
  };
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function writeStoreAtomic(state: DatabaseState): void {
  ensureDataDir();
  const tmpFile = `${DB_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

let cachedState: DatabaseState | null = null;

export function getDbState(): DatabaseState {
  if (cachedState) {
    return cachedState;
  }
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialState();
    writeStoreAtomic(initial);
    cachedState = initial;
    return cachedState;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    cachedState = JSON.parse(raw) as DatabaseState;
    return cachedState;
  } catch {
    const initial = createInitialState();
    writeStoreAtomic(initial);
    cachedState = initial;
    return cachedState;
  }
}

function commitState(next: DatabaseState): DatabaseState {
  cachedState = next;
  writeStoreAtomic(next);
  return next;
}

export function cleanText(input: unknown, maxLen = 500): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

export function sanitizeImageUrl(input: unknown): string {
  const str = cleanText(input, 600);
  if (!str) return '/src/assets/images/watch_titan_mens_1797575727781.jpg';
  if (str.startsWith('/src/assets/') || str.startsWith('/uploads/')) {
    return str;
  }
  try {
    const parsed = new URL(str);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // reject invalid or javascript:/data: URLs
  }
  return '/src/assets/images/watch_titan_mens_1797575727781.jpg';
}

export function getPublicStorefront(): StorefrontPayload {
  const s = getDbState();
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

export function getAdminDashboard(): AdminDashboardPayload {
  return getDbState();
}

export function updateStoreInfo(patch: Partial<StoreInfo>): StoreInfo {
  const s = getDbState();
  const nextInfo: StoreInfo = {
    name: cleanText(patch.name, 120) || s.storeInfo.name,
    tagline: cleanText(patch.tagline, 240) || s.storeInfo.tagline,
    address: cleanText(patch.address, 300) || s.storeInfo.address,
    phone: cleanText(patch.phone, 40) || s.storeInfo.phone,
    whatsappNumber: cleanText(patch.whatsappNumber, 30).replace(/[^\d]/g, '') || s.storeInfo.whatsappNumber,
    hours: cleanText(patch.hours, 160) || s.storeInfo.hours,
    justdialRating: cleanText(patch.justdialRating, 12) || s.storeInfo.justdialRating,
    justdialVotes:
      typeof patch.justdialVotes === 'number' && Number.isFinite(patch.justdialVotes) && patch.justdialVotes >= 0
        ? Math.round(patch.justdialVotes)
        : s.storeInfo.justdialVotes,
    googleRating: patch.googleRating !== undefined ? cleanText(patch.googleRating, 12) : s.storeInfo.googleRating,
    googleReviewCount:
      patch.googleReviewCount !== undefined ? cleanText(patch.googleReviewCount, 24) : s.storeInfo.googleReviewCount,
    mapsSearchQuery: cleanText(patch.mapsSearchQuery, 200) || s.storeInfo.mapsSearchQuery,
    developerCredit: cleanText(patch.developerCredit, 160) || s.storeInfo.developerCredit,
    developerPhone: cleanText(patch.developerPhone, 40) || s.storeInfo.developerPhone,
  };
  commitState({ ...s, storeInfo: nextInfo });
  return nextInfo;
}

export function updateBanners(patch: Partial<BannersConfig>): BannersConfig {
  const s = getDbState();
  const nextBanners: BannersConfig = {
    heroEyebrow: cleanText(patch.heroEyebrow, 160) || s.banners.heroEyebrow,
    heroHeadline: cleanText(patch.heroHeadline, 200) || s.banners.heroHeadline,
    heroSubheading: cleanText(patch.heroSubheading, 320) || s.banners.heroSubheading,
    heroImageUrl: patch.heroImageUrl ? sanitizeImageUrl(patch.heroImageUrl) : s.banners.heroImageUrl,
    heroCtaPrimary: cleanText(patch.heroCtaPrimary, 60) || s.banners.heroCtaPrimary,
    heroCtaSecondary: cleanText(patch.heroCtaSecondary, 60) || s.banners.heroCtaSecondary,
    serviceHeadline: cleanText(patch.serviceHeadline, 200) || s.banners.serviceHeadline,
    serviceSubheading: cleanText(patch.serviceSubheading, 320) || s.banners.serviceSubheading,
    serviceImageUrl: patch.serviceImageUrl ? sanitizeImageUrl(patch.serviceImageUrl) : s.banners.serviceImageUrl,
  };
  commitState({ ...s, banners: nextBanners });
  return nextBanners;
}

export function addProduct(input: Partial<ProductItem>): ProductItem {
  const s = getDbState();
  const rawPrice = typeof input.price === 'number' && Number.isFinite(input.price) && input.price >= 0 ? input.price : null;
  const isDemo = Boolean(input.isDemo);
  const priceLabel =
    cleanText(input.priceLabel, 80) ||
    (rawPrice !== null ? `₹${rawPrice.toLocaleString('en-IN')}` : isDemo ? 'Demo Showcase — Enquire for Store Price' : 'Enquire for Price');
  const item: ProductItem = {
    id: `prod-${crypto.randomUUID().slice(0, 8)}`,
    name: cleanText(input.name, 140) || 'Untitled Timepiece',
    brand: cleanText(input.brand, 80).toUpperCase() || 'TITAN',
    category: cleanText(input.category, 80) || "Men's Watches",
    price: rawPrice,
    priceLabel,
    isDemo,
    description: cleanText(input.description, 600) || '',
    imageUrl: sanitizeImageUrl(input.imageUrl),
    inStock: input.inStock !== undefined ? Boolean(input.inStock) : true,
    featured: Boolean(input.featured),
    createdAt: new Date().toISOString(),
  };
  commitState({ ...s, products: [item, ...s.products] });
  return item;
}

export function updateProduct(id: string, patch: Partial<ProductItem>): ProductItem | null {
  const s = getDbState();
  const idx = s.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const curr = s.products[idx];
  const nextPrice =
    patch.price === null
      ? null
      : typeof patch.price === 'number' && Number.isFinite(patch.price) && patch.price >= 0
        ? patch.price
        : curr.price;
  const nextIsDemo = patch.isDemo !== undefined ? Boolean(patch.isDemo) : curr.isDemo;
  let nextPriceLabel = patch.priceLabel !== undefined ? cleanText(patch.priceLabel, 80) : curr.priceLabel;
  if (!nextPriceLabel || (patch.price !== undefined && patch.priceLabel === undefined)) {
    nextPriceLabel =
      nextPrice !== null
        ? `₹${nextPrice.toLocaleString('en-IN')}`
        : nextIsDemo
          ? 'Demo Showcase — Enquire for Store Price'
          : 'Enquire for Price';
  }

  const updated: ProductItem = {
    ...curr,
    name: patch.name !== undefined ? cleanText(patch.name, 140) || curr.name : curr.name,
    brand: patch.brand !== undefined ? cleanText(patch.brand, 80).toUpperCase() || curr.brand : curr.brand,
    category: patch.category !== undefined ? cleanText(patch.category, 80) || curr.category : curr.category,
    price: nextPrice,
    priceLabel: nextPriceLabel,
    isDemo: nextIsDemo,
    description: patch.description !== undefined ? cleanText(patch.description, 600) : curr.description,
    imageUrl: patch.imageUrl !== undefined ? sanitizeImageUrl(patch.imageUrl) : curr.imageUrl,
    inStock: patch.inStock !== undefined ? Boolean(patch.inStock) : curr.inStock,
    featured: patch.featured !== undefined ? Boolean(patch.featured) : curr.featured,
  };
  const products = [...s.products];
  products[idx] = updated;
  commitState({ ...s, products });
  return updated;
}

export function deleteProduct(id: string): boolean {
  const s = getDbState();
  const next = s.products.filter((p) => p.id !== id);
  if (next.length === s.products.length) return false;
  commitState({ ...s, products: next });
  return true;
}

export function addBrand(input: Partial<BrandItem>): BrandItem {
  const s = getDbState();
  const item: BrandItem = {
    id: `brand-${crypto.randomUUID().slice(0, 8)}`,
    name: cleanText(input.name, 80).toUpperCase() || 'NEW BRAND',
    tagline: cleanText(input.tagline, 160) || 'Curated Timepieces',
    featured: input.featured !== undefined ? Boolean(input.featured) : true,
    active: input.active !== undefined ? Boolean(input.active) : true,
  };
  commitState({ ...s, brands: [...s.brands, item] });
  return item;
}

export function updateBrand(id: string, patch: Partial<BrandItem>): BrandItem | null {
  const s = getDbState();
  const idx = s.brands.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  const curr = s.brands[idx];
  const updated: BrandItem = {
    ...curr,
    name: patch.name !== undefined ? cleanText(patch.name, 80).toUpperCase() || curr.name : curr.name,
    tagline: patch.tagline !== undefined ? cleanText(patch.tagline, 160) : curr.tagline,
    featured: patch.featured !== undefined ? Boolean(patch.featured) : curr.featured,
    active: patch.active !== undefined ? Boolean(patch.active) : curr.active,
  };
  const brands = [...s.brands];
  brands[idx] = updated;
  commitState({ ...s, brands });
  return updated;
}

export function deleteBrand(id: string): boolean {
  const s = getDbState();
  const next = s.brands.filter((b) => b.id !== id);
  if (next.length === s.brands.length) return false;
  commitState({ ...s, brands: next });
  return true;
}

export function addCategory(input: Partial<CategoryItem>): CategoryItem {
  const s = getDbState();
  const name = cleanText(input.name, 80) || 'New Category';
  const slug =
    cleanText(input.slug, 80) ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  const item: CategoryItem = {
    id: `cat-${crypto.randomUUID().slice(0, 8)}`,
    name,
    slug,
    active: input.active !== undefined ? Boolean(input.active) : true,
  };
  commitState({ ...s, categories: [...s.categories, item] });
  return item;
}

export function updateCategory(id: string, patch: Partial<CategoryItem>): CategoryItem | null {
  const s = getDbState();
  const idx = s.categories.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  const curr = s.categories[idx];
  const nextName = patch.name !== undefined ? cleanText(patch.name, 80) || curr.name : curr.name;
  const updated: CategoryItem = {
    ...curr,
    name: nextName,
    slug: patch.slug !== undefined ? cleanText(patch.slug, 80) || curr.slug : curr.slug,
    active: patch.active !== undefined ? Boolean(patch.active) : curr.active,
  };
  const categories = [...s.categories];
  categories[idx] = updated;
  commitState({ ...s, categories });
  return updated;
}

export function deleteCategory(id: string): boolean {
  const s = getDbState();
  const next = s.categories.filter((c) => c.id !== id);
  if (next.length === s.categories.length) return false;
  commitState({ ...s, categories: next });
  return true;
}

export function addOffer(input: Partial<OfferItem>): OfferItem {
  const s = getDbState();
  const item: OfferItem = {
    id: `offer-${crypto.randomUUID().slice(0, 8)}`,
    title: cleanText(input.title, 120) || 'EXCLUSIVE WATCH OFFERS',
    discountText: cleanText(input.discountText, 80) || 'SPECIAL OFFER',
    brandsText: cleanText(input.brandsText, 160) || 'TITAN | CASIO',
    description: cleanText(input.description, 300) || '',
    validUntil: cleanText(input.validUntil, 80) || 'Limited Time',
    active: input.active !== undefined ? Boolean(input.active) : true,
  };
  commitState({ ...s, offers: [item, ...s.offers] });
  return item;
}

export function updateOffer(id: string, patch: Partial<OfferItem>): OfferItem | null {
  const s = getDbState();
  const idx = s.offers.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  const curr = s.offers[idx];
  const updated: OfferItem = {
    ...curr,
    title: patch.title !== undefined ? cleanText(patch.title, 120) || curr.title : curr.title,
    discountText: patch.discountText !== undefined ? cleanText(patch.discountText, 80) || curr.discountText : curr.discountText,
    brandsText: patch.brandsText !== undefined ? cleanText(patch.brandsText, 160) : curr.brandsText,
    description: patch.description !== undefined ? cleanText(patch.description, 300) : curr.description,
    validUntil: patch.validUntil !== undefined ? cleanText(patch.validUntil, 80) : curr.validUntil,
    active: patch.active !== undefined ? Boolean(patch.active) : curr.active,
  };
  const offers = [...s.offers];
  offers[idx] = updated;
  commitState({ ...s, offers });
  return updated;
}

export function deleteOffer(id: string): boolean {
  const s = getDbState();
  const next = s.offers.filter((o) => o.id !== id);
  if (next.length === s.offers.length) return false;
  commitState({ ...s, offers: next });
  return true;
}

export function addRepairService(input: Partial<RepairServiceItem>): RepairServiceItem {
  const s = getDbState();
  const item: RepairServiceItem = {
    id: `srv-${crypto.randomUUID().slice(0, 8)}`,
    title: cleanText(input.title, 100) || 'Watch Service',
    description: cleanText(input.description, 300) || '',
    turnaround: cleanText(input.turnaround, 80) || 'In-Store Assessment',
    active: input.active !== undefined ? Boolean(input.active) : true,
  };
  commitState({ ...s, repairServices: [...s.repairServices, item] });
  return item;
}

export function updateRepairService(id: string, patch: Partial<RepairServiceItem>): RepairServiceItem | null {
  const s = getDbState();
  const idx = s.repairServices.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const curr = s.repairServices[idx];
  const updated: RepairServiceItem = {
    ...curr,
    title: patch.title !== undefined ? cleanText(patch.title, 100) || curr.title : curr.title,
    description: patch.description !== undefined ? cleanText(patch.description, 300) : curr.description,
    turnaround: patch.turnaround !== undefined ? cleanText(patch.turnaround, 80) : curr.turnaround,
    active: patch.active !== undefined ? Boolean(patch.active) : curr.active,
  };
  const repairServices = [...s.repairServices];
  repairServices[idx] = updated;
  commitState({ ...s, repairServices });
  return updated;
}

export function deleteRepairService(id: string): boolean {
  const s = getDbState();
  const next = s.repairServices.filter((r) => r.id !== id);
  if (next.length === s.repairServices.length) return false;
  commitState({ ...s, repairServices: next });
  return true;
}

export function addReview(input: Partial<ReviewItem>): ReviewItem {
  const s = getDbState();
  const sentiment =
    input.sentiment === 'positive' || input.sentiment === 'critical' || input.sentiment === 'neutral'
      ? input.sentiment
      : 'neutral';
  const item: ReviewItem = {
    id: `rev-${crypto.randomUUID().slice(0, 8)}`,
    author: cleanText(input.author, 80).toUpperCase() || 'CUSTOMER',
    quote: cleanText(input.quote, 500) || '',
    source: cleanText(input.source, 60) || 'Customer Review',
    sentiment,
    visible: input.visible !== undefined ? Boolean(input.visible) : true,
    createdAt: new Date().toISOString(),
  };
  commitState({ ...s, reviews: [item, ...s.reviews] });
  return item;
}

export function updateReview(id: string, patch: Partial<ReviewItem>): ReviewItem | null {
  const s = getDbState();
  const idx = s.reviews.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const curr = s.reviews[idx];
  const sentiment =
    patch.sentiment === 'positive' || patch.sentiment === 'critical' || patch.sentiment === 'neutral'
      ? patch.sentiment
      : curr.sentiment;
  const updated: ReviewItem = {
    ...curr,
    author: patch.author !== undefined ? cleanText(patch.author, 80).toUpperCase() || curr.author : curr.author,
    quote: patch.quote !== undefined ? cleanText(patch.quote, 500) : curr.quote,
    source: patch.source !== undefined ? cleanText(patch.source, 60) : curr.source,
    sentiment,
    visible: patch.visible !== undefined ? Boolean(patch.visible) : curr.visible,
  };
  const reviews = [...s.reviews];
  reviews[idx] = updated;
  commitState({ ...s, reviews });
  return updated;
}

export function deleteReview(id: string): boolean {
  const s = getDbState();
  const next = s.reviews.filter((r) => r.id !== id);
  if (next.length === s.reviews.length) return false;
  commitState({ ...s, reviews: next });
  return true;
}

export function createRepairBooking(input: {
  fullName: string;
  mobileNumber: string;
  watchBrand: string;
  watchModel: string;
  repairIssue: string;
  preferredDate: string;
  additionalDetails?: string;
}): RepairBooking {
  const s = getDbState();
  const now = new Date().toISOString();
  const randCode = crypto.randomInt(1000, 9999);
  const booking: RepairBooking = {
    id: `bk-${crypto.randomUUID().slice(0, 8)}`,
    referenceCode: `TL-${randCode}`,
    fullName: cleanText(input.fullName, 120),
    mobileNumber: cleanText(input.mobileNumber, 24),
    watchBrand: cleanText(input.watchBrand, 80),
    watchModel: cleanText(input.watchModel, 120),
    repairIssue: cleanText(input.repairIssue, 200),
    preferredDate: cleanText(input.preferredDate, 40),
    additionalDetails: cleanText(input.additionalDetails || '', 600),
    status: 'Pending',
    createdAt: now,
    updatedAt: now,
  };
  commitState({ ...s, repairBookings: [booking, ...s.repairBookings] });
  return booking;
}

const VALID_BOOKING_STATUSES: ReadonlySet<BookingStatus> = new Set([
  'Pending',
  'Confirmed',
  'In Service',
  'Ready for Pickup',
  'Completed',
  'Cancelled',
]);

export function updateRepairBookingStatus(id: string, status: BookingStatus): RepairBooking | null {
  if (!VALID_BOOKING_STATUSES.has(status)) return null;
  const s = getDbState();
  const idx = s.repairBookings.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  const updated: RepairBooking = {
    ...s.repairBookings[idx],
    status,
    updatedAt: new Date().toISOString(),
  };
  const repairBookings = [...s.repairBookings];
  repairBookings[idx] = updated;
  commitState({ ...s, repairBookings });
  return updated;
}

export function deleteRepairBooking(id: string): boolean {
  const s = getDbState();
  const next = s.repairBookings.filter((b) => b.id !== id);
  if (next.length === s.repairBookings.length) return false;
  commitState({ ...s, repairBookings: next });
  return true;
}

export function createEnquiry(input: {
  customerName: string;
  mobileNumber: string;
  productId?: string;
  productName?: string;
  brand?: string;
  message: string;
}): CustomerEnquiry {
  const s = getDbState();
  const item: CustomerEnquiry = {
    id: `enq-${crypto.randomUUID().slice(0, 8)}`,
    customerName: cleanText(input.customerName, 120) || 'Website Visitor',
    mobileNumber: cleanText(input.mobileNumber, 24) || 'Not Provided',
    productId: cleanText(input.productId || '', 60),
    productName: cleanText(input.productName || '', 140),
    brand: cleanText(input.brand || '', 80),
    message: cleanText(input.message, 600),
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  commitState({ ...s, enquiries: [item, ...s.enquiries] });
  return item;
}

const VALID_ENQUIRY_STATUSES: ReadonlySet<EnquiryStatus> = new Set(['New', 'Contacted', 'Closed']);

export function updateEnquiryStatus(id: string, status: EnquiryStatus): CustomerEnquiry | null {
  if (!VALID_ENQUIRY_STATUSES.has(status)) return null;
  const s = getDbState();
  const idx = s.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  const updated: CustomerEnquiry = { ...s.enquiries[idx], status };
  const enquiries = [...s.enquiries];
  enquiries[idx] = updated;
  commitState({ ...s, enquiries });
  return updated;
}

export function deleteEnquiry(id: string): boolean {
  const s = getDbState();
  const next = s.enquiries.filter((e) => e.id !== id);
  if (next.length === s.enquiries.length) return false;
  commitState({ ...s, enquiries: next });
  return true;
}

export interface StoreInfo {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  hours: string;
  justdialRating: string;
  justdialVotes: number;
  googleRating: string;
  googleReviewCount: string;
  mapsSearchQuery: string;
  developerCredit: string;
  developerPhone: string;
}

export interface BannersConfig {
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheading: string;
  heroImageUrl: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  serviceHeadline: string;
  serviceSubheading: string;
  serviceImageUrl: string;
}

export interface BrandItem {
  id: string;
  name: string;
  tagline: string;
  featured: boolean;
  active: boolean;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  active: boolean;
}

export interface ProductItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number | null;
  priceLabel: string;
  isDemo: boolean;
  description: string;
  imageUrl: string;
  inStock: boolean;
  featured: boolean;
  createdAt: string;
}

export interface OfferItem {
  id: string;
  title: string;
  discountText: string;
  brandsText: string;
  description: string;
  validUntil: string;
  active: boolean;
}

export interface RepairServiceItem {
  id: string;
  title: string;
  description: string;
  turnaround: string;
  active: boolean;
}

export interface ReviewItem {
  id: string;
  author: string;
  quote: string;
  source: string;
  sentiment: 'positive' | 'neutral' | 'critical';
  visible: boolean;
  createdAt: string;
}

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'In Service'
  | 'Ready for Pickup'
  | 'Completed'
  | 'Cancelled';

export interface RepairBooking {
  id: string;
  referenceCode: string;
  fullName: string;
  mobileNumber: string;
  watchBrand: string;
  watchModel: string;
  repairIssue: string;
  preferredDate: string;
  additionalDetails: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'Closed';

export interface CustomerEnquiry {
  id: string;
  customerName: string;
  mobileNumber: string;
  productId: string;
  productName: string;
  brand: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface StorefrontPayload {
  storeInfo: StoreInfo;
  banners: BannersConfig;
  brands: BrandItem[];
  categories: CategoryItem[];
  products: ProductItem[];
  offers: OfferItem[];
  repairServices: RepairServiceItem[];
  reviews: ReviewItem[];
}

export interface AdminDashboardPayload extends StorefrontPayload {
  repairBookings: RepairBooking[];
  enquiries: CustomerEnquiry[];
}

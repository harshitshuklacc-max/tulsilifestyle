import {
  ArrowLeft,
  CalendarClock,
  Check,
  Image as ImageIcon,
  Layers,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Settings,
  Star,
  Tag,
  Trash2,
  Upload,
  Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  claimLocalAdminPassword,
  executeLocalAdminRequest,
  isLocalAdminClaimed,
  tryJsonFetch,
  verifyLocalAdminPassword,
} from '../lib/localStorefront.ts';
import type {
  AdminDashboardPayload,
  BookingStatus,
  EnquiryStatus,
  ProductItem,
} from '../types.ts';

interface AdminDashboardProps {
  onClose: () => void;
  onStorefrontUpdated: () => void;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'taxonomy'
  | 'offers'
  | 'services'
  | 'bookings'
  | 'enquiries'
  | 'reviews'
  | 'settings';

const BOOKING_STATUSES: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'In Service',
  'Ready for Pickup',
  'Completed',
  'Cancelled',
];

const ENQUIRY_STATUSES: EnquiryStatus[] = ['New', 'Contacted', 'Closed'];

export function AdminDashboard({ onClose, onStorefrontUpdated }: AdminDashboardProps) {
  // Token kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [backendMode, setBackendMode] = useState<'server' | 'local'>('server');
  const [authStatus, setAuthStatus] = useState<{ configured: boolean; envOverride: boolean } | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminDashboardPayload | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Product form state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    brand: 'TITAN',
    category: "Men's Watches",
    price: '',
    priceLabel: '',
    isDemo: false,
    description: '',
    imageUrl: '/src/assets/images/watch_titan_mens_1797575727781.jpg',
    inStock: true,
    featured: true,
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  // Brand & category quick add
  const [newBrand, setNewBrand] = useState({ name: '', tagline: '' });
  const [newCategory, setNewCategory] = useState({ name: '' });

  // Offer quick add
  const [newOffer, setNewOffer] = useState({
    title: 'EXCLUSIVE WATCH OFFERS',
    discountText: '',
    brandsText: 'TITAN | TOMMY HILFIGER | CASIO | DANIEL KLEIN',
    description: '',
    validUntil: 'Limited Store Offer',
    active: true,
  });

  // Service quick add
  const [newService, setNewService] = useState({
    title: '',
    description: '',
    turnaround: 'In-Store Assessment',
  });

  // Review quick add
  const [newReview, setNewReview] = useState({
    author: '',
    quote: '',
    source: 'Customer Review',
    sentiment: 'positive' as 'positive' | 'neutral' | 'critical',
  });

  useEffect(() => {
    void (async () => {
      const remote = await tryJsonFetch<{ configured: boolean; envOverride: boolean }>('/api/admin/auth/status');
      if (remote) {
        setBackendMode('server');
        setAuthStatus(remote);
      } else {
        setBackendMode('local');
        setAuthStatus({ configured: isLocalAdminClaimed(), envOverride: false });
      }
    })();
  }, []);

  const adminFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      if (!token) throw new Error('Not signed in');
      if (backendMode === 'local') {
        return executeLocalAdminRequest(url, init);
      }
      const headers = new Headers(init.headers);
      headers.set('Authorization', `Bearer ${token}`);
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const remote = await tryJsonFetch<Record<string, unknown>>(url, { ...init, headers });
      if (remote !== null) {
        return remote;
      }
      return executeLocalAdminRequest(url, init);
    },
    [token, backendMode],
  );

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    setErrorMsg(null);
    try {
      const payload = (await adminFetch('/api/admin/dashboard')) as unknown as AdminDashboardPayload;
      setData(payload);
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'httpStatus' in err && (err as { httpStatus: number }).httpStatus === 401) {
        setToken(null);
      }
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoadingData(false);
    }
  }, [token, adminFetch]);

  useEffect(() => {
    if (token) {
      void loadDashboard();
    }
  }, [token, loadDashboard]);

  const notifySuccess = (msg: string) => {
    setFeedback(msg);
    setErrorMsg(null);
    onStorefrontUpdated();
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!authStatus) return;

    if (!authStatus.configured) {
      if (passwordInput.length < 8) {
        setAuthError('Please choose an admin password of at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthLoading(true);
    try {
      if (backendMode === 'local') {
        if (!authStatus.configured) {
          const ok = await claimLocalAdminPassword(passwordInput);
          if (!ok) throw new Error('Could not save admin password.');
        } else {
          const valid = await verifyLocalAdminPassword(passwordInput);
          if (!valid) throw new Error('Invalid admin password.');
        }
        setToken('local-admin-session');
        setPasswordInput('');
        setConfirmPasswordInput('');
        setAuthStatus({ configured: true, envOverride: false });
        return;
      }

      const endpoint = authStatus.configured ? '/api/admin/auth/login' : '/api/admin/auth/claim';
      const json = await tryJsonFetch<{ token?: string; error?: string }>(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });

      if (json === null) {
        // Server unreachable after deploy; transition cleanly to local mode
        setBackendMode('local');
        if (!isLocalAdminClaimed()) {
          await claimLocalAdminPassword(passwordInput);
        } else {
          const valid = await verifyLocalAdminPassword(passwordInput);
          if (!valid) throw new Error('Invalid admin password.');
        }
        setToken('local-admin-session');
        setPasswordInput('');
        setConfirmPasswordInput('');
        setAuthStatus({ configured: true, envOverride: false });
        return;
      }

      if (!json.token) {
        throw new Error(json.error || 'Authentication failed.');
      }
      setToken(json.token);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAuthStatus({ configured: true, envOverride: authStatus.envOverride });
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleImageFileChange = async (
    file: File | undefined,
    onUrl: (url: string) => void,
  ) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Please choose an image smaller than 2 MB.');
      return;
    }
    setUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });
      const res = (await adminFetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl }),
      })) as { url: string };
      onUrl(res.url);
      notifySuccess('Image uploaded cleanly.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdForm({
      name: '',
      brand: data?.brands[0]?.name || 'TITAN',
      category: data?.categories[0]?.name || "Men's Watches",
      price: '',
      priceLabel: '',
      isDemo: false,
      description: '',
      imageUrl: '/src/assets/images/watch_titan_mens_1797575727781.jpg',
      inStock: true,
      featured: true,
    });
  };

  const startEditProduct = (p: ProductItem) => {
    setEditingProductId(p.id);
    setProdForm({
      name: p.name,
      brand: p.brand,
      category: p.category,
      price: p.price !== null ? String(p.price) : '',
      priceLabel: p.priceLabel,
      isDemo: p.isDemo,
      description: p.description,
      imageUrl: p.imageUrl,
      inStock: p.inStock,
      featured: p.featured,
    });
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsedPrice = prodForm.price.trim() ? Number(prodForm.price) : null;
      const body = {
        name: prodForm.name,
        brand: prodForm.brand,
        category: prodForm.category,
        price: parsedPrice !== null && Number.isFinite(parsedPrice) ? parsedPrice : null,
        priceLabel: prodForm.priceLabel,
        isDemo: prodForm.isDemo,
        description: prodForm.description,
        imageUrl: prodForm.imageUrl,
        inStock: prodForm.inStock,
        featured: prodForm.featured,
      };
      if (editingProductId) {
        await adminFetch(`/api/admin/products/${editingProductId}`, {
          method: 'PUT',
          body: JSON.stringify(body),
        });
        notifySuccess('Product updated on live storefront.');
      } else {
        await adminFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(body),
        });
        notifySuccess('Product added to live storefront.');
      }
      resetProductForm();
      await loadDashboard();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save product.');
    }
  };

  // Sign-In / First-Run Claim Screen
  if (!token) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-between p-6 lg:p-12">
        <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#0A0A0A] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Showroom</span>
          </button>
          <span className="font-display text-lg font-semibold tracking-[0.14em] uppercase text-[#0A0A0A]">
            TULSI LIFESTYLE
          </span>
        </div>

        <div className="max-w-md w-full mx-auto bg-white border border-black/12 p-8 sm:p-10 shadow-sm my-12">
          <div className="flex items-center gap-3 text-[#9A7B4F] mb-4">
            <Lock className="w-4 h-4" />
            <span className="text-xs font-semibold tracking-[0.16em] uppercase">
              {authStatus && !authStatus.configured ? 'First-Run Owner Setup' : 'Owner Admin Portal'}
            </span>
          </div>

          <h1 className="font-display text-3xl font-semibold text-[#0A0A0A]">
            {authStatus && !authStatus.configured ? 'Claim Admin Access' : 'Sign In to Dashboard'}
          </h1>

          <p className="mt-2 text-sm text-[#525252] leading-relaxed">
            {authStatus && !authStatus.configured
              ? 'Set your private owner password below to secure product, repair, offer, and store updates.'
              : 'Enter your store owner password to manage products, prices, bookings, and storefront details.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            {authError && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-900">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold tracking-[0.1em] uppercase text-[#0A0A0A] mb-2">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-4 py-3 text-sm bg-[#F8F8F6] border border-black/12 text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>

            {authStatus && !authStatus.configured && (
              <div>
                <label className="block text-xs font-semibold tracking-[0.1em] uppercase text-[#0A0A0A] mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-4 py-3 text-sm bg-[#F8F8F6] border border-black/12 text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading || authStatus === null}
              className="w-full py-3.5 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#242424] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {authLoading
                ? 'Verifying...'
                : authStatus && !authStatus.configured
                  ? 'Set Password & Enter Dashboard'
                  : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-[#6E6E6A]">
          Tulsi Lifestyle · Civil Lines, Raipur Management Console
        </p>
      </div>
    );
  }

  const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof Package }[] = [
    { id: 'overview', label: 'Overview', icon: Layers },
    { id: 'products', label: 'Products & Prices', icon: Package },
    { id: 'taxonomy', label: 'Brands & Categories', icon: Tag },
    { id: 'offers', label: 'Special Offers', icon: Tag },
    { id: 'services', label: 'Repair Services', icon: Wrench },
    { id: 'bookings', label: 'Repair Bookings', icon: CalendarClock },
    { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
    { id: 'reviews', label: 'Customer Reviews', icon: Star },
    { id: 'settings', label: 'Store & Banners', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#0A0A0A]">
      {/* Top Bar */}
      <header className="bg-white border-b border-black/10 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#0A0A0A] hover:underline cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Live Storefront</span>
            </button>
            <span className="hidden sm:inline text-black/15">|</span>
            <span className="hidden sm:inline font-display text-lg font-semibold tracking-[0.12em] uppercase">
              TULSI LIFESTYLE ADMIN
            </span>
          </div>

          <button
            type="button"
            onClick={() => setToken(null)}
            className="inline-flex items-center gap-2 px-4 py-2 border border-black/15 text-xs font-semibold tracking-[0.1em] uppercase hover:bg-[#F5F5F3] cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-1">
          <div className="bg-white border border-black/10 p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold tracking-[0.08em] uppercase transition-colors text-left cursor-pointer ${
                    active ? 'bg-[#0A0A0A] text-white' : 'text-[#525252] hover:bg-[#F6F6F4] hover:text-[#0A0A0A]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {feedback && (
            <div className="p-4 bg-white border border-[#0A0A0A] text-xs font-medium text-[#0A0A0A] flex items-center gap-2">
              <Check className="w-4 h-4 text-[#0A0A0A]" />
              <span>{feedback}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-900">
              {errorMsg}
            </div>
          )}

          {loadingData && !data ? (
            <div className="bg-white border border-black/10 p-12 text-center text-sm text-[#6E6E6A]">
              Loading store database...
            </div>
          ) : (
            data && (
              <>
                {/* OVERVIEW */}
                {tab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { label: 'Total Watches', value: data.products.length },
                        { label: 'Active Offers', value: data.offers.filter((o) => o.active).length },
                        {
                          label: 'Pending Bookings',
                          value: data.repairBookings.filter((b) => b.status === 'Pending').length,
                        },
                        {
                          label: 'Open Enquiries',
                          value: data.enquiries.filter((e) => e.status === 'New').length,
                        },
                      ].map((kpi) => (
                        <div key={kpi.label} className="bg-white border border-black/10 p-6">
                          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#6E6E6A]">
                            {kpi.label}
                          </p>
                          <p className="mt-3 font-mono text-3xl font-medium tabular-nums text-[#0A0A0A]">
                            {kpi.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white border border-black/10 p-8">
                      <h2 className="font-display text-2xl font-semibold text-[#0A0A0A]">
                        Live Website Sync Active
                      </h2>
                      <p className="mt-2 text-sm text-[#525252] leading-relaxed">
                        Every product price, uploaded photograph, brand, special offer, repair booking status, review, and Civil Lines store detail saved here updates the live customer storefront immediately.
                      </p>
                    </div>
                  </div>
                )}

                {/* PRODUCTS & PRICES */}
                {tab === 'products' && (
                  <div className="space-y-8">
                    <form onSubmit={saveProduct} className="bg-white border border-black/10 p-6 sm:p-8 space-y-5">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-2xl font-semibold">
                          {editingProductId ? 'Edit Watch Product' : 'Add New Watch Product'}
                        </h2>
                        {editingProductId && (
                          <button
                            type="button"
                            onClick={resetProductForm}
                            className="text-xs underline text-[#525252] cursor-pointer"
                          >
                            Cancel Edit
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-[0.08em] mb-1.5">
                            Product Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={prodForm.name}
                            onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                            placeholder="e.g. Titan Edge Ceramic"
                            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-[0.08em] mb-1.5">
                            Brand *
                          </label>
                          <select
                            value={prodForm.brand}
                            onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                          >
                            {data.brands.map((b) => (
                              <option key={b.id} value={b.name}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-[0.08em] mb-1.5">
                            Category *
                          </label>
                          <select
                            value={prodForm.category}
                            onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                          >
                            {data.categories.map((c) => (
                              <option key={c.id} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-[0.08em] mb-1.5">
                            Store Price (INR — leave blank for Demo/Enquire)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={prodForm.price}
                            onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                            placeholder="e.g. 14995"
                            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-[0.08em] mb-1.5">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          value={prodForm.description}
                          onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                          placeholder="Case diameter, strap material, movement, warranty details..."
                          className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-[0.08em] mb-1.5">
                            Product Image Path or Upload
                          </label>
                          <input
                            type="text"
                            value={prodForm.imageUrl}
                            onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12 font-mono"
                          />
                        </div>

                        <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F4F4F2] border border-black/15 text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer hover:bg-[#EAEAE6]">
                          <Upload className="w-4 h-4" />
                          <span>{uploadingImage ? 'Uploading...' : 'Upload Watch Photo'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) =>
                              void handleImageFileChange(e.target.files?.[0], (url) =>
                                setProdForm((prev) => ({ ...prev, imageUrl: url })),
                              )
                            }
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center gap-6 pt-1 text-xs">
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={prodForm.inStock}
                            onChange={(e) => setProdForm({ ...prodForm, inStock: e.target.checked })}
                          />
                          <span>In Stock at Showroom</span>
                        </label>
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={prodForm.isDemo}
                            onChange={(e) => setProdForm({ ...prodForm, isDemo: e.target.checked })}
                          />
                          <span>Mark as Demo Showcase</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="px-6 py-3 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer hover:bg-[#242424]"
                      >
                        {editingProductId ? 'Save Product Changes' : 'Add Product'}
                      </button>
                    </form>

                    {/* Product Inventory List */}
                    <div className="bg-white border border-black/10 divide-y divide-black/8">
                      {data.products.map((p) => (
                        <div key={p.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              referrerPolicy="no-referrer"
                              className="w-16 h-12 object-cover bg-[#F6F6F4] border border-black/8 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs text-[#6E6E6A]">
                                {p.brand} · {p.category} {p.isDemo ? '· Demo Showcase' : ''}
                              </p>
                              <p className="font-semibold text-sm text-[#0A0A0A] truncate">{p.name}</p>
                              <p className="font-mono text-xs tabular-nums text-[#0A0A0A]">
                                {p.price !== null ? `₹${p.price.toLocaleString('en-IN')}` : p.priceLabel}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditProduct(p)}
                              className="px-3.5 py-2 border border-black/15 text-xs font-semibold uppercase tracking-[0.08em] hover:bg-[#F5F5F3] cursor-pointer"
                            >
                              Edit / Price
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminFetch(`/api/admin/products/${p.id}`, { method: 'DELETE' });
                                notifySuccess('Product removed.');
                                await loadDashboard();
                              }}
                              aria-label={`Delete ${p.name}`}
                              className="p-2 border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* BRANDS & CATEGORIES */}
                {tab === 'taxonomy' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white border border-black/10 p-6 space-y-4">
                      <h2 className="font-display text-2xl font-semibold">Manage Brands</h2>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!newBrand.name.trim()) return;
                          await adminFetch('/api/admin/brands', {
                            method: 'POST',
                            body: JSON.stringify(newBrand),
                          });
                          setNewBrand({ name: '', tagline: '' });
                          notifySuccess('Brand added.');
                          await loadDashboard();
                        }}
                        className="space-y-3"
                      >
                        <input
                          type="text"
                          required
                          value={newBrand.name}
                          onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                          placeholder="Brand name (e.g. FOSSIL)"
                          className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                        <input
                          type="text"
                          value={newBrand.tagline}
                          onChange={(e) => setNewBrand({ ...newBrand, tagline: e.target.value })}
                          placeholder="Editorial tagline"
                          className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0A0A0A] text-white text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Brand
                        </button>
                      </form>

                      <div className="divide-y divide-black/8 pt-2">
                        {data.brands.map((b) => (
                          <div key={b.id} className="py-3 flex items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold">{b.name}</p>
                              <p className="text-xs text-[#6E6E6A]">{b.tagline}</p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminFetch(`/api/admin/brands/${b.id}`, { method: 'DELETE' });
                                notifySuccess('Brand deleted.');
                                await loadDashboard();
                              }}
                              className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white border border-black/10 p-6 space-y-4">
                      <h2 className="font-display text-2xl font-semibold">Manage Categories</h2>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!newCategory.name.trim()) return;
                          await adminFetch('/api/admin/categories', {
                            method: 'POST',
                            body: JSON.stringify(newCategory),
                          });
                          setNewCategory({ name: '' });
                          notifySuccess('Category added.');
                          await loadDashboard();
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          required
                          value={newCategory.name}
                          onChange={(e) => setNewCategory({ name: e.target.value })}
                          placeholder="Category name"
                          className="flex-1 px-3 py-2 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-[#0A0A0A] text-white text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer"
                        >
                          Add
                        </button>
                      </form>

                      <div className="divide-y divide-black/8 pt-2">
                        {data.categories.map((c) => (
                          <div key={c.id} className="py-3 flex items-center justify-between gap-2">
                            <span className="text-sm font-medium">{c.name}</span>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminFetch(`/api/admin/categories/${c.id}`, { method: 'DELETE' });
                                notifySuccess('Category deleted.');
                                await loadDashboard();
                              }}
                              className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* SPECIAL OFFERS */}
                {tab === 'offers' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await adminFetch('/api/admin/offers', {
                          method: 'POST',
                          body: JSON.stringify(newOffer),
                        });
                        setNewOffer({ ...newOffer, discountText: '', description: '' });
                        notifySuccess('Offer published.');
                        await loadDashboard();
                      }}
                      className="bg-white border border-black/10 p-6 space-y-4"
                    >
                      <h2 className="font-display text-2xl font-semibold">Add Promotional Offer</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input
                          type="text"
                          required
                          value={newOffer.title}
                          onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                          placeholder="Offer Heading"
                          className="px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                        <input
                          type="text"
                          required
                          value={newOffer.discountText}
                          onChange={(e) => setNewOffer({ ...newOffer, discountText: e.target.value })}
                          placeholder="e.g. UP TO 50% OFF"
                          className="px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                        <input
                          type="text"
                          value={newOffer.brandsText}
                          onChange={(e) => setNewOffer({ ...newOffer, brandsText: e.target.value })}
                          placeholder="Brands covered"
                          className="px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                        <input
                          type="text"
                          value={newOffer.validUntil}
                          onChange={(e) => setNewOffer({ ...newOffer, validUntil: e.target.value })}
                          placeholder="Validity note"
                          className="px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                      </div>
                      <input
                        type="text"
                        value={newOffer.description}
                        onChange={(e) => setNewOffer({ ...newOffer, description: e.target.value })}
                        placeholder="Offer details & terms"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-[#0A0A0A] text-white text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
                      >
                        Create Offer
                      </button>
                    </form>

                    <div className="bg-white border border-black/10 divide-y divide-black/8">
                      {data.offers.map((offer) => (
                        <div key={offer.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.12em] text-[#9A7B4F]">
                              {offer.title} · {offer.active ? 'Active' : 'Hidden'}
                            </p>
                            <p className="font-display text-2xl font-semibold">{offer.discountText}</p>
                            <p className="text-xs font-mono text-[#525252]">{offer.brandsText}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={async () => {
                                await adminFetch(`/api/admin/offers/${offer.id}`, {
                                  method: 'PUT',
                                  body: JSON.stringify({ active: !offer.active }),
                                });
                                notifySuccess(offer.active ? 'Offer hidden from live site.' : 'Offer activated.');
                                await loadDashboard();
                              }}
                              className="px-3.5 py-2 border border-black/15 text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer"
                            >
                              {offer.active ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminFetch(`/api/admin/offers/${offer.id}`, { method: 'DELETE' });
                                notifySuccess('Offer deleted.');
                                await loadDashboard();
                              }}
                              className="p-2 border border-red-200 text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* REPAIR SERVICES */}
                {tab === 'services' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await adminFetch('/api/admin/services', {
                          method: 'POST',
                          body: JSON.stringify(newService),
                        });
                        setNewService({ title: '', description: '', turnaround: 'In-Store Assessment' });
                        notifySuccess('Repair service added.');
                        await loadDashboard();
                      }}
                      className="bg-white border border-black/10 p-6 space-y-4"
                    >
                      <h2 className="font-display text-2xl font-semibold">Add Repair Service</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input
                          type="text"
                          required
                          value={newService.title}
                          onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                          placeholder="Service title"
                          className="px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                        <input
                          type="text"
                          value={newService.turnaround}
                          onChange={(e) => setNewService({ ...newService, turnaround: e.target.value })}
                          placeholder="Turnaround note"
                          className="px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                      </div>
                      <input
                        type="text"
                        required
                        value={newService.description}
                        onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                        placeholder="Service scope description"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-[#0A0A0A] text-white text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
                      >
                        Add Service
                      </button>
                    </form>

                    <div className="bg-white border border-black/10 divide-y divide-black/8">
                      {data.repairServices.map((srv) => (
                        <div key={srv.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <p className="font-semibold text-sm">{srv.title}</p>
                            <p className="text-xs text-[#525252] mt-1">{srv.description}</p>
                            <p className="text-[11px] font-mono text-[#6E6E6A] mt-1">{srv.turnaround}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={async () => {
                                await adminFetch(`/api/admin/services/${srv.id}`, {
                                  method: 'PUT',
                                  body: JSON.stringify({ active: !srv.active }),
                                });
                                notifySuccess('Service visibility updated.');
                                await loadDashboard();
                              }}
                              className="px-3.5 py-2 border border-black/15 text-xs font-semibold uppercase cursor-pointer"
                            >
                              {srv.active ? 'Hide' : 'Show'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminFetch(`/api/admin/services/${srv.id}`, { method: 'DELETE' });
                                notifySuccess('Service deleted.');
                                await loadDashboard();
                              }}
                              className="p-2 border border-red-200 text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* REPAIR BOOKINGS */}
                {tab === 'bookings' && (
                  <div className="bg-white border border-black/10 divide-y divide-black/8">
                    <div className="p-6">
                      <h2 className="font-display text-2xl font-semibold">Repair Bookings Queue</h2>
                      <p className="text-xs text-[#6E6E6A] mt-1">
                        Update customer service status in real time.
                      </p>
                    </div>
                    {data.repairBookings.length === 0 ? (
                      <div className="p-10 text-center text-sm text-[#6E6E6A]">
                        No repair bookings submitted yet.
                      </div>
                    ) : (
                      data.repairBookings.map((bk) => (
                        <div key={bk.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <p className="font-mono text-xs text-[#9A7B4F]">
                              {bk.referenceCode} · Visit: {bk.preferredDate}
                            </p>
                            <p className="font-semibold text-base text-[#0A0A0A]">
                              {bk.fullName} · <span className="font-mono">{bk.mobileNumber}</span>
                            </p>
                            <p className="text-sm text-[#525252]">
                              {bk.watchBrand} {bk.watchModel} — <strong>{bk.repairIssue}</strong>
                            </p>
                            {bk.additionalDetails && (
                              <p className="text-xs text-[#6E6E6A]">{bk.additionalDetails}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <select
                              value={bk.status}
                              onChange={async (e) => {
                                await adminFetch(`/api/admin/bookings/${bk.id}`, {
                                  method: 'PUT',
                                  body: JSON.stringify({ status: e.target.value }),
                                });
                                notifySuccess(`Booking ${bk.referenceCode} updated to ${e.target.value}.`);
                                await loadDashboard();
                              }}
                              className="px-3 py-2 text-xs font-semibold bg-[#F8F8F6] border border-black/15"
                            >
                              {BOOKING_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>

                            <a
                              href={`https://wa.me/${bk.mobileNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                                `Hello ${bk.fullName}, update from Tulsi Lifestyle regarding your watch repair (${bk.referenceCode}): status is now ${bk.status}.`,
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-2 border border-black/15 text-xs font-semibold uppercase"
                            >
                              WhatsApp
                            </a>

                            <button
                              type="button"
                              onClick={async () => {
                                await adminFetch(`/api/admin/bookings/${bk.id}`, { method: 'DELETE' });
                                notifySuccess('Booking deleted.');
                                await loadDashboard();
                              }}
                              className="p-2 border border-red-200 text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* ENQUIRIES */}
                {tab === 'enquiries' && (
                  <div className="bg-white border border-black/10 divide-y divide-black/8">
                    <div className="p-6">
                      <h2 className="font-display text-2xl font-semibold">Customer Enquiries</h2>
                    </div>
                    {data.enquiries.length === 0 ? (
                      <div className="p-10 text-center text-sm text-[#6E6E6A]">
                        No customer enquiries recorded yet.
                      </div>
                    ) : (
                      data.enquiries.map((enq) => (
                        <div key={enq.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <p className="font-semibold text-sm">
                              {enq.customerName} · <span className="font-mono text-xs">{enq.mobileNumber}</span>
                            </p>
                            {enq.productName && (
                              <p className="text-xs text-[#9A7B4F] mt-0.5">
                                {enq.brand} — {enq.productName}
                              </p>
                            )}
                            <p className="text-sm text-[#525252] mt-1">{enq.message}</p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <select
                              value={enq.status}
                              onChange={async (e) => {
                                await adminFetch(`/api/admin/enquiries/${enq.id}`, {
                                  method: 'PUT',
                                  body: JSON.stringify({ status: e.target.value }),
                                });
                                notifySuccess('Enquiry status updated.');
                                await loadDashboard();
                              }}
                              className="px-3 py-2 text-xs font-semibold bg-[#F8F8F6] border border-black/15"
                            >
                              {ENQUIRY_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={async () => {
                                await adminFetch(`/api/admin/enquiries/${enq.id}`, { method: 'DELETE' });
                                notifySuccess('Enquiry removed.');
                                await loadDashboard();
                              }}
                              className="p-2 border border-red-200 text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* CUSTOMER REVIEWS */}
                {tab === 'reviews' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await adminFetch('/api/admin/reviews', {
                          method: 'POST',
                          body: JSON.stringify(newReview),
                        });
                        setNewReview({ author: '', quote: '', source: 'Customer Review', sentiment: 'positive' });
                        notifySuccess('Review added.');
                        await loadDashboard();
                      }}
                      className="bg-white border border-black/10 p-6 space-y-4"
                    >
                      <h2 className="font-display text-2xl font-semibold">Add Customer Review</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <input
                          type="text"
                          required
                          value={newReview.author}
                          onChange={(e) => setNewReview({ ...newReview, author: e.target.value })}
                          placeholder="Reviewer Name"
                          className="px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                        <input
                          type="text"
                          value={newReview.source}
                          onChange={(e) => setNewReview({ ...newReview, source: e.target.value })}
                          placeholder="Source (e.g. Justdial / Google)"
                          className="px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                        />
                        <select
                          value={newReview.sentiment}
                          onChange={(e) =>
                            setNewReview({
                              ...newReview,
                              sentiment: e.target.value as 'positive' | 'neutral' | 'critical',
                            })
                          }
                          className="px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                        >
                          <option value="positive">Positive</option>
                          <option value="neutral">Neutral</option>
                          <option value="critical">Critical</option>
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        required
                        value={newReview.quote}
                        onChange={(e) => setNewReview({ ...newReview, quote: e.target.value })}
                        placeholder="Exact customer feedback..."
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-[#0A0A0A] text-white text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
                      >
                        Publish Review
                      </button>
                    </form>

                    <div className="bg-white border border-black/10 divide-y divide-black/8">
                      {data.reviews.map((rev) => (
                        <div key={rev.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.1em]">
                              {rev.author} · {rev.source} · {rev.visible ? 'Visible' : 'Hidden'}
                            </p>
                            <p className="text-sm text-[#525252] mt-1">&ldquo;{rev.quote}&rdquo;</p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <button
                              type="button"
                              onClick={async () => {
                                await adminFetch(`/api/admin/reviews/${rev.id}`, {
                                  method: 'PUT',
                                  body: JSON.stringify({ visible: !rev.visible }),
                                });
                                notifySuccess('Review visibility updated.');
                                await loadDashboard();
                              }}
                              className="px-3.5 py-2 border border-black/15 text-xs font-semibold uppercase cursor-pointer"
                            >
                              {rev.visible ? 'Hide' : 'Show'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminFetch(`/api/admin/reviews/${rev.id}`, { method: 'DELETE' });
                                notifySuccess('Review deleted.');
                                await loadDashboard();
                              }}
                              className="p-2 border border-red-200 text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STORE INFO & BANNERS */}
                {tab === 'settings' && (
                  <StoreSettingsEditor
                    data={data}
                    onSaveStoreInfo={async (patch) => {
                      await adminFetch('/api/admin/store-info', {
                        method: 'PUT',
                        body: JSON.stringify(patch),
                      });
                      notifySuccess('Store information updated.');
                      await loadDashboard();
                    }}
                    onSaveBanners={async (patch) => {
                      await adminFetch('/api/admin/banners', {
                        method: 'PUT',
                        body: JSON.stringify(patch),
                      });
                      notifySuccess('Homepage banners updated.');
                      await loadDashboard();
                    }}
                    onUploadImage={handleImageFileChange}
                  />
                )}
              </>
            )
          )}
        </main>
      </div>
    </div>
  );
}

function StoreSettingsEditor({
  data,
  onSaveStoreInfo,
  onSaveBanners,
  onUploadImage,
}: {
  data: AdminDashboardPayload;
  onSaveStoreInfo: (patch: AdminDashboardPayload['storeInfo']) => Promise<void>;
  onSaveBanners: (patch: AdminDashboardPayload['banners']) => Promise<void>;
  onUploadImage: (file: File | undefined, onUrl: (url: string) => void) => Promise<void>;
}) {
  const [storeForm, setStoreForm] = useState(data.storeInfo);
  const [bannerForm, setBannerForm] = useState(data.banners);

  return (
    <div className="space-y-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void onSaveStoreInfo(storeForm);
        }}
        className="bg-white border border-black/10 p-6 sm:p-8 space-y-4"
      >
        <h2 className="font-display text-2xl font-semibold">Store Information &amp; Verified Ratings</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">Business Name</label>
            <input
              type="text"
              value={storeForm.name}
              onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">Store Phone</label>
            <input
              type="text"
              value={storeForm.phone}
              onChange={(e) => setStoreForm({ ...storeForm, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">WhatsApp Digits (with country code)</label>
            <input
              type="text"
              value={storeForm.whatsappNumber}
              onChange={(e) => setStoreForm({ ...storeForm, whatsappNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">Store Hours</label>
            <input
              type="text"
              value={storeForm.hours}
              onChange={(e) => setStoreForm({ ...storeForm, hours: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">Google Rating (Owner Verified)</label>
            <input
              type="text"
              value={storeForm.googleRating}
              onChange={(e) => setStoreForm({ ...storeForm, googleRating: e.target.value })}
              placeholder="e.g. 4.7"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">Google Review Count</label>
            <input
              type="text"
              value={storeForm.googleReviewCount}
              onChange={(e) => setStoreForm({ ...storeForm, googleReviewCount: e.target.value })}
              placeholder="e.g. 340 reviews"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase mb-1">Store Address</label>
          <input
            type="text"
            value={storeForm.address}
            onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 bg-[#0A0A0A] text-white text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
        >
          Save Store Details
        </button>
      </form>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void onSaveBanners(bannerForm);
        }}
        className="bg-white border border-black/10 p-6 sm:p-8 space-y-4"
      >
        <h2 className="font-display text-2xl font-semibold">Homepage Hero &amp; Service Banners</h2>
        <div>
          <label className="block text-xs font-semibold uppercase mb-1">Hero Eyebrow</label>
          <input
            type="text"
            value={bannerForm.heroEyebrow}
            onChange={(e) => setBannerForm({ ...bannerForm, heroEyebrow: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase mb-1">Hero Headline (use newline for break)</label>
          <textarea
            rows={2}
            value={bannerForm.heroHeadline}
            onChange={(e) => setBannerForm({ ...bannerForm, heroHeadline: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase mb-1">Hero Subheading</label>
          <textarea
            rows={2}
            value={bannerForm.heroSubheading}
            onChange={(e) => setBannerForm({ ...bannerForm, heroSubheading: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-semibold uppercase mb-1">Hero Image URL</label>
            <input
              type="text"
              value={bannerForm.heroImageUrl}
              onChange={(e) => setBannerForm({ ...bannerForm, heroImageUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12 font-mono"
            />
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F4F4F2] border border-black/15 text-xs font-semibold uppercase cursor-pointer">
            <ImageIcon className="w-4 h-4" />
            <span>Upload Hero Banner</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) =>
                void onUploadImage(e.target.files?.[0], (url) =>
                  setBannerForm((prev) => ({ ...prev, heroImageUrl: url })),
                )
              }
            />
          </label>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase mb-1">Service Section Headline</label>
          <input
            type="text"
            value={bannerForm.serviceHeadline}
            onChange={(e) => setBannerForm({ ...bannerForm, serviceHeadline: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-black/12"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 bg-[#0A0A0A] text-white text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
        >
          Save Banners
        </button>
      </form>
    </div>
  );
}

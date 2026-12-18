import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Search, SlidersHorizontal, Watch, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { saveLocalEnquiry, tryJsonFetch } from '../lib/localStorefront.ts';
import type { BrandItem, CategoryItem, ProductItem, StoreInfo } from '../types.ts';

interface CollectionSectionProps {
  products: ProductItem[];
  categories: CategoryItem[];
  brands: BrandItem[];
  storeInfo: StoreInfo;
  selectedBrand: string;
  onSelectBrand: (brand: string) => void;
}

export function CollectionSection({
  products,
  categories,
  brands,
  storeInfo,
  selectedBrand,
  onSelectBrand,
}: CollectionSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchesCategory =
        selectedCategory === 'ALL' || item.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesBrand =
        selectedBrand === 'ALL' || item.brand.toUpperCase() === selectedBrand.toUpperCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCategory && matchesBrand && matchesSearch;
    });
  }, [products, selectedCategory, selectedBrand, searchQuery]);

  const buildWhatsappUrl = (product: ProductItem) => {
    const text = `Hello Tulsi Lifestyle, I would like to enquire about "${product.name}" (${product.brand} · ${product.category}). Please share live store availability and pricing.`;
    return `https://wa.me/${storeInfo.whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  const logWhatsappEnquiry = (product: ProductItem) => {
    const payload = {
      customerName: 'Collection Visitor',
      mobileNumber: 'WhatsApp Enquiry',
      productId: product.id,
      productName: product.name,
      brand: product.brand,
      message: `WhatsApp product enquiry for ${product.name} (${product.brand})`,
    };
    void tryJsonFetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then((res) => {
      if (!res) {
        saveLocalEnquiry(payload);
      }
    }).catch(() => {
      saveLocalEnquiry(payload);
    });
  };

  const hasDemoItems = products.some((p) => p.isDemo);

  return (
    <section id="collection" className="bg-white border-b border-black/8">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-20 lg:py-28">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#6E6E6A]">
              Showroom Curation
            </p>
            <h2 className="mt-3 font-display text-4xl lg:text-6xl font-semibold tracking-[-0.02em] text-[#0A0A0A] text-balance">
              Our Collection
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            {/* Search Box */}
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-[#6E6E6A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search watches or brands..."
                aria-label="Search watches or brands"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8F8F6] border border-black/10 text-[#0A0A0A] placeholder:text-[#737373] focus:outline-none focus:border-[#0A0A0A] transition-colors"
              />
            </div>

            {/* Brand Select */}
            <div className="relative flex items-center">
              <SlidersHorizontal className="w-4 h-4 text-[#6E6E6A] absolute left-3.5 pointer-events-none" />
              <select
                value={selectedBrand}
                onChange={(e) => onSelectBrand(e.target.value)}
                aria-label="Filter by watch brand"
                className="pl-10 pr-8 py-2.5 text-sm bg-[#F8F8F6] border border-black/10 text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] cursor-pointer"
              >
                <option value="ALL">All Brands</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Category Segmented Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-black/8">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-4 py-2 text-xs font-semibold tracking-[0.1em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'ALL'
                ? 'bg-[#0A0A0A] text-white'
                : 'bg-[#F6F6F4] text-[#4A4A48] hover:text-[#0A0A0A]'
            }`}
          >
            All Timepieces
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-4 py-2 text-xs font-semibold tracking-[0.1em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat.name
                  ? 'bg-[#0A0A0A] text-white'
                  : 'bg-[#F6F6F4] text-[#4A4A48] hover:text-[#0A0A0A]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Transparent notice when showcase contains demo items */}
        {hasDemoItems && (
          <div className="mb-10 px-5 py-3.5 bg-[#F8F8F6] border border-black/8 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#525252]">
            <span>
              Items marked <strong className="text-[#0A0A0A] font-semibold">Demo Showcase</strong> represent showroom categories until live store inventory and prices are updated by the owner.
            </span>
            <span className="font-mono tabular-nums text-[#6E6E6A] whitespace-nowrap">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'model' : 'models'} shown
            </span>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center border border-black/8 bg-[#FAFAFA]">
            <p className="font-display text-2xl text-[#0A0A0A]">No matching watches found</p>
            <p className="mt-2 text-sm text-[#6E6E6A]">
              Reset your filters or contact our Civil Lines showroom on WhatsApp for custom brand orders.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('ALL');
                onSelectBrand('ALL');
                setSearchQuery('');
              }}
              className="mt-6 px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase bg-[#0A0A0A] text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product, idx) => {
              const isBroken = failedImages[product.id];
              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: Math.min(idx * 0.06, 0.3), ease: [0.16, 1, 0.3, 1] }}
                  className="group bg-white border border-black/8 hover:border-black/22 hover:-translate-y-0.5 hover:shadow-[0_20px_48px_-24px_rgba(0,0,0,0.18)] transition-all duration-200 flex flex-col"
                >
                  {/* 4:3 Studio Product Photography */}
                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    className="relative aspect-[4/3] w-full bg-[#F6F6F4] overflow-hidden cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]"
                    aria-label={`View details for ${product.name}`}
                  >
                    {!isBroken ? (
                      <img
                        src={product.imageUrl}
                        alt={`${product.brand} ${product.name}`}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [product.id]: true }))}
                        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#F4F4F2] p-6 text-center">
                        <Watch className="w-8 h-8 text-[#6E6E6A]" />
                        <span className="mt-2 text-xs font-medium text-[#525252]">{product.name}</span>
                      </div>
                    )}
                  </button>

                  {/* Product Card Content — clean unboxed metadata */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#6E6E6A]">
                        <span className="font-semibold tracking-[0.12em] uppercase text-[#0A0A0A]">
                          {product.brand}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{product.category}</span>
                        {product.isDemo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#9A7B4F] font-medium">Demo</span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2.5 text-lg font-semibold leading-snug text-[#0A0A0A]">
                        {product.name}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-[#525252] line-clamp-2">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-5 border-t border-black/8 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <span className="block font-mono text-sm font-medium tabular-nums text-[#0A0A0A] truncate">
                          {product.price !== null
                            ? `₹${product.price.toLocaleString('en-IN')}`
                            : product.priceLabel}
                        </span>
                        <span className="text-[11px] text-[#6E6E6A]">
                          {product.inStock ? 'Available at Raipur Showroom' : 'Order on Request'}
                        </span>
                      </div>

                      <a
                        href={buildWhatsappUrl(product)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => logWhatsappEnquiry(product)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.1em] uppercase hover:bg-[#262626] transition-colors whitespace-nowrap shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Enquire</span>
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Quick Detail Modal */}
      <AnimatePresence>
        {activeProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveProduct(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-black/15 max-w-3xl w-full grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl"
            >
              <div className="bg-[#F6F6F4] aspect-[4/3] md:aspect-auto md:h-full">
                <img
                  src={activeProduct.imageUrl}
                  alt={activeProduct.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-[#6E6E6A]">
                      <span className="font-semibold tracking-[0.12em] uppercase text-[#0A0A0A]">
                        {activeProduct.brand}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{activeProduct.category}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveProduct(null)}
                      aria-label="Close product modal"
                      className="p-1.5 text-[#525252] hover:text-[#0A0A0A] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <h3 className="mt-4 font-display text-3xl font-semibold text-[#0A0A0A]">
                    {activeProduct.name}
                  </h3>

                  <p className="mt-4 font-mono text-base font-medium tabular-nums text-[#0A0A0A]">
                    {activeProduct.price !== null
                      ? `₹${activeProduct.price.toLocaleString('en-IN')}`
                      : activeProduct.priceLabel}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-[#525252]">
                    {activeProduct.description}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-black/8 flex flex-col gap-3">
                  <a
                    href={buildWhatsappUrl(activeProduct)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => logWhatsappEnquiry(activeProduct)}
                    className="w-full py-3.5 px-6 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.14em] uppercase flex items-center justify-center gap-2 hover:bg-[#262626] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Store Enquiry</span>
                  </a>
                  <p className="text-[11px] text-center text-[#6E6E6A]">
                    Showroom: {storeInfo.address}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

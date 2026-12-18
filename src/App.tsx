import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { BrandShowcase } from './components/BrandShowcase.tsx';
import { CollectionSection } from './components/CollectionSection.tsx';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { OffersSection } from './components/OffersSection.tsx';
import { RepairBookingModal } from './components/RepairBookingModal.tsx';
import { RepairServicesSection } from './components/RepairServicesSection.tsx';
import { StoreLocationMap } from './components/StoreLocationMap.tsx';
import { WhyChooseAndReviews } from './components/WhyChooseAndReviews.tsx';
import { getLocalPublicStorefront, tryJsonFetch } from './lib/localStorefront.ts';
import type { StorefrontPayload } from './types.ts';

export default function App() {
  // Render immediately from built-in / local storefront so site works even without a database
  const [storefront, setStorefront] = useState<StorefrontPayload>(() => getLocalPublicStorefront());
  const [selectedBrand, setSelectedBrand] = useState<string>('ALL');
  const [repairModalOpen, setRepairModalOpen] = useState(false);
  const [preselectedIssue, setPreselectedIssue] = useState<string | undefined>(undefined);
  const [adminView, setAdminView] = useState(false);
  const [introVisible, setIntroVisible] = useState(true);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  const loadStorefront = useCallback(async () => {
    const remote = await tryJsonFetch<StorefrontPayload>('/api/storefront');
    if (remote && remote.storeInfo && Array.isArray(remote.products)) {
      setStorefront(remote);
    } else {
      setStorefront(getLocalPublicStorefront());
    }
  }, []);

  useEffect(() => {
    void loadStorefront();
  }, [loadStorefront]);

  // Brief luxury white editorial intro curtain (non-blocking for DOM reachability)
  useEffect(() => {
    const timer = setTimeout(() => setIntroVisible(false), 650);
    return () => clearTimeout(timer);
  }, []);

  // Listen for Google Maps Demo Key quota errors at top-level App
  useEffect(() => {
    const handler = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const openRepairModal = (issue?: string) => {
    setPreselectedIssue(issue);
    setRepairModalOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Top-level Google Maps Demo Key Quota Banner */}
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Animated Loading Curtain */}
      <AnimatePresence>
        {introVisible && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
            className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center pointer-events-none"
            aria-hidden="true"
          >
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-3xl sm:text-5xl font-semibold tracking-[0.22em] uppercase text-[#0A0A0A]"
            >
              TULSI LIFESTYLE
            </motion.p>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 w-32 h-px bg-[#0A0A0A] origin-center"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {adminView ? (
        <AdminDashboard
          onClose={() => setAdminView(false)}
          onStorefrontUpdated={() => {
            void loadStorefront();
          }}
        />
      ) : (
        <div className="min-h-screen bg-white text-[#0A0A0A]">
          <Header
            storeName={storefront.storeInfo.name}
            onOpenRepairModal={() => openRepairModal()}
            onOpenAdmin={() => setAdminView(true)}
          />

          <main>
            <HeroSection
              banners={storefront.banners}
              onExploreCollection={() => {
                document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              onBookRepair={() => openRepairModal()}
            />

            <BrandShowcase
              brands={storefront.brands}
              selectedBrand={selectedBrand}
              onSelectBrand={setSelectedBrand}
            />

            <CollectionSection
              products={storefront.products}
              categories={storefront.categories}
              brands={storefront.brands}
              storeInfo={storefront.storeInfo}
              selectedBrand={selectedBrand}
              onSelectBrand={setSelectedBrand}
            />

            <OffersSection offers={storefront.offers} storeInfo={storefront.storeInfo} />

            <RepairServicesSection
              services={storefront.repairServices}
              banners={storefront.banners}
              storeInfo={storefront.storeInfo}
              onOpenBooking={openRepairModal}
            />

            <WhyChooseAndReviews
              storeInfo={storefront.storeInfo}
              reviews={storefront.reviews}
            />

            <StoreLocationMap storeInfo={storefront.storeInfo} />
          </main>

          <Footer
            storeInfo={storefront.storeInfo}
            onOpenAdmin={() => setAdminView(true)}
            onOpenBooking={() => openRepairModal()}
          />

          <RepairBookingModal
            open={repairModalOpen}
            initialIssue={preselectedIssue}
            brands={storefront.brands}
            services={storefront.repairServices}
            storeInfo={storefront.storeInfo}
            onClose={() => setRepairModalOpen(false)}
          />
        </div>
      )}
    </MotionConfig>
  );
}

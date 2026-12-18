import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { OfferItem, StoreInfo } from '../types.ts';
import { MagneticButton } from './MagneticButton.tsx';

interface OffersSectionProps {
  offers: OfferItem[];
  storeInfo: StoreInfo;
}

export function OffersSection({ offers, storeInfo }: OffersSectionProps) {
  const activeOffers = offers.filter((o) => o.active);
  if (activeOffers.length === 0) {
    return null;
  }

  return (
    <section id="offers" className="bg-white border-b border-black/8">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-20 lg:py-24">
        <div className="space-y-8">
          {activeOffers.map((offer, idx) => {
            const whatsappHref = `https://wa.me/${storeInfo.whatsappNumber}?text=${encodeURIComponent(
              `Hello Tulsi Lifestyle, I am interested in the "${offer.title}" (${offer.discountText}) on ${offer.brandsText}. Please share qualifying models.`,
            )}`;

            return (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="relative bg-[#F7F7F5] border border-black/10 p-8 sm:p-12 lg:p-16 overflow-hidden"
              >
                {/* Layered 3D architectural inset border */}
                <div
                  aria-hidden="true"
                  className="absolute inset-3 border border-black/6 pointer-events-none"
                />

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div className="lg:col-span-8">
                    <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9A7B4F]">
                      {offer.title}
                    </p>

                    <h2 className="mt-4 font-display font-semibold tracking-[-0.02em] leading-none text-[#0A0A0A] text-[clamp(2.5rem,5.5vw,4.75rem)]">
                      {offer.discountText}
                    </h2>

                    <p className="mt-5 font-mono text-xs sm:text-sm tracking-[0.18em] uppercase text-[#0A0A0A] font-medium">
                      {offer.brandsText}
                    </p>

                    {offer.description && (
                      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#525252]">
                        {offer.description}
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-4 flex flex-col lg:items-end justify-between gap-4">
                    <span className="text-xs font-mono tracking-[0.12em] uppercase text-[#6E6E6A]">
                      {offer.validUntil}
                    </span>

                    <MagneticButton
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-7 py-4 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#242424] transition-colors"
                    >
                      <span>Claim Offer on WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </MagneticButton>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

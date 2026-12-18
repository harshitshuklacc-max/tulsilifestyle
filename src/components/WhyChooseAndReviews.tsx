import { motion } from 'framer-motion';
import { Award, MapPin, MessageSquare, ShieldCheck, Star, Wrench } from 'lucide-react';
import type { ReviewItem, StoreInfo } from '../types.ts';

interface WhyChooseAndReviewsProps {
  storeInfo: StoreInfo;
  reviews: ReviewItem[];
}

const PILLARS = [
  {
    icon: Award,
    title: 'Multiple Renowned Watch Brands',
    body: 'Authorized curation spanning Titan, Casio, Tommy Hilfiger, Daniel Klein, and seasonal additions.',
  },
  {
    icon: ShieldCheck,
    title: 'Quality Products',
    body: 'Genuine timepieces inspected at our Civil Lines showroom before handover.',
  },
  {
    icon: Wrench,
    title: 'Professional Repair Services',
    body: 'Dedicated watch servicing, battery replacement, strap fitting, and smartwatch repair under one roof.',
  },
  {
    icon: MessageSquare,
    title: 'Customer-Focused Communication',
    body: 'Transparent guidance on product availability, service estimates, and follow-up via phone or WhatsApp.',
  },
  {
    icon: MapPin,
    title: 'Convenient Raipur Location',
    body: 'Easily reachable on Gaurav Path, Beside Fab Care, Civil Lines, Raipur.',
  },
];

export function WhyChooseAndReviews({ storeInfo, reviews }: WhyChooseAndReviewsProps) {
  return (
    <>
      {/* Why Choose Us */}
      <section className="bg-white border-b border-black/8">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#6E6E6A]">
                The Tulsi Standard
              </p>
              <h2 className="mt-3 font-display text-4xl lg:text-5xl font-semibold tracking-[-0.02em] text-[#0A0A0A] text-balance">
                Why Choose Tulsi Lifestyle
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#525252]">
                A long-standing Raipur showroom combining iconic timepiece collections with in-house horological maintenance.
              </p>

              {/* Verified Rating Block */}
              <div className="mt-8 pt-8 border-t border-black/10 grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#6E6E6A]">
                    Justdial Rating
                  </p>
                  <p className="mt-2 font-mono text-3xl font-medium tabular-nums text-[#0A0A0A]">
                    {storeInfo.justdialRating}
                    <span className="text-base text-[#6E6E6A]">/5</span>
                  </p>
                  <p className="mt-1 font-mono text-xs tabular-nums text-[#525252]">
                    {storeInfo.justdialVotes.toLocaleString('en-IN')} votes
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#6E6E6A]">
                    Google Rating
                  </p>
                  {storeInfo.googleRating ? (
                    <>
                      <p className="mt-2 font-mono text-3xl font-medium tabular-nums text-[#0A0A0A]">
                        {storeInfo.googleRating}
                        <span className="text-base text-[#6E6E6A]">/5</span>
                      </p>
                      <p className="mt-1 font-mono text-xs tabular-nums text-[#525252]">
                        {storeInfo.googleReviewCount || 'Owner verified'}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-xs leading-relaxed text-[#6E6E6A]">
                      Pending owner verification in Admin Portal
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className={`p-7 border border-black/8 bg-[#FAFAFA] ${
                      idx === PILLARS.length - 1 ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5 text-[#0A0A0A]" strokeWidth={1.5} />
                      <span className="font-mono text-xs tabular-nums text-[#9A7B4F]">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 text-base font-semibold text-[#0A0A0A]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525252]">
                      {pillar.body}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Customer Reviews */}
      <section id="reviews" className="bg-white border-b border-black/8">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#6E6E6A]">
                Unfiltered Customer Feedback
              </p>
              <h2 className="mt-3 font-display text-4xl lg:text-5xl font-semibold tracking-[-0.02em] text-[#0A0A0A]">
                Customer Reviews
              </h2>
            </div>

            <div className="flex items-center gap-3 text-sm text-[#525252]">
              <Star className="w-4 h-4 text-[#0A0A0A] fill-[#0A0A0A]" />
              <span className="font-mono tabular-nums font-medium text-[#0A0A0A]">
                Justdial {storeInfo.justdialRating}/5
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {storeInfo.justdialVotes.toLocaleString('en-IN')} votes
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviews.map((review, idx) => (
              <motion.blockquote
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                className="p-8 border border-black/10 bg-white flex flex-col justify-between min-h-[220px]"
              >
                <p className="font-display text-2xl leading-snug text-[#0A0A0A]">
                  &ldquo;{review.quote}&rdquo;
                </p>

                <footer className="mt-8 pt-5 border-t border-black/8 flex items-center justify-between gap-2 text-xs">
                  <cite className="not-italic font-semibold tracking-[0.12em] uppercase text-[#0A0A0A]">
                    {review.author}
                  </cite>
                  <span className="text-[#6E6E6A]">{review.source}</span>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { BrandItem } from '../types.ts';

interface BrandShowcaseProps {
  brands: BrandItem[];
  selectedBrand: string;
  onSelectBrand: (brandName: string) => void;
}

export function BrandShowcase({ brands, selectedBrand, onSelectBrand }: BrandShowcaseProps) {
  const marqueeList = [...brands, ...brands, ...brands];

  return (
    <section id="brands" className="bg-white border-b border-black/8">
      {/* Animated Horizontal Brand Marquee */}
      <div className="border-b border-black/8 py-5 overflow-hidden bg-[#FAFAFA]">
        <div className="animate-marquee items-center">
          {marqueeList.map((brand, idx) => (
            <button
              key={`${brand.id}-${idx}`}
              type="button"
              onClick={() => {
                onSelectBrand(brand.name);
                document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="mx-8 lg:mx-14 inline-flex items-center gap-6 text-xs lg:text-sm font-semibold tracking-[0.26em] uppercase text-[#0A0A0A]/80 hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{brand.name}</span>
              <span aria-hidden="true" className="text-[#9A7B4F]">
                ·
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Editorial Brand Showcase Grid */}
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#6E6E6A]">
              Curated Houses
            </p>
            <h2 className="mt-3 font-display text-3xl lg:text-5xl font-semibold tracking-[-0.02em] text-[#0A0A0A] text-balance">
              Iconic Watchmaking Brands
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#525252]">
            Explore Titan, Casio, Tommy Hilfiger, Daniel Klein, and an expanding selection of fine dress, sport, and smart timepieces in Raipur.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {brands.map((brand, index) => {
            const isSelected = selectedBrand === brand.name;
            return (
              <motion.button
                key={brand.id}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4 }}
                onClick={() => {
                  onSelectBrand(isSelected ? 'ALL' : brand.name);
                  document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`group text-left p-8 border transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[210px] ${
                  isSelected
                    ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                    : 'bg-[#F8F8F6] text-[#0A0A0A] border-black/8 hover:bg-white hover:border-black/25 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.16)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs tabular-nums text-[#9A7B4F]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <ArrowRight
                    className={`w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 ${
                      isSelected ? 'text-white' : 'text-[#6E6E6A]'
                    }`}
                  />
                </div>

                <div className="mt-8">
                  <h3 className="font-display text-2xl lg:text-3xl font-semibold tracking-[0.06em] uppercase">
                    {brand.name}
                  </h3>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isSelected ? 'text-white/75' : 'text-[#525252]'
                    }`}
                  >
                    {brand.tagline}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

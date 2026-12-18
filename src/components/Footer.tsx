import { Lock } from 'lucide-react';
import type { StoreInfo } from '../types.ts';

interface FooterProps {
  storeInfo: StoreInfo;
  onOpenAdmin: () => void;
  onOpenBooking: () => void;
}

export function Footer({ storeInfo, onOpenAdmin, onOpenBooking }: FooterProps) {
  return (
    <footer className="bg-white text-[#0A0A0A]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-black/10">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-semibold tracking-[0.14em] uppercase text-[#0A0A0A]">
              {storeInfo.name}
            </p>
            <p className="mt-3 text-sm text-[#525252] max-w-md leading-relaxed">
              {storeInfo.tagline}
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[#6E6E6A]">
              {storeInfo.address}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#6E6E6A]">
              Showroom Navigation
            </p>
            <nav className="flex flex-col gap-2.5 text-sm text-[#0A0A0A]" aria-label="Footer Navigation">
              <a href="#collection" className="hover:underline w-fit">
                Watch Collection
              </a>
              <a href="#brands" className="hover:underline w-fit">
                Partner Brands
              </a>
              <a href="#services" className="hover:underline w-fit">
                Repair Services
              </a>
              <a href="#reviews" className="hover:underline w-fit">
                Customer Reviews
              </a>
              <a href="#visit" className="hover:underline w-fit">
                Store Location
              </a>
            </nav>
          </div>

          <div className="md:col-span-4 space-y-4">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#6E6E6A]">
              Service &amp; Store Desk
            </p>
            <p className="font-mono text-sm tabular-nums text-[#0A0A0A]">
              Showroom: {storeInfo.phone}
            </p>
            <p className="text-xs text-[#525252]">{storeInfo.hours}</p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenBooking}
                className="px-4 py-2.5 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#242424] cursor-pointer"
              >
                Book Repair
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-black/15 text-xs font-semibold tracking-[0.12em] uppercase text-[#525252] hover:text-[#0A0A0A] hover:border-black/30 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Admin Portal</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6E6E6A]">
          <p>{storeInfo.developerCredit}</p>
          <p className="font-mono tabular-nums text-[#0A0A0A]">
            Phone: {storeInfo.developerPhone}
          </p>
        </div>
      </div>
    </footer>
  );
}

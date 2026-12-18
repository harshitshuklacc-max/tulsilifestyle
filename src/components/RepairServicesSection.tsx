import { motion } from 'framer-motion';
import { CalendarCheck, MessageCircle, Wrench } from 'lucide-react';
import { useState } from 'react';
import type { BannersConfig, RepairServiceItem, StoreInfo } from '../types.ts';
import { MagneticButton } from './MagneticButton.tsx';

interface RepairServicesSectionProps {
  services: RepairServiceItem[];
  banners: BannersConfig;
  storeInfo: StoreInfo;
  onOpenBooking: (preselectedIssue?: string) => void;
}

export function RepairServicesSection({
  services,
  banners,
  storeInfo,
  onOpenBooking,
}: RepairServicesSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const whatsappBookingHref = `https://wa.me/${storeInfo.whatsappNumber}?text=${encodeURIComponent(
    'Hello Tulsi Lifestyle Watch Service Center, I would like to book a watch / smartwatch service appointment at your Civil Lines, Raipur workshop.',
  )}`;

  return (
    <section id="services" className="bg-white border-b border-black/8">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Left Editorial Workshop Column */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#6E6E6A]">
                Watch Service Center &amp; Smartwatch Repair Centre
              </p>

              <h2 className="mt-4 font-display text-4xl lg:text-5xl font-semibold tracking-[-0.02em] leading-[1.02] text-[#0A0A0A] text-balance">
                {banners.serviceHeadline}
              </h2>

              <p className="mt-5 text-base leading-relaxed text-[#525252]">
                {banners.serviceSubheading}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <MagneticButton
                  href={whatsappBookingHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-4 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#242424] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Book Your Service</span>
                </MagneticButton>

                <MagneticButton
                  onClick={() => onOpenBooking()}
                  className="px-6 py-4 bg-white border border-[#0A0A0A] text-[#0A0A0A] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#F5F5F3] transition-colors"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Online Booking Form</span>
                </MagneticButton>
              </div>
            </div>

            {/* Editorial Workbench Photography */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 aspect-[16/10] bg-[#F6F6F4] border border-black/10 overflow-hidden"
            >
              {!imgFailed ? (
                <img
                  src={banners.serviceImageUrl}
                  alt="Watchmaker workbench and mechanical timepiece movement servicing at Tulsi Lifestyle"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <Wrench className="w-8 h-8 text-[#6E6E6A]" />
                  <p className="mt-2 font-display text-xl text-[#0A0A0A]">Tulsi Horology Service Bench</p>
                </div>
              )}
            </motion.div>
          </div>

          {/* Right Numbered Architectural Services Ledger */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="divide-y divide-black/10 border-y border-black/10">
              {services.map((service, idx) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="group py-6 lg:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAFAFA] px-3 -mx-3 transition-colors"
                >
                  <div className="flex items-start gap-5">
                    <span className="font-mono text-xs tabular-nums text-[#9A7B4F] pt-1.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <div>
                      <h3 className="text-lg lg:text-xl font-semibold text-[#0A0A0A]">
                        {service.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#525252] max-w-xl">
                        {service.description}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-2 pl-9 sm:pl-0 shrink-0">
                    <span className="text-xs font-mono text-[#6E6E6A] whitespace-nowrap">
                      {service.turnaround}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenBooking(service.title)}
                      className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0A0A0A] underline underline-offset-4 hover:text-[#9A7B4F] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Book Now
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

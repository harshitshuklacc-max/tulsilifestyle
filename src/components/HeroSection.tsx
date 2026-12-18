import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, Wrench } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { BannersConfig } from '../types.ts';
import { MagneticButton } from './MagneticButton.tsx';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  banners: BannersConfig;
  onExploreCollection: () => void;
  onBookRepair: () => void;
}

export function HeroSection({ banners, onExploreCollection, onBookRepair }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const parallaxImgRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (parallaxImgRef.current && sectionRef.current) {
        gsap.to(parallaxImgRef.current, {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 4.5, ry: px * 5.5 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const headlineLines = banners.heroHeadline.split('\n').filter(Boolean);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative bg-white overflow-hidden border-b border-black/8"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Typography Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="text-xs font-medium tracking-[0.18em] uppercase text-[#6E6E6A] mb-6"
              >
                {banners.heroEyebrow}
              </motion.p>

              <h1 className="font-display font-semibold tracking-[-0.02em] leading-[0.95] text-[#0A0A0A] text-[clamp(2.65rem,5.2vw,4.75rem)] text-balance">
                {headlineLines.map((line, idx) => (
                  <span key={idx} className="block overflow-hidden">
                    <motion.span
                      initial={{ y: '100%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 0.72,
                        delay: 0.08 * idx,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="block"
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mt-7 max-w-xl text-base lg:text-lg leading-relaxed text-[#4A4A48]"
              >
                {banners.heroSubheading}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="mt-10 flex flex-wrap items-center gap-4"
              >
                <MagneticButton
                  onClick={onExploreCollection}
                  className="px-7 py-4 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#222222] transition-colors"
                >
                  <span>{banners.heroCtaPrimary}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </MagneticButton>

                <MagneticButton
                  onClick={onBookRepair}
                  className="px-7 py-4 bg-white border border-[#0A0A0A] text-[#0A0A0A] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#F5F5F3] transition-colors"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>{banners.heroCtaSecondary}</span>
                </MagneticButton>
              </motion.div>
            </div>

            {/* Editorial Scroll Indicator */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.5 }}
              className="mt-12 lg:mt-16 pt-8 border-t border-black/8 flex items-center justify-between gap-6 text-xs text-[#6E6E6A]"
            >
              <a
                href="#collection"
                className="inline-flex items-center gap-3 tracking-[0.16em] uppercase hover:text-[#0A0A0A] transition-colors"
              >
                <motion.span
                  animate={{ y: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                  className="inline-flex items-center justify-center w-7 h-7 border border-black/15"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </motion.span>
                <span>Scroll to explore showroom</span>
              </a>
              <span className="hidden sm:inline font-mono tabular-nums tracking-[0.06em]">
                Civil Lines · Raipur 492001
              </span>
            </motion.div>
          </div>

          {/* Right 3D-Inspired Layered Architectural Photography Stage */}
          <div
            className="lg:col-span-6 perspective-stage flex items-stretch"
            onMouseMove={handleStageMove}
            onMouseLeave={resetTilt}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="relative w-full min-h-[340px] lg:min-h-[560px] bg-[#F6F6F4] border border-black/8 overflow-hidden preserve-3d"
            >
              {/* Subtle recessed architectural depth layer */}
              <div
                aria-hidden="true"
                className="absolute inset-4 border border-black/6 pointer-events-none z-10"
              />

              <div ref={parallaxImgRef} className="w-full h-full -mt-4 scale-105">
                {!imgFailed ? (
                  <img
                    src={banners.heroImageUrl}
                    alt="Tulsi Lifestyle curated mechanical chronograph timepiece on honed Carrara marble"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F7F7F5] to-[#EAEAE6] p-10 text-center">
                    <span className="font-display text-3xl text-[#0A0A0A]">TULSI LIFESTYLE</span>
                    <span className="mt-2 text-xs tracking-[0.18em] uppercase text-[#6E6E6A]">
                      Horology &amp; Precision Care
                    </span>
                  </div>
                )}
              </div>

              {/* Clean bottom-left editorial plate caption with measured contrast */}
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/75 via-black/35 to-transparent text-white z-20">
                <p className="text-[11px] tracking-[0.18em] uppercase text-white/80">
                  Featured Showroom Atelier
                </p>
                <p className="mt-1 font-display text-xl font-medium">
                  Authorised Brands &amp; Dedicated Service Bench
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

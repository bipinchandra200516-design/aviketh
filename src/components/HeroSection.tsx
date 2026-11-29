import { useEffect, useState } from 'react';
import { ArrowRight, Award, MessageCircle, Palette, ShieldCheck, Sparkles } from 'lucide-react';
import { BRAND } from '../data/catalog';
import { Reveal } from './ScrollReveal';

interface HeroSectionProps {
  onSelectSuperCategory: (cat: 'wedding-rituals' | 'candles-resin' | 'gift-hampers' | 'return-gifts') => void;
}

export function HeroSection({ onSelectSuperCategory }: HeroSectionProps) {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setScrollY(Math.min(480, window.scrollY));
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const leftColOffset = Math.round(scrollY * -0.055);
  const rightColOffset = Math.round(scrollY * 0.055);

  return (
    <section id="top" className="relative overflow-hidden bg-silk-gradient">
      {/* Decorative subtle mandala glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#E8C972]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#7A1220]/10 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy Column */}
          <Reveal variant="left" className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#7A1220]/10 border border-[#C89B3C]/40 text-[#7A1220] text-xs font-semibold uppercase tracking-widest shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#C89B3C]" />
              <span>15 Artisanal Collections • Made to Order</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#3D0710] leading-[1.06] tracking-tight">
              Sacred Traditions,{' '}
              <span className="italic font-semibold text-gold-gradient">Handcrafted</span>{' '}
              for Every Celebration.
            </h1>

            <p className="text-base sm:text-lg text-[#553434] leading-relaxed max-w-xl">
              From royal Telugu bridal <strong className="font-semibold text-[#3D0710]">Saare Pette</strong>,{' '}
              <strong className="font-semibold text-[#3D0710]">Ungarala Bindi pots</strong>, and{' '}
              <strong className="font-semibold text-[#3D0710]">Kanya Dhanam</strong> sets to{' '}
              <strong className="font-semibold text-[#3D0710]">Resin Varamaala preservation</strong>,{' '}
              <strong className="font-semibold text-[#3D0710]">Handmade Candles</strong>, and{' '}
              <strong className="font-semibold text-[#3D0710]">Corporate &amp; Return Gifts</strong> — every detail speaks happiness.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#catalog"
                className="shimmer-sheen inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-maroon-royal text-[#FDF8F0] font-semibold text-sm shadow-lg shadow-[#580A15]/25 hover:brightness-110 transition-all"
              >
                <span>Explore All 15 Collections</span>
                <ArrowRight className="w-4 h-4 text-[#F5DC8E]" />
              </a>

              <a
                href="#ceremony-planner"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#8E6319]/45 bg-white/85 text-[#580A15] font-semibold text-sm hover:bg-[#F6ECE0] transition-colors"
              >
                <span>Plan Ceremony Suite</span>
              </a>

              <a
                href={`${BRAND.whatsappBase}?text=${encodeURIComponent(
                  'Hello Aviketh Collections! I would like to inquire about custom orders.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-emerald-700/30 bg-emerald-50 text-emerald-900 font-semibold text-sm hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Studio</span>
              </a>
            </div>

            {/* Quick Category Shortcut Chips */}
            <div className="pt-3 border-t border-[#C89B3C]/25">
              <p className="text-xs uppercase tracking-wider font-semibold text-[#8E6319] mb-2.5">
                Jump straight to:
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'wedding-rituals' as const, label: 'Telugu Wedding Rituals (9)' },
                  { id: 'candles-resin' as const, label: 'Candles & Resin Art (2)' },
                  { id: 'gift-hampers' as const, label: 'Corporate & Personal Hampers (2)' },
                  { id: 'return-gifts' as const, label: 'Return Gifts & Bouquets (2)' },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => {
                      onSelectSuperCategory(chip.id);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/90 border border-[#C89B3C]/35 text-[#4A2525] hover:border-[#7A1220] hover:text-[#7A1220] hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Right Signature Showcase Collage with Parallax Depth */}
          <Reveal variant="right" delayMs={120} className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4 relative">
              {/* Left parallax pair */}
              <div
                style={{ transform: `translate3d(0, ${leftColOffset}px, 0)` }}
                className="space-y-4 transition-transform duration-150 ease-out will-change-transform"
              >
                <a
                  href="#catalog"
                  onClick={() => onSelectSuperCategory('wedding-rituals')}
                  className="animate-float-slow block group relative rounded-2xl overflow-hidden border-2 border-[#C89B3C]/55 shadow-xl aspect-[4/3] bg-white"
                >
                  <img
                    src="/products/saare-1.jpg"
                    alt="Saare Pette Bride Treasure Box"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2C060C]/90 via-[#2C060C]/45 to-transparent p-3.5 text-white">
                    <div className="text-[11px] uppercase tracking-wider text-[#F5DC8E] font-semibold">
                      From ₹2,000
                    </div>
                    <div className="font-display text-lg font-bold leading-tight">
                      Saare Pette Decor
                    </div>
                  </div>
                </a>

                <a
                  href="#catalog"
                  onClick={() => onSelectSuperCategory('candles-resin')}
                  className="block group relative rounded-2xl overflow-hidden border-2 border-[#C89B3C]/55 shadow-xl aspect-[4/3] bg-white"
                >
                  <img
                    src="/products/resin-4.jpg"
                    alt="Varamaala Resin Preservation"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2C060C]/90 via-[#2C060C]/45 to-transparent p-3.5 text-white">
                    <div className="text-[11px] uppercase tracking-wider text-[#F5DC8E] font-semibold">
                      From ₹400
                    </div>
                    <div className="font-display text-lg font-bold leading-tight">
                      Resin Art &amp; Varamaala
                    </div>
                  </div>
                </a>
              </div>

              {/* Right parallax pair */}
              <div
                style={{ transform: `translate3d(0, ${rightColOffset}px, 0)` }}
                className="space-y-4 sm:translate-y-6 transition-transform duration-150 ease-out will-change-transform"
              >
                <a
                  href="#catalog"
                  onClick={() => onSelectSuperCategory('wedding-rituals')}
                  className="block group relative rounded-2xl overflow-hidden border-2 border-[#C89B3C]/55 shadow-xl aspect-[4/3] bg-white"
                >
                  <img
                    src="/products/ungarala-1.jpg"
                    alt="Ungarala Bindi Pearl Pot"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2C060C]/90 via-[#2C060C]/45 to-transparent p-3.5 text-white">
                    <div className="text-[11px] uppercase tracking-wider text-[#F5DC8E] font-semibold">
                      From ₹1,500
                    </div>
                    <div className="font-display text-lg font-bold leading-tight">
                      Ungarala Bindi Pots
                    </div>
                  </div>
                </a>

                <a
                  href="#catalog"
                  onClick={() => onSelectSuperCategory('candles-resin')}
                  className="animate-float-slow-delayed block group relative rounded-2xl overflow-hidden border-2 border-[#C89B3C]/55 shadow-xl aspect-[4/3] bg-white"
                >
                  <img
                    src="/products/candles-1.jpg"
                    alt="Handmade Scented Candles"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2C060C]/90 via-[#2C060C]/45 to-transparent p-3.5 text-white">
                    <div className="text-[11px] uppercase tracking-wider text-[#F5DC8E] font-semibold">
                      From ₹50
                    </div>
                    <div className="font-display text-lg font-bold leading-tight">
                      Handmade Candles
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </Reveal>
        </div>

        {/* 4 Craftsmanship Pillars */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-14 pt-8 border-t border-[#C89B3C]/25">
          {[
            {
              icon: Palette,
              title: 'Color-Matched to Your Saree',
              desc: 'Every pot, box, and plate custom styled to your muhurtham theme.',
            },
            {
              icon: Award,
              title: '59+ Handcrafted Designs',
              desc: 'Authentic pearls, kundan stones, Banarasi brocade & botanical soy wax.',
            },
            {
              icon: ShieldCheck,
              title: 'Transparent Starting Prices',
              desc: 'Favors starting at ₹50, ritual props from ₹300, bespoke hampers from ₹1,500.',
            },
            {
              icon: MessageCircle,
              title: 'Direct Artisan Support',
              desc: 'Personal WhatsApp consultation at 9959815132 for bulk & custom orders.',
            },
          ].map((pillar, idx) => (
            <Reveal key={pillar.title} delayMs={idx * 80} className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-[#7A1220]/10 text-[#7A1220] shrink-0">
                <pillar.icon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-sans text-sm font-bold text-[#3D0710]">{pillar.title}</h2>
                <p className="text-xs text-[#6C4E4E] mt-0.5 leading-relaxed">{pillar.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

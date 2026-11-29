import { useEffect, useState } from 'react';
import { Heart, Phone, Search, ShoppingBag, Sparkles } from 'lucide-react';
import { BRAND } from '../data/catalog';

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onToggleWishlistView: () => void;
  showWishlistOnly: boolean;
  onFocusSearch: () => void;
  logoTargetRef: React.RefObject<HTMLAnchorElement | null>;
  logoVisible: boolean;
}

export function Navbar({
  cartCount,
  wishlistCount,
  onOpenCart,
  onToggleWishlistView,
  showWishlistOnly,
  onFocusSearch,
  logoTargetRef,
  logoVisible,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40">
      {/* Top Announcement Strip */}
      <div className="bg-maroon-royal text-[#FDF8F0] text-xs py-2 px-4 border-b border-[#C89B3C]/35">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-medium tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-[#E8C972] shrink-0" />
            <span>
              Handcrafted Telugu Wedding Rituals, Bespoke Hampers, Resin Art &amp; Return Gifts
            </span>
          </p>
          <a
            href={`tel:${BRAND.phoneRaw}`}
            className="inline-flex items-center gap-1.5 text-[#F5DC8E] hover:text-white font-semibold transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call / WhatsApp: {BRAND.phoneDisplay}</span>
          </a>
        </div>
      </div>

      {/* Main Nav Bar */}
      <nav
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[#FDF8F0]/96 backdrop-blur-lg border-[#C89B3C]/45 shadow-[0_10px_30px_-14px_rgba(88,10,21,0.22)]'
            : 'bg-[#FDF8F0]/90 backdrop-blur-md border-[#C89B3C]/25 shadow-sm'
        }`}
      >
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          <a
            ref={logoTargetRef}
            href="#top"
            className={`flex items-center gap-3 group shrink-0 transition-opacity duration-300 ${
              logoVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {/* Jewel-framed official AK crest medallion */}
            <div
              className={`logo-medallion shimmer-sheen rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-hover:rotate-2 ${
                scrolled ? 'w-12 h-12 p-1.5' : 'w-14 h-14 p-1.5'
              }`}
            >
              <img
                src="/logo-crest.png"
                alt="Aviketh Collections Logo"
                className="w-full h-full object-contain drop-shadow-xs"
              />
            </div>

            <div>
              <div className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-gold-gradient leading-none">
                {BRAND.name}
              </div>
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#8E6319] font-semibold mt-1">
                <span className="w-3 h-[1px] bg-[#C89B3C]/70 hidden sm:inline-block" />
                <span>{BRAND.tagline}</span>
                <span className="w-3 h-[1px] bg-[#C89B3C]/70 hidden sm:inline-block" />
              </div>
            </div>
          </a>

          <div className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4A2525]">
            <a href="#catalog" className="hover:text-[#7A1220] transition-colors">
              Collections
            </a>
            <a href="#ceremony-planner" className="hover:text-[#7A1220] transition-colors">
              Ceremony Suites
            </a>
            <a href="#custom-studio" className="hover:text-[#7A1220] transition-colors">
              Custom Studio
            </a>
            <a href="#flyers" className="hover:text-[#7A1220] transition-colors">
              Official Catalog
            </a>
            <a href="#faq" className="hover:text-[#7A1220] transition-colors">
              FAQ
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onFocusSearch}
              className="p-2.5 rounded-full border border-[#C89B3C]/35 bg-white/85 text-[#580A15] hover:bg-[#F6ECE0] transition-colors cursor-pointer"
              aria-label="Search collections"
              title="Search collections"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleWishlistView}
              className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-sm font-medium transition-colors cursor-pointer ${
                showWishlistOnly
                  ? 'bg-[#7A1220] text-white border-[#7A1220]'
                  : 'bg-white/85 text-[#580A15] border-[#C89B3C]/35 hover:bg-[#F6ECE0]'
              }`}
              aria-label="Saved items"
              title="View saved items"
            >
              <Heart className={`w-4 h-4 ${showWishlistOnly ? 'fill-white' : ''}`} />
              <span className="hidden sm:inline">Saved</span>
              {wishlistCount > 0 && (
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                    showWishlistOnly ? 'bg-white text-[#7A1220]' : 'bg-[#7A1220] text-white'
                  }`}
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="shimmer-sheen inline-flex items-center gap-2 px-4 py-2 rounded-full bg-maroon-royal text-[#FDF8F0] hover:brightness-110 transition-all shadow-md shadow-[#580A15]/25 text-sm font-semibold cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#F5DC8E]" />
              <span>Order Bag</span>
              <span className="bg-[#E8C972] text-[#3B080F] text-xs font-bold px-2 py-0.5 rounded-full">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}

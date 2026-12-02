import { FormEvent, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  Menu,
  MessageCircle,
  PackageSearch,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildGeneralEnquiryUrl, PHONE_DISPLAY } from '../lib/whatsapp';

interface NavbarProps {
  logoTargetRef: React.RefObject<HTMLAnchorElement | null>;
  logoVisible: boolean;
}

export function Navbar({ logoTargetRef, logoVisible }: NavbarProps) {
  const { cart, wishlistIds } = useStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors whitespace-nowrap ${
      isActive ? 'text-[#A77B32] font-semibold' : 'text-[#593B22] hover:text-[#302116]'
    }`;

  return (
    <header className="sticky top-0 z-40">
      {/* Announcement Bar */}
      <div className="bg-[#F3E5CF] text-[#593B22] text-xs py-2 px-4 border-b border-[#C6A15A]/35">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-[#A77B32] shrink-0" />
            <span>
              Complimentary Pan-India Shipping above ₹2,500 • Handcrafted Rituals, Candles, Resin &amp; Hampers
            </span>
          </p>
          <div className="flex items-center gap-4">
            <Link
              to="/order-tracking"
              className="hidden sm:inline-flex items-center gap-1 hover:text-[#302116] font-semibold"
            >
              <PackageSearch className="w-3.5 h-3.5 text-[#A77B32]" />
              <span>Track Order</span>
            </Link>
            <a
              href="tel:9959815132"
              className="inline-flex items-center gap-1 font-semibold text-[#302116] hover:text-[#A77B32]"
            >
              <Phone className="w-3.5 h-3.5 text-[#A77B32]" />
              <span>{PHONE_DISPLAY}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="bg-[#FBF5EA]/95 backdrop-blur-md border-b border-[#C6A15A]/35 shadow-[0_8px_24px_-16px_rgba(48,33,22,0.18)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 sm:h-20 flex items-center justify-between gap-4">
          {/* Original Supplied Logo */}
          <Link
            ref={logoTargetRef}
            to="/"
            className={`flex items-center gap-3 group shrink-0 transition-opacity duration-300 ${
              logoVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src="/logo-crest.png"
              alt="Aviketh Collections Monogram"
              className="h-11 sm:h-13 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <div>
              <div className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#302116] leading-none">
                Aviketh <span className="text-[#A77B32]">Collections</span>
              </div>
              <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#593B22] font-medium mt-1">
                Create • Celebrate • Cherish
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/collections" className={navLinkClass}>
              Collections
            </NavLink>
            <NavLink to="/products" className={navLinkClass}>
              Products
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
            <NavLink to="/order-tracking" className={navLinkClass}>
              Track Order
            </NavLink>
          </div>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2.5 rounded-full border border-[#C6A15A]/45 bg-white text-[#593B22] hover:bg-[#F3E5CF] transition-colors cursor-pointer"
              aria-label="Search products"
              title="Search products by name or ID"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              to="/products?wishlist=1"
              className="relative p-2.5 rounded-full border border-[#C6A15A]/45 bg-white text-[#593B22] hover:bg-[#F3E5CF] transition-colors"
              aria-label="Wishlist"
              title="Saved products"
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#A77B32] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full btn-gold text-xs sm:text-sm font-semibold"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="bg-white/95 text-[#302116] text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {totalQty}
              </span>
            </Link>

            <a
              href={buildGeneralEnquiryUrl('general')}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#C6A15A]/55 bg-white text-[#302116] hover:bg-[#F3E5CF] text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#A77B32]" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2.5 rounded-full border border-[#C6A15A]/45 bg-white text-[#302116] cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Inline Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#C6A15A]/25 bg-[#FBF5EA] px-4 py-3">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-3xl mx-auto flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#A77B32] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by product name or ID (e.g. AVK-UBD-01, Saare Pette, Candles, Varamaala)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#C6A15A]/50 text-sm text-[#302116] placeholder:text-[#593B22]/55 focus:outline-none focus:border-[#A77B32]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full btn-gold text-xs font-semibold cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Drawer Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#C6A15A]/30 bg-[#FBF5EA] px-4 py-5 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { to: '/', label: 'Home' },
                { to: '/collections', label: 'Collections' },
                { to: '/products', label: 'All Products' },
                { to: '/order-tracking', label: 'Track Order' },
                { to: '/about', label: 'About Us' },
                { to: '/contact', label: 'Contact Studio' },
                { to: '/faqs', label: 'FAQs' },
                { to: '/cart', label: `Cart (${totalQty})` },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white border border-[#C6A15A]/30 text-sm font-medium text-[#302116] hover:bg-[#F3E5CF]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <a
              href={buildGeneralEnquiryUrl('general')}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full btn-espresso text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4 text-[#C6A15A]" />
              <span>Enquire on WhatsApp ({PHONE_DISPLAY})</span>
            </a>
          </div>
        )}
      </nav>
    </header>
  );
}

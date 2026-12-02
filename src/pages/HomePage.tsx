import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  ChevronDown,
  Expand,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { BotanicalDivider } from '../components/BotanicalDivider';
import { ProductCard } from '../components/ProductCard';
import { QuoteModal } from '../components/QuoteModal';
import { ChampagneMarquee, Reveal } from '../components/ScrollEffects';
import { useStore } from '../context/StoreContext';
import { useSeo } from '../lib/seo';
import { buildGeneralEnquiryUrl } from '../lib/whatsapp';
import { Collection, Product } from '../types';

export function HomePage() {
  const { collections, products, testimonials, faqs } = useStore();
  const [flyerModal, setFlyerModal] = useState<Collection | null>(null);
  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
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
        setScrollY(Math.min(460, window.scrollY));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useSeo({
    title: 'Aviketh Collections — Traditions, Beautifully Curated',
    description:
      'Discover handcrafted Telugu wedding ritual decor, Saare Pette, Ungarala Bindi pots, Resin Varamaala preservation, Handmade Candles, Gift Hampers, and Return Gifts.',
    canonicalPath: '/',
  });

  const featuredCollections = collections.slice(0, 6);
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 6);
  const bestsellingProducts = products.filter((p) => p.isBestseller).slice(0, 4);

  const craftGallery = [
    { img: '/products/saare-1.jpg', label: 'Saare Pette Bridal Trunk', to: '/collections/saare-pette' },
    { img: '/products/ungarala-1.jpg', label: 'Ungarala Bindi Pearl Pot', to: '/collections/ungarala-bindi' },
    { img: '/products/resin-4.jpg', label: 'Varamaala Preservation', to: '/collections/resin-art' },
    { img: '/products/candles-1.jpg', label: 'Dried Floral Soy Candle', to: '/collections/handmade-candles' },
    { img: '/products/chembu-3.jpg', label: 'Kanya Dhanam Brass Set', to: '/collections/chembu-thambalam' },
    { img: '/products/return-4.jpg', label: 'Pichwai Diya Favors', to: '/collections/return-gifts' },
  ];

  const archParallax = Math.round(scrollY * -0.045);
  const stackParallax = Math.round(scrollY * 0.045);

  return (
    <div className="bg-[#FBF5EA]">
      {/* 1. PREMIUM HERO SECTION */}
      <section className="relative overflow-hidden bg-silk-canvas border-b border-[#C6A15A]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Copy */}
          <Reveal variant="left" className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F3E5CF] border border-[#C6A15A]/50 text-[#593B22] text-xs font-semibold uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5 text-[#A77B32]" />
              <span>Create • Celebrate • Cherish</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#302116] leading-[1.06] tracking-tight">
              Traditions,{' '}
              <span className="italic font-semibold text-gold-foil">Beautifully Curated.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#593B22] leading-relaxed max-w-xl">
              Discover thoughtfully crafted collections for life&apos;s most cherished celebrations — from handcrafted Telugu wedding ritual heirlooms and bridal Saare Pette trunks to archival Varamaala resin art, handmade candles, and bespoke gift hampers.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/collections"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full btn-gold text-sm font-semibold"
              >
                <span>Explore Collections</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#C6A15A] bg-white text-[#302116] hover:bg-[#F3E5CF] text-sm font-semibold transition-colors"
              >
                <span>Shop Now</span>
              </Link>

              <a
                href={buildGeneralEnquiryUrl('general')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-[#593B22]/25 bg-[#FBF5EA] text-[#593B22] hover:bg-[#E8D5B9]/60 text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#A77B32]" />
                <span>WhatsApp Studio</span>
              </a>
            </div>

            {/* Subtle Craftsmanship Highlights */}
            <div className="pt-5 border-t border-[#C6A15A]/30 grid grid-cols-3 gap-4 text-xs">
              <div>
                <div className="font-display text-2xl font-bold text-[#302116]">15</div>
                <div className="text-[#593B22]">Curated Collections</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#302116]">59+</div>
                <div className="text-[#593B22]">Artisan Designs</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#302116]">Pan-India</div>
                <div className="text-[#593B22]">Insured Delivery</div>
              </div>
            </div>
          </Reveal>

          {/* Right Official Arch Artwork + Product Frame Composition with Scroll Parallax */}
          <Reveal variant="right" delayMs={100} className="lg:col-span-6 grid grid-cols-12 gap-4 items-center">
            <div
              style={{ transform: `translate3d(0, ${archParallax}px, 0)` }}
              className="col-span-7 transition-transform duration-150 ease-out will-change-transform"
            >
              <div className="arch-frame overflow-hidden shadow-xl bg-[#F3E5CF] p-2">
                <img
                  src="/brand/aviketh-arch-card.jpg"
                  alt="Aviketh Collections official sunlit silk arch logo"
                  className="w-full h-auto rounded-t-[999px] rounded-b-xl object-cover"
                />
              </div>
            </div>
            <div
              style={{ transform: `translate3d(0, ${stackParallax}px, 0)` }}
              className="col-span-5 space-y-4 transition-transform duration-150 ease-out will-change-transform"
            >
              <Link
                to="/collections/saare-pette"
                className="animate-float-gentle block rounded-2xl overflow-hidden border border-[#C6A15A]/55 bg-white shadow-md group"
              >
                <div className="aspect-square overflow-hidden">
                  <img
                    src="/products/saare-1.jpg"
                    alt="Saare Pette Bridal Trousseau Box"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-2.5 text-center bg-[#FBF5EA]">
                  <div className="font-display text-sm font-bold text-[#302116]">Saare Pette</div>
                  <div className="text-[11px] text-[#A77B32] font-semibold">From ₹2,000</div>
                </div>
              </Link>

              <Link
                to="/collections/ungarala-bindi"
                className="animate-float-gentle-delayed block rounded-2xl overflow-hidden border border-[#C6A15A]/55 bg-white shadow-md group"
              >
                <div className="aspect-square overflow-hidden">
                  <img
                    src="/products/ungarala-1.jpg"
                    alt="Ungarala Bindi Pearl Decor Pot"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-2.5 text-center bg-[#FBF5EA]">
                  <div className="font-display text-sm font-bold text-[#302116]">Ungarala Bindi</div>
                  <div className="text-[11px] text-[#A77B32] font-semibold">From ₹1,500</div>
                </div>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SCROLLING CRAFT MARQUEE */}
      <ChampagneMarquee />

      {/* 2. SHOP BY COLLECTION */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
            Shop by Collection
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#302116] mt-1">
            Curated Worlds of Celebration
          </h2>
          <BotanicalDivider className="mt-4" />
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {featuredCollections.map((col, idx) => (
            <Reveal key={col.id} delayMs={(idx % 3) * 80} className="h-full">
              <Link
                to={`/collections/${col.slug}`}
                className="group card-atelier rounded-t-[160px] rounded-b-2xl overflow-hidden flex flex-col h-full hover:-translate-y-1.5"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F3E5CF]/60 p-3 pb-0">
                  <div className="w-full h-full rounded-t-[140px] overflow-hidden border border-[#C6A15A]/45">
                    <img
                      src={col.heroImage}
                      alt={col.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
                <div className="p-5 text-center flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] uppercase tracking-widest font-semibold text-[#A77B32]">
                      {col.categoryName}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#302116] mt-1 group-hover:text-[#A77B32] transition-colors">
                      {col.title}
                    </h3>
                    <p className="text-xs text-[#593B22] mt-1.5 line-clamp-2">{col.subtitle}</p>
                  </div>
                  <div className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#302116] group-hover:text-[#A77B32]">
                    <span>Explore Collection</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal className="text-center mt-10">
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full border border-[#C6A15A] bg-white text-[#302116] hover:bg-[#F3E5CF] text-sm font-semibold transition-colors"
          >
            <span>View All {collections.length} Collections</span>
            <ArrowRight className="w-4 h-4 text-[#A77B32]" />
          </Link>
        </Reveal>
      </section>

      {/* 3. FEATURED PRODUCTS */}
      <section className="py-16 bg-[#F3E5CF]/55 border-y border-[#C6A15A]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
                Signature Creations
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#302116] mt-1">
                Featured Products
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#593B22] hover:text-[#A77B32]"
            >
              <span>Browse Full Catalogue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product, idx) => (
              <Reveal key={product.id} delayMs={(idx % 3) * 80} className="h-full">
                <ProductCard
                  product={product}
                  onRequestQuote={(p) => setQuoteProduct(p)}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. BESTSELLING PRODUCTS */}
      {bestsellingProducts.length > 0 && (
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
                Client Favorites
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#302116] mt-1">
                Most Cherished Across Celebrations
              </h2>
            </div>
            <Link
              to="/products?sort=featured"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#593B22] hover:text-[#A77B32]"
            >
              <span>Shop All Favorites</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestsellingProducts.map((product, idx) => (
              <Reveal key={product.id} delayMs={idx * 75} className="h-full">
                <ProductCard
                  product={product}
                  onRequestQuote={(p) => setQuoteProduct(p)}
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* 5. BRAND STORY */}
      <section className="py-16 lg:py-20 bg-champagne-band border-y border-[#C6A15A]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          <Reveal variant="left" className="lg:col-span-5">
            <div className="arch-frame bg-[#FBF5EA] p-6 sm:p-8 text-center shadow-md">
              <img
                src="/logo.png"
                alt="Aviketh Collections Emblem"
                className="w-56 mx-auto h-auto"
              />
              <p className="font-display italic text-lg text-[#593B22] mt-4">
                “Every Detail Speaks Happiness!”
              </p>
            </div>
          </Reveal>

          <Reveal variant="right" delayMs={100} className="lg:col-span-7 space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
              Our Atelier Story
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#302116]">
              Where Heritage Rituals Meet Modern Craftsmanship
            </h2>
            <p className="text-sm sm:text-base text-[#593B22] leading-relaxed">
              Born from a passion for celebrating Telugu &amp; South Indian family milestones with grace, Aviketh Collections blends time-honored ritual craftsmanship with modern keepsake artistry. Whether hand-stringing ivory pearls around an Ungarala Bindi vessel, tailoring a Banarasi brocade Saare Pette, preserving a wedding Varamaala in crystal resin, or pouring botanical soy candles — every piece is crafted to be cherished for decades.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-[#FBF5EA] p-4 rounded-2xl border border-[#C6A15A]/35 flex items-start gap-3">
                <Award className="w-5 h-5 text-[#A77B32] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#302116]">Bespoke Color Harmony</h3>
                  <p className="text-xs text-[#593B22] mt-0.5">
                    Matched directly to your wedding silk saree, invitation, or corporate brand guidelines.
                  </p>
                </div>
              </div>
              <div className="bg-[#FBF5EA] p-4 rounded-2xl border border-[#C6A15A]/35 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#A77B32] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#302116]">Insured Cushion Packaging</h3>
                  <p className="text-xs text-[#593B22] mt-0.5">
                    Multi-layer protective packing for delicate pearl pots, resin frames, and hampers nationwide.
                  </p>
                </div>
              </div>
            </div>
            <div>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#302116] hover:text-[#A77B32]"
              >
                <span>Read Our Full Story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. OFFICIAL COLLECTION SHOWCASE (WEB-BASED, NO PDF) */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
            Official Collection Showcase
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#302116] mt-1">
            Browse All 15 Official Atelier Flyers
          </h2>
          <p className="text-sm text-[#593B22] mt-2">
            Tap any flyer to inspect full design boards or jump directly into its collection.
          </p>
        </Reveal>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {collections.map((col, idx) => (
            <Reveal key={col.id} delayMs={(idx % 5) * 55}>
              <button
                type="button"
                onClick={() => setFlyerModal(col)}
                className="group relative w-full rounded-2xl overflow-hidden border border-[#C6A15A]/45 bg-white shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all text-left cursor-pointer"
              >
                <div className="aspect-[9/10] overflow-hidden bg-[#FBF5EA]">
                  <img
                    src={col.flyerImage}
                    alt={`${col.title} official showcase`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="absolute inset-0 bg-[#302116]/0 group-hover:bg-[#302116]/25 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white text-[#302116] text-xs font-bold shadow">
                    <Expand className="w-3.5 h-3.5 text-[#A77B32]" />
                    <span>Inspect</span>
                  </span>
                </div>
                <div className="p-2.5 border-t border-[#C6A15A]/25">
                  <div className="text-xs font-bold text-[#302116] truncate">{col.title}</div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="py-16 bg-[#F3E5CF]/60 border-y border-[#C6A15A]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
              Testimonials
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#302116] mt-1">
              Trusted by Families &amp; Organizations
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, idx) => (
              <Reveal key={t.id} delayMs={idx * 90} className="h-full">
                <blockquote className="card-atelier rounded-2xl p-6 flex flex-col h-full">
                  <div className="flex gap-1 text-[#C6A15A] mb-3">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#C6A15A]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#302116] leading-relaxed italic flex-1">
                    “{t.quote}”
                  </p>
                  <footer className="mt-4 pt-3 border-t border-[#C6A15A]/25">
                    <div className="text-sm font-bold text-[#302116]">{t.author}</div>
                    <div className="text-xs text-[#A77B32]">{t.eventLabel}</div>
                  </footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CURATED CRAFT GALLERY */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
              Visual Craft Gallery
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#302116] mt-1">
              Details Up Close
            </h2>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-[#593B22] hover:text-[#A77B32] inline-flex items-center gap-1.5"
          >
            <span>Shop All Pieces</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Reveal>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {craftGallery.map((g, idx) => (
            <Reveal key={g.label} delayMs={idx * 55}>
              <Link
                to={g.to}
                className="group relative block aspect-square rounded-2xl overflow-hidden border border-[#C6A15A]/45 bg-white"
              >
                <img
                  src={g.img}
                  alt={g.label}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#302116]/85 to-transparent p-2.5 text-white text-[11px] font-semibold">
                  {g.label}
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 9. SEASONAL & CEREMONY SPOTLIGHT */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              tag: 'Wedding Season',
              title: 'Coordinated Muhurtham Suites',
              desc: 'Pair Saare Pette, Ungarala Bindi, Kanya Dhanam Chembu, Adduthera & Sanapeeta in one matching saree shade.',
              to: '/products?occasion=Wedding+%26+Kanya+Dhanam',
            },
            {
              tag: 'Festive & Corporate',
              title: 'Diwali, Christmas & Onboarding',
              desc: 'Executive desk hampers, dry-fruit & diya crates, and monogrammed candles ready for bulk branding.',
              to: '/products?occasion=Corporate+%26+Festive',
            },
            {
              tag: 'Heirloom Keepsakes',
              title: 'Varamaala Flower Preservation',
              desc: 'Turn fresh wedding garlands into crystal-clear resin platters, shadow boxes, and bespoke wall clocks.',
              to: '/collections/resin-art',
            },
          ].map((card, idx) => (
            <Reveal key={card.title} delayMs={idx * 90} className="h-full">
              <Link
                to={card.to}
                className="bg-[#F3E5CF]/75 hover:bg-[#F3E5CF] rounded-2xl p-6 border border-[#C6A15A]/45 transition-colors flex flex-col justify-between h-full"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#A77B32]">
                    {card.tag}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#302116] mt-1">{card.title}</h3>
                  <p className="text-sm text-[#593B22] mt-2 leading-relaxed">{card.desc}</p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#302116]">
                  <span>Explore Selection</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#A77B32]" />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 10. ENQUIRY CTA */}
      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6">
        <Reveal variant="zoom">
          <div className="arch-frame bg-[#F3E5CF] px-6 py-12 sm:px-12 text-center shadow-sm space-y-5">
            <BotanicalDivider />
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#302116]">
              Let&apos;s Create Something Beautiful.
            </h2>
            <p className="text-sm sm:text-base text-[#593B22] max-w-xl mx-auto leading-relaxed">
              Planning a wedding suite, bulk return gifts, corporate hampers, or custom Varamaala preservation? Connect directly with our atelier for personalized assistance.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={buildGeneralEnquiryUrl('customisation')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full btn-gold text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enquire on WhatsApp</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#C6A15A] bg-white text-[#302116] hover:bg-[#FBF5EA] text-sm font-semibold"
              >
                <span>Open Enquiry Form</span>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 11. FAQs */}
      <section className="py-14 max-w-4xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
            Frequently Asked Questions
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#302116] mt-1">
            Orders, Customisation &amp; Shipping
          </h2>
        </Reveal>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const open = openFaq === idx;
            return (
              <Reveal key={faq.id} delayMs={idx * 55}>
                <div className="card-atelier rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-display text-xl font-bold text-[#302116]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#A77B32] shrink-0 transition-transform ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-sm text-[#593B22] leading-relaxed border-t border-[#C6A15A]/20 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Official Flyer Lightbox */}
      {flyerModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302116]/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FBF5EA] border border-[#C6A15A]/60 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 bg-[#F3E5CF] border-b border-[#C6A15A]/40 flex items-center justify-between">
              <div>
                <div className="text-[11px] uppercase tracking-wider font-bold text-[#A77B32]">
                  Official Collection Flyer
                </div>
                <h3 className="font-display text-2xl font-bold text-[#302116]">
                  {flyerModal.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/collections/${flyerModal.slug}`}
                  onClick={() => setFlyerModal(null)}
                  className="px-4 py-1.5 rounded-full btn-gold text-xs font-semibold"
                >
                  Open Collection
                </Link>
                <button
                  type="button"
                  onClick={() => setFlyerModal(null)}
                  className="p-2 rounded-full bg-white text-[#302116] cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4 flex justify-center max-h-[78vh] overflow-auto">
              <img
                src={flyerModal.flyerImage}
                alt={flyerModal.title}
                className="max-h-[72vh] w-auto rounded-xl"
              />
            </div>
          </div>
        </div>
      )}

      <QuoteModal product={quoteProduct} onClose={() => setQuoteProduct(null)} />
    </div>
  );
}

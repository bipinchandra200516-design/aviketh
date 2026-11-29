import { useMemo, useState } from 'react';
import { Eye, FileImage, Heart, Plus, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { COLLECTIONS, SUPER_CATEGORY_LABELS } from '../data/catalog';
import { CollectionItem, OccasionTag, SuperCategory } from '../types';
import { Reveal } from './ScrollReveal';

interface CatalogSectionProps {
  superCategory: SuperCategory;
  onSuperCategoryChange: (cat: SuperCategory) => void;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  showWishlistOnly: boolean;
  onToggleWishlistOnly: () => void;
  onOpenProduct: (item: CollectionItem, variantIdx?: number) => void;
  onQuickAdd: (item: CollectionItem, variantIdx: number) => void;
  onOpenFlyer: (item: CollectionItem) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const OCCASION_FILTERS: Array<'All' | OccasionTag> = [
  'All',
  'Wedding & Kanya Dhanam',
  'Engagement & Baby Shower',
  'House Warming & Poojas',
  'Birthdays & Anniversaries',
  'Corporate & Festive',
];

export function CatalogSection({
  superCategory,
  onSuperCategoryChange,
  wishlistIds,
  onToggleWishlist,
  showWishlistOnly,
  onToggleWishlistOnly,
  onOpenProduct,
  onQuickAdd,
  onOpenFlyer,
  searchInputRef,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [occasionFilter, setOccasionFilter] = useState<'All' | OccasionTag>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [activeVariants, setActiveVariants] = useState<Record<string, number>>({});

  const filteredCollections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = COLLECTIONS.filter((item) => {
      if (showWishlistOnly && !wishlistIds.includes(item.id)) return false;
      if (superCategory !== 'all' && item.superCategory !== superCategory) return false;
      if (occasionFilter !== 'All' && !item.occasions.includes(occasionFilter)) return false;
      if (q) {
        const haystack = [
          item.title,
          item.subtitle ?? '',
          item.shortDescription,
          item.fullDescription,
          ...item.variants.map((v) => `${v.name} ${v.note}`),
          ...item.occasions,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.startingPrice - b.startingPrice);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.startingPrice - a.startingPrice);
    }
    return list;
  }, [superCategory, occasionFilter, searchQuery, sortBy, showWishlistOnly, wishlistIds]);

  const clearAllFilters = () => {
    onSuperCategoryChange('all');
    setOccasionFilter('All');
    setSearchQuery('');
    setSortBy('featured');
    if (showWishlistOnly) onToggleWishlistOnly();
  };

  return (
    <section id="catalog" className="py-16 lg:py-20 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Section Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8E6319]">
            Curated Handcrafted Catalog
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#3D0710] mt-1">
            Explore Our 15 Signature Collections
          </h2>
          <p className="text-sm sm:text-base text-[#6C4E4E] mt-2 max-w-2xl">
            Click any product thumbnail inside a card to preview design variants, customize colors or inscriptions, or open the official catalog flyer.
          </p>
        </div>

        <div className="text-sm font-medium text-[#580A15] bg-[#F6ECE0] px-4 py-2 rounded-full border border-[#C89B3C]/30 self-start md:self-auto">
          Showing <strong>{filteredCollections.length}</strong> of {COLLECTIONS.length} collections
        </div>
      </div>

      {/* Super-Category Tabs + Search & Sort Controls */}
      <div className="card-heritage rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(SUPER_CATEGORY_LABELS) as SuperCategory[]).map((cat) => {
            const active = superCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSuperCategoryChange(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-maroon-royal text-[#FDF8F0] shadow-md shadow-[#580A15]/20'
                    : 'bg-[#FDF8F0] text-[#4A2525] border border-[#C89B3C]/30 hover:border-[#7A1220]'
                }`}
              >
                {SUPER_CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>

        <div className="grid md:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#8E6319] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Ungarala Bindi, Candles, Varamaala, Return Gifts, Diwali..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-[#C89B3C]/35 text-sm text-[#2C1414] placeholder:text-[#9A7B7B] focus:outline-none focus:border-[#7A1220]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6C4E4E] hover:text-[#7A1220] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Occasion Select */}
          <div className="md:col-span-3">
            <select
              value={occasionFilter}
              onChange={(e) => setOccasionFilter(e.target.value as 'All' | OccasionTag)}
              aria-label="Filter by occasion"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C89B3C]/35 text-sm text-[#2C1414] focus:outline-none focus:border-[#7A1220]"
            >
              {OCCASION_FILTERS.map((occ) => (
                <option key={occ} value={occ}>
                  {occ === 'All' ? 'Occasion: All Events' : occ}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Select */}
          <div className="md:col-span-3 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#8E6319] shrink-0 hidden sm:block" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              aria-label="Sort collections"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C89B3C]/35 text-sm text-[#2C1414] focus:outline-none focus:border-[#7A1220]"
            >
              <option value="featured">Sort: Curated Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {showWishlistOnly && (
          <div className="flex items-center justify-between bg-[#7A1220]/10 border border-[#7A1220]/25 px-4 py-2 rounded-xl text-xs sm:text-sm text-[#580A15]">
            <span>Showing only your Saved / Wishlist collections.</span>
            <button
              type="button"
              onClick={onToggleWishlistOnly}
              className="font-bold underline hover:text-[#7A1220] cursor-pointer"
            >
              Show All Collections
            </button>
          </div>
        )}
      </div>

      {/* Product Grid */}
      {filteredCollections.length === 0 ? (
        <div className="text-center py-16 px-4 card-heritage rounded-2xl">
          <Sparkles className="w-10 h-10 text-[#C89B3C] mx-auto mb-3" />
          <h3 className="font-display text-2xl font-bold text-[#3D0710]">
            No collections match your filter
          </h3>
          <p className="text-sm text-[#6C4E4E] mt-1 mb-5">
            Try clearing your search or switching occasion filters to view all 15 collections.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="px-5 py-2.5 rounded-full bg-maroon-royal text-white text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {filteredCollections.map((item, idx) => {
            const activeIdx = activeVariants[item.id] ?? 0;
            const currentVariant = item.variants[activeIdx] ?? item.variants[0];
            const currentPrice = item.startingPrice + (currentVariant.priceOffset ?? 0);
            const isSaved = wishlistIds.includes(item.id);

            return (
              <Reveal key={item.id} delayMs={(idx % 3) * 75} className="h-full">
                <article
                  className="card-heritage rounded-2xl overflow-hidden flex flex-col h-full transition-all duration-300 hover:-translate-y-1.5"
                >
                {/* Main Image Preview */}
                <div className="relative aspect-[4/3] bg-[#F4EAD8] overflow-hidden group">
                  <img
                    src={currentVariant.image}
                    alt={`${item.title} — ${currentVariant.name}`}
                    loading="lazy"
                    onClick={() => onOpenProduct(item, activeIdx)}
                    className="w-full h-full object-cover cursor-pointer transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
                    <div className="flex flex-wrap gap-1.5">
                      {item.badge && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#580A15]/90 text-[#F5DC8E] backdrop-blur-sm">
                          {item.badge}
                        </span>
                      )}
                      {item.minOrderQty && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-[#580A15] backdrop-blur-sm">
                          Min {item.minOrderQty} pcs
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleWishlist(item.id)}
                      className="pointer-events-auto p-2 rounded-full bg-white/90 hover:bg-white text-[#7A1220] shadow-md transition-transform hover:scale-110 cursor-pointer"
                      aria-label={isSaved ? 'Remove from saved' : 'Save collection'}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#7A1220]' : ''}`} />
                    </button>
                  </div>

                  {/* Variant Name Overlay */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3.5 py-2.5 text-white flex items-center justify-between gap-2">
                    <span className="text-xs font-medium truncate">{currentVariant.name}</span>
                    <button
                      type="button"
                      onClick={() => onOpenFlyer(item)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/20 hover:bg-white/30 backdrop-blur-sm px-2 py-1 rounded-md shrink-0 cursor-pointer"
                      title="View official brochure flyer"
                    >
                      <FileImage className="w-3 h-3" />
                      <span>Flyer</span>
                    </button>
                  </div>
                </div>

                {/* Variant Thumbnail Switcher */}
                <div className="px-4 pt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {item.variants.map((variant, idx) => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setActiveVariants((prev) => ({ ...prev, [item.id]: idx }))}
                      className={`w-11 h-11 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        idx === activeIdx
                          ? 'border-[#7A1220] ring-2 ring-[#C89B3C]/40 scale-105'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                      title={variant.name}
                    >
                      <img
                        src={variant.image}
                        alt={variant.name}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                  <span className="text-[11px] text-[#8E6319] font-medium ml-auto shrink-0">
                    {item.variants.length} styles
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3
                        onClick={() => onOpenProduct(item, activeIdx)}
                        className="font-display text-xl sm:text-2xl font-bold text-[#3D0710] leading-snug cursor-pointer hover:text-[#7A1220] transition-colors"
                      >
                        {item.title}
                      </h3>
                      {item.subtitle && (
                        <p className="text-xs font-medium text-[#8E6319] mt-0.5">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-[#5A3D3D] mt-2.5 leading-relaxed line-clamp-2">
                    {item.shortDescription}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.occasions.slice(0, 2).map((occ) => (
                      <span
                        key={occ}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-[#F6ECE0] text-[#5E3A3A] font-medium"
                      >
                        {occ}
                      </span>
                    ))}
                  </div>

                  {/* Price & Action Footer */}
                  <div className="mt-auto pt-4 border-t border-[#C89B3C]/20 flex items-center justify-between gap-3 mt-4">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-[#8E6319] font-semibold">
                        {currentVariant.priceOffset ? 'Selected Style' : item.priceLabel}
                      </div>
                      <div className="text-lg font-bold text-[#580A15]">
                        ₹{currentPrice.toLocaleString('en-IN')}{' '}
                        <span className="text-xs font-normal text-[#6C4E4E]">{item.priceUnit}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(item, activeIdx)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#8E6319]/40 text-xs font-semibold text-[#580A15] hover:bg-[#F6ECE0] transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onQuickAdd(item, activeIdx)}
                        className="shimmer-sheen inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-maroon-royal text-white text-xs font-semibold hover:brightness-110 transition-all shadow-sm cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#F5DC8E]" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}

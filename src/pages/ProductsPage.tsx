import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Heart, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { QuoteModal } from '../components/QuoteModal';
import { Reveal } from '../components/ScrollEffects';
import { useStore } from '../context/StoreContext';
import { useSeo } from '../lib/seo';
import { Product } from '../types';

export function ProductsPage() {
  const { products, categories, collections, wishlistIds } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || 'all');
  const [collectionId, setCollectionId] = useState(searchParams.get('collection') || 'all');
  const [occasion, setOccasion] = useState(searchParams.get('occasion') || 'all');
  const [priceRange, setPriceRange] = useState('all');
  const [customOnly, setCustomOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(searchParams.get('wishlist') === '1');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    if (searchParams.get('occasion')) setOccasion(searchParams.get('occasion') || 'all');
    if (searchParams.get('wishlist') === '1') setWishlistOnly(true);
  }, [searchParams]);

  useSeo({
    title: 'Product Catalogue — Handcrafted Rituals, Candles, Resin & Hampers',
    description:
      'Search and filter all handcrafted products by name, Product ID, category, occasion, price range, and customisation options.',
    canonicalPath: '/products',
  });

  const allOccasions = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.occasions.forEach((o) => set.add(o)));
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (wishlistOnly && !wishlistIds.includes(p.id)) return false;
      if (categoryId !== 'all' && p.categoryId !== categoryId) return false;
      if (collectionId !== 'all' && p.collectionId !== collectionId) return false;
      if (occasion !== 'all' && !p.occasions.includes(occasion)) return false;
      if (customOnly && !p.customisationAvailable) return false;

      if (priceRange === 'under-500') {
        if (p.priceInr === null || p.priceInr > 500) return false;
      } else if (priceRange === '500-1500') {
        if (p.priceInr === null || p.priceInr < 500 || p.priceInr > 1500) return false;
      } else if (priceRange === 'above-1500') {
        if (p.priceInr === null || p.priceInr <= 1500) return false;
      } else if (priceRange === 'quote') {
        if (p.pricingType !== 'quote') return false;
      }

      if (q) {
        const haystack = [
          p.name,
          p.sku,
          p.shortDescription,
          p.collectionTitle,
          p.categoryName,
          ...p.variations.map((v) => `${v.name} ${v.sku}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'newest') {
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (a.priceInr ?? 999999) - (b.priceInr ?? 999999));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (b.priceInr ?? -1) - (a.priceInr ?? -1));
    } else {
      sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
    return sorted;
  }, [
    products,
    query,
    categoryId,
    collectionId,
    occasion,
    priceRange,
    customOnly,
    wishlistOnly,
    wishlistIds,
    sortBy,
  ]);

  const resetFilters = () => {
    setQuery('');
    setCategoryId('all');
    setCollectionId('all');
    setOccasion('all');
    setPriceRange('all');
    setCustomOnly(false);
    setWishlistOnly(false);
    setSortBy('featured');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
            Full Atelier Catalogue
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#302116] mt-1">
            Handcrafted Products
          </h1>
          <p className="text-sm text-[#593B22] mt-1">
            Search by product name or Product ID (e.g. AVK-UBD-01), filter by occasion, price, or customisation.
          </p>
        </div>
        <div className="text-xs font-semibold px-4 py-2 rounded-full bg-[#F3E5CF] border border-[#C6A15A]/45 text-[#302116] self-start md:self-auto">
          Showing {filteredProducts.length} of {products.length} products
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card-atelier rounded-2xl p-4 sm:p-6 mb-8 space-y-4">
        <div className="grid md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#A77B32] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or Product ID (e.g. AVK-SPT-01)..."
              className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-[#FBF5EA] border border-[#C6A15A]/45 text-sm text-[#302116] focus:outline-none focus:border-[#A77B32]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#593B22] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-2">
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              aria-label="Filter by category"
              className="w-full px-3 py-2.5 rounded-xl bg-[#FBF5EA] border border-[#C6A15A]/45 text-xs sm:text-sm text-[#302116]"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={collectionId}
              onChange={(e) => setCollectionId(e.target.value)}
              aria-label="Filter by collection"
              className="w-full px-3 py-2.5 rounded-xl bg-[#FBF5EA] border border-[#C6A15A]/45 text-xs sm:text-sm text-[#302116]"
            >
              <option value="all">All 15 Collections</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#A77B32] shrink-0 hidden sm:block" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="w-full px-3 py-2.5 rounded-xl bg-[#FBF5EA] border border-[#C6A15A]/45 text-xs sm:text-sm text-[#302116]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Secondary Filters */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#C6A15A]/20">
          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            aria-label="Filter by occasion"
            className="px-3 py-2 rounded-xl bg-white border border-[#C6A15A]/40 text-xs text-[#302116]"
          >
            <option value="all">Occasion: All</option>
            {allOccasions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            aria-label="Filter by price range"
            className="px-3 py-2 rounded-xl bg-white border border-[#C6A15A]/40 text-xs text-[#302116]"
          >
            <option value="all">Price: Any</option>
            <option value="under-500">Under ₹500</option>
            <option value="500-1500">₹500 – ₹1,500</option>
            <option value="above-1500">Above ₹1,500</option>
            <option value="quote">Request a Quote Only</option>
          </select>

          <button
            type="button"
            onClick={() => setCustomOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
              customOnly
                ? 'btn-gold border-transparent'
                : 'bg-white border-[#C6A15A]/40 text-[#593B22]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Customisable Only</span>
          </button>

          <button
            type="button"
            onClick={() => setWishlistOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
              wishlistOnly
                ? 'btn-espresso border-transparent'
                : 'bg-white border-[#C6A15A]/40 text-[#593B22]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${wishlistOnly ? 'fill-[#C6A15A]' : ''}`} />
            <span>Saved ({wishlistIds.length})</span>
          </button>

          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto text-xs font-semibold text-[#A77B32] hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="card-atelier rounded-3xl py-16 px-4 text-center space-y-4">
          <h2 className="font-display text-3xl font-bold text-[#302116]">
            No Matching Products Found
          </h2>
          <p className="text-sm text-[#593B22]">
            Try clearing your search or adjusting price and occasion filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-6 py-2.5 rounded-full btn-gold text-sm font-semibold cursor-pointer"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product, idx) => (
            <Reveal key={product.id} delayMs={(idx % 3) * 65} className="h-full">
              <ProductCard
                product={product}
                onRequestQuote={(p) => setQuoteProduct(p)}
              />
            </Reveal>
          ))}
        </div>
      )}

      <QuoteModal product={quoteProduct} onClose={() => setQuoteProduct(null)} />
    </div>
  );
}

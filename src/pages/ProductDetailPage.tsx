import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { QuoteModal } from '../components/QuoteModal';
import { useStore } from '../context/StoreContext';
import { formatAvailability, formatInr, formatProductPrice } from '../lib/pricing';
import { useSeo } from '../lib/seo';
import { buildProductEnquiryUrl } from '../lib/whatsapp';
import { Product } from '../types';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { products, addToCart, toggleWishlist, wishlistIds, loading } = useStore();

  const product = products.find((p) => p.slug === slug);
  const relatedProducts = product
    ? products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 3)
    : [];

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariationId, setSelectedVariationId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState('');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [quoteModalProduct, setQuoteModalProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (product) {
      setSelectedImageIdx(0);
      setSelectedVariationId(product.variations[0]?.id || null);
      setQuantity(product.minOrderQty || 1);
      setCustomNote('');
    }
  }, [product]);

  const activeVariation =
    product?.variations.find((v) => v.id === selectedVariationId) ||
    product?.variations[0] ||
    null;

  const currentUnitPrice = activeVariation?.priceInr ?? product?.priceInr ?? null;
  const pricingLabel = product
    ? formatProductPrice(
        activeVariation?.priceInr ? 'fixed' : product.pricingType,
        currentUnitPrice,
        product.priceUnit
      )
    : '';

  useSeo({
    title: product ? `${product.name} (${product.sku})` : 'Product Details',
    description: product?.shortDescription || 'View product details at Aviketh Collections.',
    canonicalPath: `/products/${slug || ''}`,
    ogImage: product?.images[0]?.url || '/brand/aviketh-arch-card.jpg',
    structuredData: product
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            sku: product.sku,
            description: product.fullDescription,
            image: product.images.map((i) => `${window.location.origin}${i.url}`),
            brand: { '@type': 'Brand', name: 'Aviketh Collections' },
            ...(currentUnitPrice !== null
              ? {
                  offers: {
                    '@type': 'Offer',
                    priceCurrency: 'INR',
                    price: currentUnitPrice,
                    availability:
                      product.availabilityStatus === 'out_of_stock'
                        ? 'https://schema.org/OutOfStock'
                        : 'https://schema.org/InStock',
                    url: window.location.href,
                  },
                }
              : {}),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Products',
                item: `${window.location.origin}/products`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: product.name,
                item: window.location.href,
              },
            ],
          },
        ]
      : undefined,
  });

  if (loading && !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-[#593B22]">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-bold text-[#302116]">Product Not Found</h1>
        <Link to="/products" className="inline-flex px-6 py-3 rounded-full btn-gold text-sm font-semibold">
          Return to Catalogue
        </Link>
      </div>
    );
  }

  const galleryImages = product.images.length
    ? product.images
    : [{ id: 'fallback', url: '/products/ungarala-1.jpg', altText: product.name, isPrimary: true }];

  const displayedImage =
    activeVariation?.imageUrl && selectedImageIdx === -1
      ? activeVariation.imageUrl
      : galleryImages[selectedImageIdx]?.url || galleryImages[0].url;

  const isPurchasable =
    product.pricingType !== 'quote' &&
    product.availabilityStatus !== 'out_of_stock' &&
    currentUnitPrice !== null;

  const availability = formatAvailability(
    activeVariation?.availabilityStatus || product.availabilityStatus
  );
  const isSaved = wishlistIds.includes(product.id);

  const waEnquiryUrl = buildProductEnquiryUrl({
    name: product.name,
    sku: activeVariation?.sku || product.sku,
    slug: product.slug,
    pricingText: pricingLabel,
    variationName: activeVariation?.name,
  });

  const handleBuyNow = () => {
    const added = addToCart({
      product,
      variation: activeVariation,
      quantity,
      customNote,
    });
    if (added) navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-14 space-y-14">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#593B22]">
        <Link to="/products" className="inline-flex items-center gap-1 text-[#A77B32] font-semibold">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Products</span>
        </Link>
        <span>/</span>
        <Link to={`/collections/${product.collectionSlug}`} className="hover:text-[#302116]">
          {product.collectionTitle}
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#302116]">{product.name}</span>
      </div>

      {/* Main Product Grid */}
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Image Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-[#C6A15A]/45 bg-white shadow-sm group">
            <img
              src={displayedImage}
              alt={product.name}
              onClick={() => setZoomOpen(true)}
              className="w-full h-full object-cover cursor-zoom-in transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-[#C6A15A]/45 text-xs font-semibold text-[#302116] shadow cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5 text-[#A77B32]" />
              <span>Zoom</span>
            </button>
          </div>

          <div className="grid grid-cols-5 gap-2.5">
            {galleryImages.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                className={`aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  selectedImageIdx === idx
                    ? 'border-[#A77B32] ring-2 ring-[#C6A15A]/40'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img src={img.url} alt={img.altText} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Product Configuration */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#A77B32]">
                {product.collectionTitle} • ID: {activeVariation?.sku || product.sku}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${availability.toneClass}`}
              >
                {availability.label}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#302116] leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <span className="text-3xl font-bold text-[#302116]">{pricingLabel}</span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#593B22]">
                <Clock className="w-3.5 h-3.5 text-[#A77B32]" />
                Craft &amp; Dispatch Lead Time: {product.leadTime}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#593B22] leading-relaxed">
            {product.fullDescription}
          </p>

          <ul className="space-y-1.5">
            {product.highlights.map((hl) => (
              <li key={hl} className="flex items-start gap-2 text-xs sm:text-sm text-[#302116]">
                <Check className="w-4 h-4 text-[#A77B32] shrink-0 mt-0.5" />
                <span>{hl}</span>
              </li>
            ))}
          </ul>

          {/* Variations Selector */}
          {product.variations.length > 0 && (
            <div className="pt-4 border-t border-[#C6A15A]/30 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#593B22]">
                Select Variation / Finish
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {product.variations.map((v) => {
                  const selected = v.id === activeVariation?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariationId(v.id);
                        setSelectedImageIdx(-1);
                      }}
                      className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#A77B32] bg-[#F3E5CF]/65 shadow-xs'
                          : 'border-[#C6A15A]/35 bg-white hover:bg-[#FBF5EA]'
                      }`}
                    >
                      <img
                        src={v.imageUrl}
                        alt={v.name}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#302116] truncate">{v.name}</div>
                        <div className="text-[11px] text-[#593B22] truncate">{v.colorLabel}</div>
                        {v.priceInr !== null && (
                          <div className="text-xs font-bold text-[#A77B32]">
                            {formatInr(v.priceInr)}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              {activeVariation?.note && (
                <p className="text-xs text-[#593B22] bg-[#F3E5CF]/50 px-3 py-2 rounded-xl border border-[#C6A15A]/25">
                  {activeVariation.note}
                </p>
              )}
            </div>
          )}

          {/* Customisation & Quantity */}
          {product.customisationAvailable && (
            <div className="pt-2 space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#593B22]">
                <Sparkles className="w-3.5 h-3.5 text-[#A77B32]" />
                <span>Customisation Instructions (Optional)</span>
              </label>
              <p className="text-xs text-[#593B22]/85">{product.customisationNotes}</p>
              <textarea
                rows={2}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="E.g. Saree color match, couple initials, date, fragrance choice..."
                className="w-full rounded-xl border border-[#C6A15A]/45 bg-white px-3.5 py-2.5 text-sm text-[#302116] focus:outline-none focus:border-[#A77B32]"
              />
            </div>
          )}

          {isPurchasable ? (
            <div className="space-y-4 pt-3 border-t border-[#C6A15A]/30">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#593B22]">
                    Quantity {product.minOrderQty > 1 ? `(Min ${product.minOrderQty})` : ''}
                  </div>
                  <div className="inline-flex items-center rounded-xl border border-[#C6A15A]/50 bg-white mt-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.max(product.minOrderQty || 1, q - 1))
                      }
                      className="p-2.5 text-[#302116] hover:bg-[#F3E5CF] rounded-l-xl cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      min={product.minOrderQty || 1}
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(
                          Math.max(product.minOrderQty || 1, parseInt(e.target.value, 10) || 1)
                        )
                      }
                      className="w-16 text-center text-sm font-bold text-[#302116] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="p-2.5 text-[#302116] hover:bg-[#F3E5CF] rounded-r-xl cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {currentUnitPrice !== null && (
                  <div className="text-right">
                    <div className="text-xs text-[#593B22]">Line Total</div>
                    <div className="font-display text-3xl font-bold text-[#302116]">
                      {formatInr(currentUnitPrice * quantity)}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      product,
                      variation: activeVariation,
                      quantity,
                      customNote,
                    })
                  }
                  className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full btn-gold text-sm font-semibold cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex-1 min-w-[150px] inline-flex items-center justify-center px-6 py-3.5 rounded-full btn-espresso text-sm font-semibold cursor-pointer"
                >
                  Buy Now
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="p-3.5 rounded-full border border-[#C6A15A]/55 bg-white text-[#593B22] hover:bg-[#F3E5CF] cursor-pointer"
                  aria-label="Toggle wishlist"
                >
                  <Heart className={`w-5 h-5 ${isSaved ? 'fill-[#A77B32] text-[#A77B32]' : ''}`} />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 pt-3 border-t border-[#C6A15A]/30">
              <div className="p-4 rounded-2xl bg-[#F3E5CF]/70 border border-[#C6A15A]/45 text-xs text-[#593B22]">
                This bespoke item is priced individually based on your custom specifications. Submit a quote request or message us on WhatsApp.
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setQuoteModalProduct(product)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full btn-gold text-sm font-semibold cursor-pointer"
                >
                  <span>Request a Quote</span>
                </button>
              </div>
            </div>
          )}

          {/* Contextual WhatsApp Enquiry CTA */}
          <a
            href={waEnquiryUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-[#C6A15A] bg-white text-[#302116] hover:bg-[#F3E5CF] text-xs sm:text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#A77B32]" />
            <span>Enquire About This Product on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-[#C6A15A]/30">
          <h2 className="font-display text-3xl font-bold text-[#302116] mb-6">
            Related Handcrafted Creations
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((rp) => (
              <ProductCard
                key={rp.id}
                product={rp}
                onRequestQuote={(p) => setQuoteModalProduct(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302116]/85 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white text-[#302116] cursor-pointer"
            aria-label="Close zoom"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={displayedImage}
            alt={product.name}
            className="max-h-[85vh] max-w-full rounded-2xl shadow-2xl"
          />
        </div>
      )}

      <QuoteModal product={quoteModalProduct} onClose={() => setQuoteModalProduct(null)} />
    </div>
  );
}

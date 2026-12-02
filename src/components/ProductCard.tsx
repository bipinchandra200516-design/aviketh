import { Link } from 'react-router-dom';
import { Eye, Heart, MessageCircle, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatAvailability, formatProductPrice } from '../lib/pricing';
import { buildProductEnquiryUrl } from '../lib/whatsapp';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onRequestQuote?: (product: Product) => void;
}

export function ProductCard({ product, onRequestQuote }: ProductCardProps) {
  const { addToCart, toggleWishlist, wishlistIds } = useStore();
  const primaryImage =
    product.images.find((i) => i.isPrimary)?.url ||
    product.images[0]?.url ||
    '/products/ungarala-1.jpg';
  const defaultVariation = product.variations[0] || null;
  const displayPrice = formatProductPrice(product.pricingType, product.priceInr, product.priceUnit);
  const availability = formatAvailability(product.availabilityStatus);
  const isSaved = wishlistIds.includes(product.id);
  const isPurchasable =
    product.pricingType !== 'quote' &&
    product.availabilityStatus !== 'out_of_stock' &&
    product.priceInr !== null;

  const waUrl = buildProductEnquiryUrl({
    name: product.name,
    sku: product.sku,
    slug: product.slug,
    pricingText: displayPrice,
  });

  return (
    <article className="card-atelier rounded-2xl overflow-hidden flex flex-col h-full group">
      {/* Consistent 4:3 Editorial Photograph */}
      <div className="relative aspect-[4/3] bg-[#F3E5CF]/55 overflow-hidden">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-xs ${availability.toneClass}`}
          >
            {availability.label}
          </span>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            className="pointer-events-auto p-2 rounded-full bg-white/95 border border-[#C6A15A]/40 text-[#593B22] hover:text-[#A77B32] shadow-xs transition-transform hover:scale-105 cursor-pointer"
            aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#A77B32] text-[#A77B32]' : ''}`} />
          </button>
        </div>

        {product.customisationAvailable && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FBF5EA]/92 border border-[#C6A15A]/45 text-[11px] font-semibold text-[#593B22] backdrop-blur-xs">
            <Sparkles className="w-3 h-3 text-[#A77B32]" />
            <span>Customisable</span>
          </div>
        )}
      </div>

      {/* Product Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#A77B32]">
          <span>{product.collectionTitle}</span>
          <span className="font-mono text-[#593B22]/75">{product.sku}</span>
        </div>

        <Link to={`/products/${product.slug}`} className="mt-1 block">
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#302116] leading-snug group-hover:text-[#A77B32] transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs sm:text-sm text-[#593B22] mt-2 leading-relaxed line-clamp-2">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-4">
          <div className="pt-3 border-t border-[#C6A15A]/25 flex items-baseline justify-between gap-2">
            <div>
              <div className="text-base sm:text-lg font-bold text-[#302116]">{displayPrice}</div>
              {product.minOrderQty > 1 && (
                <div className="text-[11px] text-[#A77B32] font-semibold">
                  Min. order: {product.minOrderQty} pcs
                </div>
              )}
            </div>
            <span className="text-[11px] text-[#593B22]/80">{product.leadTime}</span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#C6A15A]/50 bg-[#FBF5EA] text-xs font-semibold text-[#302116] hover:bg-[#F3E5CF] transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-[#A77B32]" />
              <span>View Details</span>
            </Link>

            {isPurchasable ? (
              <button
                type="button"
                onClick={() =>
                  addToCart({
                    product,
                    variation: defaultVariation,
                    quantity: product.minOrderQty || 1,
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl btn-gold text-xs font-semibold cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add to Cart</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (onRequestQuote) {
                    onRequestQuote(product);
                  } else {
                    window.open(waUrl, '_blank', 'noopener,noreferrer');
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl btn-espresso text-xs font-semibold cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#C6A15A]" />
                <span>Request Quote</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

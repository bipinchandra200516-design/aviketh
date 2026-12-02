import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Clock, Expand, MessageCircle, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { QuoteModal } from '../components/QuoteModal';
import { useStore } from '../context/StoreContext';
import { useSeo } from '../lib/seo';
import { buildGeneralEnquiryUrl } from '../lib/whatsapp';
import { Product } from '../types';

export function CollectionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { collections, products, loading } = useStore();
  const [showFlyer, setShowFlyer] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);

  const collection = collections.find((c) => c.slug === slug);
  const collectionProducts = products.filter((p) => p.collectionSlug === slug);

  useSeo({
    title: collection ? `${collection.title} — Aviketh Collections` : 'Collection Details',
    description:
      collection?.description ||
      'Explore handcrafted pieces in this Aviketh Collections curation.',
    canonicalPath: `/collections/${slug || ''}`,
    ogImage: collection?.heroImage || '/brand/aviketh-arch-card.jpg',
    structuredData: collection
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Collections',
                item: `${window.location.origin}/collections`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: collection.title,
                item: window.location.href,
              },
            ],
          },
        ]
      : undefined,
  });

  if (loading && !collection) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-[#593B22]">
        Loading collection...
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-bold text-[#302116]">Collection Not Found</h1>
        <p className="text-sm text-[#593B22]">
          The collection you are looking for may have moved. Explore all 15 collections below.
        </p>
        <Link to="/collections" className="inline-flex px-6 py-3 rounded-full btn-gold text-sm font-semibold">
          Browse All Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14 space-y-12">
      <div>
        <Link
          to="/collections"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A77B32] hover:text-[#302116]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Collections</span>
        </Link>
      </div>

      {/* Editorial Collection Header */}
      <div className="grid lg:grid-cols-12 gap-8 items-center bg-[#F3E5CF]/65 rounded-3xl p-6 sm:p-10 border border-[#C6A15A]/45">
        <div className="lg:col-span-5">
          <div className="arch-frame overflow-hidden bg-white p-2 shadow-md">
            <img
              src={collection.heroImage}
              alt={collection.title}
              className="w-full aspect-[4/3] object-cover rounded-t-[999px] rounded-b-xl"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#A77B32]">
            <span>{collection.categoryName}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {collection.leadTime}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#302116] leading-tight">
            {collection.title}
          </h1>
          <p className="text-sm font-semibold text-[#593B22]">{collection.subtitle}</p>
          <p className="text-sm sm:text-base text-[#593B22] leading-relaxed">
            {collection.description}
          </p>

          <ul className="space-y-1.5 pt-1">
            {collection.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-xs sm:text-sm text-[#302116]">
                <Check className="w-4 h-4 text-[#A77B32] shrink-0 mt-0.5" />
                <span>{h}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-3 pt-3">
            <button
              type="button"
              onClick={() => setShowFlyer(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#C6A15A] bg-white text-[#302116] text-xs font-semibold hover:bg-[#FBF5EA] cursor-pointer"
            >
              <Expand className="w-3.5 h-3.5 text-[#A77B32]" />
              <span>View Official Flyer</span>
            </button>
            <a
              href={buildGeneralEnquiryUrl('customisation')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-gold text-xs font-semibold"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Customise This Collection</span>
            </a>
          </div>
        </div>
      </div>

      {/* Products Inside This Collection */}
      <div>
        <h2 className="font-display text-3xl font-bold text-[#302116] mb-6">
          Products in {collection.title} ({collectionProducts.length})
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collectionProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onRequestQuote={(p) => setQuoteProduct(p)}
            />
          ))}
        </div>
      </div>

      {showFlyer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302116]/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FBF5EA] border border-[#C6A15A]/60 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 bg-[#F3E5CF] flex items-center justify-between border-b border-[#C6A15A]/40">
              <h3 className="font-display text-2xl font-bold text-[#302116]">{collection.title}</h3>
              <button
                type="button"
                onClick={() => setShowFlyer(false)}
                className="p-2 rounded-full bg-white text-[#302116] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex justify-center max-h-[78vh] overflow-auto">
              <img
                src={collection.flyerImage}
                alt={`${collection.title} Flyer`}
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

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BotanicalDivider } from '../components/BotanicalDivider';
import { Reveal } from '../components/ScrollEffects';
import { useStore } from '../context/StoreContext';
import { useSeo } from '../lib/seo';

export function CollectionsPage() {
  const { collections, categories } = useStore();
  const [selectedCategory, setSelectedCategory] = useState('all');

  useSeo({
    title: 'All Collections — Handcrafted Wedding, Candle, Resin & Gift Suites',
    description:
      'Explore all 15 collections from Aviketh Collections: Ungarala Bindi, Saare Pette, Chembu & Thambalam, Resin Art, Handmade Candles, Hampers & Return Gifts.',
    canonicalPath: '/collections',
  });

  const filtered =
    selectedCategory === 'all'
      ? collections
      : collections.filter((c) => c.categoryId === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
          Aviketh Atelier
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#302116] mt-1">
          All 15 Signature Collections
        </h1>
        <p className="text-sm sm:text-base text-[#593B22] mt-2">
          Select any collection to view handcrafted pieces, official visual boards, and customization details.
        </p>
        <BotanicalDivider className="mt-4" />
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap justify-center gap-2.5 mb-10">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
            selectedCategory === 'all'
              ? 'btn-gold border-transparent'
              : 'bg-white border-[#C6A15A]/45 text-[#593B22] hover:bg-[#F3E5CF]'
          }`}
        >
          All Categories ({collections.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
              selectedCategory === cat.id
                ? 'btn-gold border-transparent'
                : 'bg-white border-[#C6A15A]/45 text-[#593B22] hover:bg-[#F3E5CF]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Collections Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {filtered.map((col, idx) => (
          <Reveal key={col.id} delayMs={(idx % 3) * 70} className="h-full">
            <Link
              to={`/collections/${col.slug}`}
              className="group card-atelier rounded-t-[160px] rounded-b-2xl overflow-hidden flex flex-col h-full hover:-translate-y-1.5"
            >
              <div className="aspect-[4/3] p-3 pb-0 bg-[#F3E5CF]/50">
                <div className="w-full h-full rounded-t-[140px] overflow-hidden border border-[#C6A15A]/45">
                  <img
                    src={col.heroImage}
                    alt={col.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between text-center">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#A77B32]">
                    {col.categoryName} • {col.leadTime}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#302116] mt-1 group-hover:text-[#A77B32] transition-colors">
                    {col.title}
                  </h2>
                  <p className="text-xs text-[#593B22] mt-1.5 line-clamp-2">{col.description}</p>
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
    </div>
  );
}

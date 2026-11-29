import { useMemo, useState } from 'react';
import { Check, MessageCircle, ShoppingBag, Sparkles } from 'lucide-react';
import { BRAND, CEREMONY_PACKAGES, COLLECTIONS } from '../data/catalog';
import { CollectionItem } from '../types';
import { Reveal } from './ScrollReveal';

interface CeremonyPlannerProps {
  onAddSuiteToCart: (items: CollectionItem[], paletteNote: string) => void;
}

const PALETTES = [
  { name: 'Royal Maroon & Gold', swatch: 'bg-[#7A1220]' },
  { name: 'Turmeric Yellow & Emerald', swatch: 'bg-amber-500' },
  { name: 'Rani Pink & Ivory Pearl', swatch: 'bg-pink-600' },
  { name: 'Pastel Peach & Sage', swatch: 'bg-rose-300' },
];

export function CeremonyPlanner({ onAddSuiteToCart }: CeremonyPlannerProps) {
  const [activePackageId, setActivePackageId] = useState(CEREMONY_PACKAGES[0].id);
  const [selectedPalette, setSelectedPalette] = useState(PALETTES[0].name);

  const activePackage =
    CEREMONY_PACKAGES.find((p) => p.id === activePackageId) ?? CEREMONY_PACKAGES[0];

  const [selectedIds, setSelectedIds] = useState<string[]>(activePackage.recommendedCollectionIds);

  const handleSelectPackage = (pkgId: string) => {
    const pkg = CEREMONY_PACKAGES.find((p) => p.id === pkgId);
    if (!pkg) return;
    setActivePackageId(pkgId);
    setSelectedIds(pkg.recommendedCollectionIds);
  };

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedCollections = useMemo(
    () => COLLECTIONS.filter((c) => selectedIds.includes(c.id)),
    [selectedIds]
  );

  const estimatedStartingTotal = useMemo(
    () =>
      selectedCollections.reduce(
        (sum, c) => sum + c.startingPrice * (c.minOrderQty ?? 1),
        0
      ),
    [selectedCollections]
  );

  const waUrl = `${BRAND.whatsappBase}?text=${encodeURIComponent(
    `Hello Aviketh Collections! I'd like a quote for the "${activePackage.name}" (${selectedPalette} theme):\n` +
      selectedCollections
        .map(
          (c) =>
            `• ${c.title} (${c.minOrderQty ? `${c.minOrderQty} pcs` : '1 unit'} starting ₹${(
              c.startingPrice * (c.minOrderQty ?? 1)
            ).toLocaleString('en-IN')})`
        )
        .join('\n') +
      `\nEstimated Starting Total: ₹${estimatedStartingTotal.toLocaleString('en-IN')}`
  )}`;

  return (
    <section
      id="ceremony-planner"
      className="py-16 lg:py-20 bg-maroon-royal text-[#FDF8F0] border-y border-[#C89B3C]/35"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#F5DC8E]">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Ceremony Suite Builder
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mt-1">
              Build Your Coordinated Event Package
            </h2>
            <p className="text-sm sm:text-base text-[#F5E7DF]/85 mt-2 max-w-2xl">
              Choose an occasion, pick a color palette to match your saree or venue, and toggle the items you need for an instant starting estimate.
            </p>
          </div>
        </div>

        {/* Package Selector Tabs */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {CEREMONY_PACKAGES.map((pkg) => {
            const active = pkg.id === activePackage.id;
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => handleSelectPackage(pkg.id)}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#FDF8F0] text-[#3D0710] border-[#F5DC8E] shadow-xl'
                    : 'bg-white/10 text-[#FDF8F0] border-white/15 hover:bg-white/15'
                }`}
              >
                <div
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    active ? 'text-[#8E6319]' : 'text-[#F5DC8E]'
                  }`}
                >
                  {pkg.occasion}
                </div>
                <div className="font-display text-xl font-bold mt-1 leading-snug">{pkg.name}</div>
              </button>
            );
          })}
        </div>

        {/* Builder Workspace */}
        <Reveal variant="zoom">
          <div className="bg-[#FDF8F0] text-[#2C1414] rounded-3xl p-5 sm:p-8 border border-[#C89B3C]/45 shadow-2xl grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#C89B3C]/25">
              <div>
                <h3 className="font-display text-2xl font-bold text-[#3D0710]">
                  {activePackage.name}
                </h3>
                <p className="text-sm text-[#6C4E4E] mt-0.5">{activePackage.description}</p>
              </div>
            </div>

            {/* Color Palette Selector */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#8E6319] mb-2">
                Select Coordinated Color Palette
              </div>
              <div className="flex flex-wrap gap-2.5">
                {PALETTES.map((pal) => (
                  <button
                    key={pal.name}
                    type="button"
                    onClick={() => setSelectedPalette(pal.name)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      selectedPalette === pal.name
                        ? 'border-[#7A1220] bg-[#7A1220]/10 text-[#580A15]'
                        : 'border-[#C89B3C]/35 bg-white text-[#4A2525]'
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-full ${pal.swatch}`} />
                    <span>{pal.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Toggleable Items Checklist */}
            <div className="grid sm:grid-cols-2 gap-3">
              {activePackage.recommendedCollectionIds.map((id) => {
                const col = COLLECTIONS.find((c) => c.id === id);
                if (!col) return null;
                const checked = selectedIds.includes(col.id);
                const qty = col.minOrderQty ?? 1;

                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => toggleItem(col.id)}
                    className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      checked
                        ? 'bg-white border-[#7A1220] shadow-sm'
                        : 'bg-white/50 border-[#C89B3C]/25 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={col.variants[0].image}
                      alt={col.title}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[#3D0710] truncate">{col.title}</div>
                      <div className="text-xs text-[#6C4E4E]">
                        From ₹{col.startingPrice.toLocaleString('en-IN')} {col.priceUnit}
                        {col.minOrderQty ? ` • ${col.minOrderQty} pcs` : ''}
                      </div>
                      <div className="text-xs font-semibold text-[#8E6319] mt-0.5">
                        Est. ₹{(col.startingPrice * qty).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        checked
                          ? 'bg-[#7A1220] text-white'
                          : 'border border-[#C89B3C]/50 bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="lg:col-span-4 bg-[#F6ECE0] rounded-2xl p-5 sm:p-6 border border-[#C89B3C]/35 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#8E6319]">
                Suite Summary
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#6C4E4E]">Selected Items</span>
                  <span className="font-bold text-[#3D0710]">{selectedCollections.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6C4E4E]">Theme Palette</span>
                  <span className="font-semibold text-[#3D0710] text-right">{selectedPalette}</span>
                </div>
                <div className="pt-3 border-t border-[#C89B3C]/30 flex items-baseline justify-between">
                  <span className="font-semibold text-[#580A15]">Est. Starting Total</span>
                  <span className="font-display text-3xl font-bold text-[#580A15]">
                    ₹{estimatedStartingTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-xs text-[#6C4E4E] leading-relaxed">
                  * Final price adjusts based on box sizes, intricate custom calligraphy, or bulk return-gift quantities.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={selectedCollections.length === 0}
                onClick={() =>
                  onAddSuiteToCart(
                    selectedCollections,
                    `Ceremony Suite (${activePackage.name}) • Palette: ${selectedPalette}`
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-maroon-royal text-white font-semibold text-sm shadow-lg shadow-[#580A15]/20 hover:brightness-110 disabled:opacity-40 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#F5DC8E]" />
                <span>Add Suite to Order Bag</span>
              </button>

              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-emerald-700/35 bg-emerald-50 text-emerald-900 font-semibold text-sm hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Checklist to WhatsApp</span>
              </a>
            </div>
          </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

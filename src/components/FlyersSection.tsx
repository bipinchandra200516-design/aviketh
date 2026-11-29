import { Download, Expand, FileImage, X } from 'lucide-react';
import { COLLECTIONS } from '../data/catalog';
import { CollectionItem } from '../types';
import { Reveal } from './ScrollReveal';

interface FlyersSectionProps {
  onOpenFlyer: (item: CollectionItem) => void;
}

export function FlyersSection({ onOpenFlyer }: FlyersSectionProps) {
  return (
    <section
      id="flyers"
      className="py-16 lg:py-20 bg-[#F6ECE0]/75 border-y border-[#C89B3C]/25"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#8E6319]">
              <FileImage className="w-3.5 h-3.5" />
              Shareable WhatsApp Catalog
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#3D0710] mt-1">
              Official Aviketh Collection Flyers
            </h2>
            <p className="text-sm text-[#6C4E4E] mt-1.5 max-w-2xl">
              Want to share a single-page brochure with family members or your event committee? Open or download any of our 15 official flyers below.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {COLLECTIONS.map((item, idx) => (
            <Reveal key={item.id} delayMs={(idx % 5) * 60}>
              <button
                type="button"
                onClick={() => onOpenFlyer(item)}
                className="group relative w-full rounded-2xl overflow-hidden border border-[#C89B3C]/40 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left cursor-pointer"
              >
                <div className="aspect-[9/10] overflow-hidden bg-[#FDF8F0]">
                  <img
                    src={item.flyerImage}
                    alt={`${item.title} official catalog flyer`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#580A15] text-xs font-bold shadow-lg">
                    <Expand className="w-3.5 h-3.5" />
                    View Flyer
                  </span>
                </div>
                <div className="p-2.5 bg-white border-t border-[#C89B3C]/20">
                  <div className="text-xs font-bold text-[#3D0710] truncate">{item.title}</div>
                  <div className="text-[11px] text-[#8E6319] font-medium">{item.priceLabel}</div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

interface FlyerLightboxProps {
  item: CollectionItem | null;
  onClose: () => void;
}

export function FlyerLightbox({ item, onClose }: FlyerLightboxProps) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} Flyer`}
    >
      <div className="relative max-w-2xl w-full bg-[#FDF8F0] rounded-3xl overflow-hidden border border-[#C89B3C]/50 shadow-2xl">
        <div className="px-5 py-3.5 bg-maroon-royal text-white flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#F5DC8E] font-semibold">
              Official Catalog Flyer
            </div>
            <h3 className="font-display text-xl font-bold">{item.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={item.flyerImage}
              download={`Aviketh-${item.slug}.jpg`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8C972] text-[#3B080F] text-xs font-bold hover:brightness-105"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
              aria-label="Close flyer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 bg-[#2C1414]/5 flex justify-center max-h-[78vh] overflow-auto">
          <img
            src={item.flyerImage}
            alt={`${item.title} official brochure`}
            className="max-h-[72vh] w-auto rounded-xl shadow-lg"
          />
        </div>
      </div>
    </div>
  );
}

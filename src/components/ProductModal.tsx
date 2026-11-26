import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  FileImage,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { BRAND } from '../data/catalog';
import { CollectionItem } from '../types';

interface ProductModalProps {
  item: CollectionItem | null;
  initialVariantIdx?: number;
  onClose: () => void;
  onAddToCart: (payload: {
    item: CollectionItem;
    variantIdx: number;
    quantity: number;
    customNote: string;
  }) => void;
  onOpenFlyer: (item: CollectionItem) => void;
}

export function ProductModal({
  item,
  initialVariantIdx = 0,
  onClose,
  onAddToCart,
  onOpenFlyer,
}: ProductModalProps) {
  const [variantIdx, setVariantIdx] = useState(initialVariantIdx);
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState('');

  useEffect(() => {
    if (item) {
      setVariantIdx(initialVariantIdx);
      setQuantity(item.minOrderQty ?? 1);
      setCustomNote('');
    }
  }, [item, initialVariantIdx]);

  if (!item) return null;

  const variant = item.variants[variantIdx] ?? item.variants[0];
  const unitPrice = item.startingPrice + (variant.priceOffset ?? 0);
  const estimatedSubtotal = unitPrice * quantity;

  const quickWaUrl = `${BRAND.whatsappBase}?text=${encodeURIComponent(
    `Hello Aviketh Collections! I am interested in:\n• Collection: ${item.title}\n• Design: ${variant.name} (Est. ₹${unitPrice.toLocaleString('en-IN')} ${item.priceUnit})\n• Quantity: ${quantity}\n• Customization Note: ${customNote || 'Please share available color/customization options.'}`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <div className="bg-[#FDF8F0] border border-[#C89B3C]/45 rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 bg-maroon-royal text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#F5DC8E] font-semibold">
              {item.priceLabel} • Lead Time: {item.leadTime}
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              {item.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-7 overflow-y-auto grid md:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Gallery */}
          <div className="md:col-span-6 space-y-3">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#C89B3C]/40 bg-[#F4EAD8]">
              <img
                src={variant.image}
                alt={variant.name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => onOpenFlyer(item)}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/85 text-white text-xs font-semibold backdrop-blur-sm cursor-pointer"
              >
                <FileImage className="w-3.5 h-3.5 text-[#F5DC8E]" />
                <span>View Official Flyer</span>
              </button>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {item.variants.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantIdx(idx)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    idx === variantIdx
                      ? 'border-[#7A1220] ring-2 ring-[#C89B3C]/50'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                  title={v.name}
                >
                  <img src={v.image} alt={v.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-[#F6ECE0] border border-[#C89B3C]/25">
              <div className="text-xs font-bold uppercase tracking-wider text-[#8E6319]">
                Selected Style: {variant.name}
              </div>
              <p className="text-sm text-[#4A2525] mt-1">{variant.note}</p>
            </div>
          </div>

          {/* Right Configurator */}
          <div className="md:col-span-6 flex flex-col space-y-5">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-3xl font-bold text-[#580A15]">
                    ₹{unitPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm text-[#6C4E4E] ml-1.5">{item.priceUnit}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                  <Clock className="w-3.5 h-3.5" />
                  {item.leadTime}
                </span>
              </div>
              <p className="text-sm text-[#4A2525] mt-3 leading-relaxed">{item.fullDescription}</p>
            </div>

            <ul className="space-y-1.5">
              {item.highlights.map((hl) => (
                <li key={hl} className="flex items-start gap-2 text-xs sm:text-sm text-[#3D0710]">
                  <Check className="w-4 h-4 text-[#7A1220] shrink-0 mt-0.5" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>

            {/* Quantity Picker */}
            <div className="pt-3 border-t border-[#C89B3C]/25">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#8E6319]">
                  Quantity {item.minOrderQty ? `(Suggested min ${item.minOrderQty})` : ''}
                </label>
                <span className="text-sm font-bold text-[#580A15]">
                  Est. Subtotal: ₹{estimatedSubtotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-xl border border-[#C89B3C]/45 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-[#580A15] hover:bg-[#F6ECE0] rounded-l-xl cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-16 text-center text-sm font-bold text-[#2C1414] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2.5 text-[#580A15] hover:bg-[#F6ECE0] rounded-r-xl cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {item.minOrderQty &&
                  [10, 25, 50, 100].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQuantity(preset)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        quantity === preset
                          ? 'bg-[#7A1220] text-white border-[#7A1220]'
                          : 'bg-white border-[#C89B3C]/35 text-[#4A2525] hover:bg-[#F6ECE0]'
                      }`}
                    >
                      {preset} pcs
                    </button>
                  ))}
              </div>
            </div>

            {/* Customization Note */}
            <div>
              <label
                htmlFor="modal-custom-note"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8E6319] mb-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Customization Details (Colors, Names, Date, Fragrance)</span>
              </label>
              <textarea
                id="modal-custom-note"
                rows={2}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="E.g., Match dark maroon Kanjeevaram saree, add initials R & S, event date 18 Dec..."
                className="w-full rounded-xl border border-[#C89B3C]/40 bg-white px-3.5 py-2.5 text-sm text-[#2C1414] placeholder:text-[#9A7B7B] focus:outline-none focus:border-[#7A1220]"
              />
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1 mt-auto">
              <button
                type="button"
                onClick={() => {
                  onAddToCart({ item, variantIdx, quantity, customNote });
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-maroon-royal text-white font-semibold text-sm shadow-lg shadow-[#580A15]/25 hover:brightness-110 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#F5DC8E]" />
                <span>Add to Order Bag</span>
              </button>

              <a
                href={quickWaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-emerald-700/35 bg-emerald-50 text-emerald-900 font-semibold text-sm hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Inquire on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

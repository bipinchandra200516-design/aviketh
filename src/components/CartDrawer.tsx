import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { BRAND } from '../data/catalog';
import { CartItem } from '../types';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartId: string, qty: number) => void;
  onUpdateNote: (cartId: string, note: string) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onUpdateNote,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const totalEstimate = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const formattedOrderText =
    `Hello Aviketh Collections! I would like to place an order / quote request:\n` +
    (customerName ? `• Name: ${customerName}\n` : '') +
    (customerCity ? `• Delivery City: ${customerCity}\n` : '') +
    (eventDate ? `• Event Date: ${eventDate}\n` : '') +
    `\nSelected Items:\n` +
    items
      .map(
        (it, idx) =>
          `${idx + 1}. ${it.title} — ${it.variantName}\n   Qty: ${it.quantity} × ₹${it.unitPrice.toLocaleString('en-IN')} = ₹${(
            it.quantity * it.unitPrice
          ).toLocaleString('en-IN')}` +
          (it.customNote ? `\n   Note: ${it.customNote}` : '')
      )
      .join('\n') +
    `\n\nEstimated Starting Total: ₹${totalEstimate.toLocaleString('en-IN')}`;

  const waUrl = `${BRAND.whatsappBase}?text=${encodeURIComponent(formattedOrderText)}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formattedOrderText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="Order Bag">
      <div className="w-full max-w-lg bg-[#FDF8F0] h-full shadow-2xl border-l border-[#C89B3C]/40 flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-maroon-royal text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F5DC8E]" />
            <div>
              <h3 className="font-display text-2xl font-bold leading-none">
                Order &amp; Quote Bag
              </h3>
              <p className="text-xs text-[#F5E7DF]/80 mt-0.5">
                {items.length} {items.length === 1 ? 'selection' : 'selections'} ready to customize
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 px-4">
              <ShoppingBag className="w-12 h-12 text-[#C89B3C] mx-auto mb-3 opacity-80" />
              <h4 className="font-display text-2xl font-bold text-[#3D0710]">
                Your Order Bag is Empty
              </h4>
              <p className="text-sm text-[#6C4E4E] mt-1 mb-5">
                Explore our 15 handcrafted collections or build a Ceremony Suite to add pieces here.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full bg-maroon-royal text-white text-sm font-semibold cursor-pointer"
              >
                Browse Collections
              </button>
            </div>
          ) : (
            <>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-semibold text-[#7A1220] hover:underline cursor-pointer"
                >
                  Clear all items
                </button>
              </div>

              {items.map((item) => (
                <div
                  key={item.cartId}
                  className="bg-white rounded-2xl p-3.5 border border-[#C89B3C]/30 shadow-xs space-y-3"
                >
                  <div className="flex gap-3">
                    <img
                      src={item.image}
                      alt={item.variantName}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#C89B3C]/25"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-display text-lg font-bold text-[#3D0710] leading-tight">
                            {item.title}
                          </h4>
                          <p className="text-xs font-medium text-[#8E6319]">{item.variantName}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartId)}
                          className="text-[#9A7B7B] hover:text-[#7A1220] p-1 cursor-pointer"
                          aria-label={`Remove ${item.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2.5">
                        <div className="inline-flex items-center rounded-lg border border-[#C89B3C]/40 bg-[#FDF8F0]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartId, Math.max(1, item.quantity - 1))}
                            className="p-1.5 hover:bg-[#F6ECE0] rounded-l-lg cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartId, item.quantity + 1)}
                            className="p-1.5 hover:bg-[#F6ECE0] rounded-r-lg cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <div className="text-sm font-bold text-[#580A15]">
                            ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                          </div>
                          <div className="text-[11px] text-[#6C4E4E]">
                            ₹{item.unitPrice.toLocaleString('en-IN')} {item.priceUnit}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={item.customNote}
                    onChange={(e) => onUpdateNote(item.cartId, e.target.value)}
                    placeholder="Add color, name, or customization note..."
                    className="w-full text-xs rounded-xl border border-[#C89B3C]/25 bg-[#FDF8F0] px-3 py-2 text-[#2C1414] placeholder:text-[#9A7B7B] focus:outline-none focus:border-[#7A1220]"
                  />
                </div>
              ))}

              {/* Customer Contact Mini-Form */}
              <div className="bg-[#F6ECE0] rounded-2xl p-4 border border-[#C89B3C]/30 space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#8E6319]">
                  Event &amp; Delivery Details (Optional)
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your Name"
                    className="rounded-xl border border-[#C89B3C]/35 bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#7A1220]"
                  />
                  <input
                    type="text"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    placeholder="City (e.g. Hyderabad)"
                    className="rounded-xl border border-[#C89B3C]/35 bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#7A1220]"
                  />
                </div>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  aria-label="Event Date"
                  className="w-full rounded-xl border border-[#C89B3C]/35 bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#7A1220]"
                />
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="p-5 bg-white border-t border-[#C89B3C]/30 space-y-3 shrink-0">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#8E6319]">
                  Estimated Starting Total
                </div>
                <div className="text-[11px] text-[#6C4E4E]">
                  Final confirmation via WhatsApp before payment
                </div>
              </div>
              <div className="font-display text-3xl font-bold text-[#580A15]">
                ₹{totalEstimate.toLocaleString('en-IN')}
              </div>
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm shadow-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send Order Request on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-[#C89B3C]/45 bg-[#FDF8F0] text-[#580A15] text-xs font-semibold hover:bg-[#F6ECE0] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>Order Summary Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Formatted Order Summary</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

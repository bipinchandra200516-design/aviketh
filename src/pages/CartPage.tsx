import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatInr } from '../lib/pricing';
import { useSeo } from '../lib/seo';

interface ServerCartSummary {
  subtotalInr: number;
  shippingInr: number;
  taxInr: number;
  discountInr: number;
  finalAmountInr: number;
  freeShippingThresholdInr: number;
}

export function CartPage() {
  const {
    cart,
    products,
    updateCartQuantity,
    updateCartVariation,
    updateCartNote,
    removeFromCart,
    clearCart,
  } = useStore();

  const [serverSummary, setServerSummary] = useState<ServerCartSummary | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validating, setValidating] = useState(false);

  useSeo({
    title: 'Shopping Cart',
    description: 'Review your selected handcrafted items, variations, and shipping summary.',
    canonicalPath: '/cart',
  });

  useEffect(() => {
    if (cart.length === 0) {
      setServerSummary(null);
      setValidationError(null);
      return;
    }

    let cancelled = false;
    setValidating(true);
    setValidationError(null);

    fetch('/api/cart/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cart.map((it) => ({
          productId: it.productId,
          variationId: it.variationId,
          quantity: it.quantity,
          customNote: it.customNote,
        })),
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Cart validation failed.');
        return data as ServerCartSummary;
      })
      .then((data) => {
        if (!cancelled) setServerSummary(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setValidationError(err instanceof Error ? err.message : 'Unable to validate cart.');
        }
      })
      .finally(() => {
        if (!cancelled) setValidating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [cart]);

  const localSubtotal = cart.reduce((sum, it) => sum + it.unitPriceInr * it.quantity, 0);
  const subtotal = serverSummary?.subtotalInr ?? localSubtotal;
  const threshold = serverSummary?.freeShippingThresholdInr ?? 2500;
  const shipping = serverSummary?.shippingInr ?? (subtotal >= threshold ? 0 : 150);
  const finalTotal = serverSummary?.finalAmountInr ?? subtotal + shipping;
  const remainingForFreeShipping = Math.max(0, threshold - subtotal);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
            Your Selection
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#302116] mt-1">
            Shopping Cart
          </h1>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-[#593B22] hover:text-[#A77B32] underline cursor-pointer"
          >
            Clear Cart
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="card-atelier rounded-3xl py-16 px-4 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 text-[#C6A15A] mx-auto" />
          <h2 className="font-display text-3xl font-bold text-[#302116]">Your Cart is Empty</h2>
          <p className="text-sm text-[#593B22] max-w-md mx-auto">
            Explore our handcrafted Telugu wedding ritual heirlooms, soy candles, resin keepsakes, and celebration hampers.
          </p>
          <div className="pt-2">
            <Link to="/products" className="inline-flex px-7 py-3 rounded-full btn-gold text-sm font-semibold">
              Browse Products
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {validationError && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-900">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
            )}

            {cart.map((item) => {
              const productMeta = products.find((p) => p.id === item.productId);
              const variations = productMeta?.variations || [];

              return (
                <div
                  key={item.cartKey}
                  className="card-atelier rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
                >
                  <Link to={`/products/${item.productSlug}`} className="shrink-0">
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-full sm:w-28 h-40 sm:h-28 rounded-xl object-cover border border-[#C6A15A]/35"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-mono text-[#A77B32] font-semibold">
                          {item.productSku}
                        </div>
                        <Link
                          to={`/products/${item.productSlug}`}
                          className="font-display text-2xl font-bold text-[#302116] hover:text-[#A77B32]"
                        >
                          {item.productName}
                        </Link>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartKey)}
                        className="p-2 rounded-full text-[#593B22]/70 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        aria-label={`Remove ${item.productName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Variation Selector */}
                    {variations.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="text-xs font-semibold text-[#593B22]">Variation:</label>
                        <select
                          value={item.variationId || ''}
                          onChange={(e) => {
                            const nextVar = variations.find((v) => v.id === e.target.value);
                            if (nextVar) updateCartVariation(item.cartKey, nextVar);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#C6A15A]/45 bg-[#FBF5EA] text-xs font-medium text-[#302116]"
                        >
                          {variations.map((v) => (
                            <option
                              key={v.id}
                              value={v.id}
                              disabled={v.availabilityStatus === 'out_of_stock'}
                            >
                              {v.name} {v.priceInr ? `(${formatInr(v.priceInr)})` : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Custom Note */}
                    <input
                      type="text"
                      value={item.customNote}
                      onChange={(e) => updateCartNote(item.cartKey, e.target.value)}
                      placeholder="Add custom color, initials, or event date note..."
                      className="w-full rounded-xl border border-[#C6A15A]/30 bg-[#FBF5EA] px-3 py-2 text-xs text-[#302116] focus:outline-none focus:border-[#A77B32]"
                    />

                    {/* Quantity & Totals */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center rounded-xl border border-[#C6A15A]/50 bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.cartKey,
                                Math.max(item.minOrderQty || 1, item.quantity - 1)
                              )
                            }
                            className="p-2 hover:bg-[#F3E5CF] rounded-l-xl cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3.5 text-xs font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartKey, item.quantity + 1)}
                            className="p-2 hover:bg-[#F3E5CF] rounded-r-xl cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-xs text-[#593B22]">
                          {formatInr(item.unitPriceInr)} {item.priceUnit}
                        </span>
                      </div>

                      <div className="text-right">
                        <div className="text-lg font-bold text-[#302116]">
                          {formatInr(item.unitPriceInr * item.quantity)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-4 card-atelier rounded-3xl p-6 space-y-5 sticky top-28">
            <h2 className="font-display text-2xl font-bold text-[#302116] border-b border-[#C6A15A]/25 pb-3">
              Order Summary
            </h2>

            {remainingForFreeShipping > 0 ? (
              <div className="p-3 rounded-xl bg-[#F3E5CF] text-xs text-[#593B22]">
                Add <strong>{formatInr(remainingForFreeShipping)}</strong> more for complimentary pan-India shipping!
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
                You qualify for complimentary Pan-India Shipping!
              </div>
            )}

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#593B22]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#302116]">{formatInr(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#593B22]">
                <span>Shipping</span>
                <span className="font-semibold text-[#302116]">
                  {shipping === 0 ? 'FREE' : formatInr(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-[#593B22]">
                <span>Taxes (GST)</span>
                <span className="text-xs font-medium text-[#593B22]">Included</span>
              </div>
              <div className="pt-3 border-t border-[#C6A15A]/35 flex items-baseline justify-between">
                <span className="font-bold text-[#302116]">Payable Amount</span>
                <span className="font-display text-3xl font-bold text-[#302116]">
                  {formatInr(finalTotal)}
                </span>
              </div>
            </div>

            <Link
              to="/checkout"
              aria-disabled={Boolean(validationError || validating)}
              className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full btn-gold text-sm font-semibold ${
                validationError ? 'pointer-events-none opacity-50' : ''
              }`}
            >
              <span>{validating ? 'Calculating...' : 'Proceed to Checkout'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#593B22]">
              <ShieldCheck className="w-4 h-4 text-[#A77B32]" />
              <span>Guest checkout • Verified Razorpay security</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

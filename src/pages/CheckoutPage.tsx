import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatInr } from '../lib/pricing';
import { useSeo } from '../lib/seo';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { OrderRecord } from '../types';

export function CheckoutPage() {
  const { cart, clearCart, saveOrderRecord } = useStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [houseNo, setHouseNo] = useState('');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [country, setCountry] = useState('India');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useSeo({
    title: 'Guest Checkout',
    description: 'Confirm your delivery details and send your Aviketh Collections order on WhatsApp.',
    canonicalPath: '/checkout',
  });

  const subtotal = cart.reduce((sum, it) => sum + it.unitPriceInr * it.quantity, 0);
  const shipping = subtotal >= 2500 || subtotal === 0 ? 0 : 150;
  const finalAmount = subtotal + shipping;

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pinCode.trim())) {
      setFormError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    const randomHex = Math.random().toString(16).slice(2, 8).toUpperCase();
    const orderRef = `AVK-${new Date().getFullYear()}-${randomHex}`;
    const trackingToken = Math.random().toString(36).slice(2, 12);

    const newOrder: OrderRecord = {
      id: orderRef,
      orderRef,
      trackingToken,
      customerName: fullName.trim(),
      customerEmail: email.trim().toLowerCase(),
      customerPhone: phone.trim(),
      deliveryAddress: {
        houseNo: houseNo.trim(),
        street: street.trim(),
        landmark: landmark.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pinCode: pinCode.trim(),
        country: country.trim() || 'India',
      },
      subtotalInr: subtotal,
      shippingInr: shipping,
      taxInr: 0,
      discountInr: 0,
      finalAmountInr: finalAmount,
      paymentMethod: 'WhatsApp Order Confirmation',
      paymentStatus: 'Pending',
      orderStatus: 'Confirmed',
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: cart.map((it, idx) => ({
        id: `${orderRef}-${idx + 1}`,
        productId: it.productId,
        productSku: it.productSku,
        productName: it.productName,
        variationId: it.variationId,
        variationName: it.variationName,
        imageUrl: it.imageUrl,
        unitPriceInr: it.unitPriceInr,
        quantity: it.quantity,
        lineTotalInr: it.unitPriceInr * it.quantity,
        customNote: it.customNote,
      })),
      payment: null,
    };

    const waText =
      `Hi Aviketh Collections,\n\nI would like to confirm my order (${orderRef}):\n` +
      `Name: ${newOrder.customerName}\n` +
      `Mobile: ${newOrder.customerPhone}\n` +
      `Email: ${newOrder.customerEmail}\n` +
      `Address: ${newOrder.deliveryAddress.houseNo}, ${newOrder.deliveryAddress.street}, ${newOrder.deliveryAddress.city}, ${newOrder.deliveryAddress.state} - ${newOrder.deliveryAddress.pinCode}\n\n` +
      `Items:\n` +
      newOrder.items
        .map(
          (it, idx) =>
            `${idx + 1}. ${it.productName} (${it.variationName}) [${it.productSku}] × ${it.quantity} = ${formatInr(
              it.lineTotalInr
            )}` + (it.customNote ? `\n   Note: ${it.customNote}` : '')
        )
        .join('\n') +
      `\n\nSubtotal: ${formatInr(subtotal)}\nShipping: ${
        shipping === 0 ? 'FREE' : formatInr(shipping)
      }\nTotal: ${formatInr(finalAmount)}` +
      (notes.trim() ? `\nInstructions: ${notes.trim()}` : '');

    saveOrderRecord(newOrder);
    clearCart();
    window.open(buildWhatsAppUrl(waText), '_blank', 'noopener,noreferrer');
    navigate(`/order-success/${orderRef}`);
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-bold text-[#302116]">Your Cart is Empty</h1>
        <Link to="/products" className="inline-flex px-7 py-3 rounded-full btn-gold text-sm font-semibold">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
          Guest Checkout • No Account Required
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#302116] mt-1">
          Delivery &amp; Order Confirmation
        </h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleCheckoutSubmit} className="lg:col-span-7 space-y-6">
          {formError && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-900">
              {formError}
            </div>
          )}

          <div className="card-atelier rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#302116]">
              1. Customer Information
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="E.g. Lakshmi Narayana"
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  Mobile Number (10 digits) *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>
            </div>
          </div>

          <div className="card-atelier rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#302116]">
              2. Delivery Address
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  House / Flat No. *
                </label>
                <input
                  required
                  type="text"
                  value={houseNo}
                  onChange={(e) => setHouseNo(e.target.value)}
                  placeholder="Flat 402, Sri Nilayam"
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Near Temple / Park"
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  Street / Locality *
                </label>
                <input
                  required
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Road No 12, Banjara Hills"
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  City *
                </label>
                <input
                  required
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Hyderabad"
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  State *
                </label>
                <input
                  required
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Telangana"
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  PIN Code (6 digits) *
                </label>
                <input
                  required
                  type="text"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="500034"
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  Country *
                </label>
                <input
                  required
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  Event Date / Special Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share muhurtham date or delivery preference..."
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>
            </div>
          </div>

          <div className="card-atelier rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="p-4 rounded-xl bg-[#F3E5CF]/70 border border-[#A77B32] flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[#302116]">
                  Confirm via WhatsApp Atelier
                </div>
                <div className="text-xs text-[#593B22]">
                  Review color matching &amp; customisation directly on WhatsApp before final payment.
                </div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-[#A77B32] shrink-0" />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full btn-gold text-sm sm:text-base font-bold cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Confirm Order on WhatsApp ({formatInr(finalAmount)})</span>
            </button>
          </div>
        </form>

        {/* Right Summary */}
        <div className="lg:col-span-5 card-atelier rounded-3xl p-6 space-y-5 sticky top-28">
          <h2 className="font-display text-2xl font-bold text-[#302116] border-b border-[#C6A15A]/25 pb-3">
            Order Summary ({cart.length})
          </h2>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.cartKey} className="flex items-center gap-3">
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="w-14 h-14 rounded-xl object-cover border border-[#C6A15A]/30 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-[#302116] truncate">
                    {item.productName}
                  </div>
                  <div className="text-xs text-[#593B22] truncate">
                    {item.variationName} × {item.quantity}
                  </div>
                </div>
                <div className="text-sm font-bold text-[#302116]">
                  {formatInr(item.unitPriceInr * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#C6A15A]/30 space-y-2 text-sm">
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
              <span className="text-xs">Included</span>
            </div>
            <div className="pt-3 border-t border-[#C6A15A]/35 flex items-baseline justify-between">
              <span className="font-bold text-[#302116]">Estimated Total</span>
              <span className="font-display text-3xl font-bold text-[#302116]">
                {formatInr(finalAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

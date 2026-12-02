import { FormEvent, useState } from 'react';
import { CheckCircle2, MessageCircle, PackageSearch, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatInr } from '../lib/pricing';
import { useSeo } from '../lib/seo';
import { buildOrderSupportUrl } from '../lib/whatsapp';
import { OrderRecord } from '../types';

export function OrderTrackingPage() {
  const { orders } = useStore();
  const [orderRef, setOrderRef] = useState('');
  const [verification, setVerification] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [matchedOrder, setMatchedOrder] = useState<OrderRecord | null>(null);

  useSeo({
    title: 'Order Tracking',
    description: 'Check your Aviketh Collections order details or connect on WhatsApp for live status.',
    canonicalPath: '/order-tracking',
  });

  const handleTrack = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMatchedOrder(null);

    const refClean = orderRef.trim().toUpperCase();
    const verClean = verification.trim().toLowerCase();
    const phoneDigits = verClean.replace(/\D/g, '').slice(-10);

    const found = orders.find((o) => o.orderRef.toUpperCase() === refClean);
    if (!found) {
      setError(
        'Order not found in this browser session. Use the WhatsApp Order Support button below with your Order Reference for instant updates.'
      );
      return;
    }

    const matchesEmail = found.customerEmail.toLowerCase() === verClean;
    const matchesPhone = phoneDigits.length === 10 && found.customerPhone === phoneDigits;

    if (!matchesEmail && !matchesPhone) {
      setError('Email or mobile number does not match this Order Reference.');
      return;
    }

    setMatchedOrder(found);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-10">
      <div className="text-center space-y-2">
        <PackageSearch className="w-10 h-10 text-[#A77B32] mx-auto" />
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#302116]">
          Track Your Order
        </h1>
        <p className="text-sm text-[#593B22] max-w-lg mx-auto">
          Enter your Order Reference (e.g. AVK-2026-XXXXXX) and registered mobile number or email, or request a live update on WhatsApp.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="card-atelier rounded-3xl p-6 sm:p-8 grid sm:grid-cols-12 gap-4 items-end"
      >
        <div className="sm:col-span-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
            Order Reference *
          </label>
          <input
            required
            type="text"
            value={orderRef}
            onChange={(e) => setOrderRef(e.target.value)}
            placeholder="AVK-2026-XXXXXX"
            className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm uppercase focus:outline-none focus:border-[#A77B32]"
          />
        </div>

        <div className="sm:col-span-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
            Registered Email or Mobile *
          </label>
          <input
            required
            type="text"
            value={verification}
            onChange={(e) => setVerification(e.target.value)}
            placeholder="9876543210 or email@example.com"
            className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl btn-gold text-sm font-semibold cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Check</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="p-5 rounded-2xl bg-[#F3E5CF]/70 border border-[#C6A15A]/45 text-center space-y-3">
          <p className="text-sm text-[#302116]">{error}</p>
          {orderRef.trim() && (
            <a
              href={buildOrderSupportUrl(orderRef.trim().toUpperCase())}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-gold text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Get Live Status on WhatsApp</span>
            </a>
          )}
        </div>
      )}

      {matchedOrder && (
        <div className="card-atelier rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#C6A15A]/25">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#A77B32]">
                Order {matchedOrder.orderRef}
              </div>
              <h2 className="font-display text-3xl font-bold text-[#302116] flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-700" />
                <span>{matchedOrder.orderStatus}</span>
              </h2>
              <p className="text-xs text-[#593B22] mt-1">
                Total: <strong>{formatInr(matchedOrder.finalAmountInr)}</strong>
              </p>
            </div>
            <a
              href={buildOrderSupportUrl(matchedOrder.orderRef)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-gold text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Order Support</span>
            </a>
          </div>

          <div className="divide-y divide-[#C6A15A]/20">
            {matchedOrder.items.map((it) => (
              <div key={it.id} className="py-3 flex items-center gap-3">
                <img
                  src={it.imageUrl}
                  alt={it.productName}
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-[#302116]">{it.productName}</div>
                  <div className="text-xs text-[#593B22]">
                    {it.variationName} × {it.quantity}
                  </div>
                </div>
                <div className="text-sm font-bold text-[#302116]">
                  {formatInr(it.lineTotalInr)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

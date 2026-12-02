import { FormEvent, useState } from 'react';
import { CheckCircle2, MessageCircle, PackageSearch, Search } from 'lucide-react';
import { formatInr } from '../lib/pricing';
import { useSeo } from '../lib/seo';
import { buildOrderSupportUrl } from '../lib/whatsapp';
import { OrderRecord } from '../types';

const STATUS_TIMELINE = [
  'Pending Payment',
  'Confirmed',
  'Processing',
  'Ready to Dispatch',
  'Shipped',
  'Delivered',
];

export function OrderTrackingPage() {
  const [orderRef, setOrderRef] = useState('');
  const [verification, setVerification] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderRecord | null>(null);

  useSeo({
    title: 'Order Tracking',
    description: 'Track your Aviketh Collections order securely with your Order Reference and registered phone or email.',
    canonicalPath: '/order-tracking',
  });

  const handleTrack = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      const url = `/api/orders/track?orderRef=${encodeURIComponent(
        orderRef.trim()
      )}&verification=${encodeURIComponent(verification.trim())}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not locate order.');
      setOrder(data.order as OrderRecord);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to track order.');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIdx = order ? STATUS_TIMELINE.indexOf(order.orderStatus) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-10">
      <div className="text-center space-y-2">
        <PackageSearch className="w-10 h-10 text-[#A77B32] mx-auto" />
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#302116]">
          Track Your Order
        </h1>
        <p className="text-sm text-[#593B22] max-w-lg mx-auto">
          Enter your Order Reference (e.g. AVK-2026-XXXXXX) along with the email address or 10-digit mobile number used at checkout.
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
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl btn-gold text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? '...' : 'Track'}</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-900 text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="card-atelier rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#C6A15A]/25">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#A77B32]">
                Order {order.orderRef}
              </div>
              <h2 className="font-display text-3xl font-bold text-[#302116]">
                Status: {order.orderStatus}
              </h2>
              <p className="text-xs text-[#593B22]">
                Payment Status: <strong>{order.paymentStatus}</strong> • Total:{' '}
                <strong>{formatInr(order.finalAmountInr)}</strong>
              </p>
            </div>
            <a
              href={buildOrderSupportUrl(order.orderRef)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-gold text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Order Support</span>
            </a>
          </div>

          {/* Progress Steps */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {STATUS_TIMELINE.map((step, idx) => {
              const completed = currentStepIdx >= idx;
              return (
                <div
                  key={step}
                  className={`p-3 rounded-xl border text-center ${
                    completed
                      ? 'bg-[#F3E5CF] border-[#A77B32] text-[#302116]'
                      : 'bg-[#FBF5EA] border-[#C6A15A]/25 text-[#593B22]/55'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 mx-auto mb-1 ${
                      completed ? 'text-[#A77B32]' : 'text-[#C6A15A]/40'
                    }`}
                  />
                  <div className="text-[11px] font-bold leading-tight">{step}</div>
                </div>
              );
            })}
          </div>

          {/* Items */}
          <div className="divide-y divide-[#C6A15A]/20">
            {order.items.map((it) => (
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

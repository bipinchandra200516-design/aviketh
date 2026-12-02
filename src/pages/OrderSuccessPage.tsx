import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle, PackageCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatInr } from '../lib/pricing';
import { useSeo } from '../lib/seo';
import { buildOrderSupportUrl } from '../lib/whatsapp';

export function OrderSuccessPage() {
  const { id } = useParams<{ id: string }>();
  const { orders } = useStore();
  const order = orders.find((o) => o.orderRef === id);

  useSeo({
    title: id ? `Order Confirmation ${id}` : 'Order Confirmation',
    description: 'View your Aviketh Collections order reference and summary.',
  });

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-bold text-[#302116]">Order Details</h1>
        <p className="text-sm text-[#593B22]">
          Need assistance with an order? Reach us directly on WhatsApp with your reference.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {id && (
            <a
              href={buildOrderSupportUrl(id)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full btn-gold text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Support ({id})</span>
            </a>
          )}
          <Link
            to="/products"
            className="inline-flex px-6 py-3 rounded-full border border-[#C6A15A] bg-white text-[#302116] text-sm font-semibold"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
      <div className="arch-frame bg-[#F3E5CF]/70 p-8 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
        <div className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
          Order Reference: {order.orderRef}
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#302116]">
          Thank You, {order.customerName}!
        </h1>
        <p className="text-sm text-[#593B22] max-w-xl mx-auto">
          Your order summary has been prepared with reference <strong>{order.orderRef}</strong>. Our atelier will confirm customisation and dispatch timelines via WhatsApp.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card-atelier rounded-2xl p-5 space-y-2 text-sm">
          <h2 className="font-display text-2xl font-bold text-[#302116]">Delivery Address</h2>
          <div className="font-semibold text-[#302116]">{order.customerName}</div>
          <p className="text-[#593B22]">
            {order.deliveryAddress.houseNo}, {order.deliveryAddress.street}
            {order.deliveryAddress.landmark ? `, ${order.deliveryAddress.landmark}` : ''}
            <br />
            {order.deliveryAddress.city}, {order.deliveryAddress.state} – {order.deliveryAddress.pinCode}
            <br />
            {order.deliveryAddress.country}
          </p>
          <p className="text-xs text-[#593B22]">
            Mobile: {order.customerPhone} • Email: {order.customerEmail}
          </p>
        </div>

        <div className="card-atelier rounded-2xl p-5 space-y-2 text-sm">
          <h2 className="font-display text-2xl font-bold text-[#302116]">Summary</h2>
          <div className="flex justify-between">
            <span className="text-[#593B22]">Subtotal</span>
            <span>{formatInr(order.subtotalInr)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#593B22]">Shipping</span>
            <span>{order.shippingInr === 0 ? 'FREE' : formatInr(order.shippingInr)}</span>
          </div>
          <div className="pt-2 border-t border-[#C6A15A]/30 flex justify-between font-bold text-lg text-[#302116]">
            <span>Estimated Total</span>
            <span>{formatInr(order.finalAmountInr)}</span>
          </div>
        </div>
      </div>

      <div className="card-atelier rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#302116]">Selected Items</h2>
        <div className="divide-y divide-[#C6A15A]/20">
          {order.items.map((it) => (
            <div key={it.id} className="py-3 flex items-center gap-4">
              <img
                src={it.imageUrl}
                alt={it.productName}
                className="w-16 h-16 rounded-xl object-cover border border-[#C6A15A]/30"
              />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-[#302116]">{it.productName}</div>
                <div className="text-xs text-[#593B22]">
                  {it.variationName} • SKU: {it.productSku} • Qty: {it.quantity}
                </div>
                {it.customNote && (
                  <div className="text-xs text-[#A77B32] mt-0.5">Note: {it.customNote}</div>
                )}
              </div>
              <div className="font-bold text-[#302116]">{formatInr(it.lineTotalInr)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <a
          href={buildOrderSupportUrl(order.orderRef)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full btn-gold text-sm font-semibold"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp Order Support</span>
        </a>
        <Link
          to="/order-tracking"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#C6A15A] bg-white text-[#302116] text-sm font-semibold"
        >
          <PackageCheck className="w-4 h-4 text-[#A77B32]" />
          <span>Track Order Status</span>
        </Link>
      </div>
    </div>
  );
}

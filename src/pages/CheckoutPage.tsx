import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Lock,
  MessageCircle,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatInr } from '../lib/pricing';
import { useSeo } from '../lib/seo';
import { buildOrderSupportUrl } from '../lib/whatsapp';
import { OrderRecord } from '../types';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const { cart, clearCart } = useStore();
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

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [paymentConfig, setPaymentConfig] = useState<{
    configured: boolean;
    testMode: boolean;
    message: string;
  } | null>(null);

  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);
  const [paymentFailure, setPaymentFailure] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `idem-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  useSeo({
    title: 'Guest Checkout',
    description: 'Complete your Aviketh Collections order securely via Razorpay.',
    canonicalPath: '/checkout',
  });

  useEffect(() => {
    fetch('/api/payments/config')
      .then((r) => r.json())
      .then((d) => setPaymentConfig(d))
      .catch(() => setPaymentConfig(null));
  }, []);

  const subtotal = cart.reduce((sum, it) => sum + it.unitPriceInr * it.quantity, 0);
  const shipping = subtotal >= 2500 ? 0 : 150;
  const finalAmount = subtotal + shipping;

  const initiateRazorpayPayment = async (order: OrderRecord) => {
    setPaymentFailure(null);
    setSubmitting(true);

    try {
      const rzpRes = await fetch('/api/payments/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken: order.trackingToken,
        }),
      });
      const rzpData = await rzpRes.json();

      if (!rzpRes.ok) {
        if (rzpData.code === 'RAZORPAY_NOT_CONFIGURED') {
          setPaymentFailure(
            `Order ${order.orderRef} was saved as Pending Payment. Online Razorpay checkout requires RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in server environment variables.`
          );
          return;
        }
        throw new Error(rzpData.error || 'Could not initiate Razorpay checkout.');
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error('Failed to load Razorpay Checkout script.');
      }

      const rzp = new window.Razorpay({
        key: rzpData.keyId,
        amount: rzpData.amountPaise,
        currency: rzpData.currency,
        name: 'Aviketh Collections',
        description: `Order ${order.orderRef}`,
        image: '/logo-crest.png',
        order_id: rzpData.razorpayOrderId,
        prefill: rzpData.prefill,
        theme: { color: '#C6A15A' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderRef: order.orderRef,
              trackingToken: order.trackingToken,
              ...response,
            }),
          });
          const verifyJson = await verifyRes.json();
          if (!verifyRes.ok || !verifyJson.verified) {
            setPaymentFailure(
              verifyJson.error || 'Server payment verification failed. Please retry.'
            );
            return;
          }
          clearCart();
          navigate(`/order-success/${order.orderRef}?token=${order.trackingToken}`);
        },
        modal: {
          ondismiss: async () => {
            await fetch('/api/payments/razorpay/failure', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderRef: order.orderRef,
                trackingToken: order.trackingToken,
                razorpayOrderId: rzpData.razorpayOrderId,
                reason: 'Customer dismissed Razorpay payment modal.',
              }),
            });
            setPaymentFailure(
              'Payment window was closed before completion. You can retry payment safely below.'
            );
          },
        },
      });

      rzp.on('payment.failed', async (resp) => {
        const desc = resp.error?.description || 'Payment declined or failed.';
        await fetch('/api/payments/razorpay/failure', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderRef: order.orderRef,
            trackingToken: order.trackingToken,
            razorpayOrderId: rzpData.razorpayOrderId,
            reason: desc,
          }),
        });
        setPaymentFailure(desc);
      });

      rzp.open();
    } catch (err) {
      setPaymentFailure(err instanceof Error ? err.message : 'Unable to start payment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setPaymentFailure(null);

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pinCode.trim())) {
      setFormError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    setSubmitting(true);
    try {
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey: idempotencyKeyRef.current,
          customer: { fullName, email, phone },
          address: {
            houseNo,
            street,
            landmark,
            city,
            state: stateName,
            pinCode,
            country,
          },
          items: cart.map((it) => ({
            productId: it.productId,
            variationId: it.variationId,
            quantity: it.quantity,
            customNote: it.customNote,
          })),
          notes,
        }),
      });

      const orderJson = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderJson.error || 'Could not create order.');
      }

      const order = orderJson.order as OrderRecord;
      setCreatedOrder(order);
      await initiateRazorpayPayment(order);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Checkout error.');
      setSubmitting(false);
    }
  };

  if (cart.length === 0 && !createdOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-bold text-[#302116]">
          Your Cart is Empty
        </h1>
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
          Shipping &amp; Payment
        </h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Guest Form */}
        <form onSubmit={handleCheckoutSubmit} className="lg:col-span-7 space-y-6">
          {formError && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-900">
              {formError}
            </div>
          )}

          {/* Customer Information */}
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

          {/* Delivery Information */}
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

          {/* Payment Method & Verification Notice */}
          <div className="card-atelier rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#302116]">
              3. Payment Method
            </h2>

            <div className="p-4 rounded-xl bg-[#F3E5CF]/70 border border-[#A77B32] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-[#A77B32]" />
                <div>
                  <div className="text-sm font-bold text-[#302116]">
                    Razorpay Secure Online Payment
                  </div>
                  <div className="text-xs text-[#593B22]">
                    UPI, Credit/Debit Cards, NetBanking &amp; Wallets
                    {paymentConfig?.testMode ? ' (Test Mode)' : ''}
                  </div>
                </div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-[#A77B32]" />
            </div>

            {paymentConfig && !paymentConfig.configured && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 leading-relaxed">
                <strong>Gateway Configuration Notice:</strong> {paymentConfig.message} Submitting will still create your verified database order as <em>Pending Payment</em> so you can pay once keys are active or confirm via WhatsApp.
              </div>
            )}

            {paymentFailure && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 space-y-3">
                <div className="flex items-start gap-2.5 text-xs text-amber-950">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <div>
                    <div className="font-bold">Payment Not Completed</div>
                    <p className="mt-0.5">{paymentFailure}</p>
                  </div>
                </div>

                {createdOrder && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => initiateRazorpayPayment(createdOrder)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-gold text-xs font-semibold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry Razorpay Payment</span>
                    </button>

                    <a
                      href={buildOrderSupportUrl(createdOrder.orderRef)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#C6A15A] bg-white text-xs font-semibold text-[#302116]"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#A77B32]" />
                      <span>WhatsApp Support ({createdOrder.orderRef})</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full btn-gold text-sm sm:text-base font-bold cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Processing Order...'
                  : `Confirm & Pay ${formatInr(
                      createdOrder ? createdOrder.finalAmountInr : finalAmount
                    )}`}
              </span>
            </button>
          </div>
        </form>

        {/* Right Summary */}
        <div className="lg:col-span-5 card-atelier rounded-3xl p-6 space-y-5 sticky top-28">
          <h2 className="font-display text-2xl font-bold text-[#302116] border-b border-[#C6A15A]/25 pb-3">
            Order Summary ({createdOrder ? createdOrder.items.length : cart.length})
          </h2>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {(createdOrder ? createdOrder.items : cart).map((item, idx) => {
              const name = 'productName' in item ? item.productName : '';
              const vName = 'variationName' in item ? item.variationName : '';
              const qty = item.quantity;
              const line = 'lineTotalInr' in item ? item.lineTotalInr : item.unitPriceInr * item.quantity;
              return (
                <div key={idx} className="flex items-center gap-3">
                  <img
                    src={item.imageUrl}
                    alt={name}
                    className="w-14 h-14 rounded-xl object-cover border border-[#C6A15A]/30 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-[#302116] truncate">{name}</div>
                    <div className="text-xs text-[#593B22] truncate">
                      {vName} × {qty}
                    </div>
                  </div>
                  <div className="text-sm font-bold text-[#302116]">{formatInr(line)}</div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#C6A15A]/30 space-y-2 text-sm">
            <div className="flex justify-between text-[#593B22]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#302116]">
                {formatInr(createdOrder ? createdOrder.subtotalInr : subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#593B22]">
              <span>Shipping</span>
              <span className="font-semibold text-[#302116]">
                {(createdOrder ? createdOrder.shippingInr : shipping) === 0
                  ? 'FREE'
                  : formatInr(createdOrder ? createdOrder.shippingInr : shipping)}
              </span>
            </div>
            <div className="flex justify-between text-[#593B22]">
              <span>Taxes (GST)</span>
              <span className="text-xs">Included</span>
            </div>
            <div className="pt-3 border-t border-[#C6A15A]/35 flex items-baseline justify-between">
              <span className="font-bold text-[#302116]">Total Payable</span>
              <span className="font-display text-3xl font-bold text-[#302116]">
                {formatInr(createdOrder ? createdOrder.finalAmountInr : finalAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

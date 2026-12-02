import { FormEvent, useState } from 'react';
import { CheckCircle2, MessageCircle, Send, X } from 'lucide-react';
import { Product } from '../types';

interface QuoteModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuoteModal({ product, onClose }: QuoteModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ enquiryRef: string; whatsappUrl: string } | null>(null);

  if (!product) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType: 'quote',
          productId: product.id,
          productSku: product.sku,
          productName: product.name,
          customerName: name,
          customerPhone: phone,
          customerEmail: email,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit quote request.');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#302116]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Request Quote for ${product.name}`}
    >
      <div className="bg-[#FBF5EA] border border-[#C6A15A]/55 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-[#F3E5CF] border-b border-[#C6A15A]/35 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#A77B32]">
              Bespoke Quotation • {product.sku}
            </div>
            <h3 className="font-display text-2xl font-bold text-[#302116]">{product.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/80 hover:bg-white text-[#302116] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {result ? (
            <div className="space-y-4 text-center py-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
              <h4 className="font-display text-2xl font-bold text-[#302116]">
                Quote Request Recorded ({result.enquiryRef})
              </h4>
              <p className="text-sm text-[#593B22]">
                Continue directly on WhatsApp so our atelier can share exact measurements, designs, and pricing.
              </p>
              <a
                href={result.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full btn-gold text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Open Quote on WhatsApp</span>
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                    Mobile (10 digits) *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-[#C6A15A]/45 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#C6A15A]/45 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  Specifications, Quantity &amp; Event Date *
                </label>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share dimensions, estimated quantity, colors, or branding needs..."
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A77B32]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full btn-gold text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Submit Quote Request'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

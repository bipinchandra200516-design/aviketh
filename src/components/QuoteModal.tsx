import { FormEvent, useState } from 'react';
import { CheckCircle2, MessageCircle, Send, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/whatsapp';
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
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  if (!product) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = [
      'Hi Aviketh Collections,',
      '',
      'I would like to request a quote for:',
      `Product Name: ${product.name}`,
      `Product ID: ${product.sku}`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : '',
      `Specifications: ${message.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    const url = buildWhatsAppUrl(text);
    setWhatsappUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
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
          {whatsappUrl ? (
            <div className="space-y-4 text-center py-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
              <h4 className="font-display text-2xl font-bold text-[#302116]">
                Quote Request Prepared
              </h4>
              <p className="text-sm text-[#593B22]">
                Click below if WhatsApp didn&apos;t open automatically.
              </p>
              <a
                href={whatsappUrl}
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
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full btn-gold text-sm font-semibold cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Quote on WhatsApp</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react';
import { BotanicalDivider } from '../components/BotanicalDivider';
import { useStore } from '../context/StoreContext';
import { useSeo } from '../lib/seo';
import { buildGeneralEnquiryUrl, PHONE_DISPLAY } from '../lib/whatsapp';

export function AboutPage() {
  useSeo({
    title: 'About Us — Our Heritage & Atelier Story',
    description:
      'Learn about Aviketh Collections: our Telugu wedding craft heritage, Varamaala resin artistry, handmade candles, and bespoke gifting studio.',
    canonicalPath: '/about',
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-12">
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
          Create • Celebrate • Cherish
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#302116]">
          About Aviketh Collections
        </h1>
        <BotanicalDivider />
      </div>

      <div className="grid md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-5">
          <div className="arch-frame overflow-hidden bg-[#F3E5CF] p-2">
            <img
              src="/brand/aviketh-arch-card.jpg"
              alt="Aviketh Collections"
              className="w-full rounded-t-[999px] rounded-b-xl"
            />
          </div>
        </div>
        <div className="md:col-span-7 space-y-4 text-sm sm:text-base text-[#593B22] leading-relaxed">
          <p>
            At <strong>Aviketh Collections</strong>, every detail speaks happiness. We craft culturally rooted South Indian and Telugu wedding ritual heirlooms alongside contemporary keepsakes—bringing warmth, elegance, and thoughtful personalisation to life&apos;s most meaningful celebrations.
          </p>
          <p>
            From bridal <strong>Saare Pette</strong> trunks, pearl-scalloped <strong>Ungarala Bindi</strong> vessels, <strong>Kanya Dhanam Chembu &amp; Thambalam</strong> sets, and illustrated <strong>Adduthera</strong> veils to archival <strong>Varamaala Resin Preservation</strong>, hand-poured botanical <strong>Candles</strong>, <strong>Corporate &amp; Personalised Hampers</strong>, and curated <strong>Return Gifts</strong>, each piece is made with care.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link to="/collections" className="px-6 py-3 rounded-full btn-gold text-xs font-semibold">
              Explore 15 Collections
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3 rounded-full border border-[#C6A15A] bg-white text-[#302116] text-xs font-semibold"
            >
              Speak with Our Atelier
            </Link>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {[
          {
            step: '01',
            title: 'Create',
            body: 'We collaborate with you on saree shades, event dates, monograms, and gifting budgets before crafting.',
          },
          {
            step: '02',
            title: 'Celebrate',
            body: 'Every ritual vessel, hamper, and candle is finished by hand and cushioned carefully for dispatch.',
          },
          {
            step: '03',
            title: 'Cherish',
            body: 'Preserve fleeting wedding flowers and family memories forever with our UV-resistant resin keepsakes.',
          },
        ].map((c) => (
          <div key={c.step} className="card-atelier rounded-2xl p-6 space-y-2">
            <div className="font-display text-4xl font-bold text-[#C6A15A]">{c.step}</div>
            <h2 className="font-display text-2xl font-bold text-[#302116]">{c.title}</h2>
            <p className="text-sm text-[#593B22] leading-relaxed">{c.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const [enquiryType, setEnquiryType] = useState<'general' | 'customisation' | 'bulk'>('customisation');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{ enquiryRef: string; whatsappUrl: string } | null>(
    null
  );

  useSeo({
    title: 'Contact & Custom Enquiries',
    description:
      'Contact Aviketh Collections for custom wedding rituals, bulk return gifts, corporate hampers, or Varamaala resin preservation.',
    canonicalPath: '/contact',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType,
          customerName: name,
          customerPhone: phone,
          customerEmail: email,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit enquiry.');
      setSubmitted(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
            Atelier Concierge
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#302116] mt-1">
            Contact Us
          </h1>
          <p className="text-sm text-[#593B22] mt-2 leading-relaxed">
            Reach out for bridal customisations, corporate bulk gifting, or Varamaala preservation guidance.
          </p>
        </div>

        <div className="card-atelier rounded-2xl p-5 space-y-4 text-sm">
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-[#A77B32]" />
            <div>
              <div className="text-xs text-[#593B22]">Call / WhatsApp</div>
              <a href="tel:9959815132" className="font-bold text-[#302116]">
                {PHONE_DISPLAY}
              </a>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-[#A77B32]" />
            <div>
              <div className="text-xs text-[#593B22]">Service Area</div>
              <div className="font-semibold text-[#302116]">Hyderabad &amp; Pan-India Delivery</div>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#A77B32]">
            Direct WhatsApp Shortcuts
          </div>
          <a
            href={buildGeneralEnquiryUrl('customisation')}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full btn-gold text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Customisation Enquiry on WhatsApp</span>
          </a>
          <a
            href={buildGeneralEnquiryUrl('bulk')}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-[#C6A15A] bg-white text-[#302116] text-xs font-semibold hover:bg-[#F3E5CF]"
          >
            <Sparkles className="w-4 h-4 text-[#A77B32]" />
            <span>Bulk / Corporate Order Enquiry</span>
          </a>
        </div>
      </div>

      <div className="lg:col-span-7 card-atelier rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-3xl font-bold text-[#302116] mb-4">
          Send an Enquiry
        </h2>

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
            <h3 className="font-display text-2xl font-bold text-[#302116]">
              Enquiry Saved ({submitted.enquiryRef})
            </h3>
            <p className="text-sm text-[#593B22]">
              Continue on WhatsApp to share reference photos or finalize details right away.
            </p>
            <a
              href={submitted.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full btn-gold text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Continue on WhatsApp</span>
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
                Enquiry Type
              </label>
              <select
                value={enquiryType}
                onChange={(e) =>
                  setEnquiryType(e.target.value as 'general' | 'customisation' | 'bulk')
                }
                className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm"
              >
                <option value="customisation">Customisation / Saree Color Match / Varamaala</option>
                <option value="bulk">Bulk Return Gifts / Corporate Hampers</option>
                <option value="general">General Enquiry</option>
              </select>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm"
                />
              </div>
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
                  className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                Email (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#593B22] mb-1">
                Message &amp; Event Details *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your event date, preferred collection, colors, or quantity..."
                className="w-full rounded-xl border border-[#C6A15A]/45 bg-[#FBF5EA] px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full btn-gold text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Sending...' : 'Submit Enquiry'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function FaqsPage() {
  const { faqs } = useStore();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  useSeo({
    title: 'Frequently Asked Questions',
    description: 'Answers about custom orders, lead times, Varamaala preservation, and shipping.',
    canonicalPath: '/faqs',
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
          Help Center
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#302116]">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const open = openIdx === idx;
          return (
            <div key={faq.id} className="card-atelier rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className="font-display text-xl font-bold text-[#302116]">{faq.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-[#A77B32] shrink-0 transition-transform ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {open && (
                <div className="px-5 pb-4 text-sm text-[#593B22] border-t border-[#C6A15A]/20 pt-3">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const POLICIES: Record<
  string,
  { title: string; path: string; sections: Array<{ heading: string; body: string }> }
> = {
  privacy: {
    title: 'Privacy Policy',
    path: '/privacy-policy',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'When you place a guest order or submit an enquiry, we collect your name, email address, 10-digit mobile number, and delivery address solely to craft, dispatch, and verify your order.',
      },
      {
        heading: 'Payment Security',
        body: 'Online payments are processed through Razorpay. Aviketh Collections never stores your card, UPI PIN, or netbanking credentials on our servers.',
      },
      {
        heading: 'Contact for Data Requests',
        body: `For order data updates or removal requests, reach us at ${PHONE_DISPLAY}.`,
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    path: '/terms-and-conditions',
    sections: [
      {
        heading: 'Handcrafted & Made-to-Order Variations',
        body: 'Each pot, trousseau trunk, resin piece, and candle is crafted by hand. Minor natural variations in pearl placement, dried flower orientation, and fabric weave highlight authentic craftsmanship.',
      },
      {
        heading: 'Pricing & Orders',
        body: 'All prices are listed in Indian Rupees (INR). Quote-only custom items require written confirmation prior to production.',
      },
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    path: '/shipping-policy',
    sections: [
      {
        heading: 'Processing & Lead Times',
        body: 'Made-to-order ritual items ship within 3–8 business days depending on customisation. Archival Varamaala resin pieces require 7–14 days for complete multi-layer curing.',
      },
      {
        heading: 'Shipping Charges',
        body: 'Orders of ₹2,500 and above qualify for complimentary standard pan-India shipping. Orders below ₹2,500 carry a flat ₹150 protective packaging and shipping fee.',
      },
    ],
  },
  refunds: {
    title: 'Cancellation & Refund Policy',
    path: '/cancellation-refund-policy',
    sections: [
      {
        heading: 'Order Cancellations',
        body: 'Standard items may be cancelled within 12 hours of placing the order before custom crafting begins. Custom-monogrammed or Varamaala preservation pieces cannot be cancelled once work has started.',
      },
      {
        heading: 'Damaged in Transit & Refunds',
        body: `If an item arrives damaged, share an unboxing photo/video on WhatsApp (${PHONE_DISPLAY}) within 24 hours of delivery so we can arrange a prompt replacement or refund to your original payment method.`,
      },
    ],
  },
};

export function PolicyPage({ kind }: { kind: 'privacy' | 'terms' | 'shipping' | 'refunds' }) {
  const data = POLICIES[kind];
  useSeo({
    title: data.title,
    description: `${data.title} for Aviketh Collections.`,
    canonicalPath: data.path,
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A77B32]">
          Aviketh Collections Policy
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#302116] mt-1">
          {data.title}
        </h1>
      </div>

      <div className="space-y-6">
        {data.sections.map((s) => (
          <div key={s.heading} className="card-atelier rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-2xl font-bold text-[#302116]">{s.heading}</h2>
            <p className="text-sm text-[#593B22] leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

import { FormEvent, useState } from 'react';
import { CheckCircle2, Copy, MessageCircle, Palette, Send, Sparkles } from 'lucide-react';
import { BRAND, COLLECTIONS } from '../data/catalog';
import { Reveal } from './ScrollReveal';

export function CustomStudioSection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [occasion, setOccasion] = useState('Telugu Wedding Rituals');
  const [categoryInterest, setCategoryInterest] = useState(COLLECTIONS[0].title);
  const [eventDate, setEventDate] = useState('');
  const [quantityBudget, setQuantityBudget] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const briefText = `Hello Aviketh Collections! I have a custom inquiry:
• Name: ${name || 'Not provided'}
• Phone: ${phone || 'Not provided'}
• Occasion: ${occasion}
• Primary Collection: ${categoryInterest}
• Event Date: ${eventDate || 'Flexible'}
• Quantity / Budget: ${quantityBudget || 'Need guidance'}
• Design & Customization Notes: ${notes || 'Looking for color-matched designs'}`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(briefText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section id="custom-studio" className="py-16 lg:py-20 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Studio Info */}
        <Reveal variant="left" className="lg:col-span-5 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#8E6319]">
              <Palette className="w-3.5 h-3.5" />
              Bespoke Design Studio
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#3D0710] mt-1">
              Have a Custom Idea, Monogram or Bulk Event?
            </h2>
            <p className="text-sm sm:text-base text-[#5A3D3D] mt-3 leading-relaxed">
              Every family celebration and corporate milestone has its own story. Share your saree colors, wedding Varamaala preservation plans, corporate logo requirements, or return-gift budget — and we will craft samples and a clear quote.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                title: 'Varamaala & Flower Preservation',
                desc: 'Send us your wedding garland within 48–72 hours for crystal-clear resin frames, clocks, or round platters.',
              },
              {
                title: 'Matched Bridal Trousseau Sets',
                desc: 'Harmonize your Saare Pette, Ungarala Bindi pot, Kanya Dhanam Chembu, Adduthera & Sanapeeta.',
              },
              {
                title: 'Corporate & Return Gift Bulk Orders',
                desc: 'Custom thank-you tags, company logos, and tiered pricing for 25 to 500+ units.',
              },
            ].map((card) => (
              <div key={card.title} className="card-heritage rounded-2xl p-4">
                <h3 className="font-display text-xl font-bold text-[#3D0710]">{card.title}</h3>
                <p className="text-xs sm:text-sm text-[#6C4E4E] mt-1 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Right Bespoke Commission Form */}
        <Reveal variant="right" delayMs={100} className="lg:col-span-7 card-heritage rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-[#C89B3C]/25">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#3D0710]">
                Request a Custom Design &amp; Quote
              </h3>
              <p className="text-xs text-[#6C4E4E]">
                Fill out your details below to send directly to WhatsApp ({BRAND.phoneDisplay}) or copy your brief.
              </p>
            </div>
            <Sparkles className="w-6 h-6 text-[#C89B3C] shrink-0" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E6319] mb-1">
                  Your Name *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="E.g., Ananya Rao"
                  className="w-full rounded-xl border border-[#C89B3C]/40 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1220]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E6319] mb-1">
                  Phone / WhatsApp Number *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-[#C89B3C]/40 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1220]"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E6319] mb-1">
                  Celebration / Occasion
                </label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full rounded-xl border border-[#C89B3C]/40 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1220]"
                >
                  <option>Telugu Wedding Rituals</option>
                  <option>Engagement / Seemantham</option>
                  <option>Varamaala Resin Preservation</option>
                  <option>Corporate Gifting / Diwali / Christmas</option>
                  <option>Birthday / Anniversary Hamper</option>
                  <option>House Warming / Pooja Return Gifts</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E6319] mb-1">
                  Primary Collection
                </label>
                <select
                  value={categoryInterest}
                  onChange={(e) => setCategoryInterest(e.target.value)}
                  className="w-full rounded-xl border border-[#C89B3C]/40 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1220]"
                >
                  {COLLECTIONS.map((col) => (
                    <option key={col.id} value={col.title}>
                      {col.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E6319] mb-1">
                  Event / Delivery Date
                </label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full rounded-xl border border-[#C89B3C]/40 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1220]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E6319] mb-1">
                  Estimated Quantity or Budget
                </label>
                <input
                  type="text"
                  value={quantityBudget}
                  onChange={(e) => setQuantityBudget(e.target.value)}
                  placeholder="E.g., 50 return gifts, ₹250 each"
                  className="w-full rounded-xl border border-[#C89B3C]/40 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1220]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8E6319] mb-1">
                Customization Vision &amp; Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share saree color, couple names, scent preferences, corporate branding, or delivery city..."
                className="w-full rounded-xl border border-[#C89B3C]/40 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1220]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-maroon-royal text-white text-sm font-semibold shadow-md hover:brightness-110 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4 text-[#F5DC8E]" />
                <span>Prepare Custom Brief</span>
              </button>

              <a
                href={`${BRAND.whatsappBase}?text=${encodeURIComponent(briefText)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-emerald-700/35 bg-emerald-50 text-emerald-900 text-sm font-semibold hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Directly on WhatsApp</span>
              </a>
            </div>
          </form>

          {submitted && (
            <div className="mt-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
              <div className="flex items-start gap-2.5 text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-sm">Your Custom Brief is Ready!</div>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Click WhatsApp below to dispatch this brief to {BRAND.phoneDisplay} or copy it to share with your family.
                  </p>
                </div>
              </div>
              <pre className="text-xs bg-white/90 p-3 rounded-xl border border-emerald-200 whitespace-pre-wrap font-sans text-[#2C1414]">
                {briefText}
              </pre>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`${BRAND.whatsappBase}?text=${encodeURIComponent(briefText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Open in WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-emerald-300 text-emerald-900 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
                </button>
              </div>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

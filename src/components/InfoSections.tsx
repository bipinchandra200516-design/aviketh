import { useState } from 'react';
import { ChevronDown, HeartHandshake, MessageCircle, Phone, Sparkles, Star } from 'lucide-react';
import { BRAND } from '../data/catalog';
import { Reveal } from './ScrollReveal';

const FAQS = [
  {
    q: 'How far in advance should we place an order for wedding rituals?',
    a: 'For individual ritual items like Ungarala Bindi pots, Sanapeeta, Kobbari Kudakalu, and Plate Decors, 5–7 days is ideal. For customized Saare Pette trunks, bulk Return Gifts, or full wedding suites, we recommend booking 2–3 weeks before your muhurtham.',
  },
  {
    q: 'How does Varamaala (wedding garland) Resin Preservation work?',
    a: 'Reach out to us on WhatsApp (+91 99598 15132) right after your wedding. We guide you on keeping the flowers fresh and safely sending them to our studio, where we dry, press, compose, and cast them in UV-resistant archival resin with your names and wedding date.',
  },
  {
    q: 'Can you match colors to the bride’s saree or event theme?',
    a: 'Yes! Share a photo of your bridal saree or invitation card. We custom-match pearls, kundan stones, brocade fabrics, ribbons, and candle labels so every ritual prop looks unified in your photos.',
  },
  {
    q: 'Do you accept bulk corporate hampers and return-gift orders?',
    a: 'Absolutely. Return gifts start from ₹100 per piece and Handmade Flower/Diya Candles start from ₹50. Corporate Gift Hampers start from ₹1,500 and can be customized with company logos, festival cards, and multi-location dispatch.',
  },
  {
    q: 'Do you ship outside Hyderabad?',
    a: 'Yes, we pack fragile pearl pots, resin frames, hampers, and return gifts in multi-layer protective cushioning for safe pan-India shipping. Fresh Kobbari Bondams are prepared locally, while dry/artificial keepsake variants ship nationwide.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Every guest asked where we got our Ungarala Bindi pot and Saare Pette! The pearl scallop work matched my Kanjeevaram saree effortlessly.',
    author: 'Lakshmi & Karthik',
    event: 'Telugu Wedding Suite • Hyderabad',
  },
  {
    quote:
      'They preserved our wedding Varamaala in a circular resin platter with our initials. It is now the centerpiece in our living room.',
    author: 'Divya & Vikram',
    event: 'Resin Varamaala Preservation',
  },
  {
    quote:
      'Ordered 80 Pichwai diya return gifts and 45 Diwali corporate hampers. Packaging, custom thank-you tags, and timely delivery were spotless.',
    author: 'Srinivas M.',
    event: 'Corporate & House Warming Orders',
  },
];

export function InfoSections() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* Brand Philosophy: Create • Celebrate • Cherish */}
      <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
        <Reveal className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8E6319]">
            How We Work
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#3D0710] mt-1">
            Create • Celebrate • Cherish
          </h2>
          <p className="text-sm text-[#6C4E4E] mt-2">
            From your very first WhatsApp message to the moment your family unwraps each box.
          </p>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Create',
              desc: 'Share your ceremony date, saree palette, corporate logo, or gifting vision. We suggest tailored designs and transparent starting pricing.',
            },
            {
              step: '02',
              title: 'Celebrate',
              desc: 'Our artisans hand-craft each pot, trousseau box, candle, bouquet, and hamper with meticulous detailing — sharing progress photos before dispatch.',
            },
            {
              step: '03',
              title: 'Cherish',
              desc: 'Unwrap heirloom-grade decor on your big day and preserve your wedding flowers forever with our archival resin keepsakes.',
            },
          ].map((item, idx) => (
            <Reveal
              key={item.step}
              delayMs={idx * 110}
              className="card-heritage rounded-2xl p-6 relative overflow-hidden hover:-translate-y-1"
            >
              <div className="font-display text-5xl font-bold text-[#C89B3C]/35 leading-none">
                {item.step}
              </div>
              <h3 className="font-display text-2xl font-bold text-[#3D0710] mt-2">{item.title}</h3>
              <p className="text-sm text-[#5A3D3D] mt-2 leading-relaxed">{item.desc}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-14 bg-[#F6ECE0]/60 border-y border-[#C89B3C]/25 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center mb-10">
            <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#8E6319] mb-2">
              <HeartHandshake className="w-4 h-4" />
              <span>Loved by Families &amp; Teams</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#3D0710]">
              Every Detail Speaks Happiness
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <Reveal key={t.author} delayMs={idx * 100}>
                <blockquote className="card-heritage rounded-2xl p-6 flex flex-col h-full hover:-translate-y-1">
                  <div className="flex gap-1 text-[#C89B3C] mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#C89B3C]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#3D0710] leading-relaxed italic flex-1">
                    “{t.quote}”
                  </p>
                  <footer className="mt-4 pt-3 border-t border-[#C89B3C]/20">
                    <div className="text-sm font-bold text-[#580A15]">{t.author}</div>
                    <div className="text-xs text-[#8E6319]">{t.event}</div>
                  </footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="py-16 px-4 sm:px-6 max-w-4xl mx-auto">
        <Reveal className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8E6319]">
            Questions Answered
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#3D0710] mt-1">
            Ordering, Customization &amp; Shipping FAQ
          </h2>
        </Reveal>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Reveal key={faq.q} delayMs={idx * 60}>
                <div className="card-heritage rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-display text-xl font-bold text-[#3D0710]">{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#7A1220] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#5A3D3D] leading-relaxed border-t border-[#C89B3C]/15 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Royal Footer */}
      <footer className="bg-maroon-royal text-[#FDF8F0] border-t-4 border-[#C89B3C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="logo-medallion w-14 h-14 p-1.5 rounded-full shrink-0 flex items-center justify-center">
                <img
                  src="/logo-crest.png"
                  alt={BRAND.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#F5DC8E]">{BRAND.name}</div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#FDF8F0]/80">
                  {BRAND.tagline}
                </div>
              </div>
            </div>
            <p className="font-display italic text-lg text-[#F5DC8E]">
              “{BRAND.footerQuote}”
            </p>
            <p className="text-xs text-[#F5E7DF]/80 max-w-sm">
              Handcrafted Telugu &amp; South Indian wedding decor, resin art keepsakes, handmade candles, corporate hampers, and bespoke return gifts.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2 text-sm">
            <div className="text-xs font-bold uppercase tracking-widest text-[#F5DC8E] mb-2">
              Quick Links
            </div>
            <div className="grid grid-cols-2 gap-y-2 text-xs sm:text-sm text-[#F5E7DF]/90">
              <a href="#catalog" className="hover:text-[#F5DC8E]">
                All 15 Collections
              </a>
              <a href="#ceremony-planner" className="hover:text-[#F5DC8E]">
                Ceremony Suites
              </a>
              <a href="#custom-studio" className="hover:text-[#F5DC8E]">
                Custom Orders
              </a>
              <a href="#flyers" className="hover:text-[#F5DC8E]">
                Official Flyers
              </a>
              <a href="#faq" className="hover:text-[#F5DC8E]">
                FAQ
              </a>
            </div>
          </div>

          <div className="md:col-span-3 bg-white/10 rounded-2xl p-4 border border-[#F5DC8E]/25 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F5DC8E]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Contact Studio</span>
            </div>
            <a
              href={`tel:${BRAND.phoneRaw}`}
              className="flex items-center gap-2 text-lg font-bold text-white hover:text-[#F5DC8E]"
            >
              <Phone className="w-4 h-4 text-[#F5DC8E]" />
              <span>{BRAND.phoneDisplay}</span>
            </a>
            <a
              href={`${BRAND.whatsappBase}?text=${encodeURIComponent(
                'Hello Aviketh Collections! I would like to discuss an order.'
              )}`}
              target="_blank"
              rel="noreferrer"
              className="shimmer-sheen w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#E8C972] text-[#3B080F] text-xs font-bold hover:brightness-105"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-4 text-center text-xs text-[#F5E7DF]/65">
          © {new Date().getFullYear()} {BRAND.name}. Crafted with devotion • {BRAND.city}
        </div>
      </footer>
    </>
  );
}

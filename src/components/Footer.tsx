import { Link } from 'react-router-dom';
import { MessageCircle, Phone, Sparkles } from 'lucide-react';
import { buildGeneralEnquiryUrl, PHONE_DISPLAY } from '../lib/whatsapp';

export function Footer() {
  return (
    <footer className="bg-[#F3E5CF] text-[#302116] border-t border-[#C6A15A]/45">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid md:grid-cols-12 gap-10">
        {/* Brand Identity Column */}
        <div className="md:col-span-4 space-y-4">
          <Link to="/" className="inline-flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Aviketh Collections"
              className="h-20 w-auto object-contain"
            />
          </Link>
          <p className="font-display italic text-lg text-[#593B22]">
            “At Aviketh Collections... Every Detail Speaks Happiness!”
          </p>
          <p className="text-xs text-[#593B22]/90 leading-relaxed max-w-sm">
            Artisanal Telugu &amp; South Indian wedding ritual decor, Saare Pette trousseau boxes, Resin Art Varamaala preservation, Handmade Candles, and bespoke Gift Hampers crafted in Hyderabad with Pan-India shipping.
          </p>
        </div>

        {/* Explore Links */}
        <div className="md:col-span-2 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77B32]">
            Explore
          </h3>
          <ul className="space-y-2 text-sm text-[#593B22]">
            <li>
              <Link to="/" className="hover:text-[#302116]">
                Home
              </Link>
            </li>
            <li>
              <Link to="/collections" className="hover:text-[#302116]">
                Collections
              </Link>
            </li>
            <li>
              <Link to="/products" className="hover:text-[#302116]">
                Product Catalogue
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-[#302116]">
                Our Craft Story
              </Link>
            </li>
            <li>
              <Link to="/faqs" className="hover:text-[#302116]">
                FAQs
              </Link>
            </li>
          </ul>
        </div>

        {/* Customer Care & Policies */}
        <div className="md:col-span-3 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77B32]">
            Customer Care &amp; Policies
          </h3>
          <ul className="space-y-2 text-sm text-[#593B22]">
            <li>
              <Link to="/order-tracking" className="hover:text-[#302116]">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link to="/shipping-policy" className="hover:text-[#302116]">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link to="/cancellation-refund-policy" className="hover:text-[#302116]">
                Cancellation &amp; Refund Policy
              </Link>
            </li>
            <li>
              <Link to="/privacy-policy" className="hover:text-[#302116]">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms-and-conditions" className="hover:text-[#302116]">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>

        {/* Direct Contact Box */}
        <div className="md:col-span-3">
          <div className="bg-[#FBF5EA] rounded-2xl p-5 border border-[#C6A15A]/45 space-y-3.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#A77B32]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Atelier &amp; Enquiries</span>
            </div>
            <a
              href="tel:9959815132"
              className="flex items-center gap-2 text-base font-bold text-[#302116] hover:text-[#A77B32]"
            >
              <Phone className="w-4 h-4 text-[#A77B32]" />
              <span>{PHONE_DISPLAY}</span>
            </a>
            <p className="text-xs text-[#593B22]">
              Hyderabad Studio • Pan-India Insured Delivery
            </p>
            <a
              href={buildGeneralEnquiryUrl('general')}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full btn-gold text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Atelier</span>
            </a>
            <Link
              to="/contact"
              className="w-full inline-flex items-center justify-center px-4 py-2 rounded-full border border-[#C6A15A]/50 bg-white text-[#302116] text-xs font-semibold hover:bg-[#E8D5B9]/40"
            >
              Custom / Bulk Enquiry Form
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[#C6A15A]/30 bg-[#E8D5B9]/45 py-4 px-4 text-center text-xs text-[#593B22]">
        © {new Date().getFullYear()} Aviketh Collections • Create • Celebrate • Cherish • All Rights Reserved.
      </div>
    </footer>
  );
}

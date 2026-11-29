import { ReactNode, useEffect, useRef, useState } from 'react';
import { ArrowUp, Sparkles } from 'lucide-react';

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setProgress(pct);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-transparent pointer-events-none"
    >
      <div
        className="h-full bg-gradient-to-r from-[#7A1220] via-[#E8C972] to-[#C89B3C] transition-[width] duration-75 ease-out shadow-[0_0_8px_rgba(232,201,114,0.7)]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

type RevealVariant = 'up' | 'left' | 'right' | 'zoom';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  variant?: RevealVariant;
}

export function Reveal({
  children,
  className = '',
  delayMs = 0,
  variant = 'up',
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    variant === 'left'
      ? '-translate-x-7 opacity-0'
      : variant === 'right'
      ? 'translate-x-7 opacity-0'
      : variant === 'zoom'
      ? 'scale-95 opacity-0'
      : 'translate-y-7 opacity-0';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        visible ? 'translate-x-0 translate-y-0 scale-100 opacity-100' : hiddenTransform
      } ${className}`}
    >
      {children}
    </div>
  );
}

const MARQUEE_ITEMS = [
  'Ungarala Bindi Decor',
  'Saare Pette Trunks',
  'Varamaala Resin Preservation',
  'Handmade Scented Candles',
  'Kanya Dhanam Chembu Sets',
  'Adduthera Wedding Curtains',
  'Corporate & Personal Hampers',
  'Return Gifts from ₹100',
  'Kobbari Kudakalu & Bondam',
  'Pipe Cleaner Flower Bouquets',
];

export function CraftMarquee() {
  return (
    <div className="bg-maroon-royal border-y border-[#C89B3C]/45 py-3 overflow-hidden select-none">
      <div className="animate-marquee">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-8 pr-8">
            {MARQUEE_ITEMS.map((label) => (
              <span
                key={`${dup}-${label}`}
                className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#F5DC8E] whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E8C972]" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-5 left-5 z-30 w-11 h-11 rounded-full logo-medallion text-[#580A15] flex items-center justify-center shadow-xl hover:scale-110 transition-transform cursor-pointer"
      aria-label="Back to top"
      title="Back to top"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
}

import { useEffect, useRef, useState } from 'react';
import { BRAND } from '../data/catalog';

interface LogoIntroProps {
  targetRef: React.RefObject<HTMLAnchorElement | null>;
  onSettlingStart: () => void;
  onComplete: () => void;
}

type Phase = 'enter' | 'dropped' | 'flying' | 'done';

export function LogoIntro({ targetRef, onSettlingStart, onComplete }: LogoIntroProps) {
  const [phase, setPhase] = useState<Phase>('enter');
  const [flyTransform, setFlyTransform] = useState('translate3d(0px, 0px, 0px) scale(1)');
  const flyingBoxRef = useRef<HTMLDivElement | null>(null);
  const onSettlingStartRef = useRef(onSettlingStart);
  const onCompleteRef = useRef(onComplete);

  onSettlingStartRef.current = onSettlingStart;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      onSettlingStartRef.current();
      onCompleteRef.current();
      return;
    }

    const rafId = requestAnimationFrame(() => {
      setPhase('dropped');
    });

    const flyTimer = window.setTimeout(() => {
      const targetEl = targetRef.current;
      const flyingEl = flyingBoxRef.current;

      if (targetEl && flyingEl) {
        const tRect = targetEl.getBoundingClientRect();
        const fRect = flyingEl.getBoundingClientRect();

        const targetCenterX = tRect.left + tRect.width / 2;
        const targetCenterY = tRect.top + tRect.height / 2;
        const flyingCenterX = fRect.left + fRect.width / 2;
        const flyingCenterY = fRect.top + fRect.height / 2;

        const dx = targetCenterX - flyingCenterX;
        const dy = targetCenterY - flyingCenterY;
        const scale = Math.max(0.22, Math.min(0.45, tRect.height / Math.max(1, fRect.height)));

        setFlyTransform(`translate3d(${dx}px, ${dy}px, 0px) scale(${scale})`);
      }

      setPhase('flying');
    }, 1250);

    const settleTimer = window.setTimeout(() => {
      onSettlingStartRef.current();
    }, 1820);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      onCompleteRef.current();
    }, 2150);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(flyTimer);
      clearTimeout(settleTimer);
      clearTimeout(doneTimer);
    };
  }, [targetRef]);

  if (phase === 'done') return null;

  const handleSkip = () => {
    onSettlingStartRef.current();
    setPhase('done');
    onCompleteRef.current();
  };

  return (
    <div
      onClick={handleSkip}
      className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-700 cursor-pointer ${
        phase === 'flying'
          ? 'bg-[#FDF8F0]/0 backdrop-blur-none pointer-events-none'
          : 'bg-[#FDF8F0]/95 backdrop-blur-md'
      }`}
      aria-label="Aviketh Collections intro animation"
    >
      {/* Warm golden & maroon radial halo */}
      <div
        aria-hidden="true"
        className={`absolute w-96 h-96 rounded-full bg-gradient-to-tr from-[#E8C972]/35 via-[#F5DC8E]/25 to-[#7A1220]/15 blur-3xl transition-opacity duration-500 ${
          phase === 'dropped' ? 'opacity-100 animate-halo-pulse' : 'opacity-0'
        }`}
      />

      {/* Flying Medallion + Logo */}
      <div
        ref={flyingBoxRef}
        style={
          phase === 'enter'
            ? {
                transform: 'translate3d(0px, -190px, 0px) scale(0.7)',
                opacity: 0,
              }
            : phase === 'dropped'
            ? {
                transform: 'translate3d(0px, 0px, 0px) scale(1)',
                opacity: 1,
                transition:
                  'transform 760ms cubic-bezier(0.22, 1.32, 0.36, 1), opacity 420ms ease-out',
              }
            : {
                transform: flyTransform,
                opacity: 0,
                transition:
                  'transform 840ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-in 560ms',
              }
        }
        className="relative flex flex-col items-center text-center select-none will-change-transform"
      >
        <div className="logo-medallion rounded-full p-7 sm:p-9 shadow-[0_24px_60px_-15px_rgba(88,10,21,0.3)] relative">
          <div className="absolute inset-2 rounded-full border border-[#C89B3C]/40 pointer-events-none" />
          <img
            src="/logo.png"
            alt={BRAND.name}
            className="w-52 sm:w-64 h-auto drop-shadow-[0_6px_14px_rgba(88,10,21,0.16)]"
          />
        </div>
        <div
          className={`mt-4 inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/80 border border-[#C89B3C]/40 text-xs sm:text-sm uppercase tracking-[0.26em] font-semibold text-[#7A1220] shadow-sm transition-opacity duration-300 ${
            phase === 'dropped' ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {BRAND.tagline}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';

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
    }, 1050);

    const settleTimer = window.setTimeout(() => {
      onSettlingStartRef.current();
    }, 1580);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      onCompleteRef.current();
    }, 1880);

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
      className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-600 cursor-pointer ${
        phase === 'flying'
          ? 'bg-[#FBF5EA]/0 backdrop-blur-none pointer-events-none'
          : 'bg-[#FBF5EA]/95 backdrop-blur-md'
      }`}
      aria-label="Aviketh Collections intro"
    >
      <div
        ref={flyingBoxRef}
        style={
          phase === 'enter'
            ? {
                transform: 'translate3d(0px, -150px, 0px) scale(0.75)',
                opacity: 0,
              }
            : phase === 'dropped'
            ? {
                transform: 'translate3d(0px, 0px, 0px) scale(1)',
                opacity: 1,
                transition:
                  'transform 680ms cubic-bezier(0.22, 1.25, 0.36, 1), opacity 380ms ease-out',
              }
            : {
                transform: flyTransform,
                opacity: 0,
                transition:
                  'transform 780ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease-in 520ms',
              }
        }
        className="relative flex flex-col items-center text-center select-none will-change-transform"
      >
        <div className="arch-frame bg-[#FBF5EA] px-9 py-8 shadow-[0_24px_60px_-20px_rgba(48,33,22,0.28)]">
          <img
            src="/logo.png"
            alt="Aviketh Collections"
            className="w-52 sm:w-64 h-auto"
          />
          <div className="mt-3 text-xs uppercase tracking-[0.26em] font-semibold text-[#593B22]">
            Create • Celebrate • Cherish
          </div>
        </div>
      </div>
    </div>
  );
}

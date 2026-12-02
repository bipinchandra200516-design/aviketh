export function BotanicalDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-[1px] w-14 sm:w-24 bg-gradient-to-r from-transparent to-[#C6A15A]/75" />
      <svg viewBox="0 0 48 24" className="w-10 h-5 text-[#A77B32]" fill="none">
        <path
          d="M24 20C21 15 16 12 10 13C14 9 19 9 24 14C29 9 34 9 38 13C32 12 27 15 24 20Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 14C22 9 22 5 24 2C26 5 26 9 24 14Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="6" cy="13" r="1.4" fill="currentColor" />
        <circle cx="42" cy="13" r="1.4" fill="currentColor" />
      </svg>
      <span className="h-[1px] w-14 sm:w-24 bg-gradient-to-l from-transparent to-[#C6A15A]/75" />
    </div>
  );
}

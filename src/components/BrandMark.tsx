export function BrandMark({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Aviketh Collections Monogram"
    >
      <defs>
        <linearGradient id="akGold" x1="12" y1="10" x2="88" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5DC8E" />
          <stop offset="45%" stopColor="#C89B3C" />
          <stop offset="100%" stopColor="#8E6319" />
        </linearGradient>
      </defs>
      {/* Sweeping Crescent Halo */}
      <path
        d="M66 15C44 9 18 22 14 48C11 67 24 85 45 88C62 91 77 83 84 72"
        stroke="url(#akGold)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Sparkling Star */}
      <path
        d="M37 22L39 27L44 29L39 31L37 36L35 31L30 29L35 27Z"
        fill="url(#akGold)"
      />
      {/* Stylized A */}
      <path
        d="M27 72L47 22L63 72"
        stroke="url(#akGold)"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Flourish Crossbar & K Wing */}
      <path
        d="M22 57C34 49 51 47 71 38"
        stroke="url(#akGold)"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M50 47L73 71"
        stroke="url(#akGold)"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      {/* Botanical Leaf Accent */}
      <path
        d="M62 34C67 24 77 21 82 23C79 30 72 36 62 34Z"
        fill="url(#akGold)"
      />
      <path
        d="M69 40C77 35 85 36 89 40C84 44 75 45 69 40Z"
        fill="url(#akGold)"
      />
      {/* Lotus Accent inside A */}
      <path
        d="M47 64C44 64 41 61 41 57C44 58 46 60 47 64ZM47 64C50 64 53 61 53 57C50 58 48 60 47 64ZM47 64C45 59 45 55 47 52C49 55 49 59 47 64Z"
        fill="url(#akGold)"
      />
    </svg>
  );
}

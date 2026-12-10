// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Wordmark({ className = "", shimmer = false }: { className?: string; shimmer?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* EX monogram icon */}
      <svg width="36" height="32" viewBox="0 0 36 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="wm-ex-grad" x1="0" y1="0" x2="36" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00d4ff"/>
            <stop offset="45%" stopColor="#b44fff"/>
            <stop offset="100%" stopColor="#6a4ff7"/>
          </linearGradient>
          <filter id="wm-ex-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.2" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        {/* E strokes */}
        <rect x="2" y="2" width="13" height="2.8" rx="0.8" fill="url(#wm-ex-grad)" filter="url(#wm-ex-glow)"/>
        <rect x="2" y="14.6" width="10" height="2.8" rx="0.8" fill="url(#wm-ex-grad)"/>
        <rect x="2" y="27.2" width="13" height="2.8" rx="0.8" fill="url(#wm-ex-grad)" filter="url(#wm-ex-glow)"/>
        <rect x="2" y="2" width="2.8" height="28" rx="0.8" fill="url(#wm-ex-grad)"/>
        {/* X strokes */}
        <line x1="21" y1="2" x2="34" y2="30" stroke="url(#wm-ex-grad)" strokeWidth="3" strokeLinecap="round" filter="url(#wm-ex-glow)"/>
        <line x1="34" y1="2" x2="21" y2="30" stroke="url(#wm-ex-grad)" strokeWidth="3" strokeLinecap="round" filter="url(#wm-ex-glow)"/>
      </svg>

      {/* Divider */}
      <span
        aria-hidden="true"
        className="h-7 w-px bg-gradient-to-b from-transparent via-secondary to-transparent opacity-70"
        style={{boxShadow: '0 0 6px 1px #00d4ff55'}}
      />

      {/* Text stack */}
      <span className="flex flex-col leading-none">
        <span className="font-display text-base font-extrabold tracking-tight text-offwhite">
          Elevate<span className="text-secondary">X</span>
        </span>
        <span className="font-sans text-[7px] font-semibold tracking-[0.28em] text-secondary/60 uppercase mt-0.5">
          Technologies
        </span>
      </span>
    </span>
  );
}

import type { ReactNode } from "react";
import { trustedBy } from "@/content/trustedBy";

type LogoId = (typeof trustedBy.logos)[number]["id"];

const FONT = "var(--font-sans), ui-sans-serif, system-ui, sans-serif";

/** A wordmark set in bold sans; textLength pins its width so every mark has a stable size. */
function Word({ x = 0, w, size = 22, children, weight = 700, spacing }: { x?: number; w: number; size?: number; children: string; weight?: number; spacing?: number }) {
  return (
    <text
      x={x}
      y="22"
      fontFamily={FONT}
      fontSize={size}
      fontWeight={weight}
      letterSpacing={spacing}
      textLength={w}
      lengthAdjust="spacingAndGlyphs"
      fill="currentColor"
    >
      {children}
    </text>
  );
}

/** Simple generic white marks (not official brand artwork). Each is drawn in a 28 px high box. */
const marks: Record<LogoId, { width: number; body: ReactNode }> = {
  google: { width: 84, body: <Word w={84} size={25} weight={600}>Google</Word> },
  microsoft: {
    width: 128,
    body: (
      <>
        <rect x="0" y="3" width="10" height="10" fill="currentColor" />
        <rect x="12" y="3" width="10" height="10" fill="currentColor" />
        <rect x="0" y="15" width="10" height="10" fill="currentColor" />
        <rect x="12" y="15" width="10" height="10" fill="currentColor" />
        <Word x={30} w={98} size={21} weight={600}>Microsoft</Word>
      </>
    ),
  },
  meta: {
    width: 100,
    body: (
      <>
        <path
          d="M2 20c0-7 3-13 6-13 4 0 7 13 11 13 3 0 4-5 4-8 0-4-1-7-3-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <Word x={34} w={66} size={24} weight={700}>Meta</Word>
      </>
    ),
  },
  aws: { width: 64, body: <Word w={64} size={26} weight={800} spacing={1}>AWS</Word> },
  oracle: { width: 96, body: <Word w={96} size={23} weight={800} spacing={2}>ORACLE</Word> },
  ibm: {
    width: 64,
    body: (
      <>
        {/* Bold letters cut by horizontal gaps (the mask keeps only the stripes). */}
        <mask id="trusted-ibm-stripes" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="28">
          {[3, 7.4, 11.8, 16.2, 20.6].map((y) => (
            <rect key={y} x="0" y={y} width="64" height="3" fill="white" />
          ))}
        </mask>
        <g mask="url(#trusted-ibm-stripes)">
          <Word w={64} size={28} weight={800} spacing={1}>IBM</Word>
        </g>
      </>
    ),
  },
};

/**
 * "Trusted by Global Innovators" strip at the bottom of the hero (white, quiet).
 * ElevateX has no confirmed relationship with these companies: set `hidden: true` in
 * src/content/trustedBy.ts to remove the whole strip. See that file.
 */
export function TrustedBy() {
  if (trustedBy.hidden) return null;
  return (
    <div role="group" aria-label={trustedBy.heading} className="hero-trust relative z-10 mx-auto mt-10 w-full px-5 text-center sm:mt-14 sm:px-8">
      <p className="text-xs font-medium tracking-wide text-white">{trustedBy.heading}</p>
      <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-white/85 sm:gap-x-10 lg:gap-x-14">
        {trustedBy.logos.map((logo) => {
          const mark = marks[logo.id];
          return (
            <li key={logo.id} className="flex items-center">
              <svg
                role="img"
                aria-label={logo.ariaLabel}
                viewBox={`0 0 ${mark.width} 28`}
                width={mark.width}
                height="28"
                className="h-5 w-auto sm:h-6"
              >
                {mark.body}
              </svg>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

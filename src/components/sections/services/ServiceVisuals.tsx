import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";


// The moving visual on each service tile (requirements 5.3: "link each service with a visual
// example"). Built in code, so they stay sharp and light. All motion is CSS (globals.css, "svc-")
// and only runs while the visual is on screen (InViewTile sets [data-play]). Every visual's resting state is its
// finished state, which is what visitors with reduced motion see.
// Decorative only (aria-hidden): the tile's heading and sentence carry the meaning.

/**
 * Web Development: one website view designed by the team (not a client's site), shown by itself:
 * a polished desktop page in a browser, with the same page on a phone in front of it. Built in code,
 * so it stays sharp at every size. The real projects are on the service page.
 */
export function WebVisual() {
  const page = (compact: boolean) => (
    <div className={`flex h-full flex-col ${compact ? "gap-2 p-2.5" : "gap-3.5 p-4 sm:p-5"}`}>
      {/* Site header */}
      <div className="flex items-center gap-2">
        <i className="block h-3.5 w-3.5 rounded-[5px] bg-gradient-to-br from-primary via-secondary to-accent" />
        <i className="block h-1.5 w-10 rounded-full bg-white/70" />
        {compact ? (
          <span className="ml-auto flex flex-col gap-[3px]"><i className="block h-[2px] w-3 rounded bg-white/60" /><i className="block h-[2px] w-3 rounded bg-white/60" /></span>
        ) : (
          <>
            <span className="ml-auto hidden gap-3 sm:flex">
              {[0, 1, 2, 3].map((k) => <i key={k} className="block h-1.5 w-7 rounded-full bg-white/25" />)}
            </span>
            <i className="ml-3 block h-4 w-12 rounded-full bg-gradient-to-r from-primary-strong to-accent-strong" />
          </>
        )}
      </div>
      {/* Hero: headline and actions, beside a product picture */}
      <div className={`grid flex-1 items-center ${compact ? "grid-cols-1 gap-2" : "grid-cols-[1.1fr_1fr] gap-4"}`}>
        <div className="flex flex-col gap-1.5">
          <i className="block h-1.5 w-12 rounded-full bg-secondary/70" />
          <span className={`font-display leading-[1.05] font-extrabold tracking-[-0.02em] text-offwhite ${compact ? "text-[0.62rem]" : "text-[0.95rem] sm:text-[1.15rem]"}`}>
            Your business,
            <br />
            <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">beautifully online.</span>
          </span>
          <i className="mt-1 block h-1 w-11/12 rounded-full bg-white/15" />
          <i className="block h-1 w-3/4 rounded-full bg-white/15" />
          <span className="mt-1.5 flex gap-1.5">
            <i className={`block rounded-full bg-gradient-to-r from-primary-strong to-accent-strong ${compact ? "h-2.5 w-9" : "h-4 w-16"}`} />
            <i className={`block rounded-full border border-white/25 ${compact ? "h-2.5 w-8" : "h-4 w-14"}`} />
          </span>
        </div>
        <div className={`relative overflow-hidden rounded-xl bg-[radial-gradient(120%_90%_at_20%_10%,var(--color-secondary),transparent_55%),radial-gradient(110%_90%_at_90%_90%,var(--color-accent),transparent_60%),linear-gradient(135deg,var(--color-primary),var(--color-primary-strong))] ${compact ? "h-12" : "h-full min-h-24"}`}>
          {/* A floating product card on the picture */}
          <span className={`absolute rounded-lg border border-white/25 bg-white/15 ${compact ? "right-2 bottom-2 h-5 w-10" : "right-3 bottom-3 flex h-9 w-24 items-center gap-1.5 px-2"}`}>
            {compact ? null : (
              <>
                <i className="block h-4 w-4 rounded-full bg-white/80" />
                <span className="flex flex-1 flex-col gap-1"><i className="block h-1 w-full rounded-full bg-white/70" /><i className="block h-1 w-2/3 rounded-full bg-white/40" /></span>
              </>
            )}
          </span>
          <span className={`absolute rounded-full border border-white/30 ${compact ? "-top-3 -left-3 h-10 w-10" : "-top-6 -left-6 h-24 w-24"}`} />
        </div>
      </div>
      {/* Feature cards */}
      <div className={`grid grid-cols-3 ${compact ? "gap-1.5" : "gap-2.5"}`}>
        {["from-primary", "from-secondary", "from-accent"].map((c) => (
          <div key={c} className={`rounded-lg border border-white/[0.07] bg-white/[0.04] ${compact ? "p-1.5" : "p-2.5"}`}>
            <i className={`block rounded-md bg-gradient-to-br ${c} to-transparent ${compact ? "h-2.5 w-2.5" : "h-4 w-4"}`} />
            <i className={`block rounded-full bg-white/35 ${compact ? "mt-1.5 h-1 w-3/4" : "mt-2 h-1.5 w-3/4"}`} />
            {compact ? null : <i className="mt-1 block h-1 w-full rounded-full bg-white/12" />}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <div className="absolute inset-x-5 top-5 bottom-0 overflow-hidden rounded-t-2xl border border-b-0 border-white/10 bg-navy shadow-[0_0_60px_-20px_var(--color-primary)] sm:inset-x-7 sm:top-7 sm:right-24">
        <div className="flex h-8 items-center gap-3 border-b border-white/10 px-4">
          <span className="flex gap-1.5">
            <i className="block h-2.5 w-2.5 rounded-full bg-white/15" />
            <i className="block h-2.5 w-2.5 rounded-full bg-white/15" />
            <i className="block h-2.5 w-2.5 rounded-full bg-white/15" />
          </span>
          <span className="flex h-5 min-w-0 flex-1 items-center rounded-full bg-white/[0.06] px-3 text-[0.65rem] text-offwhite/60">
            <svg width="9" height="9" viewBox="0 0 16 16" fill="none" className="mr-1.5 shrink-0">
              <rect x="3" y="7" width="10" height="8" rx="2" fill="currentColor" />
              <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.8" />
            </svg>
            yourbusiness.co.ke
          </span>
        </div>
        <div className="h-[calc(100%-2rem)] bg-[radial-gradient(80%_60%_at_80%_0%,color-mix(in_oklab,var(--color-primary)_22%,transparent),transparent_70%)]">{page(false)}</div>
      </div>
      {/* A terminal strip: sample code (not a client's) and a deploy status row */}
      <div className="absolute bottom-3 left-3 hidden w-52 overflow-hidden rounded-xl border border-secondary/30 bg-[#05070f]/95 font-mono text-[0.6rem] leading-4 shadow-[0_0_30px_-12px_var(--color-secondary)] sm:block">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-2.5 py-1 text-offwhite/60">
          <i className="block h-1.5 w-1.5 rounded-full bg-secondary" />
          terminal
        </div>
        <div className="px-2.5 py-1.5 text-offwhite/80">
          <p><span className="text-accent">const</span> <span className="text-secondary">site</span> = <span className="text-primary">build</span>()</p>
          <p><span className="text-offwhite/50">$</span> npm run deploy</p>
          <p className="flex items-center gap-1.5 text-emerald-300">
            <i className="block h-1.5 w-1.5 rounded-full bg-emerald-300" />
            Live
            <i className="svc-cursor ml-0.5 inline-block h-2.5 w-1 bg-offwhite/80" />
          </p>
        </div>
      </div>
      {/* The same page on a phone, in front */}
      <div className="svc-phone-float absolute right-5 bottom-[-1.25rem] hidden w-[7.5rem] rounded-[1.4rem] border border-white/15 bg-navy p-1.5 shadow-[0_20px_50px_-15px_rgb(0_0_0/0.8),0_0_40px_-14px_var(--color-secondary)] sm:block">
        <div className="absolute top-2.5 left-1/2 z-10 h-1 w-8 -translate-x-1/2 rounded-full bg-black" />
        <div className="h-52 overflow-hidden rounded-[1.05rem] bg-[radial-gradient(90%_50%_at_80%_0%,color-mix(in_oklab,var(--color-primary)_25%,transparent),transparent_70%)] pt-3">{page(true)}</div>
      </div>
    </div>
  );
}
/** AI Automation: an enquiry flowing through an automated workflow, step by step. */
const AI_STEPS = ["New enquiry", "AI reads & sorts", "Reply drafted", "Team notified"];

function AiFlow({ wide }: { wide: boolean }) {
  // Wide screens: a loop of four steps. Phones: the same steps in a column, so the labels stay legible.
  // at: when the travelling pulse reaches the step, in seconds of its 3.6 s loop (globals.css).
  const nodes = wide
    ? [
        { x: 20, y: 24, at: 0 },
        { x: 230, y: 24, at: 1.2 },
        { x: 230, y: 156, at: 1.96 },
        { x: 20, y: 156, at: 3.16 },
      ]
    : [
        { x: 30, y: 8, at: 0 },
        { x: 30, y: 72, at: 1.05 },
        { x: 30, y: 136, at: 2.1 },
        { x: 30, y: 200, at: 3.16 },
      ];
  const w = wide ? 150 : 200;
  const h = wide ? 44 : 40;
  const route = wide ? "M95 46 H305 V178 H95" : "M130 28 V220";
  const id = wide ? "svc-ai-g" : "svc-ai-g-m";
  return (
    <svg
      aria-hidden="true"
      viewBox={wide ? "0 0 400 224" : "0 0 260 248"}
      className={
        wide
          ? "absolute inset-x-6 top-1/2 hidden w-[calc(100%-3rem)] -translate-y-1/2 sm:block"
          : "absolute top-1/2 left-1/2 h-[90%] -translate-x-1/2 -translate-y-1/2 sm:hidden"
      }
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-primary)" />
          <stop offset="0.5" stopColor="var(--color-secondary)" />
          <stop offset="1" stopColor="var(--color-accent)" />
        </linearGradient>
      </defs>
      {/* The route, and a pulse of light travelling along it. */}
      <path d={route} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="2" strokeDasharray="4 6" />
      <path className="svc-pulse" d={route} fill="none" stroke={`url(#${id})`} strokeWidth="3" strokeLinecap="round" pathLength="100" />
      {nodes.map((n, i) => (
        <g key={AI_STEPS[i]} className="svc-node" style={{ animationDelay: `${n.at}s` }}>
          <rect x={n.x} y={n.y} width={w} height={h} rx="12" fill="#0d1020" stroke={`url(#${id})`} strokeOpacity="0.55" />
          <text x={n.x + w / 2} y={n.y + h / 2 + 4.5} textAnchor="middle" fontSize="13" fontWeight="600" fill="#f8fafc">
            {AI_STEPS[i]}
          </text>
        </g>
      ))}
      {wide ? <path d="M372 18 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill={`url(#${id})`} className="svc-spark" /> : null}
    </svg>
  );
}

/** A faint layered neural network behind the workflow: nodes twinkle in turn (opacity only). */
function NeuralBackdrop() {
  const layers = [4, 5, 5, 3];
  const pts = layers.map((count, l) => Array.from({ length: count }, (_, k) => ({ x: 30 + l * 113, y: 20 + ((k + 0.5) * 200) / count })));
  return (
    <svg aria-hidden="true" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full opacity-45">
      {pts.slice(0, -1).map((layer, l) =>
        layer.flatMap((a, i) => pts[l + 1].map((b, j) => <line key={`${l}-${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="rgb(120 140 255 / 0.22)" strokeWidth="0.8" />)),
      )}
      {pts.flatMap((layer, l) =>
        layer.map((p, k) => (
          <circle key={`n-${l}-${k}`} className="svc-node" style={{ animationDelay: `${((l + k) % 4) * 0.9}s` }} cx={p.x} cy={p.y} r="3.2" fill={l % 2 ? "var(--color-neon-cyan)" : "var(--color-neon-purple)"} />
        )),
      )}
    </svg>
  );
}

export function AiVisual() {
  return (
    <>
      <NeuralBackdrop />
      <AiFlow wide />
      <AiFlow wide={false} />
    </>
  );
}
/** Digital Marketing & SEO: a business climbing to the top of search results, and visits growing. */
export function SeoVisual() {
  return (
    <div aria-hidden="true" className="absolute inset-x-6 top-5 bottom-5 flex flex-col gap-2.5">
      <div className="flex h-8 items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 text-[0.7rem] text-offwhite/70">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        bakery near me
      </div>
      <div className="relative h-[6.75rem]">
        {[0, 1].map((i) => (
          <div key={i} className={`svc-result svc-result--${i} absolute inset-x-0 h-8 rounded-lg border border-white/5 bg-white/[0.04] px-3 py-1.5`}>
            <i className="block h-1.5 w-2/5 rounded-full bg-white/20" />
            <i className="mt-1.5 block h-1.5 w-3/4 rounded-full bg-white/10" />
          </div>
        ))}
        <div className="svc-result svc-result--you absolute inset-x-0 h-8 rounded-lg border border-secondary/50 bg-gradient-to-r from-primary/25 to-secondary/15 px-3 py-1 shadow-[0_0_24px_-6px_var(--color-secondary)]">
          <span className="block text-[0.7rem] font-semibold text-offwhite">Your Business</span>
          <i className="mt-1 block h-1.5 w-3/5 rounded-full bg-white/25" />
        </div>
      </div>
      <div className="relative mt-auto flex h-12 items-end gap-1.5 border-b border-l border-white/15 pl-1">
        {/* Analytics line and area over the bars (relative shapes only, no figures). */}
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="svc-seo-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--color-neon-cyan)" stopOpacity="0.35" />
              <stop offset="1" stopColor="var(--color-neon-cyan)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 34 L16 30 L32 32 L48 22 L64 16 L80 9 L100 2 L100 40 L0 40 Z" fill="url(#svc-seo-area)" />
          <path d="M0 34 L16 30 L32 32 L48 22 L64 16 L80 9 L100 2" fill="none" stroke="var(--color-neon-cyan)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </svg>
        {[28, 36, 34, 50, 62, 78, 100].map((h, i) => (
          <i
            key={i}
            className="svc-bar block flex-1 origin-bottom rounded-t bg-gradient-to-t from-primary/50 to-secondary"
            style={{ height: `${h}%`, animationDelay: `${0.15 + i * 0.08}s` }}
          />
        ))}
      </div>
    </div>
  );
}

/** Graphic Design & Branding: the official ElevateX mark on its construction guides, with the palette. */
export function BrandVisual() {
  const swatches = ["#6366F1", "#06B6D4", "#A855F7", "#0B0F1A", "#F8FAFC"];
  return (
    <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center gap-6 px-6">
      <div className="relative aspect-square h-[85%] max-h-48">
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
          {/* Construction: grid, circle and guides. */}
          <g stroke="rgb(255 255 255 / 0.12)" fill="none" className="svc-guides">
            <path d="M20 100 H180 M100 20 V180 M40 40 L160 160 M160 40 L40 160" strokeDasharray="3 5" />
            <circle cx="100" cy="100" r="72" />
            <rect x="28" y="28" width="144" height="144" rx="6" />
          </g>
        </svg>
        {/* The real EX monogram (src/components/brand/Logo.tsx), not a redrawn X. */}
        <span className="svc-mark absolute inset-0 flex items-center justify-center">
          <Logo variant="mark" height={132} />
        </span>
      </div>
      {/* Design-system panel: type scale and spacing grid */}
      <div className="hidden w-20 flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-2.5 sm:flex">
        <span className="font-display leading-none font-extrabold text-offwhite"><span className="text-2xl">A</span><span className="text-base text-offwhite/70">a</span><span className="text-xs text-offwhite/50">a</span></span>
        <span className="flex items-end gap-1">
          {[4, 8, 12, 16].map((s) => <i key={s} className="block w-2 rounded-sm bg-gradient-to-t from-primary to-secondary" style={{ height: s + 4 }} />)}
        </span>
        <i className="block h-px w-full bg-white/15" />
        <span className="text-[0.55rem] tracking-wide text-offwhite/60">4 / 8 / 16</span>
      </div>
      <ul className="flex flex-col gap-2">
        {swatches.map((c, i) => (
          <li key={c} className="svc-swatch flex items-center gap-2 text-[0.65rem] font-medium tracking-wide text-offwhite/60" style={{ animationDelay: `${1.2 + i * 0.12}s` }}>
            <i className="block h-4 w-4 rounded-full border border-white/15" style={{ background: c }} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Mobile App Development: a phone with app screens moving past. */
export function MobileVisual() {
  const screen = (
    <div className="flex flex-col gap-2 p-2.5">
      <div className="h-14 rounded-lg bg-gradient-to-br from-primary to-accent" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-2 rounded-lg bg-white/[0.06] p-2">
          <i className="block h-6 w-6 shrink-0 rounded-full bg-gradient-to-br from-secondary/80 to-primary/80" />
          <span className="flex flex-1 flex-col gap-1">
            <i className="block h-1.5 w-4/5 rounded-full bg-white/25" />
            <i className="block h-1.5 w-1/2 rounded-full bg-white/10" />
          </span>
        </div>
      ))}
      <div className="h-7 rounded-full bg-gradient-to-r from-primary-strong to-accent-strong" />
    </div>
  );
  return (
    <div aria-hidden="true" className="absolute inset-0 flex items-end justify-center">
      {/* A second phone behind, angled, with a scroll cue */}
      <div className="absolute bottom-0 left-1/2 hidden h-[78%] w-28 -translate-x-[8.5rem] translate-y-8 -rotate-6 rounded-[1.4rem] border border-white/10 bg-[#0d1020] p-1.5 opacity-80 shadow-[0_0_36px_-14px_var(--color-neon-purple)] sm:block">
        <div className="h-full overflow-hidden rounded-[1.05rem] bg-[#11152a] p-2">
          <div className="h-10 rounded-lg bg-gradient-to-br from-accent to-primary" />
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {[0, 1, 2, 3].map((i) => <i key={i} className="block h-8 rounded-md bg-white/[0.08]" />)}
          </div>
        </div>
      </div>
      <span className="absolute right-[calc(50%-8.5rem)] bottom-6 hidden flex-col items-center gap-1 text-offwhite/60 sm:flex">
        <svg width="14" height="22" viewBox="0 0 14 22" fill="none"><rect x="1" y="1" width="12" height="20" rx="6" stroke="currentColor" strokeWidth="1.5" /><rect x="6" y="5" width="2" height="5" rx="1" fill="var(--color-neon-cyan)" /></svg>
        <span className="text-[0.6rem] tracking-wide">Swipe</span>
      </span>
      <div className="relative h-[92%] w-36 translate-y-6 rounded-[1.6rem] border border-white/15 bg-[#0d1020] p-1.5 shadow-[0_0_40px_-12px_var(--color-primary)]">
        <div className="absolute top-2.5 left-1/2 z-10 h-1.5 w-10 -translate-x-1/2 rounded-full bg-black" />
        <div className="h-full overflow-hidden rounded-[1.2rem] bg-[#11152a]">
          <div className="svc-scroll pt-4">
            {screen}
            {screen}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The visual for each service id (used by the tiles and the service pages). */
export const serviceVisuals: Record<string, () => ReactNode> = {
  "web-development": WebVisual,
  "ai-automation": AiVisual,
  "digital-marketing-seo": SeoVisual,
  "graphic-design-branding": BrandVisual,
  "mobile-app-development": MobileVisual,
};
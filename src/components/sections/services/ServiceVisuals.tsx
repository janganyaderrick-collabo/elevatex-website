import Image from "next/image";
import olan from "../../../../public/images/the-olanalumint.png";
import yoniserd from "../../../../public/images/yoniserd.png";

// The moving visual on each service tile (requirements 5.3: "link each service with a visual
// example"). Built in code, so they stay sharp and light. All motion is CSS (globals.css, "svc-")
// and only runs while the tile is on screen ([data-play]). Every visual's resting state is its
// finished state, which is what visitors with reduced motion see.
// Decorative only (aria-hidden): the tile's heading and sentence carry the meaning.

/** Web Development: a browser showing the two real sites the team built, one after the other. */
export function WebVisual() {
  const sites = [
    { img: olan, url: "theolanalumint.co.ke", alt: "The Olan Alum-int Ltd website" },
    { img: yoniserd, url: "yoniserd.co.ke", alt: "YoNISeRD website" },
  ];
  return (
    <div aria-hidden="true" className="svc-browser absolute inset-x-5 top-5 bottom-0 overflow-hidden rounded-t-2xl border border-b-0 border-white/10 bg-[#0d1020] sm:inset-x-7 sm:top-7">
      <div className="flex h-9 items-center gap-3 border-b border-white/10 px-4">
        <span className="flex gap-1.5">
          <i className="block h-2.5 w-2.5 rounded-full bg-white/15" />
          <i className="block h-2.5 w-2.5 rounded-full bg-white/15" />
          <i className="block h-2.5 w-2.5 rounded-full bg-white/15" />
        </span>
        <span className="relative flex h-5 min-w-0 flex-1 items-center rounded-full bg-white/[0.06] px-3 text-[0.65rem] text-offwhite/60">
          <svg width="9" height="9" viewBox="0 0 16 16" fill="none" className="mr-1.5 shrink-0">
            <rect x="3" y="7" width="10" height="8" rx="2" fill="currentColor" />
            <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          {sites.map((s, i) => (
            <span key={s.url} className={`svc-swap absolute left-7 ${i === 1 ? "svc-swap--b" : "svc-swap--a"}`}>
              {s.url}
            </span>
          ))}
        </span>
      </div>
      <div className="relative h-[calc(100%-2.25rem)]">
        {sites.map((s, i) => (
          <Image
            key={s.url}
            src={s.img}
            alt=""
            sizes="(min-width: 1024px) 620px, (min-width: 768px) 90vw, 100vw"
            className={`svc-shot absolute inset-0 h-full w-full object-cover object-left-top ${i === 1 ? "svc-swap--b" : ""}`}
          />
        ))}
        <i className="svc-wipe-line absolute inset-y-0 left-0 block w-px bg-secondary shadow-[0_0_14px_2px_var(--color-secondary)]" />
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

export function AiVisual() {
  return (
    <>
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
      <div className="mt-auto flex h-10 items-end gap-1.5">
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

/** Graphic Design & Branding: the ElevateX X drawn from its construction lines, with the palette. */
export function BrandVisual() {
  const swatches = ["#6366F1", "#06B6D4", "#A855F7", "#0B0F1A", "#F8FAFC"];
  return (
    <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center gap-6 px-6">
      <svg viewBox="0 0 200 200" className="h-[85%] max-h-48">
        <defs>
          <linearGradient id="svc-x-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-primary)" />
            <stop offset="0.5" stopColor="var(--color-secondary)" />
            <stop offset="1" stopColor="var(--color-accent)" />
          </linearGradient>
        </defs>
        {/* Construction: grid, circle and guides. */}
        <g stroke="rgb(255 255 255 / 0.12)" fill="none" className="svc-guides">
          <path d="M20 100 H180 M100 20 V180 M40 40 L160 160 M160 40 L40 160" strokeDasharray="3 5" />
          <circle cx="100" cy="100" r="72" />
          <rect x="28" y="28" width="144" height="144" rx="6" />
        </g>
        <g stroke="url(#svc-x-g)" strokeWidth="18" strokeLinecap="round" fill="none">
          <path className="svc-draw" d="M55 55 L145 145" pathLength="100" />
          <path className="svc-draw svc-draw--b" d="M145 55 L55 145" pathLength="100" strokeWidth="22" />
        </g>
      </svg>
      <ul className="flex flex-col gap-2">
        {swatches.map((c, i) => (
          <li key={c} className="svc-swatch flex items-center gap-2 text-[0.65rem] font-medium tracking-wide text-offwhite/60" style={{ animationDelay: `${1.2 + i * 0.12}s` }}>
            <i className="block h-4 w-4 rounded-full border border-white/15" style={{ background: c }} />
            {c}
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

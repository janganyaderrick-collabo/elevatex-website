import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { servicePageCopy, services, servicesSectionCopy, websiteCareNote } from "@/content/services";
import { InViewTile } from "./InViewTile";
import { serviceVisuals } from "./ServiceVisuals";
import { skylineBlur } from "./skylineBlur";

// Services (requirements 5.3, DECISION #3), the "bento" layout chosen by Derrick on 2026-12-05.
// "Brand ink" section (indigo-to-violet, DECISIONS #17) with glossy black tiles like the hero
// cube's faces. Each tile has the service's name, its sentence from src/content/services.ts and a
// visual of what the service looks like, and the whole tile opens that service's page
// (/services/<id>), where the team's projects for it are shown in full.
//   Desktop: Web Development and AI Automation on the first row (7 + 5 of 12 columns), the other
//            three on the second row. Tablet: Web Development full width, then two by two.
//   Phone:   one tile per row.
// Tiles are visible as soon as the page loads (no scroll entrance), so scrolling never waits.

const layout: Record<string, { span: string; tall?: boolean }> = {
  "web-development": { span: "md:col-span-2 lg:col-span-7", tall: true },
  "ai-automation": { span: "lg:col-span-5", tall: true },
  "digital-marketing-seo": { span: "lg:col-span-4" },
  "graphic-design-branding": { span: "lg:col-span-4" },
  "mobile-app-development": { span: "lg:col-span-4" },
};

export function Services() {
  return (
    <section id="services" aria-labelledby="services-heading" className="services-field services-field--sky relative isolate scroll-mt-[var(--header-height)] overflow-hidden py-20 text-offwhite sm:py-28">
      {/* Code-built skyline (scripts/build-services-bg.mjs): towers on the right, dark on the left for the text. */}
      <div aria-hidden="true" className="services-sky absolute inset-0 -z-10">
        <Image
          src="/images/services/services-skyline.webp"
          alt=""
          fill
          sizes="100vw"
          loading="lazy"
          placeholder="blur"
          blurDataURL={skylineBlur}
          className="object-cover object-[72%_center] lg:object-center"
        />
        <div className="services-skyline-fade absolute inset-0" />
      </div>
      <Container className="relative">
        <header className="max-w-3xl">
          <p className="text-sm font-semibold tracking-[0.25em] text-cyan-200 uppercase">{servicesSectionCopy.eyebrow}</p>
          <h2 id="services-heading" className="font-display mt-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
            {servicesSectionCopy.title}
          </h2>
          <p className="mt-4 text-base leading-7 text-offwhite/80 sm:text-lg">{servicesSectionCopy.lead}</p>
        </header>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:mt-14 lg:grid-cols-12">
          {services.map((s, i) => {
            const l = layout[s.id];
            const Visual = serviceVisuals[s.id];
            return (
              <InViewTile
                key={s.id}
                labelledBy={`service-${s.id}`}
                className={`svc-tile svc-visual hover-glow group relative flex flex-col overflow-hidden rounded-[1.75rem] ${l?.span ?? ""}`}
              >
                <div className={`svc-art relative overflow-hidden ${l?.tall ? "h-60 sm:h-72" : "h-60"}`}>{Visual ? <Visual /> : null}</div>
                <div className="flex flex-1 flex-col border-t border-white/[0.07] px-6 pt-5 pb-6 sm:px-7">
                  <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-xs font-bold tracking-[0.2em] text-transparent tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 id={`service-${s.id}`} className="font-display mt-2 text-lg font-extrabold tracking-[-0.02em] text-offwhite sm:text-xl">
                    {/* The link covers the whole tile (::after), so the tile is one large button. */}
                    <Link href={`/services/${s.id}`} className="svc-tile-link rounded-sm after:absolute after:inset-0 after:z-10 after:rounded-[1.75rem] after:content-['']">
                      {s.name}
                    </Link>
                  </h3>
                  <p className="mt-1 text-xs font-semibold tracking-wide text-cyan-100/90">{s.kicker}</p>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-offwhite/75">{s.summary}</p>
                  <ul aria-label="Capabilities" className="mt-3 flex flex-wrap gap-1.5">
                    {s.techTags.map((tag) => (
                      <li key={tag} className="svc-chip">{tag}</li>
                    ))}
                  </ul>
                  {s.id === "web-development" ? (
                    <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-sm text-offwhite/70">
                      <span aria-hidden="true" className="mt-1.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-secondary shadow-[0_0_8px_var(--color-secondary)]" />
                      <span>
                        <span className="font-semibold text-offwhite">{websiteCareNote.name}:</span> {websiteCareNote.summary}
                      </span>
                    </p>
                  ) : null}
                  <span aria-hidden="true" className="mt-auto flex items-center gap-2 pt-5 text-sm font-semibold text-cyan-200">
                    {servicePageCopy.tileAction}
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="transition-transform duration-300 group-hover:translate-x-1">
                      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </InViewTile>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

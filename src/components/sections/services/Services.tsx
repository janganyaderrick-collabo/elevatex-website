import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { services, websiteCareNote } from "@/content/services";
import { InViewTile } from "./InViewTile";
import { AiVisual, BrandVisual, MobileVisual, SeoVisual, WebVisual } from "./ServiceVisuals";

// Services (requirements 5.3, DECISION #3), the "bento" layout chosen by Derrick on 2026-12-05.
// "Brand ink" section (indigo-to-violet, DECISIONS #17) with glossy black tiles like the hero cube's faces. Each tile
// has the service's name, its sentence from src/content/services.ts and a moving visual of what
// the service looks like.
//   Desktop: Web Development and AI Automation on the first row (7 + 5 of 12 columns), the other
//            three on the second row. Tablet: Web Development full width, then two by two.
//   Phone:   one tile per row.

const layout: Record<string, { span: string; visual: () => ReactNode; tall?: boolean }> = {
  "web-development": { span: "md:col-span-2 lg:col-span-7", visual: WebVisual, tall: true },
  "ai-automation": { span: "lg:col-span-5", visual: AiVisual, tall: true },
  "digital-marketing-seo": { span: "lg:col-span-4", visual: SeoVisual },
  "graphic-design-branding": { span: "lg:col-span-4", visual: BrandVisual },
  "mobile-app-development": { span: "lg:col-span-4", visual: MobileVisual },
};

export function Services() {
  return (
    <section id="services" aria-labelledby="services-heading" className="services-field relative scroll-mt-[var(--header-height)] overflow-hidden py-20 text-offwhite sm:py-28">
      <Container className="relative">
        <header className="max-w-3xl">
          <p className="text-sm font-semibold tracking-[0.25em] text-cyan-200 uppercase">What we do</p>
          <h2 id="services-heading" className="font-display mt-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
            Services
          </h2>
          <p className="mt-4 text-base leading-7 text-offwhite/75 sm:text-lg">Five ways we help businesses grow online.</p>
        </header>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:mt-14 lg:grid-cols-12">
          {services.map((s, i) => {
            const l = layout[s.id];
            const Visual = l?.visual;
            return (
              <InViewTile
                key={s.id}
                labelledBy={`service-${s.id}`}
                className={`svc-tile group relative flex flex-col overflow-hidden rounded-[1.75rem] ${l?.span ?? ""}`}
              >
                <div className={`relative overflow-hidden ${l?.tall ? "h-60 sm:h-72" : "h-60"}`}>{Visual ? <Visual /> : null}</div>
                <div className="relative z-10 flex flex-1 flex-col border-t border-white/[0.07] px-6 pt-5 pb-6 sm:px-7">
                  <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-xs font-bold tracking-[0.2em] text-transparent tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 id={`service-${s.id}`} className="font-display mt-2 text-lg font-extrabold tracking-[-0.02em] text-offwhite sm:text-xl">
                    {s.name}
                  </h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-offwhite/70">{s.summary}</p>
                  {s.id === "web-development" ? (
                    <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-sm text-offwhite/70">
                      <span aria-hidden="true" className="mt-1.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-secondary shadow-[0_0_8px_var(--color-secondary)]" />
                      <span>
                        <span className="font-semibold text-offwhite">{websiteCareNote.name}:</span> {websiteCareNote.summary}
                      </span>
                    </p>
                  ) : null}
                </div>
              </InViewTile>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

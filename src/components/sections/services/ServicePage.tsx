import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/icons";
import { company } from "@/content/company";
import { projects } from "@/content/projects";
import { servicePageCopy as copy, services, websiteCareNote, type Service } from "@/content/services";
import { InViewTile } from "./InViewTile";
import { ProjectCaseStudy } from "./ProjectCaseStudy";
import { serviceVisuals } from "./ServiceVisuals";

// A service's own page (/services/<id>), opened from its tile in the Services section.
//   1. Intro (Brand ink, like the Services section the visitor came from): name, sentence, intro,
//      the service's visual, and what the service covers.
//   2. Projects (navy): each real project for the service in full (ProjectCaseStudy), or an honest
//      "case studies on the way" panel when there is none yet.
//   3. Call to action and the other services (raised navy surface).

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary";

export function ServicePage({ service }: { service: Service }) {
  const index = services.findIndex((s) => s.id === service.id);
  const Visual = serviceVisuals[service.id];
  const work = service.projects
    .map((ref) => ({ project: projects.find((p) => p.id === ref.id), note: ref.note }))
    .filter((w): w is { project: (typeof projects)[number]; note: string | undefined } => Boolean(w.project));
  const others = services.filter((s) => s.id !== service.id);

  return (
    <main id="main-content" tabIndex={-1} className="flex-1">
      {/* 1. Intro */}
      <section aria-labelledby="service-title" className="services-field relative overflow-hidden pt-[calc(var(--header-height)+2rem)] pb-16 text-offwhite sm:pb-24">
        <Container className="relative">
          {/* Plain anchor: back to the Services section on the homepage, with native smooth scroll. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/#services" className={`inline-flex items-center gap-2 rounded-full text-sm font-semibold text-cyan-200 hover:text-offwhite ${focusRing}`}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M13 8H3M7 4 3 8l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {copy.backLink}
          </a>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
            <div>
              <p className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-sm font-bold tracking-[0.22em] text-transparent tabular-nums">
                {String(index + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
              </p>
              <h1 id="service-title" className="font-display mt-3 text-4xl leading-[1.05] font-extrabold tracking-[-0.03em] sm:text-5xl lg:text-6xl">
                {service.name}
              </h1>
              <p className="mt-5 text-lg leading-8 text-offwhite/85">{service.summary}</p>
              <p className="mt-3 leading-7 text-offwhite/70">{service.intro}</p>
              {service.id === "web-development" ? (
                <p className="mt-5 flex items-start gap-2.5 text-sm text-offwhite/75">
                  <span aria-hidden="true" className="mt-1.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-secondary shadow-[0_0_8px_var(--color-secondary)]" />
                  <span>
                    <span className="font-semibold text-offwhite">{websiteCareNote.name}:</span> {websiteCareNote.summary}
                  </span>
                </p>
              ) : null}
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href={company.hero.primaryHref} size="lg">
                  {company.primaryAction}
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Button>
                {work.length ? (
                  <Button href="#projects" variant="secondary" size="lg">
                    See the projects
                  </Button>
                ) : null}
              </div>
            </div>
            <InViewTile as="div" className="svc-tile svc-tile--static svc-visual relative h-72 overflow-hidden rounded-[1.75rem] sm:h-80">
              <div className="svc-art absolute inset-0">{Visual ? <Visual /> : null}</div>
            </InViewTile>
          </div>

          <div className="mt-16">
            <h2 className="text-xs font-semibold tracking-[0.22em] text-cyan-200 uppercase">{copy.includesTitle}</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {service.includes.map((item) => (
                <li key={item} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3.5 text-[0.95rem] text-offwhite/90">
                  <Icon name="circleCheck" size={20} className="mt-0.5 shrink-0 text-cyan-200" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* 2. Projects */}
      <section id="projects" aria-labelledby="projects-title" className="svp-projects relative scroll-mt-[var(--header-height)] py-20 text-offwhite sm:py-28">
        <Container>
          <h2 id="projects-title" className="font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            {work.length ? copy.projectsTitle : copy.noProjectsTitle}
          </h2>
          {work.length ? (
            <div className="mt-14 space-y-24 sm:space-y-28">
              {work.map((w, i) => (
                <ProjectCaseStudy key={w.project.id} project={w.project} note={w.note} index={i} first={i === 0} />
              ))}
            </div>
          ) : (
            <div className="svp-card mt-8 max-w-2xl rounded-2xl p-7 sm:p-8">
              <Icon name="bulb" size={26} className="text-cyan-200" />
              <p className="mt-4 leading-7 text-offwhite/80">{copy.noProjectsText}</p>
              <Button href={company.hero.primaryHref} className="mt-6">
                {company.primaryAction}
              </Button>
            </div>
          )}
        </Container>
      </section>

      {/* 3. Call to action and the other services */}
      <section aria-labelledby="other-services-title" className="relative bg-surface py-20 text-offwhite sm:py-24">
        <Container>
          {work.length ? (
            <div className="svp-cta flex flex-col items-start justify-between gap-6 rounded-[1.75rem] p-8 sm:flex-row sm:items-center sm:p-10">
              <div>
                <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">{copy.ctaTitle}</p>
                <p className="mt-2 text-offwhite/80">{copy.ctaText}</p>
              </div>
              <Button href={company.hero.primaryHref} size="lg" className="shrink-0">
                {company.primaryAction}
              </Button>
            </div>
          ) : null}
          <h2 id="other-services-title" className={`text-xs font-semibold tracking-[0.22em] text-cyan-200 uppercase ${work.length ? "mt-16" : ""}`}>
            {copy.otherServicesTitle}
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/services/${s.id}`}
                  className={`svp-card group flex h-full flex-col rounded-2xl p-5 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-secondary/50 ${focusRing}`}
                >
                  <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-xs font-bold tracking-[0.2em] text-transparent tabular-nums">
                    {String(services.indexOf(s) + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display mt-2 font-extrabold text-offwhite">{s.name}</span>
                  <span className="mt-2 text-sm leading-6 text-offwhite/65">{s.summary}</span>
                  <span aria-hidden="true" className="mt-auto pt-4 text-sm font-semibold text-cyan-200 transition-transform duration-300 group-hover:translate-x-1">
                    {copy.tileAction} →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </main>
  );
}

import Image from "next/image";
import { Icon } from "@/components/ui/icons";
import type { Project } from "@/content/projects";

// One project in full on a service page: what it is, the problem, what was built and the result,
// its features, how it is put together (architecture), the tech stack, how it is organised
// (design and structure) and who built it. All facts come from src/content/projects.ts.

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary";

function Label({ children }: { children: string }) {
  return <p className="text-xs font-semibold tracking-[0.22em] text-cyan-200 uppercase">{children}</p>;
}

export function ProjectCaseStudy({ project, index, note, first }: { project: Project; index: number; note?: string; first: boolean }) {
  const p = project;
  const headingId = `project-${p.id}`;
  const host = p.liveUrl.replace(/^https?:\/\//, "");
  return (
    <article aria-labelledby={headingId} className="svp-case relative">
      {/* Overview and screenshot */}
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-semibold tracking-[0.15em] text-offwhite/80 uppercase">
              Case study {String(index + 1).padStart(2, "0")}
            </span>
            <span className="rounded-full bg-gradient-to-r from-primary/30 to-accent/30 px-3 py-1 text-xs font-semibold text-offwhite">{p.type}</span>
          </div>
          <h3 id={headingId} className="font-display mt-5 text-2xl font-extrabold tracking-[-0.02em] text-offwhite sm:text-3xl lg:text-4xl">
            {p.name}
          </h3>
          <p className="mt-4 text-base leading-7 text-offwhite/75 sm:text-lg">{p.overview}</p>
          {note ? (
            <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-secondary/30 bg-secondary/[0.08] px-4 py-3 text-sm text-offwhite/85">
              <Icon name="target" size={18} className="mt-0.5 shrink-0 text-cyan-200" />
              <span>
                <span className="font-semibold text-offwhite">For this service: </span>
                {note}
              </span>
            </p>
          ) : null}
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-offwhite/60">Client</dt>
              <dd className="mt-1 leading-6 text-offwhite/85">{p.client}</dd>
            </div>
            <div>
              <dt className="font-semibold text-offwhite/60">Built by</dt>
              <dd className="mt-1 leading-6 text-offwhite/85">{p.team.join(" and ")}</dd>
            </div>
          </dl>
          <a
            href={p.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary-strong to-accent-strong px-6 py-3 text-sm font-semibold text-offwhite transition-shadow hover:shadow-[0_0_28px_-4px_var(--color-accent)] ${focusRing}`}
          >
            Visit {host}
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M5 11 11 5M6 5h5v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>

        <figure className="svp-browser overflow-hidden rounded-2xl border border-white/10 bg-navy shadow-[0_40px_80px_-40px_rgb(0_0_0/0.9),0_0_60px_-30px_var(--color-primary)]">
          <div className="flex h-9 items-center gap-3 border-b border-white/10 px-4" aria-hidden="true">
            <span className="flex gap-1.5">
              <i className="block h-2.5 w-2.5 rounded-full bg-white/15" />
              <i className="block h-2.5 w-2.5 rounded-full bg-white/15" />
              <i className="block h-2.5 w-2.5 rounded-full bg-white/15" />
            </span>
            <span className="flex h-5 flex-1 items-center rounded-full bg-white/[0.06] px-3 text-[0.7rem] text-offwhite/60">{host}</span>
          </div>
          <Image
            src={p.screenshot.src}
            width={p.screenshot.width}
            height={p.screenshot.height}
            alt={p.screenshot.alt}
            sizes="(min-width: 1152px) 600px, (min-width: 1024px) 52vw, 100vw"
            priority={first}
            className="block h-auto w-full"
          />
        </figure>
      </div>

      {/* The story: challenge, what we built, result */}
      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {[
          { title: "The challenge", text: p.problem, icon: "compass" as const },
          { title: "What we built", text: p.built, icon: "code" as const },
          { title: "The result", text: p.result, icon: "rocket" as const },
        ].map((b) => (
          <div key={b.title} className="svp-card rounded-2xl p-6">
            <Icon name={b.icon} size={22} className="text-cyan-200" />
            <h4 className="mt-4 text-base font-bold text-offwhite">{b.title}</h4>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-offwhite/70">{b.text}</p>
          </div>
        ))}
      </div>

      {/* Features */}
      <div className="mt-14">
        <Label>Key features</Label>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {p.features.map((f) => (
            <li key={f.title} className="flex gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-5">
              <Icon name="circleCheck" size={20} className="mt-0.5 shrink-0 text-cyan-200" />
              <span>
                <span className="block font-semibold text-offwhite">{f.title}</span>
                <span className="mt-1 block text-sm leading-6 text-offwhite/65">{f.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Architecture */}
      <div className="mt-14">
        <Label>Architecture</Label>
        <h4 className="mt-3 text-xl font-bold text-offwhite">How it is put together</h4>
        <ol className="svp-arch mt-6 grid gap-4 lg:grid-flow-col lg:auto-cols-fr">
          {p.architecture.map((a, i) => (
            <li key={a.layer} className="svp-arch-step relative">
              <div className="svp-card relative h-full rounded-2xl p-5">
                <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-xs font-bold tracking-[0.2em] text-transparent tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="mt-2 block font-semibold text-offwhite">{a.layer}</span>
                <span className="mt-1.5 block text-sm leading-6 text-offwhite/65">{a.detail}</span>
                {a.tools.length ? (
                  <span className="mt-3 flex flex-wrap gap-1.5">
                    {a.tools.map((t) => (
                      <span key={t} className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-xs text-offwhite/80">{t}</span>
                    ))}
                  </span>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Tech stack, and design and structure */}
      <div className="mt-14 grid gap-5 lg:grid-cols-2">
        <div className="svp-card rounded-2xl p-6 sm:p-7">
          <Label>Tech stack</Label>
          <dl className="mt-5 space-y-4">
            {p.stack.map((g) => (
              <div key={g.group}>
                <dt className="text-sm font-semibold text-offwhite/60">{g.group}</dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {g.items.map((t) => (
                    <span key={t} className="rounded-lg border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] px-3 py-1.5 text-sm font-medium text-offwhite">{t}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="svp-card rounded-2xl p-6 sm:p-7">
          <Label>Design and structure</Label>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            {p.structure.map((s) => (
              <div key={s.title}>
                <h4 className="text-sm font-semibold text-offwhite/60">{s.title}</h4>
                <ul className="svp-tree mt-3 space-y-2">
                  {s.items.map((item) => (
                    <li key={item} className="relative pl-5 text-sm text-offwhite/85">{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 border-t border-white/[0.07] pt-5 text-sm leading-6 text-offwhite/70">
            <span className="font-semibold text-offwhite">Our role: </span>
            {p.role}
          </p>
        </div>
      </div>
    </article>
  );
}

import Image from "next/image";
import type { CSSProperties } from "react";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/icons";
import { RevealOnView } from "@/components/ui/RevealOnView";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { about, type AboutAccent } from "@/content/about";
import { team, type TeamAccent, type TeamMember } from "@/content/team";

// "About ElevateX" (requirements 5.9 and section 7), built to Derrick's spec of 2026-12-07.
// Navy field with a soft aurora and a faint "ABOUT" watermark, then four blocks:
//   1. About paragraph and value proposition (left), mission and vision cards (right)
//   2. Core values   3. Why choose ElevateX   4. The team (three profile cards)
// All text: src/content/about.ts and src/content/team.ts. Styles: the "About" block in
// globals.css (abt- classes). Each block rises in once as it scrolls into view (RevealOnView with
// `each`); with reduced motion, or when it is already on screen, it is simply visible.

const accentVar: Record<AboutAccent, string> = {
  indigo: "var(--color-primary)",
  blue: "var(--color-brand-blue)",
  cyan: "var(--color-secondary)",
  purple: "var(--color-accent)",
};

/** Avatar gradient (from, to) and card accent for each team member. */
const teamColours: Record<TeamAccent, { acc: string; from: string; to: string }> = {
  indigo: { acc: "var(--color-primary)", from: "var(--color-primary)", to: "var(--color-secondary)" },
  cyan: { acc: "var(--color-secondary)", from: "var(--color-secondary)", to: "var(--color-accent)" },
  purple: { acc: "var(--color-accent)", from: "var(--color-accent)", to: "var(--color-primary)" },
};

const vars = (v: Record<string, string | number>) => v as CSSProperties;

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";

/** Small cyan letter-spaced label above a sub-heading. */
function Eyebrow({ children }: { children: string }) {
  return <p className="text-xs font-semibold tracking-[0.25em] text-secondary uppercase">{children}</p>;
}

/** Heading text with a trailing part in the brand gradient (for the final X of "ElevateX"). */
function Highlighted({ lead, highlight }: { lead: string; highlight: string }) {
  return (
    <>
      {lead}
      <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">{highlight}</span>
    </>
  );
}

function Avatar({ member }: { member: TeamMember }) {
  const c = teamColours[member.accent];
  return (
    <span
      className="abt-avatar relative flex h-[62px] w-[62px] shrink-0 items-center justify-center overflow-hidden rounded-full"
      style={vars({ "--from": c.from, "--to": c.to, "--acc": c.acc })}
    >
      {/* The initials always render, so they show whenever there is no photo. */}
      <span aria-hidden={member.photo ? true : undefined} className="text-lg font-bold tracking-[0.04em] text-offwhite">
        {member.initials}
      </span>
      {member.photo ? (
        <Image
          src={member.photo.src}
          alt={member.photo.alt}
          width={124}
          height={124}
          sizes="62px"
          className="absolute inset-0 h-full w-full rounded-full object-cover"
        />
      ) : null}
    </span>
  );
}

function TeamCard({ member, index }: { member: TeamMember; index: number }) {
  const c = teamColours[member.accent];
  const headingId = `team-${member.id}`;
  return (
    <li
      data-reveal-item
      className={`abt-rise abt-member flex rounded-[18px] p-px ${
        // Tablet: the third card sits centred under the first two.
        index === 2 ? "md:col-span-2 md:mx-auto md:w-[calc(50%-0.75rem)] lg:col-span-1 lg:w-auto" : ""
      }`}
      style={vars({ "--acc": c.acc, "--d": `${index * 120}ms` })}
    >
      <article aria-labelledby={headingId} className="abt-member__panel flex w-full flex-col rounded-[17px] px-6 pt-6 pb-5">
        <Avatar member={member} />
        <h4 id={headingId} className="mt-4 text-base font-medium text-offwhite">
          {member.name}
        </h4>
        <p className="abt-badge mt-2 self-start rounded-full px-3 py-1 text-xs font-semibold">{member.role}</p>
        <p className="mt-4 text-[14px] leading-relaxed text-offwhite/80 italic">{member.bio}</p>

        <dl className="mt-5 space-y-4">
          <div>
            <dt className="abt-meta">{about.team.labels.inChargeOf}</dt>
            <dd className="mt-1.5 text-[14px] leading-relaxed text-offwhite/85">{member.inChargeOf}</dd>
          </div>
          <div>
            <dt className="abt-meta">{about.team.labels.skills}</dt>
            <dd className="mt-2">
              <ul className="flex flex-wrap gap-1.5">
                {member.skills.map((skill) => (
                  <li key={skill} className="abt-chip rounded-full px-2.5 py-1 text-xs text-offwhite/85">
                    {skill}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        {member.links.length > 0 ? (
          <div className="mt-auto pt-6">
          <ul className="flex flex-wrap gap-2 border-t border-offwhite/10 pt-4">
            {member.links.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${member.name} on ${link.platform} (opens in a new tab)`}
                  className={`abt-link inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-offwhite ${focusRing}`}
                >
                  <Icon name={link.platform === "GitHub" ? "github" : "linkedin"} size={18} />
                  {link.platform}
                  <Icon name="arrowRight" size={14} className="-rotate-45 opacity-70" />
                </a>
              </li>
            ))}
          </ul>
          </div>
        ) : null}
      </article>
    </li>
  );
}

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      data-watermark={about.watermark}
      className="abt-field relative isolate scroll-mt-[var(--header-height)] overflow-hidden py-20 text-offwhite sm:py-28"
    >
      <RevealOnView each="[data-reveal-item]" threshold={0} />
      <Container className="relative">
        <SectionHeading
          id="about-heading"
          align="center"
          eyebrow={about.eyebrow}
          eyebrowStyle="pill"
          title={about.heading.lead}
          titleHighlight={about.heading.highlight}
          titleHighlightSpaced={false}
          titleClassName="font-display tracking-[-0.03em]"
          subtitle={about.subtitle}
        />
        <span aria-hidden="true" className="abt-divider relative mx-auto mt-7 block h-0.5 w-[90px] rounded-full" />

        {/* Block 1: about text and value proposition, mission and vision. */}
        <div className="mt-14 grid gap-8 lg:mt-16 lg:grid-cols-2 lg:gap-10">
          <div data-reveal-item className="abt-rise">
            <p className="relative pl-5 text-[14px] leading-[1.85] text-offwhite/85">
              <span aria-hidden="true" className="abt-bar absolute inset-y-0.5 left-0 w-[3px] rounded-full" />
              {about.paragraph}
            </p>
            <ul className="mt-7 space-y-3">
              {about.highlights.map((h) => (
                <li
                  key={h.text}
                  className="abt-row flex min-h-14 items-center gap-3.5 rounded-xl px-4 py-3"
                  style={vars({ "--acc": accentVar[h.accent] })}
                >
                  <span aria-hidden="true" className="abt-tile flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                    <Icon name={h.icon} size={18} />
                  </span>
                  <span className="text-[15px] font-medium text-offwhite">{h.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-6">
            {about.statements.map((st, i) => (
              <article
                key={st.label}
                data-reveal-item
                aria-labelledby={`about-${i}`}
                className="abt-rise abt-card abt-statement relative overflow-hidden rounded-2xl px-6 pt-6 pb-7"
                style={vars({ "--acc": accentVar[st.accent], "--d": `${120 + i * 120}ms` })}
              >
                <Icon name={st.icon} size={92} strokeWidth={1.1} className="abt-ghost pointer-events-none absolute -top-6 -right-6" />
                <h3 id={`about-${i}`} className="abt-label relative text-xs font-semibold tracking-[0.22em] uppercase">
                  {st.label}
                </h3>
                <p className="relative mt-3 max-w-[30rem] pr-6 text-[15px] leading-relaxed text-offwhite/90 sm:text-base">{st.text}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Block 2: core values. */}
        <div data-reveal-item className="abt-rise mt-20 text-center sm:mt-24">
          <Eyebrow>{about.values.eyebrow}</Eyebrow>
          <h3 className="font-display mt-3 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">{about.values.heading}</h3>
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
            {about.values.items.map((v, i) => (
              <li
                key={v.title}
                className="abt-card abt-value relative flex flex-col items-center rounded-2xl px-4 pt-11 pb-6"
                style={vars({ "--acc": accentVar[v.accent] })}
              >
                <span className="absolute top-3.5 left-4 text-xs font-semibold tracking-[0.15em] text-offwhite/60 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span aria-hidden="true" className="abt-tile abt-tile--glow flex h-11 w-11 items-center justify-center rounded-xl">
                  <Icon name={v.icon} size={20} />
                </span>
                <span className="mt-4 text-[15px] font-medium text-offwhite sm:text-base">{v.title}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Block 3: why choose ElevateX. */}
        <div data-reveal-item className="abt-rise abt-why mt-14 rounded-[20px] px-5 py-8 sm:px-10">
          <h3 className="text-center text-xs font-semibold tracking-[0.25em] text-secondary uppercase">{about.whyChoose.heading}</h3>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
            {about.whyChoose.items.map((item) => (
              <li key={item} className="flex flex-col items-center gap-2.5 text-center sm:flex-row sm:justify-center sm:text-left">
                <Icon name="circleCheck" size={22} className="shrink-0 text-secondary drop-shadow-[0_0_6px_var(--color-secondary)]" />
                <span className="text-[15px] font-medium text-offwhite">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Block 4: the team. */}
        <div data-reveal-item className="abt-rise mt-20 text-center sm:mt-24">
          <Eyebrow>{about.team.eyebrow}</Eyebrow>
          <h3 className="font-display mt-3 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
            <Highlighted lead={about.team.heading.lead} highlight={about.team.heading.highlight} />
          </h3>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {team.map((member, i) => (
            <TeamCard key={member.id} member={member} index={i} />
          ))}
        </ul>
      </Container>
    </section>
  );
}

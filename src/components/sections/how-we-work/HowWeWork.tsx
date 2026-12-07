import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/icons";
import { RevealOnView } from "@/components/ui/RevealOnView";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { company } from "@/content/company";
import { howWeWork } from "@/content/process";

// "How we work" (requirements 5.4, DECISION #10), built to Derrick's spec of 2026-12-06.
// Navy field with a soft aurora, four steps joined by one gradient line, a "What to expect"
// strip and the same "Start a Project" action as the hero. Text: src/content/process.ts.
//   Desktop (1024px+): four columns, the line runs through the four icon nodes.
//   Tablet (768-1023px): two by two, no line (nodes above the cards).
//   Phone: one column, the line runs down the left through the nodes, cards to the right.
// Styles and the entrance: the "How we work" block in globals.css (hww- classes).

/** Accent per position: indigo, blue, cyan, purple (the line runs through them in this order). */
const accents = [
  "var(--color-primary)",
  "var(--color-brand-blue)",
  "var(--color-secondary)",
  "var(--color-accent)",
];

const vars = (v: Record<string, string | number>) => v as CSSProperties;

export function HowWeWork() {
  const { steps, expect } = howWeWork;

  return (
    <section
      id="how-we-work"
      aria-labelledby="how-we-work-heading"
      className="hww-field relative isolate scroll-mt-[var(--header-height)] overflow-hidden py-20 text-offwhite sm:py-28"
    >
      <RevealOnView />
      <Container className="relative">
        <SectionHeading
          id="how-we-work-heading"
          align="center"
          eyebrow={howWeWork.eyebrow}
          eyebrowStyle="pill"
          title={howWeWork.heading.lead}
          titleHighlight={howWeWork.heading.highlight}
          titleClassName="font-display tracking-[-0.03em]"
          subtitle={howWeWork.intro}
        />

        <div data-reveal-trigger className="relative mt-14 lg:mt-16">
        {/* Desktop: one line through the centres of the four nodes (first to last column centre). */}
        <span aria-hidden="true" className="hww-line pointer-events-none absolute top-[25px] right-[calc((100%-4.5rem)/8)] left-[calc((100%-4.5rem)/8)] hidden h-0.5 rounded-full lg:block" />
        <ol className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => {
            const n = String(i + 1).padStart(2, "0");
            return (
              <li
                key={step.title}
                className="hww-step relative grid grid-cols-[52px_1fr] gap-x-4 md:flex md:flex-col"
                style={vars({ "--i": i, "--acc": accents[i % accents.length] })}
              >
                {/* Phone: the line segment from this node down to the next one. */}
                {i < steps.length - 1 ? (
                  <span aria-hidden="true" className="hww-seg pointer-events-none absolute top-[26px] left-[25px] h-[calc(100%+1.5rem)] w-0.5 md:hidden" />
                ) : null}
                <span aria-hidden="true" className="hww-node relative z-10 flex h-[52px] w-[52px] items-center justify-center rounded-full md:mx-auto">
                  <Icon name={step.icon} size={22} />
                </span>
                <div
                  // Focusable so keyboard users get the same lift as on hover; it is announced by its step name.
                  tabIndex={0}
                  role="group"
                  aria-labelledby={`hww-step-${i}`}
                  data-n={n}
                  className="hww-card relative overflow-hidden px-5 pt-5 pb-6 md:mt-6 md:flex-1"
                >
                  <p className="hww-label relative z-10 text-xs font-semibold tracking-[0.22em] uppercase">
                    {howWeWork.stepLabel} {n}
                  </p>
                  <h3 id={`hww-step-${i}`} className="relative z-10 mt-2 text-[17px] leading-snug font-medium text-offwhite">
                    {step.title}
                  </h3>
                  <p className="relative z-10 mt-2 text-[14px] leading-relaxed text-offwhite/75 lg:text-[13px] lg:leading-[1.65]">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
        </div>

        {/* What to expect. */}
        <div className="hww-expect hww-rise mt-12 rounded-[20px] px-5 py-8 sm:px-10 lg:mt-14" style={vars({ "--i": steps.length })}>
          <p className="text-center text-xs font-semibold tracking-[0.25em] text-secondary uppercase">{expect.label}</p>
          <ul className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
            {expect.items.map((item, i) => (
              <li
                key={item.title}
                className="flex flex-col items-center gap-3 text-center"
                style={vars({ "--acc": accents[i % accents.length] })}
              >
                <span aria-hidden="true" className="hww-tile flex h-11 w-11 items-center justify-center rounded-xl">
                  <Icon name={item.icon} size={20} />
                </span>
                <span className="text-[15px] font-medium text-offwhite">{item.title}</span>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-8 max-w-xl text-center text-[15px] leading-relaxed text-offwhite/85">{expect.note}</p>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm leading-relaxed text-offwhite/65">{expect.timeline}</p>
        </div>

        <div className="hww-rise mt-10 flex justify-center" style={vars({ "--i": steps.length + 1 })}>
          <Button href={company.hero.primaryHref} size="lg" className="shadow-[0_8px_30px_-10px_var(--color-primary)]">
            {company.primaryAction}
            <Icon name="arrowRight" size={16} />
          </Button>
        </div>
      </Container>
    </section>
  );
}

import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HowWeWorkMotion } from "./HowWeWorkMotion";
import { company } from "@/content/company";
import { howWeWork } from "@/content/process";

// "How we work" (requirements 5.4, DECISION #10), built to Derrick's spec of 2026-12-06.
// Navy field with a soft aurora, four steps joined by one gradient line, a "What to expect"
// strip and the same "Start a Project" action as the hero. Text: src/content/process.ts.
//   Desktop (1024px+): four columns, the line runs through the four icon nodes.
//   Tablet (768-1023px): two by two, no line (nodes above the cards).
//   Phone: one column, the line runs down the left through the nodes, cards to the right.
// Styles: the "How we work" block in globals.css (hww- classes).
// 3D motion (2026-12-17, Derrick's reference): the steps and "What to expect" sit on a rig inside
// a perspective stage. HowWeWorkMotion tilts the rig toward the pointer (or sways it gently when
// idle) and tilts each card under the pointer; CSS floats the nodes and tiles, pulses their rings
// and runs a light along the line. CSS 3D transforms only, no 3D library. Reduced motion: flat.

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
      <HowWeWorkMotion />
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

        <div className="hww-stage mt-14 lg:mt-16">
        <div data-hww-rig className="hww-rig hww-3d relative">
        <div className="hww-3d relative">
        {/* Desktop: one line through the centres of the four nodes (first to last column centre), with a light travelling along it. */}
        <span aria-hidden="true" className="hww-line pointer-events-none absolute top-[24.5px] right-[calc((100%-4.5rem)/8)] left-[calc((100%-4.5rem)/8)] hidden h-[3px] rounded-[3px] lg:block">
          <span className="hww-pulse-track hww-pulse-track--x">
            <span className="hww-pulse" />
          </span>
        </span>
        <ol className="hww-3d relative grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => {
            const n = String(i + 1).padStart(2, "0");
            return (
              <li
                key={step.title}
                className="hww-step hww-3d relative grid grid-cols-[52px_1fr] gap-x-4 md:flex md:flex-col"
                style={vars({ "--i": i, "--acc": accents[i % accents.length], "--d": `${i * 0.5}s` })}
              >
                {/* Phone: the line segment from this node down to the next one. */}
                {i < steps.length - 1 ? (
                  <span aria-hidden="true" className="hww-seg pointer-events-none absolute top-[26px] left-[24.5px] h-[calc(100%+1.5rem)] w-[3px] md:hidden">
                    {/* Phone: the travelling light runs down the segments one after another. */}
                    <span className="hww-pulse-track hww-pulse-track--y" style={vars({ "--seg": `${i * 1.2}s` })}>
                      <span className="hww-pulse" />
                    </span>
                  </span>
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
                  className="hww-card relative px-5 pt-5 pb-6 md:mt-6 md:flex-1"
                >
                  <span aria-hidden="true" className="hww-glare" />
                  <p className="hww-label hww-z-label relative text-xs font-semibold tracking-[0.22em] uppercase">
                    {howWeWork.stepLabel} {n}
                  </p>
                  <h3 id={`hww-step-${i}`} className="hww-z-title relative mt-2 text-[17px] leading-snug font-medium text-offwhite">
                    {step.title}
                  </h3>
                  <p className="hww-z-desc relative mt-2 text-[14px] leading-relaxed text-offwhite/75 lg:text-[13px] lg:leading-[1.65]">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
        </div>
        </div>

        {/* What to expect, on its own rig with the same tilt. A separate 3D context, so a tilted
            card's plane never cuts through the panel (that showed as seams). */}
        <div data-hww-rig className="hww-rig hww-3d relative">
        <div className="hww-expect hww-3d mt-12 rounded-[20px] px-5 py-8 sm:px-10 lg:mt-14">
          <p className="text-center text-xs font-semibold tracking-[0.25em] text-secondary uppercase">{expect.label}</p>
          <ul className="hww-3d mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
            {expect.items.map((item, i) => (
              <li
                key={item.title}
                className="hww-3d flex flex-col items-center gap-3 text-center"
                style={vars({ "--acc": accents[i % accents.length], "--d": `${i * 0.4}s` })}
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
        </div>
        </div>

        <div className="mt-10 flex justify-center">
          <Button href={company.hero.primaryHref} size="lg" className="shadow-[0_8px_30px_-10px_var(--color-primary)]">
            {company.primaryAction}
            <Icon name="arrowRight" size={16} />
          </Button>
        </div>
      </Container>
    </section>
  );
}

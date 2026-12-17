import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/icons";
import { company } from "@/content/company";
import { workingHours } from "@/content/contact";

// Final call to action (requirements 5.8, DECISIONS #17). The brand-gradient finale between
// "How we work" and Contact: banner, display heading, supporting line and the "Partner with
// ElevateX" button (which scrolls to the Contact section). CSS-only background with slow orbit
// rings (a nod to the hero globe); everything is visible from the start.
// Text: src/content/company.ts (`company.cta`) and src/content/contact.ts (`workingHours`).
// Styles: the "Final CTA" block in globals.css (fcta- classes).

export function FinalCta() {
  const { cta } = company;

  return (
    <section
      id="get-started"
      aria-labelledby="get-started-heading"
      className="fcta-field relative isolate scroll-mt-[var(--header-height)] overflow-hidden py-24 text-offwhite sm:py-32 lg:py-36"
    >
      <div aria-hidden="true" className="fcta-orbits pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <span className="fcta-orbit fcta-orbit--outer" />
        <span className="fcta-orbit fcta-orbit--inner" />
      </div>

      <Container className="relative">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <p className="fcta-banner">
            <span aria-hidden="true" className="fcta-banner-dot" />
            {cta.banner}
          </p>

          <h2
            id="get-started-heading"
            className="fcta-heading font-display mt-6 text-offwhite"
          >
            {cta.heading}
          </h2>

          <p className="fcta-text mt-5 max-w-2xl text-base leading-7 text-offwhite/85 sm:text-lg sm:leading-8">
            {cta.text}
          </p>

          <div className="mt-10 flex flex-col items-center gap-5">
            <Button href={cta.href} size="lg" className="fcta-button group">
              {cta.button}
              <Icon
                name="arrowRight"
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </Button>

            <p className="flex items-center gap-2 text-sm text-offwhite/75">
              <Icon name="clock" size={16} className="shrink-0 text-cyan-200" />
              {workingHours.replyPromise}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

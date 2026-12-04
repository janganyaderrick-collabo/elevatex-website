import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { company } from "@/content/company";
import { HeroVisual } from "./HeroVisual";
import Image from "next/image";
import poster from "../../../../public/images/hero-ribbon-poster.png";

type HeroProps = {
  /** Slot below the buttons for the social proof row (requirements 5.1 and 5.2, separate task). */
  socialProof?: ReactNode;
};

// Each headline word lights up while its ribbon stroke draws (data-word on the section, set by
// HeroVisual). The default "done" state, also used without JavaScript or 3D, lights "Elevate.".
const wordLit = [
  "group-data-[word=0]/hero:text-transparent",
  "group-data-[word=1]/hero:text-transparent",
  "group-data-[word=2]/hero:text-transparent group-data-[word=done]/hero:text-transparent",
];

/**
 * Hero (requirements 5.1): brand lockup, headline (the page's only h1), supporting sentence,
 * the two actions, and the Living Ribbon X. All text and buttons are server-rendered and usable
 * before the 3D loads.
 */
export function Hero({ socialProof }: HeroProps) {
  const words = company.tagline.split(" ");

  return (
    <section
      id="home"
      aria-labelledby="home-heading"
      data-word="done"
      className="group/hero relative isolate -mt-[var(--header-height)] flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* Static aurora: first paint, and the backdrop while the WebGL canvas loads. */}
      <div aria-hidden="true" className="hero-backdrop absolute inset-0 -z-10" />
      <div className="absolute inset-0 -z-10">
        <HeroVisual />
      </div>

      <Container className="pointer-events-none relative flex flex-1 flex-col pt-[calc(var(--header-height)+1rem)] pb-14 lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-10 lg:pt-[calc(var(--header-height)+2rem)] lg:pb-24">
        {/* Where the ribbon X sits. The WebGL scene reads this box. */}
        <div
          data-ribbon-anchor
          className="relative mx-auto aspect-square w-[min(78vw,44svh)] shrink-0 sm:w-[min(60vw,46svh)] lg:order-2 lg:w-full lg:max-w-[38rem]"
        >
          {/*
            Poster: a pre-rendered frame of the ribbon in its resting pose (scripts/render-hero-poster.mjs).
            Phones and tablets show it at once and the live scene crossfades in over it. It is the only
            visual with reduced motion, without WebGL, or without a hardware GPU. 150% of the anchor box
            (POSTER_SCALE in ribbonScene.ts) so the arc and glow fit.
          */}
          <Image
            src={poster}
            alt=""
            priority
            sizes="(min-width: 1024px) 57rem, 117vw"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[150%] w-[150%] max-w-none -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000 ease-out group-data-[visual=ready]/hero:opacity-0 lg:opacity-0 lg:group-data-[visual=poster]/hero:opacity-100"
          />
        </div>

        <div className="pointer-events-auto relative -mt-4 sm:mt-0 lg:order-1">
          <p className="leading-none">
            <span className="block text-[clamp(3.25rem,13vw,7.5rem)] font-extrabold tracking-[-0.045em] text-offwhite">
              Elevate
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                X
              </span>
            </span>
            <span className="mt-2 block pl-1 text-[0.7rem] font-semibold uppercase tracking-[0.62em] text-offwhite/75 sm:text-xs">
              {company.hero.brandSuffix}
            </span>
          </p>

          <h1
            id="home-heading"
            className="mt-7 text-[clamp(1.85rem,5.2vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.025em] text-offwhite sm:mt-9"
          >
            {words.map((word, i) => (
              <span key={word}>
                <span
                  className={`bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-offwhite transition-colors duration-700 ease-out ${wordLit[i] ?? ""}`}
                >
                  {word}
                </span>
                {i < words.length - 1 ? " " : null}
              </span>
            ))}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-offwhite/80 sm:mt-6 sm:text-lg sm:leading-8">
            {company.positioning}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10 sm:gap-4">
            <Button href={company.hero.primaryHref} size="lg">
              {company.primaryAction}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Button>
            <Button href={company.hero.secondaryHref} variant="secondary" size="lg">
              {company.secondaryAction}
            </Button>
          </div>

          {/* Social proof row goes here (separate task). The space is reserved so layout won't shift. */}
          <div data-slot="social-proof" className="mt-10 min-h-16 sm:mt-12">
            {socialProof}
          </div>
        </div>
      </Container>

      {/* Fade into the next section. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-navy" />
    </section>
  );
}

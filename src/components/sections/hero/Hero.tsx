import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { company } from "@/content/company";
import { HeroVisual } from "./HeroVisual";
import poster from "../../../../public/images/hero-glass-poster.png";

type HeroProps = {
  /** Slot below the actions for the social proof row (requirements 5.1 and 5.2, separate task). */
  socialProof?: ReactNode;
};

const letterStyle = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Hero (requirements 5.1), "Liquid Glass Monolith":
 *   - layer 1: the aurora backdrop (CSS, mirrored in the glass shader)
 *   - layer 2: the giant ELEVATEX wordmark, real text that rises from a line of light on load
 *   - layer 3: the liquid glass (WebGL, HeroVisual) that forms as the X and refracts the wordmark
 *   - layer 4: the headline (the page's only h1), supporting sentence and actions, along the bottom
 * All text and buttons are server-rendered and usable before the 3D loads.
 */
export function Hero({ socialProof }: HeroProps) {
  const word = company.shortName.toUpperCase(); // "ELEVATEX"
  const lead = word.slice(0, -1).split("");
  const mark = word.slice(-1);

  return (
    <section
      id="home"
      aria-labelledby="home-heading"
      data-visual="loading"
      className="group/hero relative isolate flex min-h-[100svh] touch-pan-y flex-col overflow-hidden"
    >
      <div aria-hidden="true" className="hero-backdrop absolute inset-0 -z-10" />

      {/* Layer 3: the glass. Above the wordmark, below the headline and actions. */}
      <div className="absolute inset-0 z-10">
        <HeroVisual />
      </div>

      <Container className="relative flex flex-1 flex-col pt-[calc(var(--header-height)+0.5rem)] pb-10 sm:pb-12 lg:pb-14">
        {/* Layer 2: the wordmark stage. */}
        <div className="relative z-0 flex min-h-[min(78vw,44svh)] flex-1 items-center justify-center lg:min-h-0">
          <div className="relative w-full">
            <p className="hero-wordmark text-center font-extrabold leading-[0.8] tracking-[-0.055em] text-offwhite">
              <span data-refract-text>
                {lead.map((ch, i) => (
                  <span key={i} className="hero-letter" style={letterStyle(i)}>
                    {ch}
                  </span>
                ))}
              </span>
              <span data-refract-text="gradient">
                <span
                  className="hero-letter bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent"
                  style={letterStyle(lead.length)}
                >
                  {mark}
                </span>
              </span>
            </p>
            {/* The line of light the letters rise from. */}
            <span aria-hidden="true" className="hero-horizon pointer-events-none absolute inset-x-[4%] bottom-0 h-px" />
            <p data-refract-text className="hero-fade mt-4 text-right text-[0.65rem] font-semibold uppercase tracking-[0.6em] text-offwhite/75 sm:mt-5 sm:text-xs">
              {company.hero.brandSuffix}
            </p>

            {/* Where the glass sits and how large it is. The WebGL scene reads this box. */}
            <div
              data-glass-anchor
              aria-hidden="true"
              className="pointer-events-none absolute top-[42%] left-1/2 aspect-square w-[min(72vw,42svh)] -translate-x-1/2 -translate-y-1/2 lg:w-[min(44vw,62svh)]"
            >
              {/*
                Poster: a pre-rendered frame of the glass X (scripts/render-hero-poster.mjs), semi-transparent
                so the real wordmark shows through. Phones show it at once and the live glass crossfades in
                over it; it is the only visual with reduced motion, without WebGL or without a hardware GPU.
                150% of the anchor box (POSTER_SCALE in glassScene.ts) so the halo fits.
              */}
              <Image
                src={poster}
                alt=""
                priority
                sizes="(min-width: 1024px) 69vw, 132vw"
                className="absolute top-1/2 left-1/2 h-[150%] w-[150%] max-w-none -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700 ease-out group-data-[visual=ready]/hero:opacity-0 lg:opacity-0 lg:group-data-[visual=poster]/hero:opacity-100"
              />
            </div>
          </div>
        </div>

        {/* Layer 4: headline, sentence and actions along the bottom. */}
        <div className="hero-fade relative z-20 mt-8 grid gap-7 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
          <div>
            <h1
              id="home-heading"
              className="text-[clamp(1.9rem,6vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.03em] text-offwhite"
            >
              {company.tagline.split(" ").map((w, i, all) => (
                <span key={w}>
                  {i === all.length - 1 ? (
                    <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                      {w}
                    </span>
                  ) : (
                    w
                  )}
                  {i < all.length - 1 ? " " : null}
                </span>
              ))}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-offwhite/80 sm:text-lg sm:leading-8">
              {company.positioning}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 lg:justify-end">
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
        </div>

        {/* Social proof row goes here (separate task). The space is reserved so layout won't shift. */}
        <div data-slot="social-proof" className="relative z-20 mt-8 min-h-12">
          {socialProof}
        </div>
      </Container>

      {/* Fade into the next section. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-b from-transparent to-navy" />
    </section>
  );
}

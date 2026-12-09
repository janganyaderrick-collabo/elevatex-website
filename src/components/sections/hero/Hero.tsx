import type { ReactNode } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { company } from "@/content/company";
import { HeroVisual } from "./HeroVisual";
import poster from "../../../../public/images/hero-globe-poster.png";

type HeroProps = {
  /** Optional row below the actions for the social proof (requirements 5.1 and 5.2, separate task). */
  socialProof?: ReactNode;
};

/**
 * Hero (requirements 5.1), "ElevateX globe" on the light studio background (Derrick's template,
 * 2026-12-09):
 *   - background: a faint grid and circuit lines running in from both edges (static SVG)
 *   - the stage: a huge dark globe with the land in white dots, routes from Nairobi and the
 *     "ElevateX Tech" ring circling it (WebGL in HeroVisual), with a light-blue halo and a violet
 *     glow beneath (CSS). A still poster of the same pose shows first, and for visitors without
 *     live 3D or with reduced motion.
 *   - below, centred: the headline (the page's only h1) with "Elevate." on its own line in the
 *     brand gradient, the supporting sentence, and the two actions side by side
 * All text and buttons are server-rendered and usable before the 3D loads.
 */
export function Hero({ socialProof }: HeroProps) {
  const words = company.tagline.split(" ");
  const lead = words.slice(0, -1).join(" ");
  const last = words[words.length - 1];

  return (
    <section
      id="home"
      aria-labelledby="home-heading"
      data-visual="loading"
      className="group/hero relative isolate overflow-hidden pb-16 text-navy sm:pb-20"
    >
      {/* The background: light, grid and circuit lines. */}
      <div aria-hidden="true" className="hero-studio pointer-events-none absolute inset-0 -z-10">
        <HeroCircuits />
      </div>

      {/* The stage: the globe and its ring. Sized and laid out in globals.css (.hero-stage). */}
      <div className="hero-stage relative mt-[var(--header-height)]">
        <div aria-hidden="true" className="hero-floor-glow pointer-events-none absolute" />
        <div aria-hidden="true" className="hero-halo pointer-events-none absolute" />
        {/*
          Poster: a still frame of the scene (scripts/render-hero-poster.mjs), positioned with the
          same geometry as the live scene (heroLayout in globeScene.ts), so the live globe takes
          over from it without a jump.
        */}
        <Image
          src={poster}
          alt=""
          priority
          sizes="(min-width: 1024px) 70vw, 120vw"
          className="hero-poster pointer-events-none absolute max-w-none group-data-[visual=ready]/hero:opacity-0"
        />
        <HeroVisual />
      </div>

      <div className="relative z-10 px-5 text-center sm:px-6">
        <h1
          id="home-heading"
          className="font-display text-[clamp(1.85rem,6.6vw,5.75rem)] leading-[1.04] font-extrabold tracking-[-0.035em]"
        >
          {lead}{" "}
          <span className="block bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text pb-[0.06em] text-transparent">{last}</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-navy/70 sm:text-xl">{company.positioning}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Button href={company.hero.primaryHref} size="lg" className="hero-primary">
            {company.primaryAction}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Button>
          <Button href={company.hero.secondaryHref} variant="secondary" size="lg" className="hero-secondary">
            {company.secondaryAction}
          </Button>
        </div>
      </div>

      {socialProof ? <div className="relative z-10 px-5 pt-10 sm:px-12">{socialProof}</div> : null}
    </section>
  );
}

/**
 * The background's circuit lines: indigo and cyan traces with round nodes, running in from both
 * edges at the height of the globe and again behind the text. Static, so they never repaint.
 */
function HeroCircuits() {
  const indigo = "hero-trace hero-trace--indigo";
  const cyan = "hero-trace hero-trace--cyan";
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-full w-full"
      viewBox="0 0 1440 1180"
      preserveAspectRatio="xMidYMin slice"
      fill="none"
    >
      {/* At the globe's height */}
      <path className={indigo} d="M0 470 L150 392 H430" />
      <circle className={indigo} cx="436" cy="392" r="6" />
      <path className={indigo} d="M1440 470 L1330 400 H1082" />
      <circle className={indigo} cx="1076" cy="400" r="6" />
      <path className={cyan} d="M0 560 H90 L150 610 H330" />
      <path className={cyan} d="M1440 590 H1310 L1250 640 H1110" />
      <circle className={cyan} cx="1104" cy="640" r="4.5" />
      {/* Behind the headline and the sentence */}
      <path className={indigo} d="M0 880 L92 846 H290 L360 902 H560" />
      <circle className={indigo} cx="566" cy="902" r="5" />
      <path className={indigo} d="M1440 840 H1300 L1220 880 H980" />
      <circle className={indigo} cx="974" cy="880" r="5" />
      <path className={cyan} d="M0 1010 H150 L230 962 H560" />
      <path className={cyan} d="M1440 1010 H1270 L1190 960 H880" />
    </svg>
  );
}

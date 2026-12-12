import type { ReactNode } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { company, heroCopy } from "@/content/company";
import { HeroVisual } from "./HeroVisual";
import { TrustedBy } from "./TrustedBy";
import poster from "../../../../public/images/hero-globe-poster.png";

type HeroProps = {
  /** Optional row below the actions for the social proof (requirements 5.1 and 5.2, separate task). */
  socialProof?: ReactNode;
};

/**
 * Hero (requirements 5.1): a dark, cinematic studio with the "Elevate X" metallic globe
 * (restyled 2026-12-11 from Derrick's light globe template).
 *   - background: deep navy gradient with a neon horizon line and a reflective floor (CSS only)
 *   - left (above the globe on phones and tablets): the headline "ElevateX" (the page's only h1,
 *     the X in a purple-to-cyan gradient), the sub-headline "Innovate. Build. Elevate.", the
 *     supporting sentence and the two actions side by side
 *   - right: the stage with the rotating globe, its neon orbit rings and axis (WebGL in
 *     HeroVisual), a glow and a reflection on the floor (CSS). A still poster of the same pose
 *     shows first, and for visitors without live 3D or with reduced motion.
 *   - bottom: the "Trusted by Global Innovators" strip (TrustedBy.tsx, removable in trustedBy.ts)
 * All text and buttons are server-rendered and usable before the 3D loads.
 */
export function Hero({ socialProof }: HeroProps) {
  const { headline, subheadline } = company.hero;

  return (
    <section
      id="home"
      aria-labelledby="home-heading"
      data-visual="loading"
      className="group/hero relative isolate overflow-hidden bg-hero-navy pt-[var(--header-height)] pb-10 text-offwhite sm:pb-14"
    >
      {/* The background: navy gradient and a faint grid. */}
      <div aria-hidden="true" className="hero-studio pointer-events-none absolute inset-0 -z-10" />

      {/* The room: text left, stage right. The horizon line sits at the bottom of this block. */}
      <div className="relative">
        <Container className="grid items-center gap-2 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-6">
          <div className="relative z-10 pt-6 text-center lg:pt-0 lg:text-left">
            <h1
              id="home-heading"
              className="font-display text-[clamp(2.25rem,12.5vw,4.25rem)] leading-[1.02] font-extrabold tracking-[-0.035em] whitespace-nowrap text-white sm:text-[clamp(3.5rem,10.5vw,6rem)] lg:text-[clamp(3rem,4.9vw,4.75rem)]"
            >
              {headline.plain}
              <span className="hero-x">{headline.accent}</span>
            </h1>
            <p className="mt-4 font-display text-[clamp(1.2rem,5.4vw,1.75rem)] leading-tight font-bold tracking-[-0.01em] text-white sm:mt-5 lg:text-[clamp(1.4rem,2.3vw,2rem)]">
              {subheadline.plain} <span className="hero-accent">{subheadline.accent}</span>
            </p>
            <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-white/70 sm:text-lg lg:mx-0 lg:max-w-lg">
              {company.positioning}
            </p>

            <div className="mt-8 flex flex-nowrap items-center justify-center gap-2.5 sm:gap-4 lg:justify-start">
              <Button href={company.hero.primaryHref} size="lg" className="hero-primary hero-cta">
                {company.primaryAction}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Button>
              <Button href={company.hero.secondaryHref} variant="secondary" size="lg" className="hero-secondary hero-cta">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                  <path d="M2.5 1.2v9.6L10.6 6z" />
                </svg>
                {company.secondaryAction}
              </Button>
            </div>
            {socialProof ? <div className="relative z-10 pt-10">{socialProof}</div> : null}
          </div>

          {/* The stage: the globe, rings and axis. Sized and laid out in globals.css (.hero-stage). */}
          <div className="hero-stage relative lg:-mr-8">
            <div aria-hidden="true" className="hero-floor-glow pointer-events-none absolute" />
            <div aria-hidden="true" className="hero-reflection pointer-events-none absolute" />
            <div aria-hidden="true" className="hero-halo pointer-events-none absolute" />
            {/*
              Poster: a still frame of the scene (scripts/render-hero-poster.mjs), positioned with the
              same geometry as the live scene (heroLayout in globeScene.ts), so the live globe takes
              over from it without a jump.
            */}
            <Image
              src={poster}
              alt={heroCopy.objectLabel}
              priority
              sizes="(min-width: 1024px) 50vw, 120vw"
              className="hero-poster pointer-events-none absolute max-w-none group-data-[visual=ready]/hero:opacity-0"
            />
            <HeroVisual />
          </div>
        </Container>
        <div aria-hidden="true" className="hero-horizon pointer-events-none absolute inset-x-0 bottom-0" />
      </div>

      <TrustedBy />
      {/* A fine neon line where the hero meets the Services field. */}
      <div aria-hidden="true" className="hero-seam pointer-events-none absolute inset-x-0 bottom-0" />
    </section>
  );
}

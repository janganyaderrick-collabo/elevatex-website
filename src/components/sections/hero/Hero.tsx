import type { ReactNode } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { company } from "@/content/company";
import { HeroVisual } from "./HeroVisual";
import poster from "../../../../public/images/hero-cube-poster.png";

type HeroProps = {
  /** Optional row below the actions for the social proof (requirements 5.1 and 5.2, separate task). */
  socialProof?: ReactNode;
};

/**
 * Hero (requirements 5.1), "Obsidian Core" on the Studio background:
 *   - the stage: a large black cube, centred, turning on one axis, with "ELEVATE" in solid 3D
 *     letters standing on top of its X face (together they read ElevateX), hovering over a brand
 *     floor (blueprint grid, brand glow, circuit traces with pulses). WebGL in HeroVisual; a
 *     still poster of the same pose shows first and for visitors without live 3D.
 *   - below the cube, centred: the headline (the page's only h1) and the supporting sentence
 *   - the two actions at the left and right edges of the screen
 * All text and buttons are server-rendered and usable before the 3D loads.
 */
export function Hero({ socialProof }: HeroProps) {
  const words = company.tagline.split(" ");

  return (
    <section
      id="home"
      aria-labelledby="home-heading"
      data-visual="loading"
      className="group/hero hero-studio relative isolate flex h-[100svh] min-h-[38rem] flex-col overflow-hidden text-navy"
    >
      {/* The stage: everything between the header and the headline. */}
      <div className="hero-stage relative mt-[calc(var(--header-height)-0.75rem)] min-h-0 flex-1">
        {/*
          Poster: a still frame of the scene (scripts/render-hero-poster.mjs), positioned with the
          same geometry as the live scene (see .hero-poster in globals.css), so the live cube takes
          over from it without a jump. The only visual with reduced motion or without a hardware GPU.
        */}
        <Image
          src={poster}
          alt=""
          priority
          sizes="(min-width: 1024px) 70vw, 130vw"
          className="hero-poster pointer-events-none absolute max-w-none transition-opacity duration-700 ease-out group-data-[visual=ready]/hero:opacity-0"
        />
        <HeroVisual />
      </div>

      <div className="relative z-10 px-6 text-center">
        <h1
          id="home-heading"
          className="font-display text-[clamp(1.45rem,3.4vw,2.6rem)] leading-[1.1] font-extrabold tracking-[-0.03em]"
        >
          {words.map((w, i) => (
            <span key={w}>
              {i === words.length - 1 ? (
                <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">{w}</span>
              ) : (
                w
              )}
              {i < words.length - 1 ? " " : null}
            </span>
          ))}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-navy/70 sm:text-lg">{company.positioning}</p>
      </div>

      {/* The actions at the two edges of the screen. */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-5 pt-5 pb-6 sm:px-12 sm:pb-8">
        <Button href={company.hero.primaryHref} size="lg" className="max-sm:px-5 max-sm:py-3 max-sm:text-sm">
          {company.primaryAction}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Button>
        <Button href={company.hero.secondaryHref} variant="secondary" size="lg" className="hero-secondary max-sm:px-5 max-sm:py-3 max-sm:text-sm">
          {company.secondaryAction}
        </Button>
      </div>

      {socialProof ? <div className="relative z-10 px-5 pb-6 sm:px-12">{socialProof}</div> : null}
    </section>
  );
}

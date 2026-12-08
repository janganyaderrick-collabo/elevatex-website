"use client";

import { useEffect, useRef } from "react";

/**
 * Plays a one-time entrance for the section it sits in, by setting data-reveal on that section:
 *   (no attribute)  content fully visible; the server-rendered default, so nothing waits for JavaScript
 *   "armed"         hidden, ready to play (set only while the section is still below the screen)
 *   "shown"         visible; CSS transitions play the entrance
 * With reduced motion, or when the section is already on or above the screen (for example a
 * shared /#how-we-work link), it goes straight to "shown" with no entrance, so content is never
 * delayed. The CSS decides what moves (see the "How we work" block in globals.css).
 *
 * With `each` (a CSS selector), every matching element inside the section gets its own
 * data-reveal instead and plays when it scrolls into view (used by tall sections such as About).
 */
export function RevealOnView({ threshold = 0.15, each }: { threshold?: number; each?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const section = ref.current?.closest("section");
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (each) {
      const items = Array.from(section.querySelectorAll<HTMLElement>(each));
      const pending = items.filter((el) => {
        const below = el.getBoundingClientRect().top >= window.innerHeight * 0.9;
        el.dataset.reveal = !reduced && below ? "armed" : "shown";
        return !reduced && below;
      });
      if (pending.length === 0) return;
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            (entry.target as HTMLElement).dataset.reveal = "shown";
            io.unobserve(entry.target);
          }
        },
        { threshold, rootMargin: "0px 0px -8% 0px" },
      );
      pending.forEach((el) => io.observe(el));
      return () => io.disconnect();
    }
    const show = () => {
      section.dataset.reveal = "shown";
    };
    if (reduced || section.getBoundingClientRect().top < window.innerHeight * 0.85) {
      show();
      return;
    }
    section.dataset.reveal = "armed";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          show();
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(section.querySelector("[data-reveal-trigger]") ?? section);
    return () => io.disconnect();
  }, [threshold, each]);
  return <span ref={ref} hidden />;
}

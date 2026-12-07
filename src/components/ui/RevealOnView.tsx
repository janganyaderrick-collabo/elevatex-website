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
 */
export function RevealOnView({ threshold = 0.15 }: { threshold?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const section = ref.current?.closest("section");
    if (!section) return;
    const show = () => {
      section.dataset.reveal = "shown";
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  }, [threshold]);
  return <span ref={ref} hidden />;
}

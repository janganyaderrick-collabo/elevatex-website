"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A service tile that knows when it is on screen. It sets:
 *   data-seen  once, the first time it scrolls into view (plays the entrance)
 *   data-play  while it is on screen (its visual animates only then, so off-screen tiles cost nothing)
 */
export function InViewTile({ className, labelledBy, children }: { className: string; labelledBy: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.seen = "";
          el.dataset.play = "";
        } else {
          delete el.dataset.play;
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <article ref={ref} aria-labelledby={labelledBy} className={className}>
      {children}
    </article>
  );
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A box holding a service visual. It is always visible (no entrance: content never waits for the
 * scroll). It sets data-play while it is on screen or about to be, and the visual's CSS animations
 * run only then, so off-screen visuals cost nothing while the page scrolls.
 */
export function InViewTile({
  as: Tag = "article",
  className,
  labelledBy,
  children,
}: {
  as?: "article" | "div";
  className: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.dataset.play = "";
        else delete el.dataset.play;
      },
      // Start a little before the tile arrives, so it is already moving when it comes into view.
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref as never} aria-labelledby={labelledBy} className={className}>
      {children}
    </Tag>
  );
}

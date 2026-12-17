"use client";

import { useEffect, useRef } from "react";

/**
 * 3D motion for "How we work", ported from Derrick's reference (2026-12-17).
 * Renders nothing visible; it drives the section it sits in:
 *   - The rigs ([data-hww-rig], steps and What to expect) tilts toward the pointer (ry = x offset x 14deg, rx = -y offset x 9deg),
 *     easing 8% per frame. With the pointer away it sways: ry = sin(t/2600) x 5deg, rx = cos(t/3300) x 3deg.
 *   - Each card (.hww-card) tilts under the pointer (--cy, --cx) with a moving glare (--gx, --gy, --go).
 *   - Touch screens and screens below 768px: no pointer or card tilt, sway at half strength.
 *   - Off-screen or hidden tab: the frame loop stops and the CSS animations pause (data-hww-paused).
 *   - Reduced motion: nothing runs; CSS shows the section flat.
 */
export function HowWeWorkMotion() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = ref.current?.closest("section");
    // Two rigs (the steps, and "What to expect") share one tilt.
    const rigs = Array.from(section?.querySelectorAll<HTMLElement>("[data-hww-rig]") ?? []);
    if (!section || rigs.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fine = window.matchMedia("(pointer: fine)").matches;
    const wide = window.matchMedia("(min-width: 768px)");
    const cards = Array.from(section.querySelectorAll<HTMLElement>(".hww-card"));

    let vis = false;
    let idle = true;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;

    const running = () => vis && !document.hidden;
    const sync = () => {
      if (running()) {
        delete section.dataset.hwwPaused;
        if (!raf) raf = requestAnimationFrame(loop);
      } else {
        section.dataset.hwwPaused = "";
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const loop = (t: number) => {
      raf = 0;
      if (!running()) return;
      if (idle) {
        const k = wide.matches ? 1 : 0.5;
        ty = Math.sin(t / 2600) * 5 * k;
        tx = Math.cos(t / 3300) * 3 * k;
      }
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      for (const rig of rigs) {
        rig.style.setProperty("--rx", `${cx.toFixed(2)}deg`);
        rig.style.setProperty("--ry", `${cy.toFixed(2)}deg`);
      }
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([entry]) => {
      vis = entry.isIntersecting;
      sync();
    });
    io.observe(section);
    document.addEventListener("visibilitychange", sync);

    // Pointer tilt: fine pointers (mouse, trackpad) on screens 768px and wider only.
    const onMove = (e: PointerEvent) => {
      if (!wide.matches) {
        idle = true;
        return;
      }
      const r = section.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      ty = nx * 14;
      tx = -ny * 9;
      idle = false;
    };
    const onLeave = () => {
      idle = true;
    };
    const onCardMove = (e: PointerEvent) => {
      if (!wide.matches) return;
      const card = e.currentTarget as HTMLElement;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--cy", `${(px - 0.5) * 16}deg`);
      card.style.setProperty("--cx", `${-(py - 0.5) * 12}deg`);
      card.style.setProperty("--gx", `${px * 100}%`);
      card.style.setProperty("--gy", `${py * 100}%`);
      card.style.setProperty("--go", "1");
    };
    const onCardLeave = (e: PointerEvent) => {
      const card = e.currentTarget as HTMLElement;
      card.style.setProperty("--cy", "0deg");
      card.style.setProperty("--cx", "0deg");
      card.style.setProperty("--go", "0");
    };

    if (fine) {
      section.addEventListener("pointermove", onMove, { passive: true });
      section.addEventListener("pointerleave", onLeave);
      for (const c of cards) {
        c.addEventListener("pointermove", onCardMove, { passive: true });
        c.addEventListener("pointerleave", onCardLeave);
      }
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      for (const c of cards) {
        c.removeEventListener("pointermove", onCardMove);
        c.removeEventListener("pointerleave", onCardLeave);
      }
      delete section.dataset.hwwPaused;
      for (const rig of rigs) {
        rig.style.removeProperty("--rx");
        rig.style.removeProperty("--ry");
      }
    };
  }, []);

  return <span ref={ref} hidden />;
}

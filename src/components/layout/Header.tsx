"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { company } from "@/content/company";
import { getInTouch, homeSections, menuItems, visibleSections } from "@/content/navigation";
import poster from "../../../public/images/hero-ribbon-poster.png";
import { Wordmark } from "./Wordmark";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";

/** Map any on-screen section id to the menu item that should be highlighted (or null). */
function menuIdFor(sectionId: string): string | null {
  const section = homeSections.find((s) => s.id === sectionId);
  if (!section) return null;
  if (section.inMenu) return section.id;
  return section.highlightAs ?? null;
}

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Header offset in px (the --header-height token); where menu clicks land. */
function headerOffset(): number {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--header-height").trim();
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return v.endsWith("rem") ? parseFloat(v) * rem : parseFloat(v) || 72;
}

type Indicator = { x: number; width: number; visible: boolean; animate: boolean };

/**
 * Floating glass capsule header (one-page site, DECISIONS #15).
 *  - Tightens and gains more glass once the page scrolls; hides on scroll down, returns on scroll up.
 *  - A gradient pill glides between menu items to show the section on screen.
 *  - A thin brand-gradient line fills as the page is read.
 *  - Phones and tablets: a full-screen menu with large links that appear one after another.
 * Menu links are plain /#id anchors, so smooth scrolling (CSS) and URL hash updates are native.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [indicator, setIndicator] = useState<Indicator>({
    x: 0,
    width: 0,
    visible: false,
    animate: false,
  });

  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef(new Map<string, HTMLAnchorElement>());
  const overlayRef = useRef<HTMLDivElement>(null);
  // While a menu click is scrolling the page, keep the header visible and the target highlighted.
  const lockRef = useRef<{ until: number; target: string | null }>({ until: 0, target: null });
  const focusWithinRef = useRef(false);

  const lockForScroll = useCallback((target: string | null) => {
    lockRef.current = { until: performance.now() + 1400, target };
    setHidden(false);
    if (target) setActiveId(menuIdFor(target));
  }, []);

  // One scroll handler: glass state, hide/show, progress line, active section.
  useEffect(() => {
    const elements = visibleSections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    let frame = 0;
    let lastY = window.scrollY;
    // The first reading (for example a shared /#services link) is not a scroll direction.
    let first = true;
    // A shared link such as /#services scrolls on load: keep the header visible during it.
    if (window.location.hash) lockRef.current = { until: performance.now() + 1500, target: null };
    let offset = headerOffset();

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }
      setScrolled(y > 12);

      const locked = performance.now() < lockRef.current.until;
      if (first || locked) lastY = y;
      first = false;
      const dy = y - lastY;
      if (y < 120 || locked || focusWithinRef.current) setHidden(false);
      else if (dy > 6) setHidden(true);
      else if (dy < -6) setHidden(false);
      if (Math.abs(dy) > 6 || y < 120) lastY = y;

      if (locked && lockRef.current.target) return;
      // Current section: the last one whose top has reached the header line.
      const line = offset + 8;
      let current = elements[0];
      for (const el of elements) if (el.getBoundingClientRect().top <= line) current = el;
      // At the very bottom the last section counts as current, even if it is short.
      if (max > 0 && y >= max - 2) current = elements[elements.length - 1];
      setActiveId(current ? menuIdFor(current.id) : null);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      offset = headerOffset();
      onScroll();
    };
    // Back/forward between sections, or a hash change: show the header at the new position.
    const onHashChange = () => {
      lockRef.current = { until: performance.now() + 1400, target: null };
      lastY = window.scrollY;
      setHidden(false);
    };
    const onScrollEnd = () => {
      // A menu-click scroll (instant with reduced motion) must not count as scrolling down.
      if (lockRef.current.until) lastY = window.scrollY;
      lockRef.current.until = 0;
      lockRef.current.target = null;
      onScroll();
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onHashChange);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onHashChange);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scrollend", onScrollEnd);
    };
  }, []);

  // Keep the header visible while keyboard focus is inside it.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const onIn = () => {
      focusWithinRef.current = true;
      setHidden(false);
    };
    const onOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) focusWithinRef.current = false;
    };
    el.addEventListener("focusin", onIn);
    el.addEventListener("focusout", onOut);
    return () => {
      el.removeEventListener("focusin", onIn);
      el.removeEventListener("focusout", onOut);
    };
  }, []);

  // Gliding indicator: measure the active link and move one pill to it.
  const measure = useCallback(
    (animate: boolean) => {
      const link = activeId ? linkRefs.current.get(activeId) : undefined;
      if (!link || !navRef.current) {
        setIndicator((p) => ({ ...p, visible: false, animate }));
        return;
      }
      setIndicator({ x: link.offsetLeft, width: link.offsetWidth, visible: true, animate });
    },
    [activeId],
  );
  const measuredOnce = useRef(false);
  useLayoutEffect(() => {
    measure(measuredOnce.current);
    measuredOnce.current = true;
  }, [measure]);
  useEffect(() => {
    const onResize = () => measure(false);
    window.addEventListener("resize", onResize);
    // Re-measure once the web font has loaded (link widths change).
    document.fonts?.ready.then(() => measure(false)).catch(() => {});
    return () => window.removeEventListener("resize", onResize);
  }, [measure]);

  // Magnetic hover: the link label leans a few pixels towards the pointer.
  const onMagnetMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const label = el.firstElementChild as HTMLElement | null;
    if (label) label.style.transform = `translate(${dx * 4}px, ${dy * 3}px)`;
  };
  const onMagnetLeave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const label = e.currentTarget.firstElementChild as HTMLElement | null;
    if (label) label.style.transform = "";
  };

  // Mobile menu: lock page scroll, focus the first link, Escape closes, Tab stays inside.
  const closeMenu = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const first = overlayRef.current?.querySelector<HTMLElement>("a");
    const focusTimer = window.setTimeout(() => first?.focus({ preventScroll: true }), 50);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      if (e.key !== "Tab") return;
      const items = [
        toggleRef.current,
        ...Array.from(overlayRef.current?.querySelectorAll<HTMLElement>("a") ?? []),
      ].filter((n): n is HTMLElement => !!n);
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstItem) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && setOpen(false);
    document.addEventListener("keydown", onKeyDown);
    mq.addEventListener("change", onMq);
    return () => {
      window.clearTimeout(focusTimer);
      root.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      mq.removeEventListener("change", onMq);
    };
  }, [open, closeMenu]);

  /** Mobile link tap: close the menu first, then scroll to the section and update the URL. */
  const onOverlayLink = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setOpen(false);
    lockForScroll(id);
    // Wait one frame so page scrolling is unlocked before scrolling.
    requestAnimationFrame(() => {
      document.documentElement.style.overflow = "";
      const target = document.getElementById(id);
      target?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
      if (location.hash !== `#${id}`) history.pushState(null, "", `/#${id}`);
      toggleRef.current?.focus({ preventScroll: true });
    });
  };

  const showGlass = scrolled || open;

  return (
    // The header itself has no transform, so the fixed full-screen menu inside it stays
    // positioned against the viewport. Only the capsule wrapper slides away on scroll.
    <header ref={headerRef} className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div
        className={`pt-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:pt-4 ${
          hidden && !open ? "-translate-y-[130%]" : "translate-y-0"
        }`}
      >
        <div
          className={`nav-capsule pointer-events-auto relative mx-auto flex items-center justify-between gap-4 rounded-full transition-[max-width,height,padding,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            showGlass
              ? "nav-capsule--glass h-14 max-w-[min(60rem,calc(100%-1.5rem))] pr-2 pl-5"
              : "h-16 max-w-[min(72rem,calc(100%-1.5rem))] pr-2.5 pl-6"
          }`}
        >
          {/* Plain anchor on purpose: native smooth scroll to the top and hash update (DECISIONS #15). */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/#home"
            aria-label={`${company.name}, back to top`}
            className={`relative z-10 rounded-md ${focusRing}`}
            onClick={() => {
              lockForScroll("home");
              setOpen(false);
            }}
          >
            <Wordmark shimmer />
          </a>

          <nav aria-label="Main" className="hidden lg:block">
            <div ref={navRef} className="relative flex items-center">
              {/* Gliding active indicator. */}
              <span
                aria-hidden="true"
                className={`nav-indicator pointer-events-none absolute top-1/2 left-0 h-9 rounded-full ${
                  indicator.animate
                    ? "transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    : ""
                } ${indicator.visible ? "opacity-100" : "opacity-0"}`}
                style={{ width: indicator.width, transform: `translate(${indicator.x}px, -50%)` }}
              />
              {menuItems.map((item) => (
                <a
                  key={item.id}
                  ref={(el) => {
                    if (el) linkRefs.current.set(item.id, el);
                    else linkRefs.current.delete(item.id);
                  }}
                  href={`/#${item.id}`}
                  aria-current={activeId === item.id ? "location" : undefined}
                  onClick={() => lockForScroll(item.id)}
                  onPointerMove={onMagnetMove}
                  onPointerLeave={onMagnetLeave}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 ${focusRing} ${
                    activeId === item.id ? "text-offwhite" : "text-offwhite/75 hover:text-offwhite"
                  }`}
                >
                  <span className="inline-block transition-transform duration-200 ease-out">
                    {item.label}
                  </span>
                </a>
              ))}
            </div>
          </nav>

          <div className="relative z-10 flex items-center gap-2">
            <a
              href={`/#${getInTouch.sectionId}`}
              onClick={() => lockForScroll(getInTouch.sectionId)}
              className={`cta-living group hidden rounded-full sm:inline-flex ${focusRing}`}
            >
              <span aria-hidden="true" className="cta-living__ring" />
              <span className="cta-living__fill relative inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-sm font-semibold text-offwhite">
                {getInTouch.label}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </a>

            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
              className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-offwhite/15 bg-offwhite/[0.04] text-offwhite transition-colors hover:border-secondary/70 lg:hidden ${focusRing}`}
            >
              <span aria-hidden="true" className="relative block h-3.5 w-5">
                <span
                  className={`absolute left-0 h-0.5 w-5 rounded-full bg-current transition-transform duration-300 ease-out ${
                    open ? "top-1.5 rotate-45" : "top-0.5"
                  }`}
                />
                <span
                  className={`absolute left-0 h-0.5 rounded-full bg-current transition-[transform,width] duration-300 ease-out ${
                    open ? "top-1.5 w-5 -rotate-45" : "top-2.5 w-3.5"
                  }`}
                />
              </span>
            </button>
          </div>

          {/* Fine gradient highlight along the top edge. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-secondary/70 to-transparent"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px right-1/2 left-14 h-px bg-gradient-to-r from-transparent to-accent/60"
        />
        {/* Reading progress. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 bottom-0 h-px overflow-hidden rounded-full"
          >
            <span
              ref={progressRef}
              className="block h-full w-full origin-left scale-x-0 bg-gradient-to-r from-primary via-secondary to-accent"
            />
          </span>
        </div>
      </div>

      {/* Full-screen menu for phones and tablets. Stays mounted so it can animate out. */}
      <div
        id="mobile-menu"
        ref={overlayRef}
        inert={!open}
        className={`nav-overlay fixed inset-0 -z-10 overflow-y-auto transition-[opacity,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          open ? "pointer-events-auto visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image
            src={poster}
            alt=""
            sizes="120vw"
            className={`absolute top-1/2 left-1/2 w-[min(120vw,52rem)] max-w-none -translate-x-[30%] -translate-y-[40%] transition-[opacity,transform] duration-1000 ease-out ${
              open ? "rotate-[-8deg] opacity-40" : "rotate-0 opacity-0"
            }`}
          />
        </div>
        <nav
          aria-label="Mobile"
          className="relative flex min-h-full flex-col justify-between px-7 pt-28 pb-10 sm:px-12"
        >
          <ul className="flex flex-col gap-1">
            {menuItems.map((item, i) => (
              <li
                key={item.id}
                className={`transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                }`}
                style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
              >
                <a
                  href={`/#${item.id}`}
                  aria-current={activeId === item.id ? "location" : undefined}
                  onClick={(e) => onOverlayLink(e, item.id)}
                  className={`group flex items-baseline gap-4 rounded-xl py-2.5 text-[clamp(2rem,9vw,3.25rem)] leading-tight font-bold tracking-[-0.03em] transition-colors ${focusRing} ${
                    activeId === item.id ? "text-offwhite" : "text-offwhite/75 hover:text-offwhite"
                  }`}
                >
                  <span className="w-7 text-xs font-semibold tracking-[0.2em] text-offwhite/75 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={
                      activeId === item.id
                        ? "bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent"
                        : ""
                    }
                  >
                    {item.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div
            className={`mt-10 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
            style={{ transitionDelay: open ? `${120 + menuItems.length * 60}ms` : "0ms" }}
          >
            <a
              href={`/#${getInTouch.sectionId}`}
              onClick={(e) => onOverlayLink(e, getInTouch.sectionId)}
              className={`cta-living group inline-flex w-full rounded-full sm:w-auto ${focusRing}`}
            >
              <span aria-hidden="true" className="cta-living__ring" />
              <span className="cta-living__fill relative inline-flex h-14 w-full items-center justify-center gap-2 rounded-full px-8 text-base font-semibold text-offwhite">
                {getInTouch.label}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </a>
            <p className="mt-6 text-sm text-offwhite/75">{company.tagline}</p>
          </div>
        </nav>
      </div>
    </header>
  );
}

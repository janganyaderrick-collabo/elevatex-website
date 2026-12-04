"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { company } from "@/content/company";
import { getInTouch, homeSections, menuItems, visibleSections } from "@/content/navigation";
import { Wordmark } from "./Wordmark";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary";

/** Map any on-screen section id to the menu item that should be highlighted (or null). */
function menuIdFor(sectionId: string): string | null {
  const section = homeSections.find((s) => s.id === sectionId);
  if (!section) return null;
  if (section.inMenu) return section.id;
  return section.highlightAs ?? null;
}

/**
 * Sticky header: wordmark (scrolls to top), menu with active-section highlight,
 * "Get in Touch" button, and an accessible mobile menu.
 * Menu links are plain in-page anchors, so the browser handles smooth scrolling and the URL hash.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const closeMenu = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // On scroll: blur background once scrolled, and highlight the menu item for the current section.
  // The current section is the last one whose top has reached the bottom of the sticky header,
  // which is exactly where menu clicks land. Works for short and tall sections on any screen size
  // (a narrow IntersectionObserver band skipped short sections).
  useEffect(() => {
    const elements = visibleSections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
      const headerBottom = headerRef.current?.getBoundingClientRect().bottom ?? 0;
      const line = headerBottom + 8;
      let current = elements[0];
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= line) current = el;
      }
      setActiveId(current ? menuIdFor(current.id) : null);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Escape closes the mobile menu and returns focus to the menu button.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu(true);
    };
    const onResize = () => {
      if (window.matchMedia("(min-width: 768px)").matches) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open, closeMenu]);

  // Close when keyboard focus or a click leaves the header while the menu is open.
  const onBlurCapture = (event: React.FocusEvent<HTMLElement>) => {
    if (open && !event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setOpen(false);
    }
  };

  const linkClass = (id: string) =>
    `relative py-2 text-sm font-medium transition-colors duration-200 ${focusRing} ${
      activeId === id
        ? "text-offwhite after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-gradient-to-r after:from-primary after:via-secondary after:to-accent"
        : "text-offwhite/75 hover:text-offwhite"
    }`;

  return (
    <header
      ref={headerRef}
      onBlurCapture={onBlurCapture}
      className={`sticky top-0 z-50 h-[var(--header-height)] border-b transition-colors duration-200 ${
        scrolled || open
          ? "border-offwhite/10 bg-navy/75 backdrop-blur-lg"
          : "border-transparent bg-transparent"
      }`}
    >
      <Container className="flex h-full items-center justify-between gap-6">
        {/* Plain anchor on purpose: the browser's native smooth scroll and hash update apply (DECISIONS #15). */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/#home"
          aria-label={`${company.name}, back to top`}
          className={`rounded-md ${focusRing}`}
          onClick={() => setOpen(false)}
        >
          <Wordmark />
        </a>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {menuItems.map((item) => (
            <a
              key={item.id}
              href={`/#${item.id}`}
              aria-current={activeId === item.id ? "location" : undefined}
              className={linkClass(item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Button href={`/#${getInTouch.sectionId}`} size="md" className="hidden sm:inline-flex">
            {getInTouch.label}
          </Button>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-offwhite/20 text-offwhite transition-colors hover:border-secondary md:hidden ${focusRing}`}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              {open ? (
                <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </Container>

      {open ? (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full border-b border-offwhite/10 bg-navy/95 backdrop-blur-lg md:hidden"
        >
          <Container>
            <nav aria-label="Mobile">
              <ul className="flex flex-col py-3">
                {menuItems.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`/#${item.id}`}
                      aria-current={activeId === item.id ? "location" : undefined}
                      onClick={() => setOpen(false)}
                      className={`block rounded-lg px-3 py-3 text-base font-medium transition-colors ${focusRing} ${
                        activeId === item.id
                          ? "bg-offwhite/5 text-offwhite"
                          : "text-offwhite/75 hover:text-offwhite"
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li className="px-3 pt-3 pb-2">
                  <Button
                    href={`/#${getInTouch.sectionId}`}
                    size="lg"
                    className="w-full"
                    onClick={() => setOpen(false)}
                  >
                    {getInTouch.label}
                  </Button>
                </li>
              </ul>
            </nav>
          </Container>
        </div>
      ) : null}
    </header>
  );
}

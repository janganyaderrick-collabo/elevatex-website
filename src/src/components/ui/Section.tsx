import type { ReactNode } from "react";
import { Container } from "./Container";

type SectionProps = {
  /** Anchor id. Menu links point to `/#<id>`. Must match src/content/navigation.ts. */
  id: string;
  /** Id of the heading inside, so screen readers announce the section name. */
  labelledBy?: string;
  /** "subtle" gives a slightly lighter band to separate neighbouring sections. */
  tone?: "default" | "subtle";
  className?: string;
  children?: ReactNode;
};

/**
 * One homepage section: consistent vertical spacing, an anchor id, and a scroll offset so
 * the heading lands just below the sticky header.
 */
export function Section({ id, labelledBy, tone = "default", className = "", children }: SectionProps) {
  const toneClass = tone === "subtle" ? "bg-surface" : "";
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`scroll-mt-[var(--header-height)] py-20 sm:py-28 ${toneClass} ${className}`}
    >
      <Container>{children}</Container>
    </section>
  );
}

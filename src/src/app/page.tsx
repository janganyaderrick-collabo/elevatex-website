import { About } from "@/components/sections/about/About";
import { Hero } from "@/components/sections/hero/Hero";
import { HowWeWork } from "@/components/sections/how-we-work/HowWeWork";
import { Services } from "@/components/sections/services/Services";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { company } from "@/content/company";
import { homeSections } from "@/content/navigation";

// Homepage shell (one-page site, DECISIONS #15). Sections follow requirements 4.4 via
// src/content/navigation.ts. Each section below shows only its heading until its own task
// replaces it with a component from src/components/sections/ (see docs/HANDOFF.md).
// Hidden sections (Testimonials, Case Studies, Tech Stack) are not rendered.
// Portfolio is a menu-only entry that highlights the Services section; it renders nothing.

// DECISION #1: default is "Technologies and platforms we work with".
const headings: Record<string, string> = {
  "social-proof": "Technologies and platforms we work with",
  services: "Services",
  testimonials: "Testimonials",
  "get-started": company.cta.heading,
  contact: "Contact",
};

export default function Home() {
  return (
    <main id="main-content" className="flex-1">
      {homeSections
        .filter((s) => !s.hidden)
        .map((s, i) =>
          s.id === "home" ? (
            <Hero key={s.id} />
          ) : s.id === "services" ? (
            <Services key={s.id} />
          ) : s.id === "how-we-work" ? (
            <HowWeWork key={s.id} />
          ) : s.id === "about" ? (
            <About key={s.id} />
          ) : s.id === "portfolio" ? null : (
            <Section
              key={s.id}
              id={s.id}
              labelledBy={`${s.id}-heading`}
              tone={i % 2 === 0 ? "subtle" : "default"}
            >
              <SectionHeading id={`${s.id}-heading`} title={headings[s.id] ?? s.label} />
            </Section>
          ),
        )}
    </main>
  );
}

// "About ElevateX" section (requirements 1, 2.2 and 5.9). Wording supplied by Derrick on 2026-12-07;
// edit it here, not in the component. The team itself is in src/content/team.ts.
// Content integrity: no client logos, statistics, awards, testimonials or extra claims.

import type { IconName } from "@/components/ui/icons";
import { company } from "./company";

export type AboutAccent = "indigo" | "blue" | "cyan" | "purple";

export const about = {
  eyebrow: "About us",
  /** The h2 reads "About ElevateX"; `highlight` (the final X) is shown in the brand gradient. */
  heading: { lead: "About Elevate", highlight: "X" },
  subtitle: company.positioning,
  /** Watermark word behind the top-right of the section (decorative). */
  watermark: "About",

  // DECISION #8: keeps the approved wording, including the word "global" (to confirm before launch).
  paragraph: company.about,
  /** Value proposition rows under the paragraph. */
  highlights: [
    { text: "Enterprise-grade expertise", icon: "building", accent: "indigo" },
    { text: "Startup agility", icon: "bolt", accent: "cyan" },
    { text: "A partner for what’s next", icon: "compass", accent: "purple" },
  ] satisfies { text: string; icon: IconName; accent: AboutAccent }[],

  statements: [
    { label: "Our mission", text: company.mission, icon: "target", accent: "indigo" },
    { label: "Our vision", text: company.vision, icon: "eye", accent: "purple" },
  ] satisfies { label: string; text: string; icon: IconName; accent: AboutAccent }[],

  // DECISION #4: the four core values, titles only.
  values: {
    eyebrow: "What guides us",
    heading: "Our core values",
    items: [
      { title: "Curiosity", icon: "bulb", accent: "indigo" },
      { title: "Innovation", icon: "rocket", accent: "blue" },
      { title: "Collaboration", icon: "users", accent: "cyan" },
      { title: "Integrity", icon: "shield", accent: "purple" },
    ] satisfies { title: string; icon: IconName; accent: AboutAccent }[],
  },

  // From the company profile mockup (requirements 2.2). "Global Support" is left out on purpose:
  // the company has an online presence only for now (see docs/HANDOFF.md).
  whyChoose: {
    heading: "Why choose ElevateX",
    items: ["Cutting-edge technologies", "Expert team", "Scalable solutions", "Commitment to innovation"],
  },

  team: {
    eyebrow: "The team",
    /** The h3 reads "The people behind ElevateX"; `highlight` (the final X) is in the brand gradient. */
    heading: { lead: "The people behind Elevate", highlight: "X" },
    labels: { inChargeOf: "In charge of", skills: "Skills" },
  },
} as const;

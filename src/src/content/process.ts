// "How we work" section (requirements 5.4, DECISION #10). Wording supplied by Derrick on
// 2026-12-06; edit it here, not in the component. Keep to what the team can promise: no
// timelines, deliverables or "you get" claims beyond this text.

/** Icon names available to the section (drawn in src/components/ui/icons.tsx). */
export type ProcessIcon = "search" | "pencil" | "code" | "rocket" | "chat" | "eye" | "users" | "shield";

export type ProcessStep = { title: string; description: string; icon: ProcessIcon };

export const howWeWork = {
  eyebrow: "Our process",
  /** The h2 reads "How we work"; `highlight` is shown in the brand gradient. */
  heading: { lead: "How", highlight: "we work" },
  intro: "A clear, collaborative path from first conversation to ongoing growth.",
  /** Prefix for the small label on each card: "Step 01", "Step 02", ... */
  stepLabel: "Step",
  steps: [
    {
      title: "Discover",
      description:
        "We understand your business, goals, challenges, audience and project requirements before recommending a solution.",
      icon: "search",
    },
    {
      title: "Design",
      description:
        "We shape the strategy, architecture, user experience and design concepts so the solution fits your objectives.",
      icon: "pencil",
    },
    {
      title: "Build",
      description:
        "We turn approved designs into functional, reliable, scalable solutions through development, testing and quality assurance.",
      icon: "code",
    },
    {
      title: "Launch & Grow",
      description: "We deploy, monitor performance, provide ongoing support and find ways to keep improving.",
      icon: "rocket",
    },
  ] satisfies ProcessStep[],
  // DECISION #10: a "What to expect" strip under the steps.
  expect: {
    label: "What to expect",
    items: [
      { title: "Clear communication", icon: "chat" },
      { title: "Transparency", icon: "eye" },
      { title: "Collaboration", icon: "users" },
      { title: "Quality", icon: "shield" },
    ] satisfies { title: string; icon: ProcessIcon }[],
    note: "You’ll get regular progress updates and a chance to give feedback before major milestones.",
    timeline: "Project timelines are agreed with you based on scope, complexity and your requirements.",
  },
} as const;

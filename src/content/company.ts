// Company information shown on the website. Source: requirements sections 1 and 5.8.
// Edit wording here, not in components.

export const company = {
  name: "ElevateX Technologies",
  shortName: "ElevateX",
  // DECISION #2: tagline still open; default below.
  tagline: "Innovate. Build. Elevate.",
  positioning:
    "Your strategic technology partner for scalable solutions, exceptional experiences, and a smarter tomorrow.",
  valueProposition: "Enterprise-grade expertise. Startup agility. A partner for what’s next.",
  // DECISION #8: keeps the approved wording, including the word "global".
  about:
    "ElevateX is a global technology company dedicated to helping businesses innovate, scale, and thrive in a digital-first world. We combine deep technical expertise with a passion for innovation to deliver transformative solutions that create lasting impact.",
  mission:
    "To empower organizations with cutting-edge technology, driving innovation and sustainable growth.",
  vision:
    "Building a smarter, more innovative tomorrow by helping businesses innovate, scale, and thrive in a digital-first world.",
  // DECISION #4: the four core values. The design-board pillars (Innovation First,
  // Client-Centric Partnership, Excellence Always, Global Mindset) are not shown yet.
  values: ["Curiosity", "Innovation", "Collaboration", "Integrity"],
  cta: {
    heading: "Let’s build something great.",
    banner: "Building a Smarter, More Innovative Tomorrow.",
    text: "Together, we turn bold ideas into real-world solutions.",
    button: "Partner with ElevateX",
    href: "/#contact",
  },
  primaryAction: "Start a Project",
  secondaryAction: "Explore Our Work",
  // Hero (requirements 5.1). The headline is `tagline`; the brand lockup reads "ElevateX" + "Technologies",
  // matching the logo (requirements 2.1).
  hero: {
    brandSuffix: "Technologies",
    primaryHref: "/#contact",
    secondaryHref: "/#services",
    // The h1 reads "ElevateX" (one word); the X carries the gradient.
    headline: { plain: "Elevate", accent: "X" },
    // Sub-headline under the h1 (same words as `tagline`); "Elevate." carries the gradient.
    subheadline: { plain: "Innovate. Build.", accent: "Elevate." },
  },
} as const;

/** Labels for the hero globe and its motion control. */
export const heroCopy = {
  objectName: "Elevate X",
  objectLabel: "Elevate X, a rotating 3D globe with neon orbit rings",
  pause: "Pause",
  play: "Play",
  motionLabel: "the globe animation",
} as const;

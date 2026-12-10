// Navigation and page order. Requirements sections 4.2 and 4.4.
// One-page site (DECISIONS #15): every link is an in-page anchor to /#<id>.

export type HomeSection = {
  /** Anchor id used by the section element and the URL hash. */
  id: string;
  /** Label for the menu and for the section heading. */
  label: string;
  /** Shown in the header menu. */
  inMenu: boolean;
  /** Hidden sections are skipped everywhere (menu, footer, page) until enabled. */
  hidden?: boolean;
  /**
   * Which menu item to highlight while this section is on screen, when it is not in the menu itself.
   * Omit to highlight nothing.
   */
  highlightAs?: string;
};

/** Homepage sections in page order (requirements 4.4). */
export const homeSections: readonly HomeSection[] = [
  { id: "home", label: "Home", inMenu: true },
  // Hidden until the row is designed (DECISION #1); its placeholder band broke the light flow from the hero into Services.
  { id: "social-proof", label: "Social Proof", inMenu: false, highlightAs: "home", hidden: true },
  { id: "services", label: "Services", inMenu: true },
  { id: "about", label: "About", inMenu: true },
  { id: "portfolio", label: "Portfolio", inMenu: true, highlightAs: "services" },
  { id: "how-we-work", label: "How We Work", inMenu: true },
  { id: "case-studies", label: "Case Studies", inMenu: false, hidden: true },
  { id: "tech-stack", label: "Tech Stack", inMenu: false, hidden: true },
  // Hidden until real testimonials exist (requirements 5.7, content integrity rules).
  { id: "testimonials", label: "Testimonials", inMenu: false, hidden: true },
  { id: "get-started", label: "Let's Build Something Great", inMenu: false },
  { id: "contact", label: "Contact", inMenu: true },
];

export const visibleSections = homeSections.filter((s) => !s.hidden);

/** Menu items, in the order of requirements 4.2. */
export const menuItems = visibleSections.filter((s) => s.inMenu);

export const getInTouch = { label: "Get in Touch", sectionId: "contact" } as const;

/** The only pages besides the homepage (DECISIONS #15). Linked from the footer only. */
export const legalLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
] as const;

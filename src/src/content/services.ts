// Services. Requirements section 5.3.
// DECISION #3: the five services below are the current default list.
// Each service has its own page, /services/<id> (DECISIONS #15, amended 2026-12-09), showing what
// the service covers and the team's real projects for it. Only real projects are linked
// (content integrity rules); services without one yet say so honestly.
export type Service = {
  id: string;
  name: string;
  summary: string;
  /** Visual example proposed in 5.3; built in code in sections/services/ServiceVisuals.tsx. */
  visualExample: string;
  /** Service page: a longer opening line under the name. */
  intro: string;
  /** Service page: what the service covers. Capabilities, not claims about past clients. */
  includes: readonly string[];
  /** Service page: the team's projects for this service (ids in projects.ts), with what applies. */
  projects: readonly { id: string; note?: string }[];
};

export const services: readonly Service[] = [
  {
    id: "web-development",
    name: "Web Development",
    summary:
      "We build custom, scalable web solutions and applications designed for high performance.",
    visualExample: "A custom website view designed by the team",
    intro:
      "From a fast company website to a complete web application with bookings, payments and dashboards, we design, build and launch it end to end.",
    includes: [
      "Websites and web applications built to your needs",
      "Design system, front end, back end and database",
      "Payments, SMS, email and media integrations",
      "Fast, responsive and ready for search engines",
      "Hosting, automatic deployment and monitoring",
    ],
    projects: [{ id: "olan-alum-int" }, { id: "yoniserd" }],
  },
  {
    id: "ai-automation",
    name: "AI Automation",
    summary:
      "We implement intelligent AI automation solutions to streamline operations and create lasting impact.",
    visualExample: "Workflow diagram or chat-assistant mockup",
    intro:
      "We find the repetitive work in your business and hand it to dependable automated workflows, so your team can focus on the work that matters.",
    includes: [
      "Mapping the tasks worth automating",
      "Automated workflows between the tools you already use",
      "AI assistants that read, sort and draft replies",
      "Notifications that keep your team in the loop",
    ],
    projects: [],
  },
  {
    id: "digital-marketing-seo",
    name: "Digital Marketing & SEO",
    summary:
      "We help people find your business on Google and social media, and turn them into enquiries and sales.",
    visualExample: "Search-result and analytics dashboard mockup",
    intro:
      "We make your business easy to find, then make it easy for the people who find it to get in touch.",
    includes: [
      "Search-ready websites: structure, speed and metadata",
      "Clean previews when your pages are shared on social media",
      "Clear paths from a visit to an enquiry",
      "Measuring what brings visitors and enquiries",
    ],
    projects: [{ id: "yoniserd", note: "Built ready for search engines and social sharing." }],
  },
  {
    id: "graphic-design-branding",
    name: "Graphic Design & Branding",
    summary:
      "We craft modern, iconic visual identity systems and branding strategies that stand out in tech.",
    visualExample: "The ElevateX logo and brand mockups",
    intro:
      "We shape how your business looks and feels, from the logo to the colours, type and graphics that carry it everywhere.",
    includes: [
      "Logos and brand marks",
      "Colour palettes and typography",
      "Brand guidelines your team can follow",
      "Graphics for your website and social media",
    ],
    projects: [],
  },
  {
    id: "mobile-app-development",
    name: "Mobile App Development",
    summary:
      "We design and develop high-converting, user-centric mobile applications for modern platforms.",
    visualExample: "Phone app screen mockups",
    intro:
      "We design and build mobile apps that are simple to use and built around what your customers need to do.",
    includes: [
      "App design: screens, flows and prototypes",
      "Apps for Android and iPhone",
      "Connections to your website, payments and data",
      "Launch support and updates",
    ],
    projects: [],
  },
];

/** Shown as an extra line under Web Development, not as a sixth service (requirements 5.3). */
export const websiteCareNote = {
  name: "Website care & support",
  summary: "A monthly plan that keeps a client’s site updated and secure.",
} as const;

/** Wording for the service pages. */
export const servicePageCopy = {
  tileAction: "View our work",
  backLink: "All services",
  includesTitle: "What this service covers",
  projectsTitle: "Projects we’ve delivered",
  noProjectsTitle: "Case studies on the way",
  noProjectsText:
    "We haven’t published a project for this service yet. Tell us what you have in mind, and we’ll show you how we would approach it.",
  ctaTitle: "Have a project like this in mind?",
  ctaText: "Tell us about it. We’ll reply with how we would approach it.",
  otherServicesTitle: "Explore our other services",
} as const;

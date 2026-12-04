// Services. Requirements section 5.3.
// DECISION #3: the five services below are the current default list.

export type Service = {
  id: string;
  name: string;
  summary: string;
  /** Visual example proposed in 5.3; the visual itself is built in the Services section task. */
  visualExample: string;
};

export const services: readonly Service[] = [
  {
    id: "web-development",
    name: "Web Development",
    summary:
      "We build custom, scalable web solutions and applications designed for high performance.",
    visualExample: "Screenshots of The Olan Alum-int platform and the YoNISeRD website",
  },
  {
    id: "ai-automation",
    name: "AI Automation",
    summary:
      "We implement intelligent AI automation solutions to streamline operations and create lasting impact.",
    visualExample: "Workflow diagram or chat-assistant mockup",
  },
  {
    id: "digital-marketing-seo",
    name: "Digital Marketing & SEO",
    summary:
      "We help people find your business on Google and social media, and turn them into enquiries and sales.",
    visualExample: "Search-result and analytics dashboard mockup",
  },
  {
    id: "graphic-design-branding",
    name: "Graphic Design & Branding",
    summary:
      "We craft modern, iconic visual identity systems and branding strategies that stand out in tech.",
    visualExample: "The ElevateX logo and brand mockups",
  },
  {
    id: "mobile-app-development",
    name: "Mobile App Development",
    summary:
      "We design and develop high-converting, user-centric mobile applications for modern platforms.",
    visualExample: "Phone app screen mockups",
  },
];

/** Shown as an extra line under Web Development, not as a sixth service (requirements 5.3). */
export const websiteCareNote = {
  name: "Website care & support",
  summary: "A monthly plan that keeps a client’s site updated and secure.",
} as const;

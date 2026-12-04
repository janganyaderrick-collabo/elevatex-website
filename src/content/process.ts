// Process: Discover, Design, Build, Launch & Grow. Requirements section 5.4.

export const processSteps = [
  {
    title: "Discover",
    description:
      "We understand the client’s business, goals, challenges, target audience, and project requirements before recommending a solution.",
  },
  {
    title: "Design",
    description:
      "We develop the project strategy, architecture, user experience, and design concepts to ensure the solution aligns with the client’s objectives.",
  },
  {
    title: "Build",
    description:
      "We transform approved designs and plans into functional, reliable, and scalable digital solutions through development, testing, and quality assurance.",
  },
  {
    title: "Launch & Grow",
    description:
      "We deploy the completed solution, monitor its performance, provide ongoing support, and identify opportunities for continuous improvement.",
  },
] as const;

export const processTimeline =
  "Project timelines are determined and agreed upon by the team based on project scope, complexity, and client requirements.";

// DECISION #10: shown as a short "What to expect" strip under the process steps.
export const firstTimeClients = {
  title: "What to expect",
  text: "We prioritize clear communication, transparency, collaboration, and quality. Clients are involved throughout the process, receive regular progress updates, and have opportunities to provide feedback before major project milestones.",
} as const;

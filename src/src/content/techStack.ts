// Tech stack. Requirements section 5.6.
// Only technologies the team actually uses (content integrity rules).
// AWS, Azure and Google Cloud are left out until the team confirms they are genuinely used.

export type TechGroup = { title: string; items: readonly string[] };

export const techStack: readonly TechGroup[] = [
  {
    title: "Frontend",
    items: ["React", "Next.js", "TypeScript", "Vite", "Tailwind CSS"],
  },
  {
    title: "Backend and data",
    items: ["Node.js", "Express", "PostgreSQL"],
  },
  {
    title: "Integrations",
    items: ["M-Pesa Daraja", "Africa’s Talking (SMS)", "SendGrid (email)", "Cloudinary (media)", "Sentry (monitoring)"],
  },
  {
    title: "Hosting and cloud",
    items: ["Vercel", "Cloud computing and infrastructure"],
  },
  {
    title: "AI and automation",
    items: ["AI solutions", "Workflow engineering"],
  },
];

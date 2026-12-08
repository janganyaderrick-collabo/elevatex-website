// The three co-founders, shown in the About section (requirements section 7).
// Wording supplied by Derrick on 2026-12-07; edit it here, not in the component.
// Still to confirm before launch (docs/HANDOFF.md): DECISION #5 titles, DECISION #6 spelling "Wycliff Opella".
// Do not invent bios, photos or links: leave a field out until the real one exists.

export type ProfileLink = {
  platform: "GitHub" | "LinkedIn";
  url: string;
};

export type TeamPhoto = {
  /** A file in public/images/, for example "/images/team/derrick.jpg" (square, at least 200 x 200). */
  src: string;
  /** Describe the photo, for example "Portrait of Derrick Omwanza Atandi". */
  alt: string;
};

/** Avatar gradient and card accent, from the brand palette. */
export type TeamAccent = "indigo" | "cyan" | "purple";

export type TeamMember = {
  id: string;
  name: string;
  /** Shown in the avatar when there is no photo. */
  initials: string;
  accent: TeamAccent;
  role: string;
  bio: string;
  inChargeOf: string;
  skills: readonly string[];
  links: readonly ProfileLink[];
  /** Optional. Leave out until a real, approved photo is in public/images/. */
  photo?: TeamPhoto;
};

export const team: readonly TeamMember[] = [
  {
    id: "derrick-omwanza-atandi",
    name: "Derrick Omwanza Atandi",
    initials: "DO",
    accent: "indigo",
    role: "Startup Lead",
    bio: "I build practical web platforms for Kenyan and global businesses.",
    inChargeOf:
      "Leading the startup and project delivery, system design and development, integrations and hosting (DevSecOps).",
    skills: ["Full-stack web", "React", "Next.js", "TypeScript", "Node.js", "PostgreSQL", "M-Pesa"],
    links: [{ platform: "GitHub", url: "https://github.com/DerrickOmwanza" }],
    // PENDING: headshot. The requirements link is on Google Drive; save it to public/images/team/ first.
  },
  {
    id: "wycliff-opella",
    name: "Wycliff Opella",
    initials: "WO",
    accent: "cyan",
    role: "Co-Founder, ElevateX",
    bio: "Passionate about turning complex ideas into scalable digital solutions that create meaningful impact.",
    inChargeOf:
      "Technology development, software engineering, AI solutions and automation, cloud infrastructure and system administration.",
    skills: ["Software development", "AI solutions", "AI automation", "Cloud", "System admin", "Graphic design"],
    // PENDING: GitHub. Add { platform: "GitHub", url: "..." } here when it exists.
    links: [{ platform: "LinkedIn", url: "https://www.linkedin.com/in/mr-wycliff-opella-5943183b0" }],
    // PENDING: headshot.
  },
  {
    id: "james-arogo",
    name: "James Arogo",
    initials: "JA",
    accent: "purple",
    role: "Co-Founder, ElevateX",
    bio: "Passionate ICT expert skilled in web development and data analysis, building practical AI automation, software and brand solutions in Kenya.",
    inChargeOf:
      "AI automation and software development, building tools that save businesses time. Also graphic design and branding, including logos, brand identity and visual design for client projects.",
    skills: [
      "AI automation",
      "Software development",
      "Web development",
      "Graphic design",
      "Branding & visual identity",
      "AI & machine learning",
      "Data analysis",
    ],
    links: [{ platform: "LinkedIn", url: "https://www.linkedin.com/in/james-arogo/" }],
  },
];

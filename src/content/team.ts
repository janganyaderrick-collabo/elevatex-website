// The three co-founders. Requirements section 7.
// DECISION #5: titles as in requirements section 7.
// DECISION #6: spelling "Wycliff Opella".
// Missing items are null. Do not invent bios, photos or links.

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  inChargeOf: string | null;
  skills: readonly string[];
  /** null = still pending (see docs/DECISIONS.md pending inputs). */
  bio: string | null;
  photoUrl: string | null;
  github: string | null;
  linkedin: string | null;
};

export const team: readonly TeamMember[] = [
  {
    id: "derrick-omwanza-atandi",
    name: "Derrick Omwanza Atandi",
    role: "Startup Lead",
    inChargeOf:
      "Leading the startup and project delivery, system design and development, integrations and hosting (DevSecOps).",
    skills: [
      "Full-stack web development (React, Next.js, TypeScript, Node.js, PostgreSQL)",
      "M-Pesa integration",
      "SMS and email integrations",
      "Deployment and server hosting",
      "UI design systems",
      "Basic cybersecurity",
    ],
    bio: "I build practical web platforms for Kenyan and global businesses. A critical thinker basing my decisions entirely on the probable outcomes to a solution.",
    // Photo is a Google Drive link in the requirements; add a file to public/images/ when ready.
    photoUrl: null,
    github: "https://github.com/DerrickOmwanza",
    linkedin: null,
  },
  {
    id: "wycliff-opella",
    name: "Wycliff Opella",
    role: "Co-Founder, ElevateX",
    inChargeOf:
      "Technology development and implementation, software engineering, AI solutions and automation, cloud infrastructure, system administration, and technical delivery. Contributing to product development, technical strategy, and the overall growth of ElevateX.",
    skills: [
      "Software Development",
      "Artificial Intelligence (AI) Solutions",
      "AI Automation and Workflow Engineering",
      "Cloud Computing and Infrastructure",
      "System Administration",
      "Graphic Design",
      "Technical Problem-Solving",
      "Digital Product Development",
    ],
    bio: "A technology entrepreneur, software developer, and Co-Founder of ElevateX with expertise spanning software engineering, artificial intelligence, automation, cloud infrastructure, system administration, and graphic design. Passionate about transforming complex ideas into innovative, scalable digital solutions that empower businesses and create meaningful impact.",
    photoUrl: null, // PENDING: professional headshot
    github: null, // PENDING
    linkedin: "https://www.linkedin.com/in/mr-wycliff-opella-5943183b0",
  },
  {
    id: "james-arogo",
    name: "James Arogo",
    role: "Co-Founder, ElevateX Technologies",
    inChargeOf: "Project Manager",
    skills: ["Web Developer", "Software Developer", "AI Automation"],
    bio: null, // PENDING: one-line bio still to be written
    photoUrl: null, // PENDING: Drive link or file needed
    github: null, // PENDING
    linkedin: "https://linkedin.com/in/james-arogo/",
  },
];

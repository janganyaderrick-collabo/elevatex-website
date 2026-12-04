// Case studies: the two real projects. Requirements section 6.
// Only real projects belong here (content integrity rules). Wycliff's and James's
// projects are not yet available.

export type Project = {
  id: string;
  name: string;
  liveUrl: string;
  type: string;
  client: string;
  problem: string;
  built: string;
  role: string;
  result: string;
  tools: readonly string[];
  /** Screenshot link supplied by the team (Google Drive). Replace with a file in public/images/ when added. */
  screenshotUrl: string;
};

export const projects: readonly Project[] = [
  {
    id: "olan-alum-int",
    name: "The Olan Alum-int Ltd Platform",
    liveUrl: "https://theolanalumint.co.ke",
    type: "Web application",
    client: "The Olan Alum-int Ltd, an aluminium and interior solutions company in Nairobi",
    problem:
      "The company relied on Facebook and WhatsApp, quoted prices by hand and had no way to book online. Customers could not book a site visit, get a price or follow their order without calling.",
    built:
      "A complete platform with online booking and M-Pesa deposits, an instant quote estimator, a product gallery, client login by phone number, order tracking, and an admin dashboard with a technician booking calendar.",
    role: "Designed and built the whole system with one of the startup partners, Wycliff Opella, covering the design system, front end, back end, database, integrations and deployment.",
    result:
      "The company can now take bookings and quote requests online around the clock and give clients instant price estimates.",
    tools: [
      "React",
      "Vite",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Vercel",
      "M-Pesa Daraja",
      "Africa’s Talking",
      "Cloudinary",
      "SendGrid",
      "Sentry",
    ],
    screenshotUrl:
      "https://drive.google.com/file/d/1YFW4Oc6vc_cp921jwP7qHPmIcI96Aoqu/view?usp=sharing",
  },
  {
    id: "yoniserd",
    name: "YoNISeRD Website",
    liveUrl: "https://yoniserd.co.ke",
    type: "Website",
    client:
      "Youth Network Integrated Services for Research and Development (YoNISeRD), a registered NGO in Kisii, Kenya",
    problem:
      "The NGO needed a credible, professional online home to show its programmes, impact and stories, and to make it easy for partners, researchers and volunteers to reach out.",
    built:
      "A multi-page site covering About, five programme areas, Our Work, Impact, News and Gallery, with contact routes for partnership, research and volunteering, ready for search engines and social sharing.",
    role: "Designed and built the site and set up automatic deployment.",
    result:
      "The NGO now has a fast, professional website of its own, and its team can update stories and programmes without rebuilding anything.",
    tools: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
    screenshotUrl:
      "https://drive.google.com/file/d/1Hbk1q8od6CaogUQdat6xobXynAICEIG1/view?usp=sharing",
  },
];

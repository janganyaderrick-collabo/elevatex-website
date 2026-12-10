// Case studies: the two real projects. Requirements section 6.
// Only real projects belong here (content integrity rules). Wycliff's and James's
// projects are not yet available.
// The service pages (/services/<id>) show these in full. Every detail below comes from
// requirements section 6 or from the live sites themselves (their menus); nothing is estimated.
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
  /** Screenshot link supplied by the team (Google Drive). The local copy is `screenshot`. */
  screenshotUrl: string;
  /** Local screenshot (public/images), shown on the service pages. */
  screenshot: { src: string; width: number; height: number; alt: string };
  /** One line for the project's card. */
  overview: string;
  /** Who in the team worked on it. */
  team: readonly string[];
  /** What the finished product does, from "What was built". */
  features: readonly { title: string; text: string }[];
  /** How it is put together, from the visitor down to hosting. */
  architecture: readonly { layer: string; detail: string; tools: readonly string[] }[];
  /** The tools from `tools`, grouped by what they do. */
  stack: readonly { group: string; items: readonly string[] }[];
  /** How the product is organised: the sections of the live site, grouped. */
  structure: readonly { title: string; items: readonly string[] }[];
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
    screenshot: {
      src: "/images/the-olanalumint.png",
      width: 1849,
      height: 952,
      alt: "Home page of The Olan Alum-int Ltd platform: “Precision Crafted Aluminium and Interior Solutions”, with buttons to book a site visit and get an instant quote",
    },
    overview:
      "A complete booking, quoting and order-tracking platform for an aluminium and interior solutions company.",
    team: ["Derrick Omwanza Atandi", "Wycliff Opella"],
    features: [
      { title: "Online booking with M-Pesa deposits", text: "Customers book a site visit and pay the deposit online." },
      { title: "Instant quote estimator", text: "Customers get a price estimate straight away, without waiting for a call." },
      { title: "Product gallery", text: "The company’s work and products in one place." },
      { title: "Client login by phone number", text: "Customers sign in with their phone number." },
      { title: "Order tracking", text: "Customers follow their order without calling." },
      { title: "Admin dashboard", text: "The team manages bookings, with a calendar for technician visits." },
    ],
    architecture: [
      { layer: "Web application", detail: "What customers and the team use, on phone and computer.", tools: ["React", "Vite", "Tailwind CSS"] },
      { layer: "API", detail: "The business logic: bookings, quotes, orders and accounts.", tools: ["Node.js", "Express"] },
      { layer: "Database", detail: "Customers, bookings, quotes and orders.", tools: ["PostgreSQL"] },
      { layer: "Connected services", detail: "Payments, SMS, email, media and error monitoring.", tools: ["M-Pesa Daraja", "Africa’s Talking", "SendGrid", "Cloudinary", "Sentry"] },
      { layer: "Hosting", detail: "Deployment and hosting.", tools: ["Vercel"] },
    ],
    stack: [
      { group: "Front end", items: ["React", "Vite", "Tailwind CSS"] },
      { group: "Back end and data", items: ["Node.js", "Express", "PostgreSQL"] },
      { group: "Payments and messaging", items: ["M-Pesa Daraja", "Africa’s Talking", "SendGrid"] },
      { group: "Media, monitoring and hosting", items: ["Cloudinary", "Sentry", "Vercel"] },
    ],
    structure: [
      { title: "For customers", items: ["Home", "Products", "Gallery", "About", "Contact", "Book a Visit", "Get Quote"] },
      { title: "Signed in", items: ["Client account and order tracking", "Admin dashboard", "Technician booking calendar"] },
    ],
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
    screenshot: {
      src: "/images/yoniserd.png",
      width: 1846,
      height: 949,
      alt: "Home page of the YoNISeRD website: “Evidence-led programmes”, with the Reproductive Health programme and a “Get involved” button",
    },
    overview:
      "A professional online home for a youth research and development NGO, showing its programmes, impact and stories.",
    team: ["Derrick Omwanza Atandi"],
    features: [
      { title: "Five programme areas", text: "Each programme has its own place on the site." },
      { title: "Our Work and Impact", text: "Shows what the NGO does and the difference it makes." },
      { title: "News and Gallery", text: "Stories and photos from the NGO’s work." },
      { title: "Ways to get involved", text: "Contact routes for partnership, research and volunteering." },
      { title: "Search and social ready", text: "Built to be found on search engines and to look right when shared." },
      { title: "Easy updates", text: "The team updates stories and programmes without rebuilding the site." },
    ],
    architecture: [
      { layer: "Website", detail: "A fast multi-page site, on phone and computer.", tools: ["Next.js", "TypeScript", "Tailwind CSS"] },
      { layer: "Content", detail: "Stories and programmes the NGO’s team updates themselves.", tools: [] },
      { layer: "Hosting", detail: "Automatic deployment and hosting.", tools: ["Vercel"] },
    ],
    stack: [
      { group: "Framework and language", items: ["Next.js", "TypeScript"] },
      { group: "Styling", items: ["Tailwind CSS"] },
      { group: "Hosting and deployment", items: ["Vercel"] },
    ],
    structure: [
      { title: "Main pages", items: ["About", "Programmes", "Our Work", "Impact", "News", "Gallery"] },
      { title: "Get involved", items: ["Partnership", "Research", "Volunteering"] },
    ],
  },
];

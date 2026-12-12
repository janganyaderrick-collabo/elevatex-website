# Decisions log

Open decisions come from section 13 of the requirements. Until a decision is made, Kiro uses the **current default**. When the team decides, fill in the outcome, date and who agreed, and change the status to Decided.

| # | Topic | Current default | Status | Outcome | Date · Agreed by |
| --- | --- | --- | --- | --- | --- |
| 1 | Social proof row | "Technologies and platforms we work with", genuine platforms only (Option A) | Open | | |
| 2 | Tagline | Innovate. Build. Elevate. | Open | | |
| 3 | Final service list | The five services in requirements 5.3 | Open | | |
| 4 | Values shown | Core values: Curiosity, Innovation, Collaboration, Integrity | Open | | |
| 5 | Founder titles | As in requirements section 7 | Open | | |
| 6 | Spelling: Wycliff Opella | Wycliff Opella | Open | | |
| 7 | Contact details | Clearly marked placeholders | Open | | |
| 8 | Use of the word "global" | Keep approved About text | Open | | |
| 9 | Primary and secondary logo | EX monogram lockup primary, X mark secondary | Open | | |
| 10 | "What first-time clients should know" | Short strip under the Process steps | Open | | |
| 11 | Time zone for working hours | East Africa Time (EAT) | Open | | |
| 12 | Domain name | Vercel default URL until decided | Open | | |
| 13 | Typeface | Unbounded (ExtraBold) for display headings and the 3D hero letters; Plus Jakarta Sans for body text and UI. Both self-hosted | Decided | Unbounded display + Plus Jakarta Sans body (chosen from side-by-side samples; Clash Display and Syne rejected) | 2026-12-05 · Derrick |
| 14 | Workflow | Direct to `main`, no branches or pull requests, production is the review surface | Decided | Direct-to-main | Setup · Derrick |
| 15 | Site structure | One-page website: a single scrolling homepage; every menu link scrolls to its section. No separate pages except Privacy and Terms (footer links only). **Amended 2026-12-09 (Derrick):** each service also has its own page, `/services/<id>`, opened from its tile in the Services section, showing the team's projects for that service in depth. The menu still only scrolls the homepage | Decided | One-page site | 2026-12-03 · Derrick; amended 2026-12-09 · Derrick |
| 16 | Quality bar | Masterpiece first: no credit-saving limits on Kiro. Bold design, rich motion and 3D, any dependency that raises quality, visual checks in the sandbox browser before every visible change. Guardrails: truthful content, fast, accessible, one-page | Decided | Quality over credits | 2026-12-04 · Derrick |
| 17 | Backgrounds and section rhythm | Hero: light "Studio" (off-white room) with a brand floor (blueprint grid, brand glow, circuit traces with pulses); no random colour blobs. Light and dark sections alternate down the page: hero studio light, Services "Brand ink" (indigo-to-violet gradient, dark), Process off-white, Case Studies navy, Tech Stack off-white, About navy, final CTA brand-gradient field, footer navy. Never give two neighbouring sections the same background | Decided | Studio + brand floor, alternating light/dark rhythm (Services changed to Brand ink the same day: the off-white repeated the hero). 2026-12-07: Process became "How we work" on navy with an aurora glow, per Derrick's spec; Case Studies should move to off-white to keep the alternation (to confirm). 2026-12-11: the Case Studies and Tech Stack sections were deleted from the homepage, so they no longer take part in the rhythm. 2026-12-11 (Anthony): the hero is now a dark navy studio with a neon horizon floor (no longer light). Hero and Services (Brand ink) are both dark, so their join is marked by a fine indigo-cyan-purple line at the hero's bottom edge (`.hero-seam`) and the change from near-black navy to the indigo field, instead of a light/dark contrast. Services, How we work, About, CTA and footer are unchanged | 2026-12-05 · Derrick |
| 18 | Hero visual | "ElevateX globe" (Derrick's template): a huge dark globe with the land in white dots and routes from Nairobi, circled by a tilted "ElevateX Tech" ring, on the light studio with a grid and circuit lines. Headline with "Elevate." on its own line, buttons side by side in the centre, header dark navy from the top | Decided | Replaces "Obsidian Core" (the cube). 2026-12-11 (Anthony): layout changed to text left ("ElevateX" h1 with a gradient X, "Innovate. Build. Elevate.", buttons) and the "Elevate X" metallic globe right, on the dark studio; the lettered ribbon was replaced by three neon orbit rings and a tilted neon axis | 2026-12-09 · Derrick |

## Pending inputs (from requirements section 14)

- [ ] Organization phone and WhatsApp number
- [ ] Organization email on the company domain
- [ ] Company social accounts and handles
- [ ] Wycliff's headshot and GitHub
- [x] James's one-line bio (supplied 2026-12-07)
- [ ] James's GitHub (optional)
- [ ] Derrick's headshot as a file (the requirements link is on Google Drive)
- [ ] Wycliff's projects hosted live, with screenshots and write-ups
- [ ] Real testimonials with client permission
- [ ] Logo files in SVG (dark, white, icon)
- [ ] Final domain name

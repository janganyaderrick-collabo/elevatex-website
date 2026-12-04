# Handoff: current state of the project

Read this first when you start a session. Update it at the end of every session.

**Last updated:** 2026-12-03, by Derrick (Phase 1 foundation built)
**Production site:** https://elevatex-website-opal.vercel.app/
**Repository:** https://github.com/janganyaderrick-collabo/elevatex-website

## Current state

The site frame is built as a **one-page website** (DECISIONS #15): sticky header with smooth-scrolling menu and active-section highlight, footer, and the homepage shell with every section anchored in order and showing only its heading. All approved copy lives in `src/content/`. UI blocks are in `src/components/ui/`. Privacy and Terms are one-line placeholder pages. Testimonials is hidden (`hidden: true` in `src/content/navigation.ts`). No section content (hero visual, cards, forms) is built yet.

**How a section task works:** create `src/components/sections/<Name>.tsx`, then in `src/app/page.tsx` replace that section's placeholder `<Section>` with it. Keep the same `id` and heading id so the menu, anchors and active highlight keep working. Use `Section`, `SectionHeading`, `Card` and `Button` from `src/components/ui/`, and read all text from `src/content/`. Never add new routes (one-page rule).

## Feedback on production (any founder can add here)

Write what you saw on the live site and what should change. The next session picks these up first.

| Date | Founder | Section | Feedback | Status |
| --- | --- | --- | --- | --- |
| | | | | |

## Next up (in order)

Each line is one session-sized task. Take the top unclaimed one, write your name next to it, and push that change before starting so others see it is taken.

### Phase 1: Foundation
- [ ] Settle open decisions in `docs/DECISIONS.md` (team meeting, James leads)
- [ ] Add logo files to `public/brand/` (SVG, dark and white versions, icon mark), then swap the text `Wordmark` in `src/components/layout/Wordmark.tsx` for the logo
- [x] Choose and set the typeface: Plus Jakarta Sans, self-hosted (Setup 2; DECISIONS #13 still open)
- [x] Build `ui/` basics: Button, Container, Section, SectionHeading, Card (Derrick)
- [x] Build Header with navigation and "Get in Touch" button (Derrick)
- [x] Build Footer (Derrick)
- [x] Move all copy from the requirements into `src/content/` (Derrick)
- [x] Homepage shell, Privacy and Terms placeholder pages (Derrick)

### Phase 2: Homepage sections
Each task: build `src/components/sections/<Name>.tsx`, swap it into `src/app/page.tsx` for the matching placeholder, keep the section `id` unchanged, read text only from `src/content/`. Check the requirements section named in brackets before starting. Add no routes. The component names below are a starting point: aim for a masterpiece, not the minimum (see `.kiro/steering/00-team-workflow.md` section 6). Propose a bold direction, build it fully with motion and effects, and verify it with screenshots at mobile, tablet and desktop before pushing.

- [ ] **Hero** (`id="home"`, requirements 5.1): `Hero.tsx` using `company.tagline`, `company.positioning`, `company.primaryAction` (Start a Project, link to `/#contact`) and `company.secondaryAction` (Explore Our Work, link to `/#case-studies`) via `Button` (primary and secondary). Keep the single `h1`. Build the signature glowing 3D ribbon "X" as a real interactive visual (for example WebGL / React Three Fiber or an advanced SVG/canvas effect), with a lightweight fallback for reduced motion and devices without WebGL.
- [ ] **Social proof** (`id="social-proof"`, 5.2, DECISION #1): `SocialProof.tsx` showing the heading "Technologies and platforms we work with" and a row of names from `src/content/techStack.ts`. Genuine technologies only; no client logos, no invented numbers.
- [ ] **Services** (`id="services"`, 5.3, DECISION #3): `Services.tsx` with one `Card` per entry in `src/content/services.ts` (name, summary), and `websiteCareNote` as an extra line under Web Development. Give each service an original visual built in code (animated UI mockup, workflow diagram, dashboard and so on) matching its `visualExample`; use real screenshots where they exist.
- [ ] **Process** (`id="process"`, 5.4, DECISION #10): `Process.tsx` with the four numbered steps from `src/content/process.ts`, `processTimeline`, and the `firstTimeClients` strip under the steps. Use `Card`.
- [ ] **Case studies** (`id="case-studies"`, 5.5, section 6): `CaseStudies.tsx` with one `Card` per entry in `src/content/projects.ts` (name, client, problem, result, tools, live link opening in a new tab with `rel="noopener noreferrer"`). Full write-up as an in-page expandable area, not a new page. Screenshots later.
- [ ] **Tech stack** (`id="tech-stack"`, 5.6): `TechStack.tsx` listing each group in `src/content/techStack.ts` as a `Card` with its items. Text only; no logos until usage rights are checked.
- [ ] **Testimonials** (`id="testimonials"`, 5.7): leave hidden. When real, permitted quotes exist, add them to a new `src/content/testimonials.ts`, build `Testimonials.tsx`, and remove `hidden: true` from the testimonials entry in `src/content/navigation.ts` and from the filter in `page.tsx` if needed.
- [ ] **About** (`id="about"`, 5.9, section 7): `About.tsx` with `company.about`, `company.mission`, `company.vision`, `company.values`, and one `Card` per founder from `src/content/team.ts`. Where `bio`, `photoUrl` or links are `null`, show nothing invented (a neutral initials avatar is fine).
- [ ] **Final CTA** (`id="get-started"`, 5.8): `FinalCta.tsx` using `company.cta` (heading, banner, text) and a primary `Button` labelled `company.cta.button` linking to `/#contact`.
- [ ] **Contact** (`id="contact"`, 5.10 and 8): `Contact.tsx` with the fields in `contactFormFields` from `src/content/contact.ts`, the details from `contact`, and `workingHours`. Placeholders stay visibly marked. Form sending (server-side validation, spam protection) is a separate task once the organization email exists; build the layout and form UI first.

### Phase 3: Polish
- [ ] Site-wide motion system and transitions between sections (ambitious, reduced-motion safe)
- [ ] Accessibility pass
- [ ] Performance pass (images, Core Web Vitals)
- [ ] SEO: metadata, Open Graph image, sitemap, robots, structured data
- [ ] Privacy Policy and Terms pages
- [ ] Analytics

### Phase 4: Launch
- [ ] Replace all placeholders with real contact details
- [ ] Connect the final domain
- [ ] Final review by all three founders

## Done

- [x] Environment setup: Next.js scaffold, brand tokens, steering rules, team docs (Derrick)
- [x] Production URL added to this file (Derrick)
- [x] Phase 1 foundation: content files, UI blocks, header, footer, homepage shell, one-page rule (Derrick)

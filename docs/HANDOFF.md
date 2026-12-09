# Handoff: current state of the project

Read this first when you start a session. Update it at the end of every session.

**Last updated:** 2026-12-09, by Derrick (clickable services with service pages, smoother scrolling)
**Production site:** https://elevatex-website-opal.vercel.app/
**Repository:** https://github.com/janganyaderrick-collabo/elevatex-website

## Current state

The site is a **one-page website** plus one page per service, `/services/<id>` (DECISIONS #15, amended 2026-12-09).
- **Header** (`src/components/layout/Header.tsx`): sticky on every screen size; it always stays at the top and never hides on scroll.
  - **Desktop and laptop (1024 px and wider):** a full-width bar from one screen edge to the other, square corners. Logo left, links centred, "Get in Touch" right, lined up with the hero buttons. At the top of the page the bar is clear with navy text on the light hero; once you scroll it fills to dark navy glass with light text. A faint brand-gradient line and the reading-progress line run along its bottom edge.
  - **Phones and tablets:** the floating dark capsule with the full-screen menu.
  - **On both:** a filled indigo pill (faint indigo border) glides to the section on screen. Menu: Home, Services, How we work, Case Studies, Tech Stack, About, then "Get in Touch". On phones and tablets the capsule has a fine indigo-cyan-purple border.
- **Hero** (`src/components/sections/hero/`): finished, "Obsidian Core" on the Studio background. A centred, layered composition on every screen size:
  - **Background:** a light off-white studio (`.hero-studio`). The 3D floor under the cube adds a faint blueprint grid, a brand-coloured glow and circuit traces with light pulses running outwards.
  - **Cube:** a large black cube in the centre with engraved circuit traces and the X emblem on its front and back faces. It turns steadily on its vertical axis and never moves.
  - **Name:** "ELEVATE" in solid 3D letters (Unbounded, glossy black tops, brand-gradient sides) stands on top of the cube above the X face, so together they read ElevateX. When an X face turns away its letters sink into the cube one by one, and they rise out above the other X face as it comes round. The cube hides the letters while they are inside, so the switch can't be seen.
  - **Text and actions:** the headline (the only `h1`, in the Unbounded display font) and the supporting sentence are centred under the cube. "Start a Project" sits at the left edge of the screen and "Explore Our Work" at the right edge.
- **Section rhythm** (DECISIONS #17): the hero is light. Follow the light/dark order listed there when building the other sections.
- **Services** (`src/components/sections/services/`): finished, bento layout on the "Brand ink" field (indigo-to-violet gradient with a cyan glow and a fine grid). Five glossy black tiles (like the cube's faces), each with a moving visual built in code: a custom website design in a browser with its phone version floating in front (no client screenshots), an AI workflow, a search result climbing, the X being drawn with the brand palette, and a phone app. Visuals animate only while on screen (`InViewTile` sets `data-play`); with reduced motion they show their finished state. Tiles are visible from the start (no scroll entrance). **The whole tile is a link** to that service's page. Styles and animations: the "Services" block in `globals.css` (`svc-` classes).
- **Service pages** (`src/app/services/[slug]/page.tsx`, `ServicePage.tsx`, `ProjectCaseStudy.tsx`): intro on Brand ink (name, sentence, intro, the tile's visual, "What this service covers" from `includes` in `services.ts`), then "Projects we've delivered" on navy: each project in `projects.ts` linked from the service's `projects` list, with screenshot, client, team, challenge / what we built / result, key features, architecture layers, tech stack and site structure. Services with no real project yet (AI, Branding, Mobile) show an honest "Case studies on the way" panel. To add a project to a service: add it to `projects.ts` (all fields) and its id to that service's `projects` in `services.ts`. Off the homepage the header is always the dark bar and menu links go back to the homepage sections.
- **Smooth scrolling (2026-12-09):** no section hides content until it scrolls in (the `RevealOnView` entrances in How we work and About were removed, at Derrick's request). Card hovers move only by transform and switch their glow without a transition (`hover-glow`), the header bar has no backdrop blur, and the cube stops drawing once two thirds of it has scrolled away. Keep new effects to transform and opacity, and don't animate large blurred shadows.
- **How we work** (`src/components/sections/how-we-work/HowWeWork.tsx`, `id="how-we-work"`, after Services): finished. Navy field with a soft aurora; the four steps (Discover, Design, Build, Launch & Grow) joined by one gradient line through their icon nodes (across on desktop, down the left on phones, hidden on tablets where the steps are two by two); a "What to expect" panel; and the hero's "Start a Project" button. All wording is in `src/content/process.ts`. Everything is visible from the start (styles in the "How we work" block of `globals.css`, `hww-` classes). Icons come from the new `src/components/ui/icons.tsx` (hand-drawn, no library).
  - **Rhythm note (please decide):** DECISIONS #17 planned Process as off-white. Derrick's spec asked for navy, so Services (Brand ink, dark), How we work (navy) and the planned Case Studies (navy) are now three dark sections in a row. Suggest making Case Studies the off-white section instead.
- **About** (`src/components/sections/about/About.tsx`, `id="about"`, after Tech Stack): finished. Navy field with a soft aurora and a faint "ABOUT" watermark. Four blocks: the About paragraph with the three value-proposition rows and the mission and vision cards; the four core values; a "Why choose ElevateX" panel; and the three team cards. Wording is in `src/content/about.ts`. Team cards (bios, roles, skills, links, photos) are in `src/content/team.ts`. Everything is visible from the start (styles in the "About" block of `globals.css`, `abt-` classes).
  - **Adding a photo:** save a square image (at least 200 × 200) to `public/images/team/`, then add `photo: { src: "/images/team/derrick.jpg", alt: "Portrait of Derrick Omwanza Atandi" }` to that person in `team.ts`. The card shows it as a circle, and the initials remain the fallback.
  - **Adding a link:** add `{ platform: "GitHub", url: "..." }` to that person's `links` in `team.ts` (GitHub and LinkedIn icons exist).
  - **"Global Support" left out on purpose:** the company profile mockup lists it under "Why choose ElevateX", but it conflicts with the current "online presence for now" status. Add it back only if the team can offer it.
- **Social proof row** (DECISION #1): hidden for now (`hidden: true` in `src/content/navigation.ts`). Its dark placeholder band broke the light flow from the hero into Services.
- **Other sections**: still show only their heading. All copy lives in `src/content/`, and the UI blocks are in `src/components/ui/`. Privacy and Terms are placeholder pages. Testimonials is hidden.

**Hero notes for whoever touches it next:**
- **How the 3D loads:**
  - Every screen shows the poster `public/images/hero-cube-poster.png` at once. The live cube's first frame matches it, and the poster is hidden in the same moment the cube appears, so the swap can't be seen.
  - **Web Worker (current Chrome, Edge, Firefox, Safari 17+):** the scene runs in `cubeWorker.ts` on an OffscreenCanvas. It starts the moment the page appears, on phones and desktops alike, and nothing it does slows the page (Lighthouse mobile 91–97, desktop 100).
  - **Fallback (no WebGL in workers):** the scene runs on the page once it has loaded, built in short steps (`yieldToMain`).
  - With reduced motion, or without a hardware GPU (checked in a Web Worker), visitors keep the poster.
- **The scene never touches the page:** `cubeScene.ts` gets the stage size and an on/off signal from `HeroVisual.tsx` (`resize`, `setActive`), so the same code runs in the worker or on the page. Keep it that way: no `document` or `window` in `cubeScene.ts`.
- **Lighting shaders:** `prepareEnvironment` compiles three's environment-lighting shaders in the background, alongside the cube's own. It uses PMREMGenerator internals of three 0.187: after upgrading three, check it still runs (if not, it is skipped and the lighting compiles the old, slower way).
- **The 3D letters** come from `elevateGlyphs.ts`, the outlines of "ELEVATE" baked from `public/fonts/unbounded-800.woff` by `node scripts/build-hero-glyphs.mjs` (re-run it if the font or the word changes). The page no longer downloads the font file or a font parser for the cube.- **If you change the cube, the name or the floor** (`cubeScene.ts`): re-render the poster with `scripts/render-hero-poster.mjs` (instructions are inside the script), then rebuild.
- **Two places to keep in sync:** `heroLayout()` and the constants `FIT_H`, `FIT_W`, `RAISE` and `POSTER_SIDE` in `cubeScene.ts` are mirrored by `.hero-poster` in `globals.css`. They decide where the cube sits on screen. Change them together, or the poster and the live cube won't line up.
- The `socialProof` prop of `<Hero />` can hold a row under the buttons, but the hero is approved as it is: design the social proof row as its own task and agree where it goes first.
- Testing switches: `/?hero-3d=force` runs the live scene on a software GPU (for headless screenshots), and `/?hero-poster` renders the poster source.

**Working in GitHub Codespaces:** `.devcontainer/devcontainer.json` sets up Node.js 22 and runs `npm ci` when the codespace is created. Run `npm run dev` and open the forwarded port 3000 in your own browser (the codespace has no GPU; your browser draws the 3D). Check your first commit uses your `...@users.noreply.github.com` email. Stop the codespace when done to save free hours.

**How a section task works:** create `src/components/sections/<Name>.tsx`, then in `src/app/page.tsx` replace that section's placeholder `<Section>` with it. Keep the same `id` and heading id so the menu, anchors and active highlight keep working. Use `Section`, `SectionHeading`, `Card` and `Button` from `src/components/ui/`, and read all text from `src/content/`. Never add new routes (one-page rule; the only exceptions are Privacy, Terms and the service pages).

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
- [x] Choose and set the typeface: Plus Jakarta Sans for body text, Unbounded for display headings, both self-hosted (DECISIONS #13)
- [x] Build `ui/` basics: Button, Container, Section, SectionHeading, Card (Derrick)
- [x] Build Header with navigation and "Get in Touch" button (Derrick; redesigned 2026-12-04 as the floating glass capsule)
- [x] Build Footer (Derrick)
- [x] Move all copy from the requirements into `src/content/` (Derrick)
- [x] Homepage shell, Privacy and Terms placeholder pages (Derrick)

### Phase 2: Homepage sections
Each task: build `src/components/sections/<Name>.tsx`, swap it into `src/app/page.tsx` for the matching placeholder, keep the section `id` unchanged, read text only from `src/content/`. Check the requirements section named in brackets before starting. Add no routes. The component names below are a starting point: aim for a masterpiece, not the minimum (see `.kiro/steering/00-team-workflow.md` section 6). Propose a bold direction, build it fully with motion and effects, and verify it with screenshots at mobile, tablet and desktop before pushing.

- [ ] **Social proof** (hidden for now; agree the design and placement with the team first) (5.2, DECISION #1): `SocialProof.tsx`, a row headed "Technologies and platforms we work with" with names from `src/content/techStack.ts`. Genuine technologies only; no client logos, no invented numbers. Render it inside the hero through `<Hero socialProof={<SocialProof />} />` (the space under the buttons is reserved for it). Then remove the separate `social-proof` placeholder section: delete its entry from `homeSections` in `src/content/navigation.ts` and its heading in `src/app/page.tsx`, and give the row `id="social-proof"` if an anchor is still wanted.
- [x] **Services** (`id="services"`, 5.3, DECISION #3): bento layout with moving visuals (Derrick, 2026-12-05).
- [x] **How we work** (was Process; `id="how-we-work"`, 5.4, DECISION #10): joined steps, What to expect strip, Start a Project (Derrick, 2026-12-07).
- [ ] **Case studies** (consider off-white, see the rhythm note under Current state) (`id="case-studies"`, 5.5, section 6): `CaseStudies.tsx` with one `Card` per entry in `src/content/projects.ts` (name, client, problem, result, tools, live link opening in a new tab with `rel="noopener noreferrer"`). Full write-ups already exist on the service pages (`ProjectCaseStudy`), and the screenshots are in `public/images/`; the homepage section can link to `/services/web-development#projects` or reuse `ProjectCaseStudy`.
- [ ] **Tech stack** (`id="tech-stack"`, 5.6): `TechStack.tsx` listing each group in `src/content/techStack.ts` as a `Card` with its items. Text only; no logos until usage rights are checked.
- [ ] **Testimonials** (`id="testimonials"`, 5.7): leave hidden. When real, permitted quotes exist, add them to a new `src/content/testimonials.ts`, build `Testimonials.tsx`, and remove `hidden: true` from the testimonials entry in `src/content/navigation.ts` and from the filter in `page.tsx` if needed.
- [x] **About** (`id="about"`, 5.9, section 7): mission and vision, core values, why choose us, team cards (Derrick, 2026-12-07).
- [ ] **Final CTA** (`id="get-started"`, 5.8): `FinalCta.tsx` using `company.cta` (heading, banner, text) and a primary `Button` labelled `company.cta.button` linking to `/#contact`.
- [ ] **Contact** (`id="contact"`, 5.10 and 8): `Contact.tsx` with the fields in `contactFormFields` from `src/content/contact.ts`, the details from `contact`, and `workingHours`. Placeholders stay visibly marked. Form sending (server-side validation, spam protection) is a separate task once the organization email exists; build the layout and form UI first.

### Phase 3: Polish
- [ ] Site-wide motion system and transitions between sections (ambitious, reduced-motion safe)
- [ ] Accessibility pass
- [ ] Performance pass (images, Core Web Vitals). Baseline on 2026-12-04, Lighthouse mobile in the sandbox: Performance 92–99, Accessibility 100. Re-run it after each big section.
- [ ] SEO: metadata, Open Graph image, sitemap, robots, structured data
- [ ] Privacy Policy and Terms pages
- [ ] Analytics

### Phase 4: Launch
- [ ] Confirm before launch (About section uses the approved wording until then): founder titles (DECISION #5), the spelling "Wycliff Opella" (DECISION #6), and the word "global" in the About paragraph (DECISION #8)
- [ ] Add Derrick's headshot (the requirements link is on Google Drive and is not hotlinked; save the file to `public/images/team/` and add it in `team.ts`)
- [ ] Add Wycliff's headshot and GitHub link when ready (pending)
- [ ] Replace all placeholders with real contact details
- [ ] Connect the final domain
- [ ] Final review by all three founders

## Done

- [x] Environment setup: Next.js scaffold, brand tokens, steering rules, team docs (Derrick)
- [x] Production URL added to this file (Derrick)
- [x] Phase 1 foundation: content files, UI blocks, header, footer, homepage shell, one-page rule (Derrick)
- [x] Hero: Living Ribbon X with shader aurora, synced headline, poster fallback (Derrick, 2026-12-04), replaced the same day by:
- [x] Hero: Liquid Glass Monolith, a full-width wordmark refracted by a liquid-glass X, with a centred layout on all screens (Derrick, 2026-12-04), replaced by:
- [x] Hero: Obsidian Core, a turning black cube with the X emblem and 3D ELEVATE letters on a light studio brand floor (Derrick, 2026-12-05)
- [x] Navigation redesign: floating glass capsule, gliding indicator, progress line, full-screen mobile menu (Derrick, 2026-12-04)
- [x] Header: sticky on all screens; full-width desktop bar, clear at the top then dark navy glass (Derrick, 2026-12-05)
- [x] How we work section and its menu item (Derrick, 2026-12-07)
- [x] About ElevateX section (Derrick, 2026-12-07)

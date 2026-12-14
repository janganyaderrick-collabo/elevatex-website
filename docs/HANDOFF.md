# Handoff: current state of the project

Read this first when you start a session. Update it at the end of every session.

**Last updated:** 2026-12-12, by Derrick (official ElevateX logo everywhere: header, menu, footer, favicon, social image); hero redesign by Anthony (dark hero with the "Elevate X" metallic globe; Trusted by strip hidden; Case Studies and Tech Stack deleted) rebased on top
**Production site:** https://elevatex-website-opal.vercel.app/
**Repository:** https://github.com/janganyaderrick-collabo/elevatex-website

## Current state

The site is a **one-page website** plus one page per service, `/services/<id>` (DECISIONS #15, amended 2026-12-09).
- **Header** (`src/components/layout/Header.tsx`): sticky on every screen size; it always stays at the top and never hides on scroll.
  - **Desktop and laptop (1024 px and wider):** a full-width bar from one screen edge to the other, square corners. Logo left, links centred, "Get in Touch" right, lined up with the hero buttons. Dark navy from the top of the page (the globe template, 2026-12-09; it used to be clear at the top); once you scroll it gains a soft glow. A faint brand-gradient line and the reading-progress line run along its bottom edge.
  - **Phones and tablets:** the floating dark capsule with the full-screen menu.
  - **On both:** a filled indigo pill (faint indigo border) glides to the section on screen. Menu: Home, Services, About, Portfolio (links to Services), How We Work, Contact; then "Get in Touch". On phones and tablets the capsule has a fine indigo-cyan-purple border. Case Studies and Tech Stack were deleted on 2026-12-11.
  - **Menu hover (2026-12-11):** desktop links use `.nav-link`; hover and keyboard focus turn the text cyan with a cyan-to-purple underline. Mobile overlay links show the same colours on hover and focus.
  - **Sound (2026-12-11):** `SoundToggle.tsx` sits after "Get in Touch". It plays a generated ambient beat (Web Audio, no files) after the visitor's first click, tap or key press (browsers block sound before that). On/off is saved in `localStorage`; reduced motion stops auto-start; it pauses when the tab is hidden. Labels are in `src/content/sound.ts`. Please check the sound by ear.
- **Logo** (2026-12-12): the official ElevateX Technologies logo is used everywhere through one component, `src/components/brand/Logo.tsx` (`variant="full"`, `"mark"` or `"auto"`). Never redraw or retype it.
  - **Where it appears:** header bar (desktop 40 px high, phones and tablets 34 px; below 360 px wide it switches to the EX mark), the mobile menu (the same header bar stays on top of it), the footer (52 px), the Graphic Design & Branding tile in Services (the EX mark on its construction guides), the browser tab and home-screen icons, and the social sharing image. All of these are dark backgrounds; the logo's "Elevate" and TECHNOLOGIES are white, so do not place it on a light background (a dark-text version is needed from the designer for that).
  - **Files:** `public/brand/elevatex-logo-source.png` is the supplied artwork, unchanged (moved here from `public/images/ElevateX logo horizontal brand.png`, same file). Everything else in `public/brand/` is made from it by `scripts/logo/build_logo_assets.py` (instructions inside): transparent masters, full lockup and mark in WebP and PNG at several widths, favicons, `icon-192/512.png`, `apple-touch-icon.png`, `og-image.jpg`. Re-run it if the source file changes.
  - **SVG:** if the designer supplies `public/brand/elevatex-logo.svg` (and `elevatex-mark.svg` for the mark), the Logo component uses them automatically on the next build (`next.config.ts`). The traced file `elevatex-logo-rebuild.svg` is an experiment and is **not** used (see the Phase 1 note).
  - **Not logos (left as they are):** the hero headline and the "ElevateX Tech" lettering on the hero's 3D ring are type, not the logo. `--color-logo-ink` (#00051c) still colours the menu bar, which was matched to the old boxed PNG; with the transparent logo it is no longer needed for that, but the bar was kept exactly as it was.
- **Hero** (`src/components/sections/hero/`): restyled on 2026-12-11 (Anthony) as a dark cinematic studio with the "Elevate X" metallic globe (DECISIONS #17, #18). The header was not changed.
  - **Background:** deep navy to near-black gradient with an indigo and purple glow behind the globe and a faint grid (`.hero-studio`). At the bottom of the text and globe block a 1 px purple-cyan horizon line (`.hero-horizon`) with a soft glow above it and a lit floor below it. A fine neon line marks the join with Services (`.hero-seam`). All static CSS.
  - **Layout:** from 1024 px, text left and globe right (a two-column grid inside `Container`, so the text lines up with the header logo). Below 1024 px the text comes first, centred, and the globe follows under it.
  - **Text and actions** (copy in `company.hero.headline`, `company.hero.subheadline`, `company.positioning`): the `h1` "ElevateX" with the X in a purple-to-cyan gradient (`.hero-x`), the line "Innovate. Build. Elevate." with "Elevate." in a purple gradient (`.hero-accent`), the light-grey sentence, then "Start a Project →" (purple-to-blue pill, `.hero-primary`, `/#contact`) and "▶ Explore Our Work" (transparent with a thin white border, `.hero-secondary`, `/#services`) side by side on every width.
  - **Globe ("Elevate X"):** a metallic sphere (painted studio reflection, specular highlight, neon purple and cyan rim) with the land in glowing cyan-white dots, a faint grid and light running along routes from Nairobi to Lagos, Accra, Cairo, Johannesburg, Dubai and London (decorative; they show reach, not offices or clients). A tilted neon axis runs out of both poles, and three neon orbit rings (cyan, purple, cyan) circle it with comets of light and a gentle sway. It turns slowly west to east, starting with Africa facing you. The neon halo, the glow on the floor and its reflection are CSS (`.hero-halo`, `.hero-floor-glow`, `.hero-reflection`). The stage has the accessible name in `heroCopy.objectLabel` (poster `alt`).
  - **Trusted by strip:** "Trusted by Global Innovators" with white Google, Microsoft, Meta, AWS, Oracle and IBM marks at the bottom of the hero (`TrustedBy.tsx`, content in `src/content/trustedBy.ts`). Requested by the user; ElevateX has **no confirmed relationship** with these companies, so it is **hidden** (`hidden: true` in `trustedBy.ts`, 2026-12-11). Set `hidden: false` only once the relationships are confirmed. The marks are simple generic wordmarks, not official logo artwork.
  - **Pause button:** top right of the globe stage on every screen size (moved from bottom right so it no longer sits on the floor reflection), shown only while the live globe runs; dark glass style.
- **Section rhythm** (DECISIONS #17): the hero is dark now, like Services, How we work and About; the hero-to-Services join is handled by `.hero-seam` and the change of field.
- **Services** (`src/components/sections/services/`): finished, bento layout on the "Brand ink" field (indigo-to-violet gradient with a cyan glow and a fine grid). Five glossy black tiles (like the cube's faces), each with a moving visual built in code: a custom website design in a browser with its phone version floating in front (no client screenshots), an AI workflow, a search result climbing, the X being drawn with the brand palette, and a phone app. Visuals animate only while on screen (`InViewTile` sets `data-play`); with reduced motion they show their finished state. Tiles are visible from the start (no scroll entrance). **The whole tile is a link** to that service's page. **Background (2026-12-12):** a code-built skyline scene, not a stock photo (no licensed photo matched the reference; no photographer, no licence needed, nothing third-party). Source: `scripts/build-services-bg.mjs` (SVG drawn with a seeded generator, rendered by `sharp`), output `public/images/services/services-skyline.webp` (2560x1100, about 39 KB; Next serves AVIF about 20 KB at 1440 px) and `src/components/sections/services/skylineBlur.ts` (blur placeholder). Shown by `Services.tsx` through `next/image` (lazy, `sizes="100vw"`, `object-position` 72% on phones so towers stay visible) under `.services-skyline-fade` (navy fade on the left for text contrast). Homepage only: `.services-field--sky` (service pages keep the Brand ink field). **To swap it:** replace the webp (same name, about 2560x1100, dark on the left) and the blur string in `skylineBlur.ts`, or edit the script and run `node scripts/build-services-bg.mjs`. Tiles are glassy dark with a neon edge and a hover light sweep and tilt (transform and opacity only, off with reduced motion); each shows a kicker and capability chips (`kicker`, `techTags` in `services.ts`; section wording in `servicesSectionCopy`). Styles and animations: the "Services" block in `globals.css` (`svc-` classes).
- **Service pages** (`src/app/services/[slug]/page.tsx`, `ServicePage.tsx`, `ProjectCaseStudy.tsx`): intro on Brand ink (name, sentence, intro, the tile's visual, "What this service covers" from `includes` in `services.ts`), then "Projects we've delivered" on navy: each project in `projects.ts` linked from the service's `projects` list, with screenshot, client, team, challenge / what we built / result, key features, architecture layers, tech stack and site structure. Services with no real project yet (AI, Branding, Mobile) show an honest "Case studies on the way" panel. To add a project to a service: add it to `projects.ts` (all fields) and its id to that service's `projects` in `services.ts`. Off the homepage the header is always the dark bar and menu links go back to the homepage sections.
- **Smooth scrolling (2026-12-09):** no section hides content until it scrolls in (the `RevealOnView` entrances in How we work and About were removed, at Derrick's request). Card hovers move only by transform and switch their glow without a transition (`hover-glow`), the header bar has no backdrop blur, and the cube stops drawing once two thirds of it has scrolled away. Keep new effects to transform and opacity, and don't animate large blurred shadows.
- **How we work** (`src/components/sections/how-we-work/HowWeWork.tsx`, `id="how-we-work"`, after Services): finished. Navy field with a soft aurora; the four steps (Discover, Design, Build, Launch & Grow) joined by one gradient line through their icon nodes (across on desktop, down the left on phones, hidden on tablets where the steps are two by two); a "What to expect" panel; and the hero's "Start a Project" button. All wording is in `src/content/process.ts`. Everything is visible from the start (styles in the "How we work" block of `globals.css`, `hww-` classes). Icons come from the new `src/components/ui/icons.tsx` (hand-drawn, no library).
  - **Rhythm note (please decide):** DECISIONS #17 planned Process as off-white. Derrick's spec asked for navy, so Services (Brand ink, dark), How we work (navy) and About (navy) are dark sections; Case Studies was deleted on 2026-12-11, so the old suggestion to make it off-white no longer applies.
- **About** (`src/components/sections/about/About.tsx`, `id="about"`, after Services): finished, refreshed 2026-12-11 (larger title and body type, glass cards with cyan and purple glows). Navy field with a soft aurora and a faint "ABOUT" watermark. Four blocks: the About paragraph with the three value-proposition rows and the mission and vision cards; the four core values; a "Why choose ElevateX" panel; and the three team cards. Wording is in `src/content/about.ts`. Team cards (bios, roles, skills, links, photos) are in `src/content/team.ts`. Everything is visible from the start (styles in the "About" block of `globals.css`, `abt-` classes).
  - **Adding a photo:** save a square image (at least 200 × 200) to `public/images/team/`, then add `photo: { src: "/images/team/derrick.jpg", alt: "Portrait of Derrick Omwanza Atandi" }` to that person in `team.ts`. The card shows it as a circle, and the initials remain the fallback.
  - **Adding a link:** add `{ platform: "GitHub", url: "..." }` to that person's `links` in `team.ts` (GitHub and LinkedIn icons exist).
  - **"Global Support" left out on purpose:** the company profile mockup lists it under "Why choose ElevateX", but it conflicts with the current "online presence for now" status. Add it back only if the team can offer it.
- **Social proof row** (DECISION #1): hidden for now (`hidden: true` in `src/content/navigation.ts`). Its dark placeholder band broke the light flow from the hero into Services.
- **Other sections**: still show only their heading. All copy lives in `src/content/`, and the UI blocks are in `src/components/ui/`. Privacy and Terms are placeholder pages. Testimonials is hidden.

**Hero notes for whoever touches it next:**
- **How the 3D loads:**
  - Every screen shows the poster `public/images/hero-globe-poster.png` at once. The live globe's first frame matches it, and the poster is hidden in the same moment the globe appears.
  - **Web Worker (current Chrome, Edge, Firefox, Safari 17+):** the scene runs in `globeWorker.ts` on an OffscreenCanvas, off the page's main thread.
  - **Fallback (no WebGL in workers):** the scene runs on the page once it has loaded, built in short steps.
  - With reduced motion, or without a hardware GPU, visitors keep the poster (no Pause button then).
- **Smoothness:** unlit shaders only (no lights or textures; the metal look is painted in the sphere's shader), about 8,000 dots in one draw call. The globe stops drawing while the page is being scrolled and carries on 150 ms after; it also stops when less than a third of it is on screen, when the tab is hidden, and when Pause is pressed.
- **The scene never touches the page:** `globeScene.ts` gets the stage size and an on/off signal from `HeroVisual.tsx`. Keep it that way: no `document` or `window` in `globeScene.ts`.
- **Baked data:** `globeData.ts` holds the land dots (Natural Earth 1:50m, public domain) and the outlines of "ElevateX Tech" in Unbounded (unused since the ribbon became neon rings on 2026-12-11; left in place). Re-run `node scripts/build-globe-data.mjs` after changing the dot spacing, the ring text or the font (it takes about a minute). `world-atlas`, `topojson-client` and `d3-geo` are dev dependencies for this script only; the page never loads them.
- **If you change the globe, the routes, the axis or the rings** (`globeScene.ts`), re-render the poster `public/images/hero-globe-poster.png`:
  1. `npm run build`, then `npm run start` (port 3000).
  2. `npm install --no-save playwright-core` (not a project dependency; leaves `package.json` alone).
  3. PowerShell: `$env:CHROME_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"; node scripts/render-hero-poster.mjs` (add `$env:SOFTWARE_GL="1"` on a machine without a GPU).
  4. Stop the server and `npm run build` again so the new image is picked up.
- **Keep in sync:** `heroLayout()`, `FIT_H`, `FIT_W` and `POSTER_SIDE` in `globeScene.ts` are mirrored by `.hero-stage`, `.hero-poster`, `.hero-halo`, `.hero-floor-glow` and `.hero-reflection` in `globals.css`. Change them together, or the poster, the halo and the live globe won't line up. The widest ring (radius 1.42) just fits inside `FIT_W`; shrink rings rather than changing the constants.
- The `socialProof` prop of `<Hero />` can hold a row under the buttons (kept for the technologies row); agree its design first. The Trusted by strip is rendered separately at the hero bottom.
- **Known, not from this change:** at exactly 1024 px the desktop header bar wraps "How We Work" and "Get in Touch" onto two lines (header untouched on 2026-12-11 by request).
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
- [x] Official logo on the site from the supplied artwork (Derrick, 2026-12-12). Still needed from the designer:
  - **Vector files:** `elevatex-logo.svg` (full lockup) and `elevatex-mark.svg` (EX mark), with the wordmark as outlines. The raster cut-out is clean at every size the site uses, but a vector is sharper at large sizes and needs no background removal.
  - **A transparent PNG export** of the logo (no background, no light streaks), in case the SVG takes time. The current transparent files were cut from an image on navy: the light bloom baked around three corners of the EX was removed and two bloom bumps were trimmed back to the shape edges by hand; a designer's export avoids that.
  - **A dark-text version** (navy "Elevate" and TECHNOLOGIES) for any future light background. No light background uses the logo today.
  - **Vector rebuild experiment** (`public/brand/elevatex-logo-rebuild.svg`, made by `scripts/logo/rebuild_svg_experiment.py`): traced outlines with fitted gradients, rendered at the artwork's size and compared pixel by pixel on navy. The shapes match closely (overlap 98.6 %), but the colours do not: average colour difference 54/255, 36 % of logo pixels off by more than 48/255. The glossy shading is flattened and the final X lost its own gradient. Not close enough, so it is **not used**; the raster files stay.

### Phase 2: Homepage sections
Each task: build `src/components/sections/<Name>.tsx`, swap it into `src/app/page.tsx` for the matching placeholder, keep the section `id` unchanged, read text only from `src/content/`. Check the requirements section named in brackets before starting. Add no routes. The component names below are a starting point: aim for a masterpiece, not the minimum (see `.kiro/steering/00-team-workflow.md` section 6). Propose a bold direction, build it fully with motion and effects, and verify it with screenshots at mobile, tablet and desktop before pushing.

- [ ] **Social proof** (hidden for now; agree the design and placement with the team first) (5.2, DECISION #1): `SocialProof.tsx`, a row headed "Technologies and platforms we work with" with a short list of names written directly in the component (the old `techStack.ts` was deleted on 2026-12-11). Genuine technologies only; no client logos, no invented numbers. Render it inside the hero through `<Hero socialProof={<SocialProof />} />` (the space under the buttons is reserved for it). Then remove the separate `social-proof` placeholder section: delete its entry from `homeSections` in `src/content/navigation.ts` and its heading in `src/app/page.tsx`, and give the row `id="social-proof"` if an anchor is still wanted.
- [x] **Services** (`id="services"`, 5.3, DECISION #3): bento layout with moving visuals (Derrick, 2026-12-05).
- [x] **How we work** (was Process; `id="how-we-work"`, 5.4, DECISION #10): joined steps, What to expect strip, Start a Project (Derrick, 2026-12-07).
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
- [x] Hero: dark studio, Elevate X metallic globe, Trusted-by strip (Anthony, 2026-12-11)
- [x] Case Studies and Tech Stack homepage sections deleted completely (navigation entries, `techStack.ts`, hero "Explore Our Work" button now links to `/#services`). Per-service "Projects we've delivered" pages are unchanged (Anthony, 2026-12-11)

- [x] Menu hover in logo colours, About refresh, ambient sound toggle, footer accent line (Anthony, 2026-12-11)
- [x] Brand colour palette updated to match logo: `#6a4ff7` indigo, `#00d4ff` cyan, `#b44fff` purple, `#080c1a` navy, `#f0f4ff` off-white (Anthony, 2026-12-11)
- [x] Wordmark rebuilt as SVG EX monogram + divider + ElevateX/TECHNOLOGIES text (Anthony, 2026-12-11)
- [x] Hero globe ring and comet colours updated to match new palette (Anthony, 2026-12-11)
- [x] Production URL added to this file (Derrick)
- [x] Phase 1 foundation: content files, UI blocks, header, footer, homepage shell, one-page rule (Derrick)
- [x] Hero: Living Ribbon X with shader aurora, synced headline, poster fallback (Derrick, 2026-12-04), replaced the same day by:
- [x] Hero: Liquid Glass Monolith, a full-width wordmark refracted by a liquid-glass X, with a centred layout on all screens (Derrick, 2026-12-04), replaced by:
- [x] Hero: Obsidian Core, a turning black cube with the X emblem and 3D ELEVATE letters on a light studio brand floor (Derrick, 2026-12-05)
- [x] Navigation redesign: floating glass capsule, gliding indicator, progress line, full-screen mobile menu (Derrick, 2026-12-04)
- [x] Header: sticky on all screens; full-width desktop bar, clear at the top then dark navy glass (Derrick, 2026-12-05)
- [x] How we work section and its menu item (Derrick, 2026-12-07)
- [x] About ElevateX section (Derrick, 2026-12-07)

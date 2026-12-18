# Work log

One entry per session. Newest entry at the TOP. Never edit or delete old entries; add a correction in a new entry instead.

## Entry template

```
### YYYY-MM-DD · <Founder name> · <short title>
- **Task:** what the session set out to do
- **Changed:** files or sections changed
- **Result:** what is now live on production
- **Check on production:** where on the site to look
- **Decisions or assumptions:** anything chosen without the team, so others can challenge it
- **Left unfinished / next:** what the next person should pick up
```

---

### 2026-12-18 · OpenCode session · Phase 3 polish pass (header fit, accessibility audit, SEO, performance)
- **Task:** finish the approved Phase 3 polish pass: fix the 1024 px desktop header wrap, run a full accessibility and responsive audit across every route, add SEO routes/metadata/structured data, and complete a performance check. No new public routes beyond Privacy and Terms (plus an on-brand 404 page).
- **Changed:**
  - `src/components/layout/Header.tsx`: desktop bar side padding tightened at 1024 px (`lg:pr-8 lg:pl-8`, `xl:pr-12 xl:pl-12`); nav links `px-3 xl:px-4 whitespace-nowrap`; CTA `px-4 xl:px-5 whitespace-nowrap`.
  - `src/lib/seo.ts` (new): `siteUrl` (from `VERCEL_PROJECT_PRODUCTION_URL` on Vercel, falling back to `https://elevatex-website-opal.vercel.app` until the final domain), `absoluteUrl`, `pageMetadata` (title, description, canonical, full Open Graph/Twitter), `organizationJsonLd` and `serviceJsonLd`.
  - `src/components/seo/JsonLd.tsx` (new): JSON-LD script renderer that escapes `<` as `\u003c`. The root layout adds Organization JSON-LD to every page; `/services/[slug]` adds Service JSON-LD.
  - `src/app/layout.tsx`: homepage metadata through `pageMetadata`; Organization JSON-LD added; `<body>` uses `font-sans`; fonts switched to `next/font/local`.
  - `src/app/services/[slug]/page.tsx`, `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`: metadata through `pageMetadata` (canonical/OG/Twitter); Privacy and Terms keep their placeholder legal copy.
  - `src/app/sitemap.ts`, `src/app/robots.ts` (new): static `/sitemap.xml` (homepage, five service pages, Privacy, Terms) and `/robots.txt` (allow all, sitemap link); no `lastModified` so both stay static under Cache Components.
  - `src/app/not-found.tsx` + `src/content/notFound.ts` (new): on-brand 404 ("Page not found.") with "Back to home" and "Explore our services"; clears canonical/OG/Twitter metadata (`alternates`, `openGraph`, `twitter` set to `null`) while Next.js sends `robots: noindex`.
  - `src/app/page.tsx`, `src/components/sections/services/ServicePage.tsx`, `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, `src/app/not-found.tsx`: `tabIndex={-1}` on every `<main id="main-content">`, so activating "Skip to content" moves keyboard focus to the main landmark.
  - Fonts: copied the Latin Plus Jakarta Sans variable woff2 and Unbounded 800 woff2 (with their OFL license files) from the installed `@fontsource*` packages into `src/fonts/`; `layout.tsx` loads them with `next/font/local` (`--font-jakarta`, `--font-unbounded`, `display: "swap"`, metric-matched fallbacks) and `globals.css` maps `--font-sans` / `--font-display` to those variables. Next.js preloads both woff2 files through the response `Link` header. The `@fontsource*` packages are no longer imported (still listed in `package.json`); `public/fonts/unbounded-800.woff` stays for `scripts/build-globe-data.mjs`.
  - `docs/HANDOFF.md`: current-state notes for the 1024 px header, 404, SEO/structured data, fonts, skip link and audit; Phase 3 checklist updated.
- **Result:** committed and pushed to `main` on 2026-12-18 (Vercel deploy triggered). Production: the header fits on one line at 1024 px; every route has canonical/OG/Twitter metadata, Organization JSON-LD (plus Service JSON-LD on service pages), `/sitemap.xml`, `/robots.txt` and an on-brand 404; the skip link focuses the main landmark; fonts are self-hosted/preloaded with metric-matched fallbacks and no font-swap CLS.
- **Checks run:**
  - `npm run lint` and `npm run build` pass (final build after the font switch; `/sitemap.xml`, `/robots.txt` and the 404 page are static).
  - Header measured on the final build at 1024, 1100, 1200, 1279, 1280, 1366 and 1440 px: all six links single-line (39 px), CTA single-line, no overlaps, horizontal overflow 0; screenshots reviewed at 1024 and 1280 px.
  - Full headless-Chrome audit on all 8 public routes at 390 and 1280 px plus the homepage at 320, 768, 1024, 1440 and 1920 px: 0 horizontal overflow, 0 axe-core violations, one `<main>` and one `<h1>` per route, 0 console errors except the expected 404 document response on `/does-not-exist`.
  - Metadata verified on live HTML: canonical and `og:url` on `/`, all five service pages, `/privacy` and `/terms`; 404 has `robots: noindex` and no canonical/`og:url`; Organization JSON-LD on normal pages, Organization + Service JSON-LD on service pages; sitemap lists 8 URLs; robots.txt allows all and points to the sitemap.
  - Keyboard/accessibility: visible 2 px focus outlines through the desktop tab order; mobile menu traps Tab, Escape closes and returns focus to the toggle, overlay links navigate; reduced motion disables orbit/CTA animations and smooth scroll and shows the hero poster; skip link moves focus to `MAIN#main-content` on `/`, `/services/web-development`, `/privacy`, `/terms` and `/does-not-exist` with axe 0.
  - Performance (after the font switch): response `Link` header preloads both `.woff2` files (~27 KB + ~22 KB); cold page transfer ~0.26–0.36 MB; images served as AVIF/WebP; CLS probes 0 on desktop routes and ≤0.004 on slow-mobile runs (font-swap CLS on `/services/ai-automation`, previously ~0.03–0.07, is gone). Lighthouse 13.7.0: Accessibility, Best Practices and SEO 100 on every run; homepage mobile Performance 64 (FCP 1.0 s, LCP 2.2 s, CLS 0), service page mobile 61 (FCP 2.1 s, LCP 2.1 s, CLS 0), homepage desktop 71 (FCP 0.8 s, LCP 0.8 s, CLS 0, TBT 480 ms). A pre-existing background Chrome GPU process held CPU near 100% during these runs, so Performance scores, TBT and speed index are dominated by machine load and are not comparable to the earlier 92–99 sandbox baseline.
- **Check on production:** header at exactly 1024 px; page source/SEO tags on `/` and a service page; `/sitemap.xml`, `/robots.txt` and an unmatched URL (404); keyboard skip link and mobile menu; re-run Lighthouse on an idle machine for a clean Performance baseline.
- **Decisions or assumptions:**
  - Added an on-brand 404 page as 404 handling; it overrides the root layout's canonical/OG/Twitter metadata with `null` and relies on Next.js for `noindex`.
  - `sitemap.ts` omits `lastModified` so it stays static under Cache Components.
  - Moved font loading to `next/font/local` using copies in `src/fonts/` (OFL licenses included) so Next.js preloads the files and generates metric-matched fallbacks; this removed the measured font-swap layout shift on service pages. The unused `@fontsource*` packages were left in `package.json` because that file already had unrelated uncommitted changes; remove them in a later dependency cleanup.
  - Kept the existing content rules: no invented clients, testimonials, stats or contact details; Privacy/Terms copy stays placeholder; the contact form still does not send until delivery is connected.
- **Left unfinished / next:**
  - Contact delivery endpoint and real contact/social details (blocked on organization email, phone, WhatsApp and social accounts).
  - Real Privacy Policy and Terms copy, analytics selection, final domain, vector logos, and real social proof/testimonials/projects.
  - Re-run Lighthouse on an idle machine before launch for a clean Performance baseline.
  - Optional dependency cleanup: drop `@fontsource-variable/plus-jakarta-sans` and `@fontsource/unbounded` from `package.json` when it is next touched.

---

### 2026-12-17 · Derrick, with Kiro · How we work: CSS 3D motion from the reference
- **Task:** make "How we work" (`#how-we-work`) match Derrick's CSS-3D reference in look and motion. Keep all wording, colours, the anchor and the layout. Use CSS 3D transforms and a small client script only, and animate only transform and opacity.
- **Changed:**
  - `src/components/sections/how-we-work/HowWeWork.tsx`: perspective stage; two rigs (the steps, and "What to expect"); node and tile stagger (`--d`); travelling-light tracks; card glare; text depth classes. The big step number is now `::after` from `data-n`.
  - `src/components/sections/how-we-work/HowWeWorkMotion.tsx` (new client component): rig tilt and idle sway (rAF), card tilt and glare, IntersectionObserver and `visibilitychange` pausing, full cleanup on unmount.
  - `src/app/globals.css`, "How we work" block: stage, rig, depths, node bob and ring, travelling light (`hww-travel-x`, `hww-travel-y`), card tilt, tile bob, the paused rule and the reduced-motion rules.
- **Result:** pushed to `main` (`03acabc`, plus a date-fix in the comments with this docs commit).
- **Checks run:**
  - Lint, `tsc --noEmit` and build pass.
  - Headless Chrome at 390, 768 and 1440 px, with motion on and reduced motion, pointer over and away. No horizontal overflow. The section pauses and freezes off-screen. Reduced motion shows no tilt, bob, ring or light.
  - Nav: the #how-we-work anchor, active highlight, URL hash, deep link, mobile menu and keyboard tab order (four cards, then "Start a Project") all work.
  - Lighthouse mobile, 4 runs each:
    - With this change: Performance 83, 86, 85, 86; Accessibility 100 in all runs.
    - `main` before it: Performance 89, 85, 84, 85.
    - The site is already under 90 because of TBT (about 500 ms) from elsewhere on the page. This section doesn't change that measurably.
- **Check on production:** How we work with a mouse (tilt, card glare), on a phone (light runs down the left line), and with reduced motion (flat).
- **Decisions or assumptions:**
  - Two rigs, not one, so tilted cards don't cut through the panel.
  - The travelling light moves by transform with container query units, instead of animating `left`.
  - Card fill and accents use the brand tokens via `color-mix`, not the reference's literal hexes (project rule).
  - `overflow-hidden` and `hover-glow` were removed from the cards, because they flatten the 3D.
  - The panel border needed a transparent outline to stop it breaking into dashes when tilted.
  - The "existing scroll-in animation" didn't exist (removed 2026-12-09), so nothing was re-added.
- **Left unfinished / next:**
  - Find and cut the ~500 ms TBT on mobile to bring Performance back above 90. Likely suspects are the hero globe and the newer sections; this needs a profile.
  - `SoundToggle.tsx` throws "AudioParam … non-finite" page errors during scripted navigation. These are not from this change and need a look.
  - The 1024 px header wrap is still open.

---

### 2026-12-17 · OpenCode session · Final CTA and Contact (Bucket A: conversion path)
- **Task:** build the closing Final CTA (`#get-started`) and the Contact section (`#contact`) with its form UI, keeping all unknown company details as visibly marked placeholders, and make the footer consistent with the new contact model. No push until the founder reviews the local result.
- **Changed:**
  - `src/content/contact.ts`: added optional `href` and required `icon` to `ContactDetail`; typed the contact record; replaced the unused field-name tuple with typed `contactFormFields` descriptors (name, email, optional phone/WhatsApp, service select, message); added `contactSectionCopy` and `contactFormCopy` (titles, notice, status, validation errors). Placeholder values, EAT working hours and empty `socialLinks` kept unchanged.
  - `src/content/company.ts`: added `href: "/#contact"` to `company.cta`.
  - `src/content/navigation.ts`: `get-started` now has `highlightAs: "contact"` so the header highlights Contact while the CTA is on screen.
  - `src/components/ui/icons.tsx`: added hand-drawn 24px `mail`, `phone`, `globe`, `clock` and `chevronDown` icons.
  - `src/components/ui/SectionHeading.tsx`: added optional `titleHighlightClassName` so the gradient phrase "in mind." stays on one line.
  - `src/components/sections/final-cta/FinalCta.tsx` (new): brand-gradient field with faint grid, cyan glow and two slow CSS orbit rings (echoing the hero globe), banner, display heading, supporting line, "Partner with ElevateX" button from `company.cta`, and a reply-promise line from `workingHours`.
  - `src/components/sections/contact/Contact.tsx` (new) + `ContactForm.tsx` (new client island): navy aurora field; direct-channel glass rows (email, phone, WhatsApp, location) each with an accent colour, icon and "Provisional" chip for placeholders; working-hours panel; social pills rendered only when `socialLinks` has entries; glass form card with fields from `contactFormFields`, service options from `services.ts`, inline errors linked with `aria-describedby`, focus moved to the first invalid field, values kept, and a polite live region. Delivery is not connected: notice and valid-submit status say clearly that nothing was sent.
  - `src/components/layout/Footer.tsx`: real contact details with `href` now render as links; placeholders stay bracketed and italic.
  - `src/app/page.tsx`: renders `<FinalCta />` and `<Contact />`; removed their stale placeholder-heading entries.
  - `src/app/globals.css`: added the "Final CTA" (`fcta-`) and "Contact" (`ctc-`) blocks with reduced-motion handling. Input boundaries use 36% off-white so the field edge stays at or above 3:1 against the card and fill; placeholder contrast raised to 60% with `opacity: 1`.
  - `docs/HANDOFF.md`: current-state notes for Final CTA, Contact, Footer and the real-detail publishing steps; Phase 2 checkboxes updated.
- **Result:** committed and pushed to `main` on 2026-12-17 after the founder asked for it and granted `DerrickOmwanza` write access as a collaborator on `janganyaderrick-collabo/elevatex-website`. On the homepage the CTA button scrolls natively to Contact without reloading, the header highlights Contact at both, and the form validates and reports honestly that messages are not yet delivered. Lint and production build pass.
- **Checks run:**
  - `npm run lint` and `npm run build` pass (13 static pages, 5 service pages).
  - Headless Chrome at 320, 390, 768, 1024, 1280, 1440 and 1920 px: no horizontal overflow, no runtime or console errors; CTA and Contact screenshots reviewed.
  - CTA button click and header "Get in Touch": native smooth scroll lands Contact 24 px below the desktop header with `#contact` in the URL and `aria-current="location"` on Contact; no page reload.
  - Form: empty submit shows required errors and focuses Name; bad email shows the email error; valid submit shows the honest "Nothing was sent" notice with values kept; optional phone accepts common formats.
  - Keyboard: inputs, select, textarea, submit and links show visible focus; reduced motion turns the CTA orbit animations off and keeps all content visible.
  - axe-core on `#get-started`, `#contact` and footer (initial and error states): 0 violations. Gradient-surface text contrast checked manually (AA).
- **Check on production (deployed Vercel URL):** homepage Final CTA and Contact at phone, tablet and desktop; verify the provisional chips, missing-delivery notice and form validation; confirm the CTA button jumps to Contact.
- **Decisions or assumptions:**
  - Form remains UI-only with no network call, as agreed, because no organization email exists yet; the notice/status wording is centralized in `contactFormCopy` for removal when the delivery endpoint is connected.
  - Contact section sits on a navy aurora field between the brand-gradient CTA and the navy footer, as approved.
  - New headings and form wording ("Tell us what you have in mind.", "Start a conversation", field hints/errors) are proposed copy kept in `src/content/contact.ts`.
  - Social lists stay hidden until real accounts exist; placeholders in the footer remain italic and bracketed while Contact rows carry an explicit "Provisional" chip and note.
  - To publish a real detail later: set `value`, `isPlaceholder: false`, and `href` in `src/content/contact.ts`; it becomes a link automatically in Contact and the footer.
  - The known 1024 px desktop header wrap ("How We Work", "Get in Touch") is pre-existing and was left for the Phase 3 accessibility/polish pass.
  - No new dependencies, routes, images or client bundles beyond `ContactForm.tsx`.
- **Left unfinished / next:**
  - Founder review on the deployed Vercel URL (this push triggers the deployment).
  - Pending team inputs: organization email, phone, WhatsApp number, social accounts.
  - Separate task once the organization email exists: contact form delivery endpoint (server-side validation, spam protection, sending) and removing the placeholder notice/status; add social icons if desired when accounts exist.

---

### 2026-12-12 · Anthony, with Kiro · Services skyline background and tile upgrade
- **Task:** give the Services section a background like the supplied reference image (blue-hour towers, violet sky, water, a curved white ribbon), without any of its text, and make the section look more high-tech.
- **Changed:** `scripts/build-services-bg.mjs` (new), `public/images/services/services-skyline.webp` (new), `src/components/sections/services/skylineBlur.ts` (new), `Services.tsx`, `ServiceVisuals.tsx` (richer visuals: terminal strip, agent graph, chart, design-system panel, phones), `src/content/services.ts` (`kicker`, `techTags`, `servicesSectionCopy`), and the Services block of `src/app/globals.css` (`.services-field--sky`, `.services-skyline-fade`, glass tiles, neon edge, light sweep, `.svc-chip`).
- **Result:** not committed or pushed yet.
- **Check on production:** the homepage Services section at desktop and phone widths; hover a tile; `/services/web-development` should look as before.
- **Decisions or assumptions:** no licensed photo matched the reference (see `.agents/tasks/services-skyline/image-research.md`), so the scene is drawn in code: the closest match, not an exact copy. No statistics, clients or logos added.
- **Left unfinished / next:** if the founders prefer a real photo, swap the file as described in HANDOFF.md.

---
### 2026-12-12 · Derrick · Official ElevateX logo everywhere
- **Task:** replace every logo and wordmark with the agreed official logo (supplied artwork), with favicons, a social sharing image and one Logo component. Kiro worked alone (Derrick offline) and made the calls listed below.
- **Where the old logo was (before changing anything):**
  - `src/components/layout/Wordmark.tsx`: the boxed PNG `public/images/ElevateX logo horizontal brand.png` (logo on its navy background with the light streaks), through next/image. Used in the header bar (`Header.tsx`, which is also the bar over the mobile menu) and in the footer (`Footer.tsx`).
  - Browser tab: `src/app/favicon.ico` was still the default Next.js icon.
  - No social sharing image or web app manifest.
  - The Graphic Design & Branding tile in Services drew its own X with SVG strokes.
  - Not logos: the hero headline and the "ElevateX Tech" lettering on the hero's 3D ring (type), and `public/images/Wycliff Design.jpeg` (not used anywhere on the site).
- **Changed:**
  - **Source file:** the requested source path `public/brand/elevatex-logo-source.png` did not exist. The project already had the same official logo at higher resolution (3920 × 800) at `public/images/ElevateX logo horizontal brand.png`, added by Anthony. It matches the image Derrick attached. It was moved, unchanged and byte for byte, to `public/brand/elevatex-logo-source.png`.
  - **Assets:** `scripts/logo/build_logo_assets.py` (new) makes everything in `public/brand/` from the source. See the script header for how the background is removed.
    - Transparent masters for the full lockup and the EX mark.
    - Full lockup in WebP and PNG at 288, 576, 864 and 1296 px wide.
    - EX mark at 48, 96, 144, 288 and 432 px.
    - `favicon.ico` (16, 32, 48), `favicon-16/32.png`, `icon-192/512.png`, and `apple-touch-icon.png` (180 px, navy, padded).
    - `og-image.jpg` (1200 × 630, navy with the indigo, cyan and purple aurora).
  - **Component:** `src/components/brand/Logo.tsx` (new) and the generated `logoAssets.ts`.
    - Explicit width and height. The header logo loads first.
    - A WebP and PNG `srcset`, so the browser picks the sharp file for each screen density.
    - Alt text "ElevateX Technologies".
    - Prefers `public/brand/elevatex-logo.svg` / `elevatex-mark.svg` automatically when they exist (flag set in `next.config.ts`).
  - **Header:** `Header.tsx` uses `<Logo variant="auto">`, 34 px on phones and tablets and 40 px from 1024 px, with the mark below 360 px. The link is now named "ElevateX Technologies, home" (was "…, back to top") and centres the logo vertically. Layout, scroll behaviour, highlight, "Get in Touch", the sound button and the capsule styling are unchanged.
  - **Footer:** `Footer.tsx` uses `<Logo height={52}>` with the same link name.
  - **Services tile:** `ServiceVisuals.tsx` now shows the real EX mark on the construction guides instead of a drawn X. It fades in and out with the swatches (`.svc-mark` replaces `.svc-draw` in `globals.css`).
  - **Metadata:** `layout.tsx` adds `metadataBase`, icons, Open Graph and Twitter card. `src/app/manifest.ts` is new.
  - **Removed:** `Wordmark.tsx`, the unused wordmark glint CSS, and the old PNG location.
  - **Experiment:** `public/brand/elevatex-logo-rebuild.svg` and `scripts/logo/rebuild_svg_experiment.py`. Not used; see HANDOFF.
  - **Dependencies:** none added to the site. The Python scripts need Pillow, NumPy, SciPy and scikit-image, installed only to run them.
- **Result:** the clean, transparent official logo shows in the header, mobile menu, footer and Services branding tile. The tab icon is the EX mark, and links shared on social media show the logo card.
- **Check on production:**
  1. Header at phone, tablet and desktop: no box or light streaks around the logo, and it is centred with the menu.
  2. Footer logo.
  3. Browser tab icon.
  4. Share the URL in WhatsApp or LinkedIn to see the card. It may be cached by those apps for a while.
- **Checks run in the sandbox:**
  - **Cut-out:** previewed on #0B0F1A, a purple gradient and white, and zoomed into the edges. No dark fringe; streaks and bloom removed.
  - **Screenshots:** before and after at 340, 390, 768 and 1440 px, motion on and reduced (`.kiro/artifacts/screenshots/cmp-*.png`, `logo-before-*`, `logo-after-*`).
  - **Alignment:** logo centre matches the bar centre at every width (390: 40/40, 768: 44/44, 1440: 32/32, same as the menu links). The screen-density test picked the 2x files.
  - **Accessibility:** link names and alt text checked, and the focus outline shows on the logo link.
  - **Build:** lint, `tsc --noEmit` and build pass.
  - **Lighthouse mobile** (the sandbox is noisy, so several runs):
    - **After, 8 runs:** Performance 79, 91, 81, 95, 80, 92, 98, 95, median 91.5. Accessibility 100, Best Practices 100, SEO 100.
    - **Before the change, 5 runs on the previous commit:** Performance 78, 75, 75, 75, 77.
    - The low runs come from blocking time not related to the logo (unattributed main-thread work, probably the hero globe and the sound engine).
- **Decisions or assumptions (please review):**
  1. Used the existing official PNG in the repo as the source, because the requested file was not there. It is the same artwork at higher resolution.
  2. The background had to be removed from a raster on navy. Light bloom is baked into the artwork around three corners of the EX. It was removed by keeping only the crisp shape edges, and two bloom bumps fused to straight edges were trimmed back to the measured edge lines (top-left corner of the E and the hypotenuse of the lower-right triangle). Nothing was redrawn. A designer's transparent export or SVG would still be better.
  3. **Sizes:** header 40 px (desktop) and 34 px (phones and tablets), footer 52 px, Services tile mark 132 px.
  4. **Tab icons** fill the full width with the mark, because the EX is wider than tall. Home-screen icons and the Apple touch icon put the mark on solid navy with padding.
  5. **Manifest added:** the project had no web app manifest, so `manifest.ts` was added for the 192 and 512 icons (name, short name, navy colours).
  6. **The social image** uses the production URL as its base until the domain is decided (DECISIONS #12).
  7. **Branding tile:** the drawn X replaced with the official mark. The same palette swatches stay, and the stroke-drawing animation becomes a fade and scale.
  8. **Logo link** still goes to `/#home` (top of the homepage), as every other home link on the site.
  9. **Header bar colour:** kept #00051c (matched to the old boxed PNG), as instructed. The transparent logo no longer needs it.
  10. **Steering note:** Derrick asked mid-task to make sure all logos are replaced. That is why the Services branding tile, which drew its own X, now shows the real mark too.
- **Left unfinished / next:**
  - Designer files: SVG lockup and mark, a transparent PNG export, and a dark-text version.
  - Site-wide main-thread time on mobile (hero globe and sound) to steady Lighthouse above 90.

---

### 2026-12-11 · Anthony · Dark hero, Elevate X globe, Trusted by strip
- **Task:** Restyle the home hero only (navigation bar untouched): dark navy studio with a neon horizon floor, text left and a rotating metallic "Elevate X" globe right, "ElevateX" headline with a gradient X, "Innovate. Build. Elevate.", two pill buttons, and a "Trusted by Global Innovators" logo row.
- **Changed:**
  - `src/components/sections/hero/Hero.tsx`: two-column layout from 1024 px (stacked below), new h1, sub-headline and buttons, horizon, floor reflection, seam line; `HeroCircuits` removed.
  - `src/components/sections/hero/globeScene.ts`: metallic sphere shader (painted reflection, specular, neon rim), cyan-white glowing dots, neon axis with pole caps, three neon orbit rings replace the lettered ribbon (no canvas texture any more). Constants `FIT_H`, `FIT_W`, `POSTER_SIDE` unchanged.
  - `src/components/sections/hero/HeroVisual.tsx`: Pause button restyled for dark; comment. No logic change.
  - New `src/components/sections/hero/TrustedBy.tsx` and `src/content/trustedBy.ts` (with a `hidden` flag).
  - `src/content/company.ts`: `hero.headline`, `hero.subheadline`, `heroCopy.objectName`, `heroCopy.objectLabel`.
  - `src/app/globals.css`: tokens `--color-hero-navy`, `--color-neon-indigo`, `--color-neon-cyan`, `--color-neon-purple`; the hero block rewritten (`.hero-studio`, `.hero-x`, `.hero-accent`, `.hero-horizon`, `.hero-reflection`, `.hero-seam`, `.hero-cta`, new button styles). Header and Services rules untouched.
  - `public/images/hero-globe-poster.png` regenerated; `scripts/render-hero-poster.mjs` comments only.
  - Docs: DECISIONS #17 and #18, HANDOFF hero section, `.kiro/steering/01-project-context.md` visual style and content integrity.
- **Result:** pushed to `main` on top of Derrick's logo commit (3c1c979).
- **Check on production (after deploy):** the first screen at 1440, 1024, 768 and 390; `?hero-3d=force` for the live globe on a machine without a GPU; reduced motion shows the poster.
- **Decisions or assumptions:** the Trusted by strip was asked for by the user but implies client relationships ElevateX has not confirmed; it ships hidden (`hidden: true` in `src/content/trustedBy.ts`) until they are confirmed. The Pause button moved to the top right of the globe stage so it no longer overlaps the floor reflection. The marks are generic white wordmarks, not official artwork. The "ElevateX Tech" ribbon was replaced by neon rings (its baked glyphs stay unused in `globeData.ts`). Screenshots: `.agents/tasks/hero-dark/shots/`.
- **Left unfinished / next:** confirm the six relationships (with permission and official logo files) or hide the strip; check the globe on a real GPU (verified only on SwiftShader); the desktop header wraps two links at exactly 1024 px (pre-existing, header not touched).

---

### 2026-12-11 · Anthony · Menu hover, About refresh, ambient sound toggle
- **Task:** Refine the menu so hover shows the logo's colours; refresh About with a modern look and larger professional type; add background music on open; enhance other parts.
- **Changed:**
  - **Part 1, menu hover:** `Header.tsx` and `globals.css`. `.nav-link` hover and focus-visible turn the text cyan and grow a cyan-to-purple underline. Mobile overlay links get the same cyan-to-purple on hover and focus.
  - **Part 2, About refresh:** `About.tsx` and the "About" block of `globals.css`. Larger title and body text, glass cards with cyan and purple glows. No wording changed.
  - **Part 3, sound:** new `src/components/layout/SoundToggle.tsx` (Web Audio ambient beat, no audio files or dependencies) and `src/content/sound.ts` (labels "Turn sound on" / "Turn sound off"). The AudioContext starts only after the first user gesture, because browsers block autoplay. Choice saved in `localStorage` (default on). Not auto-started with reduced motion. Suspends when the tab is hidden. Round button in the header after "Get in Touch".
  - **Part 4, enhancements:** footer gets a `footer-accent` brand-gradient top line (`Footer.tsx`, `globals.css`); nav letter-spacing tuned.
- **Result:** Pushed to `main` for Vercel.
- **Check on production:** hover the menu links (cyan text and underline); open About; click anywhere on first visit to hear the ambient beat; use the round sound button to mute.
- **Decisions or assumptions:** Music is generated in code to avoid licensing and file weight. Wording in existing content files is unchanged. Header and Footer were built by Derrick and edited here.
- **Screenshots:** `C:\Dev\shot-desktop.png` (1440), `C:\Dev\shot-tablet.png` (768, globe not loaded in headless), `C:\Dev\shot-phone.png` (390, cropped), `C:\Dev\shot-about.png`, `C:\Dev\slice3.png`, `slice4.png`, `slice5.png`.
- **Left unfinished / next:** Audio was not listened to by the verifier; please check by ear. Mobile overlay hover and the sound button focus ring were not checked in a browser.

---

### 2026-12-11 · Anthony · Brand palette update, Wordmark SVG, nav font size, globe colours
- **Task:** Update brand colour palette to match the logo; replace text Wordmark with SVG EX monogram; increase desktop nav link font size to 15 px; update hardcoded colours in globe scene.
- **Changed:**
  - `src/app/globals.css`: Updated five CSS tokens — `--color-primary: #6a4ff7`, `--color-secondary: #00d4ff`, `--color-accent: #b44fff`, `--color-navy: #080c1a`, `--color-offwhite: #f0f4ff`. Hero studio background linear-gradient updated from `#f7f7fd / #f1f1fb / #ecebf8` to `#f5f7ff / #eef0fc / #e8eaf8` (cooler, slightly bluer).
  - `src/components/layout/Wordmark.tsx`: Replaced the text-only wordmark with an SVG EX monogram (cyan-to-purple-to-indigo gradient) + a vertical cyan divider + "ElevateX" / "TECHNOLOGIES" text stack.
  - `src/components/layout/Header.tsx`: Desktop nav links changed from `text-sm` (14 px) to `text-[0.9375rem]` (15 px); desktop "Get in Touch" CTA button also updated to `text-[0.9375rem]`.
  - `src/components/sections/hero/globeScene.ts`: Ring texture hardcoded colours updated — `#22d3ee` → `#00d4ff`, `#a855f7` → `#b44fff`, `#f8fafc` → `#f0f4ff`. Comet trail GLSL shader updated — start `vec3(0.42, 0.31, 0.97)`, end `vec3(0.0, 0.83, 1.0)`.
- **Result:** All five brand tokens now match the logo palette. The header shows the EX monogram wordmark. Nav links are 15 px. Globe ring and comet colours match the new palette.
- **Check on production:** Header wordmark should show the EX icon + divider + "ElevateX / TECHNOLOGIES". Globe ring top edge is electric cyan, bottom is vivid purple. Nav links are visibly larger.
- **Decisions or assumptions:** Kept `shimmer` prop on Wordmark for API compatibility (it was used in Header.tsx with `shimmer`); the SVG doesn't use the shimmer overlay but the prop is accepted.
- **Left unfinished / next:** Hero globe poster (`public/images/hero-globe-poster.png`) still uses the old palette — re-render it with `scripts/render-hero-poster.mjs` once the team is happy with the new colours. The wordmark glint animation (`.wordmark-glint`) in `globals.css` targets `.wordmark-glint` class which no longer exists in the new SVG wordmark; it can be removed or adapted if desired.

---

### 2026-12-11 · Anthony · Delete Case Studies and Tech Stack sections
- **Task:** Case Studies and Tech Stack were hidden on 2026-12-10; they are now deleted completely. Entries removed from `homeSections`, `src/content/techStack.ts` deleted, hero secondary button now links to `/#services`. The per-service project pages (`projects.ts`) are unchanged. Earlier entries below that mention these sections are history.

### 2026-12-10 · Wycliff · Fix globe animation; update nav menu; remove Case Studies and Tech Stack
- **Task:** Fix the globe not animating on page load; update the header menu to Home / Services / About / Portfolio / How We Work / Contact; remove Case Studies and Tech Stack sections from the page.
- **Changed:**
  - `src/components/sections/hero/HeroVisual.tsx`: IntersectionObserver threshold lowered from 0.33 to 0.1 (and threshold array updated to `[0, 0.1, 0.33]`), so the globe activates as soon as 10% of the canvas is visible — fixing the race condition where the observer fired with ratio 0 before the scene was ready, leaving `active = false` permanently. GPU check timeout increased from 4000 ms to 8000 ms for slower devices.
  - `src/content/navigation.ts`: menu updated to Home, Services, About, Portfolio, How We Work, Contact. Portfolio links to `/#services` (no dedicated section yet; `highlightAs: "services"`). Case Studies and Tech Stack marked `hidden: true` and removed from the menu. Contact promoted to `inMenu: true`. How We Work label capitalised.
  - `src/app/page.tsx`: portfolio case renders null (no DOM section). Removed `case-studies` and `tech-stack` from the headings record.
  - `src/components/layout/Header.tsx`: portfolio menu item href set to `/#services` on both desktop nav and mobile overlay; click target changed to `services` for smooth-scroll lock.
- **Result:** globe animates on first load; menu shows the six agreed items; Case Studies and Tech Stack sections are gone from the page.
- **Check on production:** hero globe should spin immediately on load; header shows Home / Services / About / Portfolio / How We Work / Contact; no Case Studies or Tech Stack section below the fold.
- **Decisions or assumptions:** Portfolio is a placeholder menu item (links to Services) until a real Portfolio section is built. Case Studies and Tech Stack are hidden, not deleted, so they can be re-enabled later.
- **Left unfinished / next:** Verify globe is animating on the live site; consider building a real Portfolio / Case Studies section with actual project content.

### 2026-12-09 · Derrick · Old cube hero files deleted
- **Task:** Derrick confirmed the unused cube hero files can go.
- **Changed:** deleted `cubeScene.ts`, `cubeWorker.ts`, `elevateGlyphs.ts` (in `src/components/sections/hero/`), `scripts/build-hero-glyphs.mjs` and `public/images/hero-cube-poster.png`. Removed the "old cube" note from HANDOFF. `opentype.js` stays: `scripts/build-globe-data.mjs` uses it.
- **Result:** no visible change; the globe hero is unchanged.
- **Check on production:** the hero still loads the globe.
- **Decisions or assumptions:** none. The cube is still in the git history if it is ever needed.
- **Left unfinished / next:** check the hero on a real phone and run PageSpeed Insights on production.

### 2026-12-09 · Derrick · Hero rebuilt as the ElevateX globe
- **Task:** Derrick supplied a template (screenshots and the hero text) and asked to change the hero's look to it and keep it smooth. This replaces Derrick's own "Obsidian Core" cube hero.
- **Changed:**
  - **Scene:** `src/components/sections/hero/globeScene.ts` and `globeWorker.ts` (new). The globe has land in white dots, a faint grid, routes from Nairobi with travelling light, and city markers. The "ElevateX Tech" ring has a cyan X, a cyan top edge and a violet bottom edge, and turns around the globe. Shaders are unlit; there is no environment lighting.
  - **Baked data:** `globeData.ts`, written by the new `scripts/build-globe-data.mjs`. It holds the Natural Earth 1:50m land dots and the "ElevateX Tech" outlines in Unbounded.
  - **Dev dependencies:** `world-atlas`, `topojson-client` and `d3-geo`, used by the bake script only and never shipped to the page. Reason: an accurate land map for the dots.
  - **Hero:** `Hero.tsx` now has the light studio with grid and static circuit lines (SVG). The halo and floor glow are CSS. The headline puts "Elevate." on its own line, and the buttons sit side by side in the centre. The poster is `public/images/hero-globe-poster.png`, re-rendered from the scene.
  - **HeroVisual:** loads the globe. It adds a Pause/Play button (WCAG 2.2.2), with its labels in `heroCopy` in `company.ts`. It also stops drawing while the page scrolls.
  - **Header:** the desktop bar is dark navy from the top of the page, as in the template. It was clear at the top (option C, chosen 2026-12-04). The mobile menu backdrop uses the globe poster.
  - **Styles:** the hero block in `globals.css` was rewritten. The "clear bar at the top" header rules were removed.
  - **Docs:** DECISIONS #18 (new), steering `01-project-context.md` (signature visual) and HANDOFF (hero state and notes) were updated.
- **Result:** the hero shows the globe and ring on every screen. Phones show the globe large at the top, with the ring cropped slightly at the edges.
- **Checks:**
  - **Screenshots:** 1440, 768 and 390 px, live and reduced motion (reduced motion keeps the poster). There is no horizontal overflow and there are no console errors.
  - **Pause:** it stops the globe, and Play restarts it.
  - **Build:** lint and build pass.
- **Smoothness (same laptop, interleaved runs against the cube version, while the machine was busier than in the last session):**
  - Desktop frames over 50 ms: 33–35 with the globe against 39 with the cube.
  - Phone (4× slower CPU) frames over 50 ms: 70–86 with the globe against 132–136 with the cube. The worst frame was about 250 ms against about 500 ms.
  - Lighthouse was unreliable on this machine today: the unchanged cube version also scored only 66–73, against 91–97 before. Check PageSpeed Insights on production.
- **Decisions or assumptions:**
  1. The template's "Ring: Tilted" demo switch was left out. The Pause button was kept.
  2. The route cities are decorative.
  3. The old cube files are kept, unused, until Derrick confirms they can be deleted.
- **Left unfinished / next:**
  - Check the hero on a real phone.
  - Run PageSpeed Insights on production.
  - Decide whether to delete the cube files.

### 2026-12-09 · Derrick · Clickable services, service pages, smoother scrolling
- **Task:** Derrick asked for three things. First, make the five service tiles clickable, each opening a page with the team's projects for that service (overview, architecture, tech stack, design and structure). Second, replace the Web Development screenshots with one custom-designed website view. Third, remove the scroll-in entrances and make scrolling smooth from the hero to the footer. No review screenshots were needed (no colour or layout change).
- **Changed:**
  - **Routes:** `src/app/services/[slug]/page.tsx` (new). All five pages are built at build time, and unknown slugs return 404.
  - **New components:** `ServicePage.tsx` and `ProjectCaseStudy.tsx` in `src/components/sections/services/`.
  - **Content:**
    - `services.ts` gained `intro`, `includes`, `projects` and `servicePageCopy`.
    - `projects.ts` gained `screenshot`, `overview`, `team`, `features`, `architecture`, `stack` and `structure`. All facts come from requirements section 6 and the live sites.
  - **Services tiles:**
    - The whole tile is now a link, with a focus ring around the tile.
    - The new `WebVisual` shows a custom "yourbusiness.co.ke" page with a phone version in front.
    - `InViewTile` no longer runs an entrance.
  - **Header:** off the homepage it always shows the dark bar. Mobile menu links go back to the homepage sections.
  - **Scrolling (changes another session's work: How we work and About):**
    - Removed the `RevealOnView` entrances and deleted `src/components/ui/RevealOnView.tsx`, at Derrick's request ("load prior and display before").
    - Card hovers (`hover-glow`) now only lift with a transform and switch their glow without a transition.
    - Removed the header's backdrop blur. The bar is now 94% navy, which looks the same.
    - The cube stops drawing once less than a third of it is on screen.
    - The tile visuals are now paint-contained.
  - **Docs:**
    - DECISIONS #15 amended to allow `/services/<id>` pages.
    - Steering `01-project-context.md` site-structure section updated.
    - HANDOFF updated.
  - **Dependencies:** none.
- **Result:** clicking a service tile opens its page. Web Development and Digital Marketing & SEO show the real projects in full. AI, Branding and Mobile show "Case studies on the way". Content no longer waits for the scroll.
- **Measured on laptop graphics (Intel UHD 620, 1440 px window, wheel scrolling the whole homepage, 3 runs each, previous commit vs this one):**
  - Desktop frames over 50 ms: 37–45 before, 16–20 now. Dropped frames: about 350 before, about 175 now.
  - Phone (390 px, 4× slower CPU): frames over 50 ms fell from 122 to 40, and the 95th-percentile frame from 98 ms to 33 ms.
- **Checks:**
  - lint and build pass.
  - All five service pages return 200 with one `h1` and no horizontal overflow at 390, 768 and 1440 px.
  - A tile click (on its picture or its title), keyboard Enter on a tile, and the menu from a service page (desktop and phone) all work.
  - No console errors.
- **Decisions or assumptions:**
  1. Services with no real project show an honest placeholder; no projects were invented.
  2. YoNISeRD appears under SEO with the note "Built ready for search engines and social sharing."
  3. Hover glows now switch instantly; they used to fade over 0.35 s.
- **Left unfinished / next:** a few hitches remain when the service tiles are first drawn on integrated graphics (the browser drawing the five visuals for the first time). Next section: Case Studies (see the rhythm note in HANDOFF).

### 2026-12-07 · Derrick · About ElevateX section
- **Task:** replace the About placeholder with the full section from Derrick's spec. Kiro made the calls listed below.
- **Changed:**
  - **Section:** `src/components/sections/about/About.tsx` (new), used in `src/app/page.tsx` for `id="about"` (position unchanged, after Tech Stack).
  - **Copy:** `src/content/about.ts` (new). The paragraph, mission, vision and subtitle reuse `company.about`, `company.mission`, `company.vision` and `company.positioning`, which match the spec word for word. `src/content/team.ts` rewritten with the spec's card content. It adds `initials`, `accent`, a `links` list, and an optional `photo`, and drops the old `photoUrl`, `github` and `linkedin` fields. Nothing else used them.
  - **Shared pieces:**
    - `RevealOnView` gained an `each` mode, so items reveal one by one (How we work is unchanged).
    - `SectionHeading` gained `titleHighlightSpaced`, so only the final X of "ElevateX" is highlighted.
    - `icons.tsx` gained building, bolt, compass, target, bulb, circle-check, GitHub and LinkedIn.
  - **Styles:** an "About" block in `globals.css` (`abt-` classes).
  - **Dependencies:** none added.
- **Result:** production shows the full About section; the "About" menu item scrolls to it and highlights.
- **Check on production:**
  1. Click "About" in the menu (desktop and phone): it glides there, the pill label and heading sit below the header, and the URL shows `/#about`.
  2. Scroll down slowly: each block rises in once.
  3. Hover a card or Tab to a profile link: the card lifts with a stronger glow. Profile links open in a new tab.
  4. Turn on reduced motion: no movement; everything visible.
- **Checks run in the sandbox:**
  - **Screenshots:** 390, 768 and 1440 px, with motion on and reduced (`.kiro/artifacts/screenshots/abt-*-final-*.png`, one per screen height). No horizontal overflow, no text under 11px, and profile links are 44px high.
  - **Structure:** one `h2`, `h3`s for mission, vision, values, why choose and team, an `h4` for each person, and the team as a `ul` with three `li`.
  - **Navigation:** menu click, shared `/#about` link and mobile-menu tap all land with the heading below the bar. The highlight runs Home > Services > How we work > Case Studies > Tech Stack > About. The mobile menu shows About as 06, and Escape returns focus to the menu button. All checked with motion on and reduced.
  - **Keyboard:** each profile link has a visible cyan outline.
  - **Build:** lint, `tsc --noEmit` and build pass.
  - **Lighthouse mobile, 3 runs:** Performance 98, 99, 98. Accessibility 100, Best Practices 100, SEO 100.
- **Decisions or assumptions (please review on production):**
  1. **Wording** is exactly as supplied, including the shorter bios. The bios replace the longer requirement-7 texts for Derrick and Wycliff, and James's role is now "Co-Founder, ElevateX" (was "Co-Founder, ElevateX Technologies" in the old content file). Titles (#5), the spelling "Wycliff Opella" (#6) and "global" (#8) stay open and are listed in HANDOFF to confirm before launch.
  2. **"Global Support" left out** of Why choose, as instructed; noted in HANDOFF.
  3. **Photos:** initials by default; one optional `photo` field per person (local file, next/image, circular). Derrick's Drive headshot is not hotlinked.
  4. **Links** show the platform name with its icon, plus a small "opens in new tab" arrow, for all three. James's could show `linkedin.com/in/james-arogo` instead if preferred. The accessible name is "<name> on <platform> (opens in a new tab)".
  5. **Heading order:** h2 section, h3 sub-blocks (Our mission, Our vision, Our core values, Why choose ElevateX, The people behind ElevateX), h4 names. The "WHY CHOOSE ELEVATEX" label is styled small but is a real h3.
  6. **Core values are a list of titles,** not headings, as the spec says titles only.
  7. **Hover only, no extra Tab stops:** mission, vision and value cards lift on hover but are not focusable, because they contain no links. Team cards lift on keyboard focus through their profile link (`:focus-within`). This avoids the extra Tab stops noted as a concern in How we work.
  8. **Accent text lightened for AA:** "OUR MISSION" and "OUR VISION" labels and the role badge text use their accent lightened towards off-white. Grey labels are off-white at 62%, and the value numbers are off-white at 60%.
  9. **Decorative text is CSS generated content:** the watermark ("ABOUT", up to 12rem, top right) is never read out or contrast-checked.
  10. **About paragraph at 14px,** as specified, with 1.85 line height. The mission and vision text are 15–16px, so the cards read clearly.
  11. **Tablet:** Block 1 stacks; values and Why choose show four across; team cards are two columns with the third centred at the same width.
  12. **Card heights:** team cards stretch to equal height, with the link row pinned to the bottom. Derrick's card has some empty space above the link because his text is shortest.
  13. **Entrance rules:** blocks already on screen at load, or reached by a shared link, are shown at once. Only blocks below the screen play the entrance. The divider glow pulses every 6 s (opacity only), and stops with reduced motion.
  14. **Scroll offset:** the existing `--header-height` (5.5rem), the same as every other section.
- **Left unfinished / next:**
  - Confirm #5, #6 and #8.
  - Add Derrick's headshot and Wycliff's headshot and GitHub.
  - Background rhythm: About is navy as planned, but its neighbours are still placeholders. Check the alternation once Case Studies and Tech Stack are built.

### 2026-12-07 · Derrick · How we work section and menu item
- **Task:** build the "How we work" section to Derrick's spec and add it to the menu. Derrick was offline, so Kiro made the calls listed below.
- **Changed:**
  - **Section:** `src/components/sections/how-we-work/HowWeWork.tsx` (new), placed after Services in `src/app/page.tsx`. It replaces the Process placeholder; the section id changed from `process` to `how-we-work` in `src/content/navigation.ts`.
  - **Copy:** `src/content/process.ts` rewritten with Derrick's wording (heading, steps, What to expect items and notes). The old requirement-5.4 wording and `processTimeline` / `firstTimeClients` were removed; nothing else used them.
  - **Shared pieces:** `src/components/ui/icons.tsx` (new hand-drawn icon set), `src/components/ui/RevealOnView.tsx` (new one-time entrance), `SectionHeading` gained `eyebrowStyle="pill"`, `titleHighlight` and `titleClassName` (existing uses unchanged).
  - **Styles:** a "How we work" block in `globals.css` (`hww-` classes) and one new derived token, `--color-brand-blue` (indigo mixed with cyan, for step 2).
  - **Header:** "How we work" added to the menu between Services and Case Studies (desktop, mobile menu as 03, footer). Active item restyled as a filled indigo pill with a faint indigo border. Phones and tablets: the capsule now has a fine indigo-cyan-purple border (the two short top highlight lines it replaces were removed).
  - Two commits (`519b3a7` section, `44a947c` header) plus this docs commit. No new dependencies.
- **Result:** production shows the section after Services, and the menu item highlights while it is on screen.
- **Check on production:**
  1. Click "How we work" in the menu (desktop and phone): it glides there, the heading sits below the header, the URL shows `/#how-we-work`, and the item is highlighted. On the phone menu it is number 03.
  2. Scroll down from the top: the line draws left to right (top to bottom on a phone) and the steps rise in one after another, once.
  3. Hover a step card, or Tab to it: it lifts with a stronger glow.
  4. Open `/#how-we-work` in a new tab, or turn on reduced motion: everything is visible at once, no movement.
- **Checks run in the sandbox:**
  - Screenshots at 390, 768, 1024 and 1440 px, motion on and reduced (`.kiro/artifacts/screenshots/hww-*-final.png`, `nav-*-final.png`, `p2-nav-*`). No horizontal overflow at any width.
  - Section structure: one `h2`, an `ol` with four `li`, an `h3` per step. Description text 14px on phones, 13px on desktop.
  - Header: menu order on desktop and in the mobile menu; click, keyboard Tab + Enter and deep link all land on the section with the heading below the bar; scrolling through the page highlights Home > Services > How we work > Case Studies > Tech Stack > About; mobile menu closes after a tap, unlocks page scroll, closes on Escape and returns focus to the menu button; the 1024px bar fits six links without wrapping. All with motion on and reduced.
  - Lint, `tsc --noEmit` and build pass.
  - Lighthouse mobile, 3 runs: Performance 98, 99, 97; Accessibility 100; Best Practices 100; SEO 100.
- **Decisions or assumptions (please review on production):**
  1. **Navy instead of off-white.** The spec asked for a navy section; DECISIONS #17 had planned Process as off-white. I followed the spec and noted it on #17. Services, How we work and the planned Case Studies are now all dark, so I suggest Case Studies becomes the off-white section.
  2. **Wording:** Derrick's shorter step texts replace the requirement-5.4 wording, used exactly as given. The intro line, the What to expect items and both notes are his too.
  3. **Desktop header kept as the full-width bar.** The spec described a floating capsule, but the header had already been redesigned (full-width on desktop, clear over the light hero). As the spec allowed, I kept that behaviour and only added the item and the matching styling: the filled indigo active pill, and a gradient border on the phone and tablet capsule. The wordmark, the gradient "Get in Touch" button and the progress line already matched.
  4. **Active pill over the light hero:** a lighter indigo pill (14% fill) so the navy label keeps its contrast; on the dark bar it is a 28% indigo fill with white text.
  5. **"Start a Project" uses the existing primary button** (indigo to purple), the same as the hero, as the spec asked to reuse it. An indigo-to-cyan fill would also fail contrast with white text. I added a soft resting glow under it.
  6. **Step labels** ("STEP 01") use each accent lightened towards off-white, because plain indigo and purple fall just under AA at that size on the cards.
  7. **The second accent "blue"** is a mix of the brand indigo and cyan (`--color-brand-blue`), so no off-palette colour was added.
  8. **Step names** use Plus Jakarta Sans at medium weight. Only the 800 weight of Unbounded is loaded, so a medium Unbounded is not available; the `h2` uses Unbounded like Services.
  9. **Step cards are focusable** (one Tab stop each, announced by the step name) so keyboard users get the same lift as hover. If the extra Tab stops feel like too many, remove `tabIndex` in `HowWeWork.tsx`.
  10. **The large faint numbers** are drawn as CSS generated content, so screen readers do not read them.
  11. **Tablet layout:** two by two with the nodes above each card and no line.
  12. **The entrance only plays** if the section is still below the screen when the page loads; arriving at or past it (shared link, back button) shows it at once, so content is never held back.
  13. **No blur on the section's glass** (cards and panel use translucent gradient fills): backdrop blur was measured as costly on this site.
  14. **Scroll offset:** unchanged (`--header-height`, 5.5rem). On desktop the bar is 64px, so about 24px of the previous section shows above each anchored section; that is the same for every section.
- **Left unfinished / next:**
  - Decide the Case Studies background (see decision 1).
  - Possibly a shared desktop scroll offset matching the 64px bar, for all sections.

### 2026-12-05 · Derrick · Codespaces setup
- **Task:** let the team continue in GitHub Codespaces.
- **Changed:** `.devcontainer/devcontainer.json` (new): Node.js 22 image, `npm ci` on create, port 3000 forwarded, ESLint and Tailwind extensions. HANDOFF has a short "Working in GitHub Codespaces" note.
- **Result:** no change to the live site.
- **Left unfinished / next:** Process section (light off-white, DECISIONS #17).

### 2026-12-05 · Derrick · Services background: Brand ink
- **Task:** the Services section used the same off-white as the hero, so the two read as one repeated section. Chosen from three samples (A Midnight, B Brand ink, C Lilac): B.
- **Changed:** `src/app/globals.css` (`.services-field`: indigo-to-violet gradient, cyan glow in the top corner, fine grid fading down; deeper tile shadows), `Services.tsx` (heading in light text, pale cyan label). Sample styles removed.
- **Result:** a clear break from the light hero; the black tiles and the screenshots stand out against the brand gradient.
- **Decisions:** DECISIONS #17 updated so the page keeps alternating: hero light, Services Brand ink, Process off-white, Case Studies navy, Tech Stack off-white, About navy, final CTA brand gradient, footer navy. Rule added: never give two neighbouring sections the same background.
- **Verified locally:** screenshots at 1440, 768 and 390 px; Lighthouse (contrast included); menu and sticky header checks.
### 2026-12-05 · Derrick · Services section: bento tiles with moving visuals
- **Task:** build the Services section (requirements 5.3). Derrick chose the bento layout (option B) and the intro line, and added screenshots of the two real sites.
- **Changed:**
  - `src/components/sections/services/Services.tsx` (new): heading ("WHAT WE DO" / "Services" / "Five ways we help businesses grow online."), the five tiles from `src/content/services.ts`, "Website care & support" as an extra line under Web Development.
  - `ServiceVisuals.tsx` (new): the five visuals. `InViewTile.tsx` (new): entrance on first view, animation only while on screen.
  - `src/app/globals.css`: the Services block (field, tiles, `svc-` animations, reduced-motion states).
  - `public/images/the-olanalumint.png`, `public/images/yoniserd.png`: screenshots supplied by Derrick.
  - `src/app/page.tsx`: renders `<Services />`.
  - `src/content/navigation.ts`: social proof row hidden (`hidden: true`).
- **Result:**
  - **Layout:** desktop has Web Development (wide) and AI Automation on the first row, the other three on the second; tablet has Web Development full width, then two by two; phone has one tile per row.
  - **Visuals:** the two real sites wipe into each other in a browser with their real addresses; a pulse runs an AI workflow (a column on phones); "Your Business" climbs to first place in search results for "bakery near me" with a growing visits chart (no numbers); the ElevateX X is drawn over its construction lines next to the five brand colours; a phone with an app screen scrolling.
- **Check on production:** scroll to Services at desktop, tablet and phone widths; hover the tiles on desktop.
- **Verified locally:** screenshots at 1440, 768 and 390 px; no console errors; no sideways overflow; menu checks 10/10; Lighthouse mobile 92 / 93, accessibility 100, best practices 100.
- **Decisions or assumptions (Derrick asked for what is best for the site):**
  - Kept "bakery near me" as the example search: a plain local-customer search, not a claim about a real client.
  - Hid the social proof placeholder band instead of adding a row under the approved hero. DECISION #1 stays open; the technologies themselves will show in the Tech Stack section.
- **Left unfinished / next:** Process section (`id="process"`, navy per DECISIONS #17).
### 2026-12-05 · Derrick · Hero cube turns as soon as the page appears, phones included
- **Task:** on a fresh load the cube sat still for a few seconds before it started turning: almost instant on a laptop, about 5 s on a phone. Make it start at once, everywhere.
- **Cause:** phones deliberately waited for the first touch or scroll, or 8 s, before loading the live 3D (to protect the mobile speed score). After that, the 3D code, the letters' font and a font parser were downloaded one after another, and building the scene shared the page's main thread.
- **Changed:**
  - `cubeWorker.ts` (new): runs the scene in a Web Worker on an OffscreenCanvas, off the main thread. `HeroVisual.tsx` starts it as soon as the page appears, on every screen size; the phone wait is gone.
  - `cubeScene.ts`: no longer touches the page (stage size and on/off come from `HeroVisual` through `resize` and `setActive`), so it runs in the worker or on the page. The lighting shaders compile alongside the cube's instead of before them.
  - `elevateGlyphs.ts` + `scripts/build-hero-glyphs.mjs` (new): the outlines of "ELEVATE" baked at build time (1 KB), so the page skips the font file (27 KB) and the font parser (235 KB). `opentype.js` is now a dev dependency only; `src/types/opentype.d.ts` removed.
  - `Hero.tsx` / `HeroVisual.tsx`: the poster is hidden in the same moment the live cube's first frame appears (no crossfade, so no double cube while it turns).
- **Result (local, phone size, fresh browser):** the cube turns about 1.0–1.1 s after the page first paints (before: waited for a touch or 8 s). On a simulated slow phone (4x slower CPU, slow 4G): about 4 s after first paint.
  - **Lighthouse mobile:** 93 / 91 / 97, accessibility 100. **Desktop:** 100 / 100.
  - **Looks the same:** the poster rendered from the new code matches the committed poster pixel for pixel.
- **Check on production:** open the site on a phone in a private tab; the cube should be turning within about a second, with no jump from the still image.
- **Verified locally:** worker and page-fallback paths both turn, resize and pause off screen without errors; menu checks 10/10; sticky header checks; reduced motion shows the poster only; screenshots at 1440, 1280, 768 and 390 px.
- **Decisions or assumptions:** browsers without WebGL in workers (older Safari) use the page fallback, which starts once the page has loaded.
- **Left unfinished / next:** test on real phones (Android and iPhone).
### 2026-12-05 · Derrick · Hero 3D: no more page freeze while the cube loads
- **Task:** on desktop, building the 3D cube froze the page for about 0.6 s about a second after load (Lighthouse desktop performance 75). Fix it without changing how the cube looks.
- **Cause (measured with timing marks, fresh browser each run):** compiling the shaders for the environment lighting (three's PMREMGenerator) took 500–620 ms in one go on a first visit. Texture uploads in the first frame and building the 3D letters added another 100–200 ms.
- **Changed:** `src/components/sections/hero/cubeScene.ts`.
  - **Short steps:** setup pauses between steps (`yieldToMain`, using `scheduler.yield()` where available), so the browser can handle input and paint in between.
  - **Lighting shaders:** `precompileEnvironment` compiles the light dome, the strips and PMREMGenerator's blur and filtering shaders in parallel before the lighting is built (`KHR_parallel_shader_compile` through `compileAsync`), so they no longer block.
  - **Textures:** the face, floor and shadow textures go to the GPU one per step before the first frame.
  - **Letters:** the two words are built in separate steps.
- **Result:**
  - **Main thread blocked by the 3D (desktop, first visit):** 670–775 ms before, 0–18 ms after.
  - **Lighthouse desktop:** performance 75 before; 94 / 80 / 99 after (the 80 run's long tasks came from page start-up, not the 3D). Accessibility 100.
  - **Lighthouse mobile:** 93 / 93, accessibility 100.
  - **Looks the same:** the first live frame matches the frame from before the change pixel for pixel, so the poster still lines up.
- **Check on production:** load the site on a laptop and move the mouse or scroll right after it loads; nothing should stutter while the cube appears.
- **Verified locally:** menu checks (10/10), sticky header checks, touch loading on phones, reduced motion (poster only), screenshots at 1440, 1280, 768 and 390 px, no console errors.
- **Decisions or assumptions:** `precompileEnvironment` relies on PMREMGenerator internals in three 0.187. If a future three version changes them, the step is skipped safely and only the old freeze returns.
- **Left unfinished / next:** the remaining long tasks on a cold load are page start-up (React hydration) and loading the 3D library itself.
### 2026-12-05 · Derrick · Header: sticky everywhere, full-width bar on desktop
- **Task:** make the header stay at the top while scrolling, and give desktop and laptop screens a bar that runs from one edge of the screen to the other. Chosen from three samples (A midnight bar, B daylight glass, C clear then midnight): C.
- **Changed:**
  - `src/components/layout/Header.tsx`: removed the hide-on-scroll logic (the header now stays at the top on every screen size); on 1024 px and wider the capsule becomes a full-width grid bar (logo left, links centred, "Get in Touch" right).
  - `src/app/globals.css`: desktop bar styles (bottom hairline, brand-gradient line, clear top state with navy text, dark navy glass after scrolling).
- **Result:**
  - **Desktop and laptop:** full-width bar, 72 px at the top of the page and 64 px after scrolling. Clear over the light hero at the top, dark navy glass with light text once you scroll. The reading-progress line runs the full width.
  - **Phones and tablets:** the same capsule and full-screen menu as before, now sticky too.
- **Check on production:** scroll the page down and back up at desktop width and on a phone; the header should never leave the top.
- **Verified locally:**
  - **Sticky test:** at 1440, 1024, 768 and 390 px the header stays at the top after scrolling down and back up; on 1024 px and wider it spans the full width.
  - **Menu checks:** all 10 pass.
  - **Lighthouse:** mobile performance 94, accessibility 100 (colour contrast passes, including the navy links on the clear bar), CLS 0.
  - **Errors:** no console errors.
- **Decisions or assumptions:** phones are sticky too (Derrick's request).
- **Left unfinished / next:** Lighthouse desktop scores performance 75: building the cube scene on desktop blocks the page for about 0.6 s about a second after load (from the hero, not the header). Worth a dedicated performance pass.
### 2026-12-05 · Derrick · New hero: Obsidian Core cube on the studio brand floor
- **Task:** replace the Liquid Glass Monolith (not approved) with a black tech cube carrying the X emblem, turning on one axis, with a curated brand background and a better display font. Chosen from side-by-side samples: Studio background, Unbounded font, letter style B, brand floor A.
- **Changed:**
  - `src/components/sections/hero/cubeScene.ts`: new, the WebGL scene (cube, 3D letters, floor, poster capture).
  - `Hero.tsx`: new layout (cube stage, headline and sentence centred below, buttons at the left and right edges).
  - `HeroVisual.tsx`: loads the cube scene.
  - `globals.css`: `.hero-studio`, `.hero-stage`, `.hero-poster`, `.hero-secondary`, `--font-display`; the header capsule is now 90% solid navy so it reads on the light hero.
  - `layout.tsx`: loads Unbounded 800 (`@fontsource/unbounded`).
  - `public/fonts/unbounded-800.woff` and its OFL licence: the font file the 3D letters are built from (`opentype.js`, types in `src/types/opentype.d.ts`).
  - `public/images/hero-cube-poster.png`: new poster (renamed from the glass poster). The mobile menu background uses it.
  - `scripts/render-hero-poster.mjs`: updated for the cube.
  - Removed `glassScene.ts`.
- **Result:**
  - **Cube:** polished black with engraved circuit traces (light pulses run along them) and the X emblem on its front and back faces. One full turn takes about 20 seconds; it never changes position.
  - **Name:** "ELEVATE" in solid 3D letters (glossy black tops, indigo-cyan-purple sides with a soft glow) stands on top of the cube above the X face. As one X face turns away its letters sink into the cube one by one; as the other X face arrives they rise out. The cube hides them, so there is no fade or jump.
  - **Background:** off-white studio. On the floor: a faint blueprint grid, a brand glow under the cube and circuit traces with pulses running outwards.
  - **Text and actions:** headline (Unbounded) and sentence centred under the cube; "Start a Project" at the left edge, "Explore Our Work" at the right edge.
- **Check on production:** the hero at 1440, 768 and 390 px. Watch a full turn (about 20 s) to see the name switch faces.
- **Verified locally on a real GPU:**
  - **Screenshots:** 1440, 1280, 768 and 390 px, motion on and reduced.
  - **Poster to live handoff:** a 50/50 blend of the poster and the first live frame shows no offset at 1440, 768 and 390 px.
  - **Menu checks:** all 10 pass. Touch test: phones load the live cube after the first touch, or after 8 s without one.
  - **Lighthouse mobile (local):** performance 93 / 84 / 87 / 90, accessibility 100, best practices 100, SEO 100, CLS 0, LCP about 1.75 s. Total blocking time 330–630 ms, mostly page hydration. Production on the same machine scored 36 and 63 for the previous hero, so these numbers depend heavily on machine load.
  - **Errors:** no console errors.
- **Decisions or assumptions:**
  - DECISIONS #13 (typeface) and #17 (backgrounds and section rhythm) are recorded as decided by Derrick.
  - **Layout geometry:** the camera never moves. Each screen shows a 2D crop and scale of one fixed view (`setViewOffset`), so the poster lines up with the live cube exactly on every screen.
  - **Bottom edge:** the stage fades its last 3.5rem into the page, so the floor and the shadow never end in a hard line.
  - **Text:** headline and buttons are visible at once (not revealed on scroll).
  - **Effects:** no bloom post-processing (it caused the earlier flashes).
- **Left unfinished / next:**
  - Test on real phones.
  - Open questions for Derrick: should the name pause at the front for a moment each turn, and should the headline reveal on scroll?
  - Performance pass: look at reducing hydration work to bring mobile total blocking time down.

### 2026-12-04 · Derrick · New hero: Liquid Glass Monolith
- **Task:** replace the text-left, X-right hero with a modern, centred 3D composition that looks right on phones and computers.
- **Changed:**
  - `src/components/sections/hero/Hero.tsx`: new layered layout.
  - `glassScene.ts`: new, the WebGL glass.
  - `HeroVisual.tsx`: loads the glass.
  - `globals.css`: backdrop, letter rise, line of light.
  - `public/images/hero-glass-poster.png`: new poster.
  - `scripts/render-hero-poster.mjs`: updated for the glass.
  - Removed `ribbonScene.ts` and the ribbon poster.
  - The mobile menu background now uses the glass poster.
- **Result:**
  - **Opening:** a line of light draws across, the giant ELEVATEX rises from it letter by letter, and a liquid-glass X forms in front of the wordmark.
  - **Refraction:** the glass bends the real letters behind it, with chromatic fringes.
  - **Motion:** it melts into a flowing knot, flows back into the X every 11 seconds, tilts towards the mouse, can be spun with a finger drag, and drifts and fades on scroll.
  - **Layout:** the headline, sentence and buttons sit along the bottom.
- **Check on production:** the hero at 1440, 768 and 390 px; watch for 15 seconds, move the mouse, scroll.
- **Verified locally on a real GPU:**
  - **Screenshots:** 1440, 768 and 390 px, with motion on and reduced.
  - **Menu checks:** all 10 pass.
  - **Lighthouse mobile:** performance 95 / 82 / 95, accessibility, best practices and SEO 100, CLS 0.
  - **Errors:** no console errors.
- **Decisions or assumptions:**
  - **Wordmark:** stays one line on phones too (not split around the glass), because it reads better at that size.
  - **Phone loading:** phones and tablets load the live glass after the first touch or scroll (or 8 s). The poster already shows the same X, and this took mobile Lighthouse from about 73 to about 95.
  - **Effects:** no post-processing bloom (glow is built into the glass shader), so there are no bloom flashes.
- **Left unfinished / next:**
  - Test on real phones.
  - The "glass flows into the Services section" idea needs the Services section first.

### 2026-12-04 · Derrick · Hero: stop the repeating flash on the ribbon X
- **Task:** the 3D X flashed every few seconds, paused, then flashed again.
- **Cause:** bright light streaks travel along each ribbon (one every ~3.6 s). Where the two ribbons cross, both ribbons' light adds up, blows out to white and sets off a bloom burst. Measured on production with per-frame canvas samples: bursts of up to ~1,300 near-white pixels, plus smaller flickers at the crossing every few seconds afterwards.
- **Changed:** `src/components/sections/hero/ribbonScene.ts`.
  - **Streaks:** broader, slower (one every ~6 s) and about half as bright.
  - **Highlight roll-off:** a soft roll-off in the ribbon shader keeps the glass look but stops peaks from turning white.
  - **Bloom:** threshold raised slightly (0.62 to 0.7), so only real highlights glow.
  - **Resize:** the canvas is resized only when its size really changes, and redrawn at once, so a resize can never show a blank frame.
  - **Performance:** the render loop no longer writes a DOM attribute every frame.
- **Result:** after the one intended glow when the X completes, the repeated flares are gone. Near-white pixels drop to 0–4 for the rest of a 35-second measurement, against up to 1,300 before.
- **Check on production:** watch the desktop hero for 30 seconds after load.
- **Decisions or assumptions:** kept the single soft "energize" glow when the X finishes drawing; it happens once per page load.
- **Left unfinished / next:** real phone test.

### 2026-12-04 · Derrick · Hero polish: faster draw-in, smooth ribbon edges
- **Task:** fix the issues from the review on a real GPU: the draw-in took too long on desktop, and the thin arc had jagged edges.
- **Changed:** `src/components/sections/hero/ribbonScene.ts`.
  - **Timeline:** the draw-in is now 2.25 s instead of 3.5 s, with words lighting up 0.6 s apart.
  - **Edges:** the ribbon shader now fades the outer ~1.5 pixels of each stroke using `fwidth`. The jagged steps came from the bright rim the shader draws at the border, so MSAA did not fix them; I tested it and dropped it.
- **Result:**
  - **Timing:** the draw-in is 1.25 s shorter. Measured locally on desktop with a GPU, the full X is complete about 3.2–3.5 s after page load; about 1 s of that is the scene starting up after load.
  - **Edges:** smooth, with no stair-stepping.
- **Check on production:** desktop hero. Reload and watch the draw-in; zoom into the right side of the arc.
- **Decisions or assumptions:**
  - **Startup:** I also tried starting the 3D earlier, which saved about 0.3 s, but Lighthouse blocking time got worse, so I reverted it.
  - **Lighthouse scores:** on this laptop, mobile performance is 72–77 after the change, against 77–83 for the previous version (accessibility 100 both). Runs vary by about 10 points here, so the difference is within noise but may be slightly worse. These scores are lower than Kiro Web's 92–99 because this laptop has a real GPU, so Lighthouse runs the live 3D instead of the poster.
  - **Poster image:** not re-rendered; it still matches the resting pose.
- **Left unfinished / next:**
  - Test on real phones.
  - Visitors with a GPU running Lighthouse or PageSpeed on a fast desktop will see the 3D cost. Consider deferring the scene until first interaction or a longer idle, if real-device numbers call for it.

### 2026-12-04 · Derrick · Living Ribbon hero and floating capsule navigation
- **Task:**
  - Build the hero, using direction A (Living Ribbon) plus the shader aurora from direction C.
  - Redesign the navigation to match it.
  - Derrick was offline, so Kiro made the design calls below without him.
- **Changed:**
  - **Hero:** `src/components/sections/hero/` holds three files:
    - `Hero.tsx`: layout and text.
    - `HeroVisual.tsx`: loading, the GPU check and the fallbacks.
    - `ribbonScene.ts`: the Three.js scene and shaders.
  - **Poster:** `public/images/hero-ribbon-poster.png` and `scripts/render-hero-poster.mjs`.
  - **Header and wordmark:** `src/components/layout/Header.tsx` was rewritten. It is my own Phase 1 header, replaced by the capsule design. `Wordmark.tsx` gained a glint.
  - **Global styles:** `src/app/globals.css` has new hero and nav styles, and `--header-height` is now 5.5rem.
  - **Config and content:**
    - `next.config.ts` serves AVIF images first.
    - `src/content/company.ts` has a new `hero` block.
    - The Privacy and Terms pages have top padding for the fixed header.
- **New dependencies:**
  - `three` and `@types/three`, for the real-time 3D ribbon and aurora.
  - I chose vanilla Three.js over React Three Fiber, which the proposal named. It gives a smaller bundle and direct control of the render loop (pausing, adaptive quality).
  - Bloom loads from `three/addons` only on capable desktops.
- **Result (production):**
  - **Desktop with a GPU:** the X draws itself in three strokes, timed with "Innovate. Build. Elevate.". It then turns slowly, breathes, and tilts toward the mouse.
  - **Phones and tablets:** the poster shows at once and the live scene fades in over it in the same pose. A horizontal finger drag on the X spins it, and vertical scrolling is never blocked.
  - **Header:** a floating glass capsule with a gliding indicator, a reading-progress line, magnetic links, a living gradient border on "Get in Touch", a glint on the wordmark X, and hide on scroll down / show on scroll up. Below 1024px it becomes a full-screen menu.
- **Check on production:**
  1. **Desktop, motion on:** load the home page and watch the draw-in with the headline words lighting up. Move the mouse to tilt the X.
  2. **Desktop, scrolling:** scroll down and the X drifts up and fades while the header hides. Scroll up a little and the header returns. Click each menu item: the pill glides, the page scrolls and the URL changes.
  3. **Phone:** open the menu. Links appear one after another. Tapping one closes the menu and scrolls, and Escape closes it.
  4. **Reduced motion on:** the static poster shows, and scrolling jumps.
  5. **Shared link:** `/#services` opens at Services with the header visible.
- **Checks run in the sandbox:**
  - **Screenshots:** 390, 768 and 1440 px, with motion on and reduced. Final set in `.kiro/artifacts/screenshots/`: `hero-*-final.png` and `nav-*-final.png`.
  - **Automated hero checks:**
    - Headline word sync.
    - The scene pauses when the hero is off-screen and resumes on return.
    - A single `h1`.
    - The buttons can be clicked before the 3D loads.
  - **Automated header checks:**
    - Active highlight, URL hash and the scroll offset under the header.
    - Hide and show on scroll, and the header showing when keyboard focus enters it.
    - Wordmark back to top, and deep links.
    - Magnetic hover.
    - Mobile menu: focus moves to the first link, Tab stays inside, and Escape returns focus to the menu button.
    - Tapping a link closes the menu, scrolls, and unlocks page scroll.
  - **Lighthouse mobile, last 5 runs:** Performance 99, 99, 99, 94, 92. Accessibility 100. Best Practices 100. SEO 100. Single runs vary by about 10 points in this sandbox; the pre-hero baseline also dipped to 90 on one run in three.
- **Decisions or assumptions (please review on production):**
  1. **Brand lockup:** "ElevateX" large with a gradient X, plus "TECHNOLOGIES" in wide spaced capitals under it, as in the logo (requirements 2.1). The headline "Innovate. Build. Elevate." is the only `h1`.
  2. **The X:** two twisting glass-ribbon strokes plus a third, finer arc that rises around the X. The draw-in maps them to Innovate, Build and Elevate, and an energy pulse plays when the X completes. After the sequence, "Elevate." stays in the brand gradient. That is also the state without 3D.
  3. **Material:** additive "liquid light" shading (fresnel edges, iridescent indigo, cyan and purple, flowing specular streaks, a soft halo). The bloom was tuned down after the first desktop render blew the X out to white. I had no internet browsing in the sandbox, so I compared against my own knowledge of award-winning 3D sites, not live references.
  4. **Who gets the live scene:** devices whose WebGL runs on a software GPU (no graphics hardware) get the poster, not the live scene. Rendering on the CPU blocked the main thread for 1–4 s in tests. Lighthouse runs on such a GPU, so its scores measure the poster version. Real phones and laptops with a GPU get the live scene after page load. The GPU check runs in a Web Worker so it never blocks the page.
  5. **Phones and tablets skip the draw-in.** They start from the finished X so the scene can fade in seamlessly over the poster.
  6. **Quality limits on small and low-power devices:** pixel ratio capped at 1.25 (1.75 on desktop), fewer ribbon segments, no bloom, and a lighter aurora. If the first frames are slow, the pixel ratio drops to 1 and bloom turns off. Rendering stops when the hero is off-screen or the tab is hidden.
  7. **Device tilt (gyroscope) not used.** iPhones require a permission prompt for it. Phones use finger drag instead.
  8. **Reduced motion:** the poster image only, with no 3D loaded at all.
  9. **Layout:** the hero fills the screen. The ribbon is on the right on desktop and above the text on phones and tablets. The space under the buttons is reserved for social proof.
  10. **Removed for speed:** a constant colour drift on the big hero X, and a blurred-glass effect on the "Explore Our Work" button. Each cost 1 s or more of Lighthouse blocking time.
  11. **Menu breakpoint:** the full menu shows in the capsule from 1024px. Below that, including 768px tablets, it uses the full-screen menu, because the five links plus the button were cramped in the capsule at tablet width.
  12. **Capsule styling:** "more glass" on scroll means the frosted blur turns on only after scrolling, and the capsule tightens from 64px to 56px. Its border is a fine line with a brand-gradient highlight along the top edge. A masked gradient ring and a large glow shadow were dropped: together they cost about 0.8 s of Lighthouse blocking time.
  13. **Living border on "Get in Touch":** a rotating conic gradient behind the fill, using transform only. Reduced motion stops it.
  14. **Hide and show rules:** the header hides after scrolling down past 120px and returns on scrolling up. It stays visible during menu-click scrolls, while a shared link scrolls on load, on back/forward, and whenever keyboard focus is inside it.
  15. **Scroll offset:** `--header-height` is now 5.5rem, so anchored sections land below the floating capsule.
  16. **Mobile menu taps:** links close the menu first, then scroll with JavaScript and add the `#section` to the URL. The browser's native jump would have fired while page scroll was still locked.
  17. **Mobile menu background:** the menu shows the ribbon poster faintly in the background, and the active section is in the brand gradient. Links are numbered 01–05 as a design detail.
  18. **New file layout:** the hero lives in a `hero/` subfolder under `sections/`, because it has three files.
- **Left unfinished / next:**
  - **Social proof row:** handoff updated with how to place it in the hero.
  - **Live 3D on real devices is unchecked:** the sandbox only has a software GPU, so the 3D was screenshotted with `?hero-3d=force`. Please check frame rate and battery feel on a real mid-range Android phone and an iPhone.
  - **Possible future upgrade:** an SVG logo lockup, once `public/brand/` has the files.

### 2026-12-04 · Derrick · Quality over credits: remove limits on Kiro
- **Task:** drop every rule that held Kiro back to save credits. The aim is a masterpiece, and spending credits to reach it is approved.
- **Changed:**
  - `.kiro/steering/00-team-workflow.md`: replaced "Using credits efficiently" with "Quality over credits".
  - `01-project-context.md`: ambitious motion and 3D now welcome.
  - `02-code-conventions.md`: quality dependencies allowed.
  - `docs/HANDOFF.md`: Phase 2 aims for a masterpiece, including a real 3D ribbon "X" in the hero.
  - `docs/DECISIONS.md`: added #16.
- **Result:** no visible change; every future session follows the new quality bar.
- **Check on production:** nothing to check.
- **Decisions or assumptions:** kept as guardrails, because they are part of a masterpiece: truthful content, speed, accessibility, the one-page structure, and passing lint and build before every push.
- **Left unfinished / next:** Hero section.

### 2026-12-04 · Derrick · Fix menu highlight for short sections
- **Task:** fix the active menu highlight, which showed nothing after clicking About (desktop) and in the mobile menu.
- **Changed:** `src/components/layout/Header.tsx`. Replaced the IntersectionObserver band with a scroll check: the current section is the last one whose top has reached the bottom of the sticky header, which is where menu clicks land.
- **Result:** every menu item scrolls to its section, lands below the header, updates the URL and highlights itself, on desktop and mobile.
- **Check on production:** click each menu item; open the mobile menu after jumping to About.
- **Decisions or assumptions:** verified locally in Chrome (desktop 1280×800 and mobile 390×844) with 10 automated checks, all passing.
- **Left unfinished / next:** Phase 2 tasks in `docs/HANDOFF.md`.

### 2026-12-03 · Derrick · Phase 1 foundation: content, UI blocks, header, footer, homepage shell
- **Task:** build the site frame and reusable blocks so each homepage section can be one small task.
- **Changed:**
  - `src/content/`: `company`, `navigation`, `services`, `process`, `projects`, `team`, `techStack`, `contact` (`// DECISION #n` comments where defaults are used).
  - `src/components/ui/`: `Button`, `Container`, `Section`, `SectionHeading`, `Card`.
  - `src/components/layout/`: `Header`, `Footer`, `Wordmark`.
  - `src/app/`: `page.tsx` (shell), `layout.tsx` (skip link, header, footer), `privacy/page.tsx`, `terms/page.tsx`, `globals.css` (extra tokens, smooth scroll).
  - Docs: DECISIONS #15 (one-page site, Decided), `.kiro/steering/01-project-context.md` (one-page rule), `HANDOFF.md` (Phase 1 ticked, Phase 2 rewritten as self-contained tasks).
  - Five code commits plus this docs commit, all on `main`. No new dependencies. No other founder's work was changed.
- **Result:** production shows the sticky header, an anchored homepage with a heading per section in the order of requirements 4.4, the footer, and working Privacy and Terms placeholder pages.
- **Check on production:**
  - Click each menu item: it should glide to the section with the heading just below the header, and the URL should show `/#services` and so on.
  - Scroll slowly: the menu item for the section on screen should highlight. Check the mobile menu too.
  - Mobile width: the menu button opens the menu, tapping a link closes it and scrolls, Escape closes it and returns focus to the button.
  - Click the wordmark (header or footer): back to top.
  - Open `/#services` in a new tab: it should open at Services.
  - Footer: Privacy and Terms links work; no social icons are shown.
  - With the system "reduce motion" setting on: scrolling should jump instantly.
- **Decisions or assumptions (please review):**
  1. Anchor ids: `home`, `social-proof`, `services`, `process`, `case-studies`, `tech-stack`, `testimonials`, `about`, `get-started`, `contact`.
  2. Testimonials stays in `navigation.ts` but is `hidden: true`, so it is not in the menu, footer or page.
  3. Page order follows 4.4; the final CTA (`get-started`) and Contact are two sections.
  4. The hero shows the tagline as the `h1` with the positioning line as subtitle. Other sections show only a heading. Headings I chose: "Technologies and platforms we work with" (DECISION #1 default), "Services", "How we work", "Case Studies", "Tech Stack", "About ElevateX", "Let's build something great." (from 5.8), "Contact".
  5. Alternating sections have a slightly lighter band.
  6. Menu links are plain `/#id` anchors, using the browser's native smooth scroll (turned on only when reduced motion is not requested) and the browser's URL hash update. `--header-height` (4.5rem) is the scroll offset. The wordmark scrolls to `#home`, so the URL shows `/#home`.
  7. The active highlight uses an IntersectionObserver band around the middle of the screen. Non-menu sections highlight a related item: Process highlights Services, Social Proof highlights Home; Final CTA and Contact highlight nothing.
  8. "Get in Touch" always uses the primary style. It is hidden in the bar on very small phones and shown inside the mobile menu instead.
  9. The mobile menu also closes when focus leaves the header, on resize to desktop, and on Escape (focus returns to the menu button).
  10. Company `about` text keeps the word "global" (DECISION #8). Only the four core values are used (DECISION #4). Tagline default is used (DECISION #2).
  11. `techStack.ts` leaves out AWS, Azure and Google Cloud until the team confirms they are really used.
  12. `team.ts`: no photos (Drive links are not usable as images; Derrick's photo, Wycliff's and James's headshots are `null`), James's bio is `null`, Derrick has no LinkedIn, Wycliff's LinkedIn has `https://` added. Titles as in section 7 (DECISION #5), spelling "Wycliff Opella" (DECISION #6).
  13. `projects.ts` keeps the screenshot links as the Google Drive URLs from the requirements; they need replacing with files in `public/images/`.
  14. Contact: email, phone and WhatsApp are bracketed placeholders (shown in italics); location "Online presence for now"; hours "Monday to Friday, 7 a.m. to 6 p.m. EAT" (DECISION #11). Social list is empty, so the footer shows no social icons. Once filled, the footer shows text pills, not brand icons.
  15. White button text sits on darkened gradient stops (`primary-strong`, `accent-strong`, new tokens in `globals.css`), because plain indigo and purple are slightly under AA with white text. Link and eyebrow text use cyan, since indigo text on navy is under AA.
  16. Header is one client component (not a server wrapper plus client part), as it is small.
  17. Two `eslint-disable` comments allow a plain `<a href="/#home">` for the wordmark, which is needed for native scroll and hash behaviour. The footer year is computed with `"use cache"` because Next's cache mode rejects `new Date()` in a component.
  18. `data-scroll-behavior="smooth"` is set on `<html>`, as Next.js docs advise when CSS smooth scrolling is on.
  19. A "Skip to content" link was added in the layout for keyboard users.
  20. Not checked: no browser or dev server was run (per workflow). Lint and build pass, and the built HTML contains all nine sections in order with no Testimonials, but the scroll, highlight and mobile menu behaviour are only reviewed on production.
- **Left unfinished / next:** Phase 2 section tasks in `docs/HANDOFF.md`; logo files; open decisions; real contact details.

### 2026-12-03 · Derrick · Add production URL to handoff
- **Task:** first Kiro Web session to test the workflow; record the production URL in `docs/HANDOFF.md`.
- **Changed:** `docs/HANDOFF.md` (Production site line, Last updated), `docs/WORKLOG.md`.
- **Result:** no site change; docs only. `npm run lint` and `npm run build` pass.
- **Check on production:** nothing visible; the home page is unchanged.
- **Decisions or assumptions:** none. Needed `npm ci` first because dependencies were not installed in the sandbox.
- **Left unfinished / next:** start Phase 1 in `docs/HANDOFF.md`.

### Setup 2 · Derrick · Make builds work inside Kiro Web
- **Task:** make sure `npm run build` works in Kiro Web's sandbox, which allows npm but not Google Fonts.
- **Changed:** replaced the Google Fonts loader with the self-hosted `@fontsource-variable/plus-jakarta-sans` package (`src/app/layout.tsx`, `src/app/globals.css`).
- **Result:** same look on production; builds no longer need Google Fonts access.
- **Check on production:** home page heading font is still Plus Jakarta Sans.
- **Decisions or assumptions:** Kiro Web network access set to "Common dependencies".
- **Left unfinished / next:** add the production URL to `docs/HANDOFF.md`, then start Phase 1.

### Setup · Derrick · Project environment set up
- **Task:** prepare a shared, organized environment for the three founders before connecting Kiro Web.
- **Changed:** Next.js + TypeScript + Tailwind scaffold, brand tokens in `src/app/globals.css`, "coming soon" page, `src/content/company.ts`, Kiro steering in `.kiro/steering/`, team docs in `docs/`.
- **Result:** branded placeholder page ready for the first Vercel deploy.
- **Check on production:** home page.
- **Decisions or assumptions:** used Plus Jakarta Sans (proposed in requirements 2.4) for the placeholder page; workflow is direct-to-main with no branches or pull requests.
- **Left unfinished / next:** connect the repository to Vercel and Kiro Web, then start Phase 1 in `docs/HANDOFF.md`.

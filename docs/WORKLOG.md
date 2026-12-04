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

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

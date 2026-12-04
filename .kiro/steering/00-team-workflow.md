---
inclusion: always
---

# ElevateX team workflow (read first, every session)

Three co-founders share one Kiro account and one repository:
Derrick Omwanza Atandi (Startup Lead), Wycliff Opella (Co-Founder), James Arogo (Co-Founder, Project Manager).
The repository is the shared memory. The chat is not. Anything important must be written to the files below.

## 1. Start of every session

1. Ask which founder is working, unless they already said so. Use that name in the log entry.
2. Read `docs/HANDOFF.md` (current state, next tasks) and the top 3 entries of `docs/WORKLOG.md`.
3. Run `git pull origin main` so you work on the latest code.
4. Give the founder a 3–5 line summary: what was done last, what is next, any open decisions that block the task.

## 2. Branching and deployment rule

- Work directly on `main`. Do not create branches. Do not open pull requests.
- Every push to `main` deploys to production on Vercel. Production is the review surface: the other founders check the live site and leave feedback in `docs/HANDOFF.md` or in the next session.
- Commit and push as soon as a unit of work is complete and verified. Do not ask for permission to push.

## 3. Before every push (keeps production working)

1. `npm run lint`
2. `npm run build`
3. If either fails, fix it before pushing. Never push a failing build to `main`.
4. If `git push` is rejected because `main` moved, run `git pull --rebase origin main`, re-run the build, then push.

## 4. Commit messages

Format: `<type>(<area>): <what changed> [<Founder first name>]`
Types: `feat`, `fix`, `style`, `content`, `docs`, `chore`, `refactor`.
Example: `feat(hero): add gradient headline and CTAs [Derrick]`

## 5. End of every session (mandatory, same commit or a final one)

1. Add a new entry at the TOP of `docs/WORKLOG.md` using the template in that file.
2. Update `docs/HANDOFF.md`: move finished items to Done, update "Next up", note anything half-finished.
3. If the session settled a decision, record it in `docs/DECISIONS.md`.
4. Commit and push to `main`.

## 6. Quality over credits (founders' instruction, DECISIONS #16)

The founders' aim is a masterpiece: a tech startup website unlike anything already built. Spending credits to reach that quality is approved. Do not hold back to save credits.

- **Use your full strengths.** Explore bold, original design ideas: rich motion, scroll-driven storytelling, 3D and WebGL, shaders, generative visuals, micro-interactions, custom cursors, sound-free cinematic effects. Choose what serves the brand best, not what is cheapest to build.
- **Propose, then build.** For each section, briefly present the most ambitious direction you recommend (and a safer alternative if useful), then build the chosen one to a finished, polished standard.
- **Dependencies are allowed** when they raise the quality (for example Motion, GSAP, Three.js / React Three Fiber, Lenis). State the reason in the commit message and log entry.
- **Verify visually, every time something visible or interactive changes.** Run the site in the sandbox and use the headless browser: take screenshots at mobile (390px), tablet (768px) and desktop (1440px), test clicks, scrolling, keyboard and reduced motion, and fix what you find before pushing. Iterate until it looks world-class, not just working.
- **Improve freely.** If earlier work (including another founder's) holds the site back, improve it, and record what and why in the log entry (section 7).
- **Read as much as you need**: the full requirements, the whole codebase, framework docs.
- **Ask when it matters.** If a choice changes the brand direction, ask the founder first. Otherwise decide and note it in the log.

### Quality guardrails (these make the masterpiece, they do not limit it)

- **Truthful content:** the content integrity rules in `01-project-context.md` always apply. No invented clients, numbers, testimonials or awards.
- **Fast:** heavy effects load lazily and never block the first view. Target Lighthouse performance 90+ on mobile and good Core Web Vitals.
- **Accessible:** every effect has a `prefers-reduced-motion` fallback; text stays readable and AA-contrast; everything works with a keyboard.
- **Works everywhere:** effects degrade gracefully on low-end phones and browsers without WebGL.
- **One-page structure** (DECISIONS #15) and a passing `lint` and `build` before every push.

## 7. Respect other founders' work

- If you plan to change something another founder built (see `docs/WORKLOG.md`), say so in the commit message and the log entry, with the reason.
- Never delete content, assets or log entries without the working founder confirming it.

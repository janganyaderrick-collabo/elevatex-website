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

## 6. Using credits efficiently

- One clear task per session. Split large features into small tasks listed in `docs/HANDOFF.md`.
- Read only the files the task needs. Do not re-read the whole repository.
- Do not run the dev server or browser checks unless the task is visual and the founder asks for it. `lint` and `build` are the required checks.
- Do not rewrite or refactor code outside the task.
- If the task is unclear, ask one short question before starting work.

## 7. Respect other founders' work

- If you plan to change something another founder built (see `docs/WORKLOG.md`), say so in the commit message and the log entry, with the reason.
- Never delete content, assets or log entries without the working founder confirming it.

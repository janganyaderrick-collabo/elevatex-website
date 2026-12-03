# How to work on the ElevateX website (for founders)

## Every session, in Kiro Web

1. Open app.kiro.dev and start a new session on the `elevatex-website` repository.
2. First message: say who you are and what you want to do. Example:
   > I am James. Take the next task in HANDOFF: build the Footer.
3. Kiro reads the handoff and work log, summarizes where the project stands, and does the task.
4. Kiro checks the build, commits, and pushes to `main`. Vercel deploys in about a minute.
5. Kiro adds a log entry and updates the handoff. Your session is done.

## Reviewing someone else's work

1. Open `docs/WORKLOG.md` on GitHub and read the newest entry.
2. Open the production site and check the section mentioned under "Check on production".
3. Add your feedback to the feedback table in `docs/HANDOFF.md`, or start a session and tell Kiro:
   > I am Wycliff. Apply the feedback in HANDOFF for the Hero section.

## If production breaks

1. Open the Vercel dashboard, go to Deployments, choose the last working deployment, and click **Promote to Production** (instant rollback).
2. Start a Kiro session: "Production broke after the last commit. Find and fix the cause."
3. Record what happened in the work log.

## Useful prompts

- "Summarize what was done this week from the work log."
- "Which decisions in DECISIONS.md block the next task?"
- "Update the wording in content for the Services section to: ..."

# ElevateX Technologies website

Innovate. Build. Elevate.

Marketing website for ElevateX Technologies, built by the three co-founders: Derrick Omwanza Atandi, Wycliff Opella and James Arogo.

## Start here

| File | What it is |
| --- | --- |
| [docs/HANDOFF.md](docs/HANDOFF.md) | Current state, feedback on production, next tasks |
| [docs/WORKLOG.md](docs/WORKLOG.md) | What each founder did in each session (newest first) |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Open and settled team decisions, pending inputs |
| [docs/WORKFLOW.md](docs/WORKFLOW.md) | How to work with Kiro Web day to day |
| [docs/TEAM_CHARTER.md](docs/TEAM_CHARTER.md) | Roles and how we work together |
| [docs/ElevateX Technologies Website Requirements (Consolidated).md](<docs/ElevateX Technologies Website Requirements (Consolidated).md>) | Full requirements, the single source of truth |
| [.kiro/steering/](.kiro/steering/) | Rules Kiro follows in every session |

## Workflow in one line

Work on `main` → Kiro checks lint and build → push → Vercel deploys → the other founders review on production and leave feedback in `docs/HANDOFF.md`.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS v4, Vercel.

## Run locally (optional)

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

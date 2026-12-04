---
inclusion: always
---

# Code conventions

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS v4, deployed on Vercel from `main`.
This Next.js version may differ from what you know. Check `node_modules/next/dist/docs/` before using an API you are unsure about (see `AGENTS.md`).

## Folder structure

```
src/
  app/                  Routes, layout, global styles (globals.css holds brand tokens)
  components/
    layout/             Header, Footer, navigation
    sections/           One file per homepage section: Hero.tsx, Services.tsx, ...
    ui/                 Small reusable pieces: Button, Card, SectionHeading
  content/              All website text and data (company, services, team, projects)
  lib/                  Helpers and utilities
public/
  brand/                Logos and brand marks (SVG preferred)
  images/               Photos, screenshots, mockups
docs/                   Requirements, handoff, worklog, decisions, team docs
```

## Rules

- Website text lives in `src/content/*.ts`, never hard-coded in components. Founders edit wording there.
- Components: function components, PascalCase file names, Server Components by default; add `"use client"` only when interaction needs it.
- Styling: Tailwind classes using the brand tokens. No inline hex colours.
- Images: `next/image` with meaningful `alt` text.
- Accessibility: semantic HTML, keyboard navigation, visible focus states, WCAG AA contrast.
- Mobile-first: design for small phones first, then scale up.
- Secrets: environment variables only. Document each one in `.env.example`, never commit `.env*` files.
- Add any dependency that raises quality (animation, 3D, smooth scroll and similar). State the reason in the commit message and log entry, and load heavy libraries lazily (`next/dynamic`, dynamic `import()`).

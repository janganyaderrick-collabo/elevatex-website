---
inclusion: always
---

# ElevateX project context

Full requirements: `docs/ElevateX Technologies Website Requirements (Consolidated).md`. It is the single source of truth for content and facts. Read whatever parts you need. Its design notes (for example "subtle motion only") are a starting point, not a ceiling: the founders want an ambitious, out-of-this-world experience (see `00-team-workflow.md` section 6).

## Company

- Name: ElevateX Technologies (short: ElevateX)
- Tagline: Innovate. Build. Elevate. (final wording pending, see `docs/DECISIONS.md`)
- Primary action: Start a Project. Secondary action: Explore Our Work.
- First impression to create: trust, innovation, leadership, sophistication.

## Site structure (decided: one-page website plus service pages, DECISIONS #15, amended 2026-12-09)

The whole site is a single scrolling homepage. Every menu link scrolls to its section on that page (`/#services`, `/#about`, ...). Never create separate pages for About, Services, Case Studies, Contact or any other section, and never add routes for them. The only extra pages are Privacy (`/privacy`) and Terms (`/terms`), linked from the footer only, and one page per service (`/services/<id>`, built from `src/content/services.ts` and `projects.ts`), opened from the service tiles. Menu links still point at homepage sections. Case study detail goes in an in-page expansion or dialog, not a new route.

## Brand palette (final)

| Token | Hex | Use |
| --- | --- | --- |
| primary (indigo) | #6366F1 | Main buttons, links, highlights |
| secondary (cyan) | #06B6D4 | Gradients, accents |
| accent (purple) | #A855F7 | Gradients, creative highlights |
| navy (neutral dark) | #0B0F1A | Dark sections, header, footer |
| offwhite (neutral light) | #F8FAFC | Text on dark, light sections |

The tokens are defined in `src/app/globals.css`. Use the Tailwind classes (`bg-navy`, `text-primary`, `from-primary`) and never hard-code hex values in components.

## Visual style

Light and dark sections alternate down the page (DECISIONS #17): hero dark navy studio, Services "Brand ink" (indigo-to-violet), Process off-white, Case Studies navy, Tech Stack off-white, About navy, final CTA brand-gradient field, footer navy. Never give two neighbouring sections the same background. Indigo-cyan-purple gradients, glow and light effects; no random colour blobs. Typefaces (DECISIONS #13): Unbounded for display headings (`font-display`), Plus Jakarta Sans for everything else. The signature visual is the hero's "ElevateX globe" (DECISIONS #18): since 2026-12-11 the "Elevate X" metallic globe with the land in glowing dots and routes of light from Nairobi, circled by neon orbit rings and a tilted neon axis, with a neon halo and a floor glow and reflection, on a dark navy studio with a neon horizon line; text left, globe right on desktop, stacked (text first) on phones and tablets. Ambitious motion, 3D and scroll-driven storytelling are welcome, always with a `prefers-reduced-motion` fallback and without hurting load speed. The palette and brand marks are fixed; everything else is open to bold ideas.

## Content integrity rules (non-negotiable)

- No client logos, testimonials, statistics or awards unless real and approved.
- Exception pending confirmation: the hero's "Trusted by Global Innovators" strip (Google, Microsoft, Meta, AWS, Oracle, IBM) was explicitly requested by the user on 2026-12-11, but ElevateX has no confirmed relationship with these companies. Remove it with `hidden: true` in `src/content/trustedBy.ts` unless the relationships are confirmed before launch.
- Technology logos only for platforms the team genuinely uses.
- Unknown contact details stay as clearly marked placeholders until real ones exist.
- Check `docs/DECISIONS.md` before using wording that is still under decision. If a decision is open, use the current default listed there and mention it in the log entry.

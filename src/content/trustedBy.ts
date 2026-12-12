// Hero "Trusted by Global Innovators" strip (requested by the user, 2026-12-11).
//
// CONTENT INTEGRITY: ElevateX has no confirmed relationship with these companies (see the content
// integrity rules in .kiro/steering/01-project-context.md). The strip implies client or partner
// relationships, so it must be confirmed or removed before launch.
// Set `hidden: true` to remove the whole strip from the hero.
// The marks are simple generic wordmarks drawn in TrustedBy.tsx, not official brand artwork.

export const trustedBy = {
  hidden: true,
  heading: "Trusted by Global Innovators",
  logos: [
    { id: "google", name: "Google", ariaLabel: "Google" },
    { id: "microsoft", name: "Microsoft", ariaLabel: "Microsoft" },
    { id: "meta", name: "Meta", ariaLabel: "Meta" },
    { id: "aws", name: "AWS", ariaLabel: "Amazon Web Services" },
    { id: "oracle", name: "Oracle", ariaLabel: "Oracle" },
    { id: "ibm", name: "IBM", ariaLabel: "IBM" },
  ],
} as const;

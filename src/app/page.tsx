import { company } from "@/content/company";

// Temporary placeholder until the homepage sections are built (see docs/HANDOFF.md).
export default function Home() {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-6 py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-primary via-secondary to-accent opacity-20 blur-3xl"
      />
      <div className="relative max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-secondary">
          Coming soon
        </p>
        <h1 className="mt-6 text-5xl font-extrabold tracking-tight sm:text-7xl">
          Elevate
          <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            X
          </span>
        </h1>
        <p className="mt-4 text-xl font-semibold text-offwhite/90 sm:text-2xl">
          {company.tagline}
        </p>
        <p className="mt-6 text-base leading-7 text-offwhite/70">{company.positioning}</p>
      </div>
    </main>
  );
}

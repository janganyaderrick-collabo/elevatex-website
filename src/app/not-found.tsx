import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { company } from "@/content/company";
import { notFoundCopy as copy } from "@/content/notFound";

export const metadata: Metadata = {
  title: `Page not found | ${company.name}`,
  description: copy.subtitle,
  alternates: null,
  openGraph: null,
  twitter: null,
};

// On-brand 404 page. Renders inside the root layout (header and footer), with a main landmark
// for the skip link. Next.js adds the noindex robots tag automatically.
export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="flex-1 pt-[calc(var(--header-height)+3rem)] pb-24 sm:pb-32">
      <Container>
        <section className="relative isolate overflow-hidden rounded-[2rem] border border-offwhite/10 bg-gradient-to-br from-primary/15 via-surface to-accent/15 px-6 py-14 sm:px-10 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 -z-10 h-72 w-72 rounded-full bg-secondary/15 blur-3xl"
          />
          <SectionHeading
            as="h1"
            eyebrow={copy.eyebrow}
            title={copy.title}
            titleHighlight={copy.titleHighlight}
            subtitle={copy.subtitle}
            titleClassName="font-display tracking-[-0.03em]"
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/">{copy.home}</Button>
            <Button href="/#services" variant="secondary">
              {copy.services}
            </Button>
          </div>
        </section>
      </Container>
    </main>
  );
}

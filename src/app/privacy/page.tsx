import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { company } from "@/content/company";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `Privacy Policy | ${company.name}`,
  description: `Privacy Policy for ${company.name}.`,
  path: "/privacy",
});

// Placeholder until the team supplies the legal text (requirements section 11).
export default function Page() {
  return (
    <main id="main-content" tabIndex={-1} className="flex-1 pt-[calc(var(--header-height)+3rem)] pb-20 sm:pb-28">
      <Container>
        <SectionHeading
          as="h1"
          title="Privacy Policy"
          subtitle="This page is coming soon."
        />
        <Link
          href="/"
          className="mt-8 inline-block rounded-sm text-secondary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary"
        >
          Back to home
        </Link>
      </Container>
    </main>
  );
}

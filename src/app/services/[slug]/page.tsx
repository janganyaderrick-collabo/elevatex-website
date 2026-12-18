import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { ServicePage } from "@/components/sections/services/ServicePage";
import { company } from "@/content/company";
import { services } from "@/content/services";
import { pageMetadata, serviceJsonLd } from "@/lib/seo";

// One page per service (DECISIONS #15, amended 2026-12-09): /services/web-development and so on.
// All five are built at build time; any other address shows the not-found page.
export function generateStaticParams() {
  return services.map((s) => ({ slug: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((s) => s.id === slug);
  if (!service) return {};
  return pageMetadata({
    title: `${service.name} | ${company.name}`,
    description: `${service.summary} ${service.intro}`,
    path: `/services/${service.id}`,
  });
}

export default async function Page({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = services.find((s) => s.id === slug);
  if (!service) notFound();
  return (
    <>
      <JsonLd data={serviceJsonLd(service)} />
      <ServicePage service={service} />
    </>
  );
}

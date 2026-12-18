import type { Metadata } from "next";
import { company } from "@/content/company";
import { socialLinks } from "@/content/contact";
import type { Service } from "@/content/services";

// Canonical site URL used by metadata, the sitemap, robots.txt and structured data.
// On Vercel it follows the production domain; until the final domain is connected
// (DECISIONS #12) it falls back to the current Vercel production URL.
export const siteUrl = (
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://elevatex-website-opal.vercel.app"
).replace(/\/+$/, "");

export function absoluteUrl(path = "/") {
  return new URL(path, `${siteUrl}/`).toString();
}

export const defaultOgImage = {
  url: "/brand/og-image.jpg",
  width: 1200,
  height: 630,
  alt: `${company.name} logo`,
} as const;

type PageMetadataInput = {
  title: string;
  description: string;
  /** Site-relative path for the canonical URL and social sharing URL. */
  path: string;
};

/** Per-page title, description, canonical link and complete Open Graph/Twitter preview. */
export function pageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: company.name,
      title,
      description,
      url: path,
      images: [defaultOgImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [defaultOgImage.url],
    },
  };
}

/** Organization structured data. Contact points stay out until real channels exist (DECISION #7). */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: company.name,
    alternateName: company.shortName,
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/brand/icon-512.png"),
      width: 512,
      height: 512,
    },
    description: company.positioning,
    slogan: company.tagline,
    ...(socialLinks.length > 0 ? { sameAs: socialLinks.map((s) => s.url) } : {}),
  };
}

/** Service structured data for a service page. */
export function serviceJsonLd(service: Pick<Service, "id" | "name" | "summary">) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: service.name,
    description: service.summary,
    url: absoluteUrl(`/services/${service.id}`),
    provider: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: company.name,
      url: siteUrl,
    },
  };
}

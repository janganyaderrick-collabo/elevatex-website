import type { Metadata } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/seo/JsonLd";
import { company } from "@/content/company";
import { organizationJsonLd, pageMetadata, siteUrl } from "@/lib/seo";
import "./globals.css";

// Fonts are self-hosted through next/font/local, so builds need no Google Fonts access. Next.js also
// generates a metric-matched fallback, which keeps headings from shifting when the files load.
// The Unbounded file in public/fonts is the source for the hero's baked 3D letters
// (scripts/build-globe-data.mjs), not a browser download.
const sans = localFont({
  src: "../fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  style: "normal",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const display = localFont({
  src: "../fonts/unbounded-latin-800-normal.woff2",
  variable: "--font-unbounded",
  weight: "800",
  style: "normal",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const title = `${company.name} | ${company.tagline}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  ...pageMetadata({
    title,
    description: company.positioning,
    path: "/",
  }),
  // Browser tab and home-screen icons, all cut from the official logo's EX monogram
  // (scripts/logo/build_logo_assets.py). src/app/favicon.ico is picked up by Next.js on its own.
  icons: {
    icon: [
      { url: "/brand/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} h-full antialiased`} data-scroll-behavior="smooth">
      <body className="min-h-full flex flex-col font-sans">
        <JsonLd data={organizationJsonLd()} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-navy focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-offwhite focus:outline-2 focus:outline-offset-2 focus:outline-secondary"
        >
          Skip to content
        </a>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
// Display font for headlines (DECISIONS #13). Also used, as a file in public/fonts, for the hero's 3D letters.
import "@fontsource/unbounded/latin-800.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { company } from "@/content/company";
import "./globals.css";

// Font is self-hosted (npm package) so builds work in Kiro Web's sandbox without Google Fonts access.

// Absolute URLs for the social sharing image. Uses the production site until the domain is decided
// (DECISIONS #12); on Vercel preview builds it uses that build's own URL.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://elevatex-website-opal.vercel.app";

const title = `${company.name} | ${company.tagline}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: company.positioning,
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
  openGraph: {
    type: "website",
    siteName: company.name,
    title,
    description: company.positioning,
    url: "/",
    images: [{ url: "/brand/og-image.jpg", width: 1200, height: 630, alt: "ElevateX Technologies logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: company.positioning,
    images: ["/brand/og-image.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" data-scroll-behavior="smooth">
      <body className="min-h-full flex flex-col font-sans">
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

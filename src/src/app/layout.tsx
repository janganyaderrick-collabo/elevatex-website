import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
// Display font for headlines (DECISIONS #13). Also used, as a file in public/fonts, for the hero's 3D letters.
import "@fontsource/unbounded/latin-800.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { company } from "@/content/company";
import "./globals.css";

// Font is self-hosted (npm package) so builds work in Kiro Web's sandbox without Google Fonts access.

export const metadata: Metadata = {
  title: `${company.name} | ${company.tagline}`,
  description: company.positioning,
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

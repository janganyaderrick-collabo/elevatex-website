import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import { company } from "@/content/company";
import "./globals.css";

// Font is self-hosted (npm package) so builds work in Kiro Web's sandbox without Google Fonts access.

export const metadata: Metadata = {
  title: `${company.name} | ${company.tagline}`,
  description: company.positioning,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}

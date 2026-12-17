import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { company } from "@/content/company";
import { contact, socialLinks, workingHours } from "@/content/contact";
import { legalLinks, menuItems } from "@/content/navigation";
import { Logo } from "@/components/brand/Logo";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary";
const footerLink = `rounded-sm text-sm text-offwhite/75 transition-colors hover:text-secondary ${focusRing}`;

// Cached so the year is computed at build/revalidation time, not on every request.
async function getYear() {
  "use cache";
  return new Date().getFullYear();
}

/** Site footer. Contact details come from src/content/contact.ts; placeholders look provisional. */
export async function Footer() {
  const year = await getYear();
  const details = [contact.email, contact.phone, contact.whatsapp, contact.location];

  return (
    <footer className="footer-accent border-t border-offwhite/10 bg-navy">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1.4fr]">
          <div>
            {/* Plain anchor on purpose: native smooth scroll to the top (DECISIONS #15). */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/#home" aria-label={`${company.name}, home`} className={`inline-flex items-center rounded-md ${focusRing}`}>
              <Logo height={52} />
            </a>
            <p className="mt-3 text-sm font-semibold text-offwhite/90">{company.tagline}</p>
            <p className="mt-3 max-w-sm text-sm leading-6 text-offwhite/75">{company.positioning}</p>
          </div>

          <nav aria-label="Footer">
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-offwhite">Explore</h2>
            <ul className="mt-4 space-y-2.5">
              {menuItems.map((item) => (
                <li key={item.id}>
                  <a href={`/#${item.id}`} className={footerLink}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-offwhite">Contact</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {details.map((d) => (
                <li key={d.label} className="text-offwhite/75">
                  <span className="text-offwhite">{d.label}: </span>
                  {d.isPlaceholder ? (
                    <span className="italic">{d.value}</span>
                  ) : d.href ? (
                    <a
                      href={d.href}
                      className={`rounded-sm text-offwhite/90 underline decoration-secondary/50 underline-offset-4 transition-colors hover:text-secondary ${focusRing}`}
                    >
                      {d.value}
                    </a>
                  ) : (
                    d.value
                  )}
                </li>
              ))}
              <li className="text-offwhite/75">
                <span className="text-offwhite">Hours: </span>
                {workingHours.text}
              </li>
            </ul>

            {/* Social slots stay hidden until real handles exist in src/content/contact.ts. */}
            {socialLinks.length > 0 ? (
              <ul className="mt-5 flex flex-wrap gap-3" aria-label="Social media">
                {socialLinks.map((s) => (
                  <li key={s.platform}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex rounded-full border border-offwhite/20 px-3.5 py-1.5 text-sm text-offwhite/85 transition-colors hover:border-secondary hover:text-secondary ${focusRing}`}
                    >
                      {s.platform}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-offwhite/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-offwhite/75">
            © {year} {company.name}. All rights reserved.
          </p>
          <ul className="flex gap-6">
            {legalLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={footerLink}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}

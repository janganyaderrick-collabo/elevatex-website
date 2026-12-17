import type { CSSProperties } from "react";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  contact,
  contactSectionCopy as copy,
  socialLinks,
  workingHours,
} from "@/content/contact";
import { services } from "@/content/services";
import { ContactForm } from "./ContactForm";

// Contact (requirements 5.10 and 8). Navy field with a soft aurora; left: direct channels
// (clearly marked placeholders until the company accounts are registered) and working hours;
// right: the contact form card. Everything is visible from the start.
// Text: src/content/contact.ts. Styles: the "Contact" block in globals.css (ctc- classes).

const accents = [
  "var(--color-primary)",
  "var(--color-brand-blue)",
  "var(--color-secondary)",
  "var(--color-accent)",
];

const vars = (v: Record<string, string | number>) => v as CSSProperties;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";

export function Contact() {
  const details = [contact.email, contact.phone, contact.whatsapp, contact.location];
  const serviceOptions = services.map((service) => service.name);

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="ctc-field relative isolate scroll-mt-[var(--header-height)] overflow-hidden py-24 text-offwhite sm:py-32"
    >
      <Container className="relative">
        <SectionHeading
          id="contact-heading"
          align="left"
          eyebrow={copy.eyebrow}
          eyebrowStyle="pill"
          title={copy.heading.lead}
          titleHighlight={copy.heading.highlight}
          titleClassName="font-display tracking-[-0.03em]"
          titleHighlightClassName="whitespace-nowrap"
          subtitle={copy.subtitle}
        />

        <div className="mt-12 grid gap-8 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          {/* Direct channels and working hours. */}
          <div className="flex flex-col gap-7 lg:col-span-5">
            <div>
              <h3 className="ctc-group-title">{copy.detailsHeading}</h3>
              <ul className="mt-4 space-y-3">
                {details.map((detail, i) => (
                  <li
                    key={detail.label}
                    className="ctc-detail"
                    style={vars({ "--acc": accents[i % accents.length] })}
                  >
                    <span aria-hidden="true" className="ctc-detail-icon">
                      <Icon name={detail.icon} size={20} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="ctc-detail-label flex flex-wrap items-center gap-2">
                        {detail.label}
                        {detail.isPlaceholder ? (
                          <span className="ctc-provisional">{copy.provisional}</span>
                        ) : null}
                      </span>
                      {detail.href && !detail.isPlaceholder ? (
                        <a
                          href={detail.href}
                          className={`ctc-detail-value ctc-detail-link rounded-sm ${focusRing}`}
                        >
                          {detail.value}
                        </a>
                      ) : (
                        <span
                          className={`ctc-detail-value block ${
                            detail.isPlaceholder ? "ctc-detail-value--pending" : ""
                          }`}
                        >
                          {detail.value}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-offwhite/55">
                {copy.provisionalNote}
              </p>
            </div>

            <div className="ctc-hours relative overflow-hidden rounded-[1.4rem] px-5 py-6 sm:px-6">
              <div className="flex items-start gap-4">
                <span aria-hidden="true" className="ctc-hours-icon">
                  <Icon name="clock" size={20} />
                </span>
                <div>
                  <h3 className="ctc-group-title">{copy.hoursHeading}</h3>
                  <p className="mt-2 text-base font-medium text-offwhite">{workingHours.text}</p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-offwhite/75">
                    <span aria-hidden="true" className="ctc-live-dot h-1.5 w-1.5 shrink-0 rounded-full" />
                    {workingHours.replyPromise}
                  </p>
                </div>
              </div>
            </div>

            {socialLinks.length > 0 ? (
              <div>
                <h3 className="ctc-group-title">{copy.socialHeading}</h3>
                <ul className="mt-3 flex flex-wrap gap-2.5">
                  {socialLinks.map((social) => (
                    <li key={social.platform}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`ctc-social inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-offwhite ${focusRing}`}
                      >
                        {social.platform}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {/* Form card. */}
          <div className="lg:col-span-7">
            <ContactForm serviceOptions={serviceOptions} />
          </div>
        </div>
      </Container>
    </section>
  );
}

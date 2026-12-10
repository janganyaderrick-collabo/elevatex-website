// Contact details and footer data. Requirements sections 5.10 and 8.
// DECISION #7: unknown details are clearly marked placeholders until real ones exist.
// Replace a placeholder by setting its value and `isPlaceholder: false`.

export type ContactDetail = { label: string; value: string; isPlaceholder: boolean };

export const contact = {
  email: { label: "Email", value: "[Organization email to be added]", isPlaceholder: true },
  phone: { label: "Phone", value: "[Organization phone to be added]", isPlaceholder: true },
  whatsapp: { label: "WhatsApp", value: "[WhatsApp number to be added]", isPlaceholder: true },
  location: { label: "Location", value: "Online presence for now", isPlaceholder: false },
} satisfies Record<string, ContactDetail>;

// DECISION #11: East Africa Time (EAT).
export const workingHours = {
  text: "Monday to Friday, 7 a.m. to 6 p.m. EAT",
  replyPromise: "We reply during working hours.",
} as const;

/** Proposed contact form fields (requirements 5.10). The form is built in the Contact task. */
export const contactFormFields = [
  "Name",
  "Email",
  "Phone or WhatsApp",
  "Service of interest",
  "Message",
] as const;

export type SocialLink = { platform: string; url: string };

/**
 * Company social accounts. Empty until real handles exist (requirements 8.1);
 * the footer hides the social icons while this list is empty.
 */
export const socialLinks: readonly SocialLink[] = [];

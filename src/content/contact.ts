// Contact details, contact form content and footer data. Requirements sections 5.10 and 8.
// DECISION #7: unknown details are clearly marked placeholders until real ones exist.
// To publish a real detail: replace `value`, set `isPlaceholder: false`, and add its `href`
// (mailto:, tel: or https:) so the Contact section and footer render it as a link.

import type { IconName } from "@/components/ui/icons";

export type ContactDetail = {
  label: string;
  value: string;
  isPlaceholder: boolean;
  /** Link opened once the detail is real (mailto:, tel: or https:). Placeholders have none. */
  href?: string;
  /** Icon shown beside the detail in the Contact section. */
  icon: IconName;
};

export const contact: Record<"email" | "phone" | "whatsapp" | "location", ContactDetail> = {
  email: {
    label: "Email",
    value: "[Organization email to be added]",
    isPlaceholder: true,
    icon: "mail",
  },
  phone: {
    label: "Phone",
    value: "[Organization phone to be added]",
    isPlaceholder: true,
    icon: "phone",
  },
  whatsapp: {
    label: "WhatsApp",
    value: "[WhatsApp number to be added]",
    isPlaceholder: true,
    icon: "chat",
  },
  location: {
    label: "Location",
    value: "Online presence for now",
    isPlaceholder: false,
    icon: "globe",
  },
};

// DECISION #11: East Africa Time (EAT).
export const workingHours = {
  text: "Monday to Friday, 7 a.m. to 6 p.m. EAT",
  replyPromise: "We reply during working hours.",
} as const;

/** Wording for the Contact section on the homepage. Edit it here, not in the component. */
export const contactSectionCopy = {
  eyebrow: "Contact",
  /** The h2 reads "Tell us what you have in mind."; the final phrase is shown in the brand gradient. */
  heading: { lead: "Tell us what you have", highlight: "in mind." },
  subtitle: "Share a few details and we’ll reply with how we can help.",
  detailsHeading: "Reach us directly",
  provisional: "Provisional",
  provisionalNote: "Details marked provisional are placeholders, to be confirmed before launch.",
  hoursHeading: "Working hours",
  socialHeading: "Find us online",
} as const;

export type ContactFieldName = "name" | "email" | "phone" | "service" | "message";

export type ContactField = {
  name: ContactFieldName;
  label: string;
  kind: "text" | "email" | "tel" | "select" | "textarea";
  required: boolean;
  autoComplete?: string;
  placeholder: string;
  hint?: string;
};

/** Contact form fields (requirements 5.10, [PROPOSED] list). */
export const contactFormFields: readonly ContactField[] = [
  {
    name: "name",
    label: "Name",
    kind: "text",
    required: true,
    autoComplete: "name",
    placeholder: "Your full name",
  },
  {
    name: "email",
    label: "Email",
    kind: "email",
    required: true,
    autoComplete: "email",
    placeholder: "you@company.com",
  },
  {
    name: "phone",
    label: "Phone or WhatsApp",
    kind: "tel",
    required: false,
    autoComplete: "tel",
    placeholder: "+254 700 123 456",
    hint: "Optional — only if you’d like a call or WhatsApp reply.",
  },
  {
    name: "service",
    label: "Service of interest",
    kind: "select",
    required: false,
    placeholder: "Not sure yet",
  },
  {
    name: "message",
    label: "Message",
    kind: "textarea",
    required: true,
    placeholder: "Tell us about your project, what you’re hoping to achieve, and any timing in mind.",
  },
];

/** Wording and validation messages for the contact form. */
export const contactFormCopy = {
  title: "Start a conversation",
  intro: "Tell us a little about what you have in mind. Fields marked * are required.",
  submit: "Send message",
  // Placeholder state (DECISION #7): the company inbox is not registered yet, so nothing is sent.
  // Replace the notice and connect delivery once the organisation email exists.
  notice:
    "This form isn’t connected yet, so nothing will be sent. Delivery goes live once the official contact channels are published.",
  unavailableStatus:
    "Nothing was sent. Your message will go through once the official contact channels are live.",
  errors: {
    summary: "Please check the highlighted fields.",
    name: "Please enter your name.",
    emailRequired: "Please enter your email address.",
    emailInvalid: "That email address doesn’t look right. Check for typos.",
    phoneInvalid: "That phone number doesn’t look right. Include the country code.",
    message: "Please add a short message so we know how to help.",
  },
} as const;

export type SocialLink = { platform: string; url: string };

/**
 * Company social accounts. Empty until real handles exist (requirements 8.1);
 * the footer and the Contact section hide the social block while this list is empty.
 */
export const socialLinks: readonly SocialLink[] = [];

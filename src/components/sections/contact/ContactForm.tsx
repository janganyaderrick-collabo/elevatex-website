"use client";

import { useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/icons";
import {
  contactFormCopy as copy,
  contactFormFields as fields,
  type ContactFieldName,
} from "@/content/contact";

// Contact form UI (requirements 5.10). Client island: controlled fields with accessible inline
// validation and a live status region. Delivery is not connected yet (DECISIONS #7) — submitting
// validates the fields and says so honestly; it never pretends a message was sent. When the
// organisation email exists, connect `handleSubmit` to the delivery endpoint and replace
// `contactFormCopy.notice` / `.unavailableStatus` in src/content/contact.ts.
// Styles: the "Contact" block in globals.css (ctc- classes).

type Values = Record<ContactFieldName, string>;
type Errors = Partial<Record<ContactFieldName, string>>;
type Status = { tone: "error" | "notice"; text: string } | null;

const initialValues: Values = { name: "", email: "", phone: "", service: "", message: "" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(name: ContactFieldName, values: Values): string {
  switch (name) {
    case "name":
      return values.name.trim() ? "" : copy.errors.name;
    case "email": {
      const value = values.email.trim();
      if (!value) return copy.errors.emailRequired;
      return EMAIL.test(value) ? "" : copy.errors.emailInvalid;
    }
    case "phone": {
      const value = values.phone.trim();
      if (!value) return "";
      // Accept any common format (+254 700 000 000, 0712 345 678, ...): at least 7 digits.
      return value.replace(/\D/g, "").length >= 7 ? "" : copy.errors.phoneInvalid;
    }
    case "message":
      return values.message.trim() ? "" : copy.errors.message;
    default:
      return "";
  }
}

export function ContactForm({ serviceOptions }: { serviceOptions: readonly string[] }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>(null);

  const fieldId = (name: ContactFieldName) => `${uid}-${name}`;
  const errorId = (name: ContactFieldName) => `${uid}-${name}-error`;
  const hintId = (name: ContactFieldName) => `${uid}-${name}-hint`;
  const titleId = `${uid}-title`;

  function updateValue(name: ContactFieldName, value: string) {
    const next = { ...values, [name]: value };
    setValues(next);
    setStatus(null);
    // Once a field is showing an error, clear it as soon as the input becomes valid.
    if (errors[name]) {
      const message = validateField(name, next);
      setErrors((prev) => {
        const updated = { ...prev };
        if (message) updated[name] = message;
        else delete updated[name];
        return updated;
      });
    }
  }

  function handleBlur(name: ContactFieldName) {
    // Only check fields the visitor has typed something in; full checks happen on submit.
    if (!values[name].trim()) return;
    const message = validateField(name, values);
    setErrors((prev) => {
      const updated = { ...prev };
      if (message) updated[name] = message;
      else delete updated[name];
      return updated;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Errors = {};
    for (const field of fields) {
      const message = validateField(field.name, values);
      if (message) nextErrors[field.name] = message;
    }
    setErrors(nextErrors);

    const firstInvalid = fields.find((field) => nextErrors[field.name]);
    if (firstInvalid) {
      setStatus({ tone: "error", text: copy.errors.summary });
      const target = formRef.current?.elements.namedItem(firstInvalid.name);
      if (target instanceof HTMLElement) target.focus();
      return;
    }

    // Delivery is not connected yet (DECISIONS #7): never pretend the message was sent.
    setStatus({ tone: "notice", text: copy.unavailableStatus });
  }

  return (
    <div className="ctc-form-card relative rounded-[1.75rem] p-6 sm:p-9">
      <h3
        id={titleId}
        className="font-display text-xl font-extrabold tracking-[-0.02em] text-offwhite sm:text-2xl"
      >
        {copy.title}
      </h3>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-offwhite/75">{copy.intro}</p>

      <p className="ctc-form-notice mt-5">
        <Icon name="clock" size={16} className="shrink-0" />
        <span>{copy.notice}</span>
      </p>

      <form
        ref={formRef}
        noValidate
        aria-labelledby={titleId}
        onSubmit={handleSubmit}
        className="mt-6 grid gap-5 sm:grid-cols-2"
      >
        {fields.map((field) => {
          const id = fieldId(field.name);
          const error = errors[field.name];
          const describedBy =
            [field.hint ? hintId(field.name) : null, error ? errorId(field.name) : null]
              .filter(Boolean)
              .join(" ") || undefined;
          const sharedProps = {
            id,
            name: field.name,
            value: values[field.name],
            required: field.required,
            "aria-invalid": error ? true : undefined,
            "aria-describedby": describedBy,
            className: "ctc-input",
          };

          return (
            <div key={field.name} className={field.name === "message" ? "sm:col-span-2" : ""}>
              <label htmlFor={id} className="ctc-label">
                {field.label}
                {field.required ? (
                  <span aria-hidden="true" className="ctc-required">
                    {" "}
                    *
                  </span>
                ) : null}
              </label>

              {field.kind === "select" ? (
                <div className="relative">
                  <select
                    {...sharedProps}
                    className="ctc-input ctc-select"
                    onChange={(event) => updateValue(field.name, event.target.value)}
                    onBlur={() => handleBlur(field.name)}
                  >
                    <option value="">{field.placeholder}</option>
                    {serviceOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <Icon
                    name="chevronDown"
                    size={18}
                    className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-offwhite/60"
                  />
                </div>
              ) : field.kind === "textarea" ? (
                <textarea
                  {...sharedProps}
                  rows={5}
                  placeholder={field.placeholder}
                  className="ctc-input ctc-textarea"
                  onChange={(event) => updateValue(field.name, event.target.value)}
                  onBlur={() => handleBlur(field.name)}
                />
              ) : (
                <input
                  {...sharedProps}
                  type={field.kind}
                  autoComplete={field.autoComplete}
                  placeholder={field.placeholder}
                  className="ctc-input"
                  onChange={(event) => updateValue(field.name, event.target.value)}
                  onBlur={() => handleBlur(field.name)}
                />
              )}

              {field.hint ? (
                <p id={hintId(field.name)} className="ctc-hint">
                  {field.hint}
                </p>
              ) : null}
              {error ? (
                <p id={errorId(field.name)} className="ctc-error">
                  {error}
                </p>
              ) : null}
            </div>
          );
        })}

        <div className="sm:col-span-2">
          <Button type="submit" size="lg" className="ctc-submit group w-full">
            {copy.submit}
            <Icon
              name="arrowRight"
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-0.5"
            />
          </Button>
        </div>
      </form>

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={status ? "mt-4" : undefined}
      >
        {status ? <p className={`ctc-status ctc-status--${status.tone}`}>{status.text}</p> : null}
      </div>
    </div>
  );
}

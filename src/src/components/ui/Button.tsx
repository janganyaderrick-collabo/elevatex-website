import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type Variant = "primary" | "secondary" | "link";
type Size = "md" | "lg";

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

type AsLink = CommonProps & { href: string } & Omit<ComponentPropsWithoutRef<"a">, "href" | "className" | "children">;
type AsButton = CommonProps & { href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, "className" | "children">;

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";

const variants: Record<Variant, string> = {
  // White text on darkened gradient stops keeps AA contrast.
  primary:
    "bg-gradient-to-r from-primary-strong to-accent-strong text-offwhite shadow-[0_0_0_0_transparent] hover:shadow-[0_0_28px_-4px_var(--color-accent)]",
  secondary:
    "border border-offwhite/30 text-offwhite hover:border-secondary hover:text-secondary",
  link: "text-secondary underline-offset-4 hover:underline",
};

const sizes: Record<Size, string> = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

/**
 * Button or link. Pass `href` to render a link, otherwise a `<button>`.
 * Links to in-page anchors ("/#services", "#contact") use a plain `<a>` so the browser's
 * smooth scrolling and URL hash update apply. Other internal paths use next/link.
 */
export function Button(props: AsLink | AsButton) {
  const { variant = "primary", size = "md", className = "", children, ...rest } = props;
  const shape = variant === "link" ? "" : `rounded-full font-semibold ${sizes[size]}`;
  const classes = `inline-flex items-center justify-center gap-2 transition-[box-shadow,color,border-color] duration-200 ${shape} ${variants[variant]} ${focus} ${className}`;

  if ("href" in rest && rest.href !== undefined) {
    const { href, ...anchorProps } = rest;
    const isAnchor = href.startsWith("#") || href.startsWith("/#");
    const isExternal = /^(https?:|mailto:|tel:)/.test(href);
    if (isAnchor || isExternal) {
      return (
        <a href={href} className={classes} {...anchorProps}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...anchorProps}>
        {children}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest as Omit<AsButton, keyof CommonProps>;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}

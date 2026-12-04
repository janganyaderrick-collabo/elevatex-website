import type { ElementType, HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  /** Adds the hover and focus glow. Use when the whole card is a link or button. */
  interactive?: boolean;
};

/** Dark raised surface with a subtle border. */
export function Card({ as: Tag = "div", interactive = false, className = "", ...props }: CardProps) {
  const interactiveClass = interactive
    ? "transition-[border-color,box-shadow] duration-200 hover:border-secondary/60 hover:shadow-[0_0_32px_-8px_var(--color-secondary)] focus-visible:border-secondary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
    : "";
  return (
    <Tag
      className={`rounded-2xl border border-offwhite/10 bg-surface p-6 sm:p-8 ${interactiveClass} ${className}`}
      {...props}
    />
  );
}

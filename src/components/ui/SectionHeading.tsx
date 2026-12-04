type SectionHeadingProps = {
  /** Used as the element id so a Section can reference it with `labelledBy`. */
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  /** Use "h1" only for the hero. Every other section keeps the default "h2". */
  as?: "h1" | "h2";
};

/** Eyebrow, title and optional subtitle for a section. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  align = "left",
  as: Tag = "h2",
}: SectionHeadingProps) {
  const alignClass = align === "center" ? "mx-auto text-center" : "";
  return (
    <header className={`max-w-3xl ${alignClass}`}>
      {eyebrow ? (
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-secondary">
          {eyebrow}
        </p>
      ) : null}
      <Tag
        id={id}
        className="mt-3 text-3xl font-extrabold tracking-tight text-offwhite sm:text-4xl lg:text-5xl"
      >
        {title}
      </Tag>
      {subtitle ? (
        <p className="mt-4 text-base leading-7 text-offwhite/75 sm:text-lg">{subtitle}</p>
      ) : null}
    </header>
  );
}

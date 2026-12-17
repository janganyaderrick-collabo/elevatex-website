type SectionHeadingProps = {
  /** Used as the element id so a Section can reference it with `labelledBy`. */
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  /** Use "h1" only for the hero. Every other section keeps the default "h2". */
  as?: "h1" | "h2";
  /** "pill" puts the eyebrow in a small cyan hairline pill. */
  eyebrowStyle?: "text" | "pill";
  /** Words added after `title`, shown in the brand gradient (same heading, read as one phrase). */
  titleHighlight?: string;
  /** Extra classes for the title, for example `font-display`. */
  titleClassName?: string;
  /** Extra classes for the highlighted phrase, for example `whitespace-nowrap`. */
  titleHighlightClassName?: string;
  /** Put a space between `title` and `titleHighlight` (default). Turn off to highlight part of a word, as in "Elevate" + "X". */
  titleHighlightSpaced?: boolean;
};

/** Eyebrow, title and optional subtitle for a section. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  align = "left",
  as: Tag = "h2",
  eyebrowStyle = "text",
  titleHighlight,
  titleClassName = "",
  titleHighlightClassName = "",
  titleHighlightSpaced = true,
}: SectionHeadingProps) {
  const alignClass = align === "center" ? "mx-auto text-center" : "";
  return (
    <header className={`max-w-3xl ${alignClass}`}>
      {eyebrow ? (
        eyebrowStyle === "pill" ? (
          <p className="inline-flex items-center rounded-full border border-secondary/45 bg-secondary/[0.08] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-secondary">
            {eyebrow}
          </p>
        ) : (
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-secondary">
            {eyebrow}
          </p>
        )
      ) : null}
      <Tag
        id={id}
        className={`${eyebrowStyle === "pill" ? "mt-5" : "mt-3"} text-3xl font-extrabold tracking-tight text-offwhite sm:text-4xl lg:text-5xl ${titleClassName}`}
      >
        {title}
        {titleHighlight ? (
          <>
            {titleHighlightSpaced ? " " : null}
            <span
              className={`bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent ${titleHighlightClassName}`}
            >
              {titleHighlight}
            </span>
          </>
        ) : null}
      </Tag>
      {subtitle ? (
        <p className="mt-4 text-base leading-7 text-offwhite/75 sm:text-lg">{subtitle}</p>
      ) : null}
    </header>
  );
}

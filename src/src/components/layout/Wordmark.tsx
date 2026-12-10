/**
 * ElevateX text wordmark with the gradient X. The SVG logo replaces this later (DECISIONS #9).
 * `shimmer` adds a periodic light glint on the X (opacity only, so it runs on the compositor).
 */
export function Wordmark({ className = "", shimmer = false }: { className?: string; shimmer?: boolean }) {
  return (
    <span className={`text-xl font-extrabold tracking-tight text-offwhite ${className}`}>
      Elevate
      <span className="relative inline-block">
        <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">X</span>
        {shimmer ? (
          <span
            aria-hidden="true"
            className="wordmark-glint absolute inset-0 bg-gradient-to-br from-offwhite via-secondary to-offwhite bg-clip-text text-transparent"
          >
            X
          </span>
        ) : null}
      </span>
    </span>
  );
}

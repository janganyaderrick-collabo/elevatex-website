/** ElevateX text wordmark with the gradient X. The SVG logo replaces this later (DECISIONS #9). */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`text-xl font-extrabold tracking-tight text-offwhite ${className}`}>
      Elevate
      <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
        X
      </span>
    </span>
  );
}

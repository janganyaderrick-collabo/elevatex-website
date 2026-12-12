import { logoAssets } from "./logoAssets";

// The official ElevateX Technologies logo, defined in one place. Every logo on the site uses this.
// The artwork is the supplied file public/brand/elevatex-logo-source.png, cut out to transparent
// files by scripts/logo/build_logo_assets.py; it is never redrawn or retyped.
//
//   variant "full"  monogram, divider, "ElevateX" and TECHNOLOGIES
//   variant "mark"  the EX monogram on its own
//   variant "auto"  full lockup, switching to the mark below 360px wide, where the lockup
//                   would be too small to read
//
// If the designer's SVG files exist (public/brand/elevatex-logo.svg, elevatex-mark.svg), they are
// used instead of the raster files automatically (see next.config.ts).
//
// The logo's "Elevate" and TECHNOLOGIES are white: use it on dark backgrounds only.

type Variant = "full" | "mark";

type LogoProps = {
  variant?: Variant | "auto";
  /** Height in CSS pixels; the width follows the artwork's aspect ratio. Sets the image's width and height attributes. */
  height?: number;
  /** Optional responsive height classes for the image, for example "h-[34px] lg:h-10". The width follows. */
  sizeClassName?: string;
  /** Load first (the header logo). */
  priority?: boolean;
  className?: string;
};

const ALT = "ElevateX Technologies";

const files: Record<Variant, { name: string; svg: boolean }> = {
  full: { name: "elevatex-logo", svg: process.env.NEXT_PUBLIC_LOGO_SVG === "1" },
  mark: { name: "elevatex-mark", svg: process.env.NEXT_PUBLIC_MARK_SVG === "1" },
};

type ImageProps = { variant: Variant; height: number; priority: boolean; className?: string; sizeClassName?: string };

function LogoImage({ variant, height, priority, className = "inline-flex", sizeClassName }: ImageProps) {
  const meta = logoAssets[variant];
  const width = Math.round((height * meta.width) / meta.height);
  const { name, svg } = files[variant];
  const loading = priority ? "eager" : "lazy";
  const fetchPriority = priority ? "high" : "auto";
  // Without responsive classes, the attributes give the exact size; with them, CSS sets the height
  // and the width follows from the attributes' aspect ratio (no layout shift either way).
  const style = sizeClassName ? undefined : { width, height };
  const sizing = sizeClassName ? `${sizeClassName} w-auto` : "";

  if (svg) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static brand SVG, sized explicitly
      <img src={`/brand/${name}.svg`} alt={ALT} width={width} height={height} loading={loading} fetchPriority={fetchPriority} decoding="async" style={style} className={`${className} ${sizing}`} />
    );
  }

  // Pre-built files (WebP with a PNG fallback). The browser picks the smallest file that is sharp
  // at the rendered size on this screen's density (1x, 2x, 3x).
  const set = (ext: string) => meta.widths.map((w) => `/brand/${name}-${w}.${ext} ${w}w`).join(", ");
  const sizes = sizeClassName ? `${Math.round((44 * meta.width) / meta.height)}px` : `${width}px`;
  return (
    <picture className={className}>
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      {/* Pre-optimised brand files: next/image cannot serve this WebP + PNG density set. */}
      <img
        src={`/brand/${name}-${meta.widths[0]}.png`}
        srcSet={set("png")}
        sizes={sizes}
        alt={ALT}
        width={width}
        height={height}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding={priority ? "sync" : "async"}
        style={style}
        className={`block max-w-none ${sizing}`}
      />
    </picture>
  );
}

export function Logo({ variant = "full", height = 40, priority = false, className = "", sizeClassName }: LogoProps) {
  if (variant !== "auto") {
    return (
      <span className={`inline-flex shrink-0 ${className}`}>
        <LogoImage variant={variant} height={height} priority={priority} sizeClassName={sizeClassName} />
      </span>
    );
  }
  // Both are in the page with fixed sizes, so switching never shifts the layout; only one shows.
  // The mark loads lazily, so on wider screens it is never downloaded.
  return (
    <span className={`inline-flex shrink-0 ${className}`}>
      <LogoImage variant="full" height={height} priority={priority} sizeClassName={sizeClassName} className="inline-flex max-[359px]:hidden" />
      <LogoImage variant="mark" height={height} priority={false} sizeClassName={sizeClassName} className="hidden max-[359px]:inline-flex" />
    </span>
  );
}

import type { SVGProps } from "react";

// Small line icons (24px grid, 1.8px stroke, currentColor). The site has no icon library; these
// are drawn by hand to keep the bundle small. All are decorative (aria-hidden) by default.

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 24, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

const paths = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  pencil: (
    <>
      <path d="M15.5 4.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      <path d="m13.5 6.5 3 3" />
    </>
  ),
  code: (
    <>
      <path d="m8.5 7.5-4.5 4.5 4.5 4.5" />
      <path d="m15.5 7.5 4.5 4.5-4.5 4.5" />
      <path d="m13.5 5-3 14" />
    </>
  ),
  rocket: (
    <>
      <path d="M12.5 15.5 8.5 11.5c1.6-4.2 4.8-7 10-7.5-.5 5.2-3.3 8.4-7.5 10Z" />
      <path d="M8.5 11.5H5.2l2.3-3.2h3.4M12.5 15.5v3.3l3.2-2.3v-3.4" />
      <path d="M6.6 15.4c-1.3.6-2 2-2.1 4.1 2.1-.1 3.5-.8 4.1-2.1" />
      <circle cx="15" cy="9" r="1.2" />
    </>
  ),
  chat: (
    <>
      <path d="M20 11.5c0 3.6-3.6 6.5-8 6.5-1 0-2-.1-2.9-.4L5 19l1-3.2C4.8 14.6 4 13.1 4 11.5 4 7.9 7.6 5 12 5s8 2.9 8 6.5Z" />
      <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8" />
      <path d="M15.5 5.8a3 3 0 0 1 0 5.6M17.5 14.5c1.6.6 2.7 2.2 3 4.5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 19 6v5.5c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6Z" />
      <path d="m8.8 12 2.2 2.2 4.2-4.4" />
    </>
  ),
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
} as const;

export type IconName = keyof typeof paths;

/** One icon by name, for content-driven lists (for example `icon: "search"` in src/content). */
export function Icon({ name, ...rest }: IconProps & { name: IconName }) {
  return <Svg {...rest}>{paths[name]}</Svg>;
}

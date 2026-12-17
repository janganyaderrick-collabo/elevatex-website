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
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4.2 7 7.8 5.8L19.8 7" />
    </>
  ),
  phone: (
    <path d="M5 4h3l1.7 4.2-2 1.5a12 12 0 0 0 6.6 6.6l1.5-2L20 16v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 3 6.2 2 2 0 0 1 5 4Z" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.6 2.4 3.9 5.2 3.9 8.5s-1.3 6.1-3.9 8.5c-2.6-2.4-3.9-5.2-3.9-8.5S9.4 5.9 12 3.5Z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  chevronDown: <path d="m6 9.5 6 6 6-6" />,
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
  building: (
    <>
      <path d="M4 20.5V5.5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v15" />
      <path d="M14 9.5h5a1 1 0 0 1 1 1v10M2.5 20.5h19" />
      <path d="M7.5 8h3M7.5 11.5h3M7.5 15h3M17 13h.01M17 16.5h.01" />
    </>
  ),
  bolt: <path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12Z" />,
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.5-2 5-5 2 2-5Z" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 17.5h6M10 20.5h4" />
      <path d="M12 3.5a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V17.5h5v-1.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3.5Z" />
    </>
  ),
  circleCheck: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </>
  ),
  linkedin: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M8 10.5V16M8 7.5v.01M11.5 16v-5.5M11.5 13a2.5 2.5 0 0 1 5 0v3" />
    </>
  ),
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z"
    />
  ),
} as const;

export type IconName = keyof typeof paths;

/** One icon by name, for content-driven lists (for example `icon: "search"` in src/content). */
export function Icon({ name, ...rest }: IconProps & { name: IconName }) {
  return <Svg {...rest}>{paths[name]}</Svg>;
}

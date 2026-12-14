// Builds the Services section background: a code-drawn blue-hour skyline (glass towers with lit
// windows, indigo-to-purple sky, mirror water, a curved silver ribbon on the right edge). No photo,
// no text, no third-party brands. The left ~40% is left dark for the heading and copy.
// Writes public/images/services/services-skyline.webp and src/components/sections/services/skylineBlur.ts.
// Output is repeatable (fixed random seed). Re-run after editing the scene:
//   node scripts/build-services-bg.mjs
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const W = 2560;
const H = 1100;
const HORIZON = 800;
const NAVY = "#080c1a";

// Small seeded random number generator (mulberry32), so the scene is the same on every run.
function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261212);
const between = (a, b) => a + (b - a) * rand();

// Towers: x from ~1000 to the right edge, a few very tall and thin ones.
let towers = "";
let windows = { cyan: "", blue: "", violet: "" };
let antennas = "";
let x = 980;
let n = 0;
while (x < W + 40) {
  const tall = n % 5 === 2;
  const w = tall ? between(46, 70) : between(70, 150);
  const topY = tall ? between(70, 230) : between(260, 560);
  const h = HORIZON - topY;
  const shade = Math.min(1, (x - 900) / 700); // towers fade in from the left
  towers += `<rect x="${x.toFixed(1)}" y="${topY.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#tower)" opacity="${(0.55 + 0.45 * shade).toFixed(2)}"/>`;
  towers += `<rect x="${x.toFixed(1)}" y="${topY.toFixed(1)}" width="2" height="${h.toFixed(1)}" fill="#7f8cff" opacity="0.35"/>`;
  // Lit windows on a grid.
  for (let wy = topY + 14; wy < HORIZON - 12; wy += 22) {
    for (let wx = x + 10; wx < x + w - 12; wx += 14) {
      if (rand() < 0.1 * (0.5 + shade)) {
        const r = rand();
        const key = r < 0.5 ? "cyan" : r < 0.8 ? "blue" : "violet";
        windows[key] += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="6" height="10"/>`;
      }
    }
  }
  if (tall) {
    antennas += `<rect x="${(x + w / 2 - 1).toFixed(1)}" y="${(topY - 46).toFixed(1)}" width="2" height="46" fill="#9aa6ff" opacity="0.6"/><circle cx="${(x + w / 2).toFixed(1)}" cy="${(topY - 48).toFixed(1)}" r="3.5" fill="#ff5fb8"/>`;
  }
  x += w + between(-14, 18);
  n += 1;
}

// The curved silver ribbon on the right edge, sweeping from the horizon up and out of the frame.
const ribbon = `
  <path d="M1650 ${HORIZON} C1880 520 2230 190 2560 70 L2560 210 C2300 300 2060 540 1900 ${HORIZON} Z" fill="url(#silver)"/>
  <path d="M1650 ${HORIZON} C1880 520 2230 190 2560 70" fill="none" stroke="#00d4ff" stroke-width="3" opacity="0.9"/>
  <path d="M1650 ${HORIZON} C1880 520 2230 190 2560 70" fill="none" stroke="#00d4ff" stroke-width="14" opacity="0.35" filter="url(#glow)"/>
  <path d="M1900 ${HORIZON} C2060 540 2300 300 2560 210" fill="none" stroke="#b44fff" stroke-width="3" opacity="0.8"/>`;

// Water ripples: thin horizontal streaks, denser and brighter near the horizon.
let ripples = "";
for (let i = 0; i < 90; i++) {
  const y = HORIZON + 6 + Math.pow(rand(), 1.6) * (H - HORIZON - 6);
  const len = between(60, 360);
  const rx = between(900, W);
  const color = rand() < 0.6 ? "#00d4ff" : "#b44fff";
  ripples += `<rect x="${rx.toFixed(0)}" y="${y.toFixed(0)}" width="${len.toFixed(0)}" height="1.5" fill="${color}" opacity="${(0.1 + 0.25 * (1 - (y - HORIZON) / (H - HORIZON))).toFixed(2)}"/>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${NAVY}"/><stop offset="0.35" stop-color="#17195a"/>
    <stop offset="0.7" stop-color="#4a2aa8"/><stop offset="1" stop-color="#b44fff" stop-opacity="0.85"/>
  </linearGradient>
  <linearGradient id="tower" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1a2160"/><stop offset="1" stop-color="#0c1033"/>
  </linearGradient>
  <linearGradient id="silver" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="#8fa4d8"/><stop offset="0.5" stop-color="#e9eeff"/><stop offset="1" stop-color="#ffffff"/>
  </linearGradient>
  <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${NAVY}" stop-opacity="0"/><stop offset="1" stop-color="${NAVY}" stop-opacity="0.92"/>
  </linearGradient>
  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="cloud" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="38"/></filter>
  <clipPath id="above"><rect x="0" y="0" width="${W}" height="${HORIZON}"/></clipPath>
  <g id="city" clip-path="url(#above)">
    ${towers}
    <g fill="#00d4ff" opacity="0.9">${windows.cyan}</g>
    <g fill="#6a9bff" opacity="0.85">${windows.blue}</g>
    <g fill="#c58bff" opacity="0.85">${windows.violet}</g>
    ${antennas}
    ${ribbon}
  </g>
</defs>
<rect width="${W}" height="${H}" fill="${NAVY}"/>
<rect width="${W}" height="${HORIZON}" fill="url(#sky)"/>
<g filter="url(#cloud)" fill="#d77bff" opacity="0.4">
  <ellipse cx="1500" cy="640" rx="420" ry="42"/><ellipse cx="2150" cy="590" rx="480" ry="50"/>
  <ellipse cx="1000" cy="700" rx="360" ry="36"/>
</g>
<g filter="url(#cloud)" fill="#ff8fd0" opacity="0.28"><ellipse cx="1800" cy="720" rx="520" ry="34"/></g>
<use href="#city"/>
<g transform="translate(0 ${HORIZON * 2}) scale(1 -1)" opacity="0.55"><use href="#city"/></g>
<rect y="${HORIZON}" width="${W}" height="${H - HORIZON}" fill="url(#water)"/>
${ripples}
<rect y="${HORIZON - 1}" width="${W}" height="3" fill="#00d4ff" opacity="0.5"/>
</svg>`;

const outDir = new URL("../public/images/services/", import.meta.url);
await mkdir(outDir, { recursive: true });
const png = await sharp(Buffer.from(svg)).png().toBuffer();
const webp = await sharp(png).webp({ quality: 78, effort: 6 }).toBuffer();
await writeFile(new URL("services-skyline.webp", outDir), webp);

const blur = await sharp(png).resize(28).blur(1).webp({ quality: 50 }).toBuffer();
await writeFile(
  new URL("../src/components/sections/services/skylineBlur.ts", import.meta.url),
  `// Generated by scripts/build-services-bg.mjs. Do not edit by hand.\nexport const skylineBlur = "data:image/webp;base64,${blur.toString("base64")}";\n`,
);
console.log(`services-skyline.webp ${(webp.length / 1024).toFixed(0)} KB, ${towers.split("<rect").length} rects`);

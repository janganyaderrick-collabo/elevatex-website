// Renders public/images/hero-glass-poster.png: one frame of the hero's glass X, fully formed, on a
// transparent background (semi-transparent glass, so the real wordmark shows through it).
// Re-run after changing the glass shape or colours in src/components/sections/hero/glassScene.ts.
//
// Needs a production server on http://localhost:3000 (npm run build && npm run start) and
// playwright-core with a Chrome or Chromium build (not a project dependency):
//   npm install --no-save playwright-core
//   CHROME_PATH=/path/to/chrome node scripts/render-hero-poster.mjs
// Use a machine with a GPU for the best result. Without one, set SOFTWARE_GL=1.
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const software = process.env.SOFTWARE_GL === "1";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  headless: software,
  args: software
    ? ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
    : ["--window-position=-2400,0"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
await page.goto("http://localhost:3000/?hero-poster", { waitUntil: "load" });
const dataUrl = await page.waitForFunction(() => window.__heroPoster, null, { timeout: 60000 });
const base64 = (await dataUrl.jsonValue()).split(",")[1];
await writeFile(new URL("../public/images/hero-glass-poster.png", import.meta.url), Buffer.from(base64, "base64"));
console.log("Wrote public/images/hero-glass-poster.png");
await browser.close();

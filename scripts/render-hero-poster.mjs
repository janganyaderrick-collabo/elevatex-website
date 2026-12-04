// Renders public/images/hero-ribbon-poster.png: one frame of the hero ribbon X, in its resting
// pose, on a transparent background. Re-run after changing the ribbon's shape or colours.
//
// Needs a production server on http://localhost:3000 (npm run build && npm run start) and
// playwright-core with a Chromium build (not a project dependency):
//   npm install --no-save playwright-core
//   CHROME_PATH=/path/to/chromium node scripts/render-hero-poster.mjs
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
await page.goto("http://localhost:3000/?hero-poster", { waitUntil: "load" });
const dataUrl = await page.waitForFunction(() => window.__heroPoster, null, { timeout: 60000 });
const base64 = (await dataUrl.jsonValue()).split(",")[1];
await writeFile(new URL("../public/images/hero-ribbon-poster.png", import.meta.url), Buffer.from(base64, "base64"));
console.log("Wrote public/images/hero-ribbon-poster.png");
await browser.close();

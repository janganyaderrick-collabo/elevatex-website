// Renders public/images/hero-cube-poster.png: one still frame of the hero scene (the cube at its
// resting angle with the name standing, on the brand floor), on a transparent background.
// Re-run after changing the cube, the name or the floor in src/components/sections/hero/cubeScene.ts.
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
// The scene renders a fixed 1000 x 1000 square in poster mode; at 2x this gives a 2000 px image.
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await page.goto("http://localhost:3000/?hero-poster", { waitUntil: "load" });
const dataUrl = await page.waitForFunction(() => window.__heroPoster, null, { timeout: 60000 });
const base64 = (await dataUrl.jsonValue()).split(",")[1];
await writeFile(new URL("../public/images/hero-cube-poster.png", import.meta.url), Buffer.from(base64, "base64"));
console.log("Wrote public/images/hero-cube-poster.png");
await browser.close();

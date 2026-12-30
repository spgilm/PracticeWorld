"use strict";
/**
 * Photographs every screen, and every tab in it, for a look-over by eye. Runs in the Screenshots workflow ("Photograph every
 * screen"). Next to the pictures it writes crowded.txt: buttons that look tight, for someone to judge. Nothing here can fail a
 * release; layout-sweep.spec.js does that.
 */
const fs = require("node:fs"),
  path = require("node:path");
const { chromium } = require("@playwright/test");
const routes = require("../browser-tests/routes.js"),
  { crowded, spills, everyTab } = require("../browser-tests/access-kit.js");
const out = process.argv[2] || "all-screens";
// Taller than a real phone, so one picture shows more of a long screen.
const looks = [
  { name: "phone", width: 390, height: 1300 },
  { name: "phone-larger-text", width: 360, height: 1300, larger: true },
  { name: "laptop", width: 1280, height: 860 }
];
const report = [];

/** Photographs every screen and tab at one size, and notes screens where the buttons are crowded. */
async function photograph(browser, { name, width, height, larger }) {
  const folder = path.join(out, name);
  fs.mkdirSync(folder, { recursive: true });
  const page = await (await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" })).newPage();
  await page.goto("http://127.0.0.1:8000/");
  if (larger) await page.evaluate(() => document.getElementById("large").click());
  // The note about a new sticker would cover the bottom of every picture.
  await page.addStyleTag({ content: "aside.sticker-card{display:none!important}" });
  const seen = new Set();
  let number = 0;
  /** Takes one picture and writes down what spills out or stands too close. */
  const shoot = async (title, fullPage = false) => {
    const file = String(++number).padStart(3, "0") + "-" + title.replace(/[^a-z0-9-]+/gi, "_").slice(0, 70) + ".jpg";
    await page.screenshot({ fullPage, path: path.join(folder, file), type: "jpeg", quality: 70 });
    // Each thing that looks wrong.
    for (const line of [...(await page.evaluate(spills)).map(x => "spills: " + x), ...(await page.evaluate(crowded))])
      report.push([name, title, line].join(" | "));
  };
  // Every screen of the app.
  for (const route of await routes.list(page)) {
    const ok = await routes.open(page, route);
    if (ok !== true) {
      console.log("not opened: " + route + " " + ok);
      continue;
    }
    await page.waitForTimeout(250);
    // Long pages are photographed whole. Scroll through first, because pictures are drawn as they come near.
    const whole = /^(page|town):|openCenter/.test(route);
    if (whole) {
      await page.evaluate(async () => {
        // Scroll down once, so pictures that load late are there.
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          scrollTo(0, y);
          await new Promise(done => setTimeout(done, 60));
        }
        scrollTo(0, 0);
      });
      await page.waitForTimeout(200);
    }
    await shoot(route, whole);
    await everyTab(page, seen, async tab => {
      await page.waitForTimeout(150);
      await shoot(route + " " + tab.split(" / ").slice(1).join(" "));
    });
  }
  await page.context().close();
}

(async () => {
  const browser = await chromium.launch();
  // Each look has a browser window of its own, so they can work side by side.
  await Promise.all(looks.map(look => photograph(browser, look)));
  fs.writeFileSync(path.join(out, "crowded.txt"), report.join("\n") + "\n");
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});

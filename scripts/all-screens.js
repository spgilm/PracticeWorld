"use strict";
/** Photographs every screen at phone and laptop size for a look-over by eye. Runs in the Screenshots workflow ("Photograph every screen"). */
const fs = require("node:fs"),
  path = require("node:path");
const { chromium } = require("@playwright/test");
const routes = require("../browser-tests/routes.js");
const out = process.argv[2] || "all-screens";
(async () => {
  const browser = await chromium.launch();
  for (const [name, width, height] of [
    ["phone", 390, 844],
    ["laptop", 1280, 800]
  ]) {
    fs.mkdirSync(path.join(out, name), { recursive: true });
    const page = await (await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" })).newPage();
    await page.goto("http://127.0.0.1:8000/");
    // The note about a new sticker would cover the bottom of every picture.
    await page.addStyleTag({ content: "aside.sticker-card{display:none!important}" });
    for (const route of await routes.list(page)) {
      const ok = await routes.open(page, route);
      await page.waitForTimeout(250);
      // Long pages are photographed whole. Scroll through first, because pictures are drawn as they come near.
      const whole = /^(page|town):|openCenter/.test(route);
      if (whole) {
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 500) {
            scrollTo(0, y);
            await new Promise(done => setTimeout(done, 60));
          }
          scrollTo(0, 0);
        });
        await page.waitForTimeout(200);
      }
      if (ok === true)
        await page.screenshot({
          fullPage: whole,
          path: path.join(out, name, route.replace(/[^a-z0-9-]+/gi, "_") + ".jpg"),
          type: "jpeg",
          quality: 70
        });
      else console.log("not opened: " + route + " " + ok);
    }
  }
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});

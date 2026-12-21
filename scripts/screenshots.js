"use strict";
/**
 * Takes the screenshots used by the About page, the case study and the README.
 * Runs in GitHub Actions (screenshots workflow) against the built site on port 8000, using demo
 * mode so every screen has something in it. Output: screenshots/*.jpg (small JPEGs to save bandwidth).
 */
const path = require("node:path");
const { chromium } = require("@playwright/test");
const base = process.env.SHOTS_URL || "http://127.0.0.1:8000/";
const out = path.resolve(__dirname, "../screenshots");

const shots = [
  ["home", async page => {}],
  ["my-day", async page => { await page.evaluate(() => dayWorkspace.openMyDay()); }],
  ["steps", async page => { await page.evaluate(() => dayWorkspace.openSteps("stock-shelves")); }],
  ["town", async page => { await page.getByRole("button", { name: "Explore the town" }).click(); }],
  ["story", async page => { await page.evaluate(() => openSkillsPractice("skill-first-day")); }],
  ["academy", async page => { await page.evaluate(() => openStaffAcademy()); }],
  ["course", async page => { await page.evaluate(() => openStaffAcademy("communication")); }],
  ["avatar", async page => { await page.getByRole("button", { name: "Customize my avatar" }).click(); }]
];

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date(2026, 5, 15, 10, 30));
  await page.goto(base);
  await page.evaluate(() => { localStorage.setItem("practiceworld.role.v1", "player"); demoMode.start(localStorage); });
  for (const [name, open] of shots) {
    await page.goto(base);
    await page.addStyleTag({ content: ".demo-banner{display:none!important}" });
    await open(page);
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(out, name + ".jpg"), type: "jpeg", quality: 72 });
    console.log("shot " + name);
  }
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });

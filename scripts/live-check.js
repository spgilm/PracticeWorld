"use strict";
/**
 * Opens the live site in a real browser and tries the parts that depend on hosting: files from jsDelivr, the recorded
 * story voice, the service worker with the connection off, and the case study video. Reads only; it signs in to nothing.
 */
const { chromium } = require("@playwright/test");
const base = process.env.LIVE_URL || "https://practiceworld.onrender.com/";
(async () => {
  const browser = await chromium.launch(),
    results = [],
    messages = [];
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: { cookies: [], origins: [] } });
  // Ask for the offline copy even though this browser is automated. Visits are not counted under automation.
  await context.addInitScript(() => localStorage.setItem("pw-offline-test", "on"));
  const page = await context.newPage();
  page.on("console", m => {
    if (["error", "warning"].includes(m.type())) messages.push(m.type() + ": " + m.text().slice(0, 220));
  });
  page.on("pageerror", e => messages.push("page error: " + e.message.slice(0, 220)));
  page.on("requestfailed", r => messages.push("failed: " + r.url().slice(0, 160) + " " + r.failure()?.errorText));
  /** Runs one check on the live site and records whether it passed, how long it took and a note. */
  const check = async (name, job) => {
    const from = Date.now();
    try {
      const note = await job();
      results.push([true, name, Date.now() - from, note || ""]);
    } catch (error) {
      results.push([false, name, Date.now() - from, error.message.split("\n")[0].slice(0, 200)]);
    }
  };
  await check("Home opens", async () => {
    await page.goto(base);
    await page.locator("#screen .page-tile").first().waitFor();
    return "build " + (await page.evaluate(() => practiceBuild.commit));
  });
  await check("Staff academy opens from the CDN", async () => {
    await page.evaluate(() => openStaffAcademy("reporting"));
    await page.locator(".academy-state-rules h4").waitFor({ timeout: 30000 });
  });
  await check("A state loads", async () => {
    await page.evaluate(() => practiceLoader.loadScript("src/states/OH.js"));
  });
  await check("A story plays its recorded voice", async () => {
    await page.evaluate(() => {
      document.querySelectorAll("dialog[open]").forEach(d => d.close());
      openSkillsPractice("skill-first-day");
    });
    await page.locator("dialog[open]").getByRole("button", { name: "Read aloud", exact: true }).click();
    await page.waitForFunction(() => storyVoice.playing() && document.querySelector(".read-word.is-reading"), null, { timeout: 20000 });
  });
  await check("The offline copy finishes", async () => {
    await page.waitForFunction(() => ["ready", "partly", "off"].includes(practiceOffline.state()), null, { timeout: 120000 });
    return page.evaluate(() => practiceOffline.state());
  });
  await check("Home and the academy open with the connection off", async () => {
    await context.setOffline(true);
    await page.reload();
    await page.locator(".offline-note").waitFor();
    await page.evaluate(() => openStaffAcademy());
    await page.locator("dialog.staff-academy").waitFor({ timeout: 20000 });
  });
  await context.setOffline(false);
  await check("The case study video loads", async () => {
    await page.goto(base + "case-study.html");
    return page.evaluate(
      () =>
        new Promise((done, fail) => {
          const v = document.querySelector("video");
          v.onloadedmetadata = () => done(v.videoWidth + "x" + v.videoHeight + ", " + Math.round(v.duration) + " s");
          v.querySelector("source:last-of-type").onerror = () => fail(new Error("video did not load"));
          v.preload = "metadata";
          v.load();
        })
    );
  });
  await browser.close();
  // One line for each check.
  for (const [ok, name, ms, note] of results) console.log((ok ? "ok   " : "FAIL ") + name + " (" + ms + " ms) " + note);
  console.log(messages.length + " console messages" + (messages.length ? ":\n" + [...new Set(messages)].slice(0, 25).join("\n") : ""));
  if (results.some(([ok]) => !ok)) process.exitCode = 1;
})();

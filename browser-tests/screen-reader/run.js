"use strict";
/**
 * Runs the five paths with a real screen reader: NVDA on Windows or VoiceOver on a Mac, driven by Guidepup.
 * Usage: node browser-tests/screen-reader/run.js nvda|voiceover. Writes screen-reader-<name>.md with every phrase spoken.
 * A path that misses its words is reported, not hidden. These tools can be unsteady, so the workflow never blocks a release.
 */
const fs = require("node:fs");
const reader = process.argv[2];
const paths = require("./paths.js");
const url = "http://127.0.0.1:8000/";

async function main() {
  const { nvda, voiceOver } = require("@guidepup/guidepup"), playwright = require("playwright");
  const speech = reader === "nvda" ? nvda : voiceOver;
  const browser = await (reader === "nvda" ? playwright.chromium : playwright.webkit).launch({ headless: false });
  const page = await browser.newPage(), report = ["# What " + (reader === "nvda" ? "NVDA" : "VoiceOver") + " said", "", new Date().toISOString().slice(0, 10) + " · commit " + (process.env.GITHUB_SHA || "local").slice(0, 7), ""];
  let missed = 0;
  // VoiceOver starts on the desktop, so it has to be led into the browser window and then into the page.
  const enter = reader === "voiceover" ? () => require("@guidepup/playwright/lib/navigateVoiceOverToWebContent").navigateVoiceOverToWebContent({ voiceOver, page, applicationId: "org.webkit.Playwright" }) : async () => {};
  await speech.start();
  try {
    for (const path of paths) {
      await page.goto(url); await page.bringToFront(); await page.waitForTimeout(1500); await enter();
      // Cleared before opening, so the title that is read when a screen opens counts too.
      await speech.clearSpokenPhraseLog();
      await page.evaluate(path.open); await page.waitForTimeout(1500);
      // One step back first: opening a screen puts the focus on its title, and going on from there would skip it.
      await speech.previous();
      for (let i = 0; i <= path.press; i++) { await speech.next(); }
      const said = (await speech.spokenPhraseLog()).filter(Boolean), all = said.join(" ").toLowerCase().replace(/practice world/g, "practiceworld"), missing = path.words.filter(w => !all.includes(w));
      if (missing.length) missed++;
      report.push("## " + path.name, "", missing.length ? "**Not heard:** " + missing.join(", ") : "Every key word was heard.", "", ...said.map(s => "- " + s), "");
      console.log((missing.length ? "MISSED " : "ok     ") + path.name + (missing.length ? ": " + missing.join(", ") : ""));
    }
  } finally {
    await speech.stop().catch(() => {}); await browser.close();
    fs.writeFileSync("screen-reader-" + reader + ".md", report.join("\n") + "\n");
  }
  if (missed) { // A warning, not a failure: Render waits for every check of a commit, and a miss here is for a person to judge.
    console.log("::warning::" + missed + " of " + paths.length + " paths need a look."); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });

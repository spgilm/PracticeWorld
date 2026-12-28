"use strict";
/** Records redraw samples for maintenance, with no timing limits. */
const { test, expect } = require("@playwright/test");

// This measures synchronous click-to-DOM work in one synthetic Chromium session.
// It does not claim paint, audio latency, accessibility-device timing or whole-game performance.
test("record representative learner, AAC and snack redraw samples without timing thresholds", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:8000/");
  const samples = [];
  /** Presses a button and records how long the click took and how much of the page changed. */
  const act = async (name, label) => {
    const target = page.getByRole("button", { name, exact: true });
    await expect(target).toBeVisible();
    samples.push(await target.evaluate((control, label) => {
      const start = performance.now();
      control.click();
      const elapsed = performance.now() - start;
      return { label, synchronousMs: Math.round(elapsed * 1000) / 1000,
        screenElements: document.querySelectorAll("#screen *").length };
    }, label));
  };
  await act("Start playing", "learner entry");
  await expect(page.getByRole("heading", { name: "Where would you like to go?" })).toBeVisible();
  await act("Visit the café", "conversation entry");
  await act("I'd like a sandwich, please.", "conversation reply");
  await expect(page.locator(".learner-speech .reply")).toHaveText("A sandwich. Would you like a drink with that?");
  await act("Open talk board", "AAC open");
  await expect(page.locator("#shared-aac")).toBeVisible();
  await act("Close talk board", "AAC close");
  await act("Leave conversation", "return to learner hub");
  await act("Make a café snack", "snack entry");
  await act("Add Bread", "ingredient selection");
  await expect(page.locator(".cafe-stack svg")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  console.log("PW_PROFILE " + JSON.stringify({ viewport: [390, 844], reducedMotion: true, samples }));
});

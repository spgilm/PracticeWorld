/**
 * safari-width.spec.js — Every screen on a narrow phone in WebKit, the engine of Safari. Only the webkit job runs it;
 * access-everywhere.spec.js does the same in Chromium.
 */
const { test, expect } = require("@playwright/test");
const routes = require("./routes.js"),
  kit = require("./access-kit.js");
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 360, height: 780 } });

test("no screen is wider than a phone in Safari's engine", async ({ page }) => {
  test.setTimeout(600000);
  await page.goto("http://127.0.0.1:8000/");
  const problems = [];
  for (const name of await routes.list(page)) {
    const opened = await routes.open(page, name);
    if (opened !== true) {
      problems.push(name + ": did not open: " + opened);
      continue;
    }
    const wide = await page.evaluate(kit.overflow);
    if (wide.length) problems.push(name + ": " + wide.join(" ; "));
  }
  expect(problems, problems.join("\n")).toEqual([]);
});

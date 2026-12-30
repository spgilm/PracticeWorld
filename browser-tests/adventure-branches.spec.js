/** Adventure branches on a phone: declining and changing answers stay voluntary. */
const { test, expect } = require("@playwright/test");

test("a picnic invitation can be declined; the alternate outcome remains voluntary on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("http://127.0.0.1:8000/");
  /** Presses a button by its name. */
  const press = name => page.getByRole("button", { name, exact: true }).click();
  await press("Plan a park picnic");
  await press("Invite a friend");
  await press("See another response");
  await expect(page.locator("#screen").getByText("“Not today,” says Sam. “I have an appointment.”", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "See the first response" })).toBeVisible();
  await press("See the first response");
  await expect(page.locator("#screen").getByText("You can ask a friend and respect their answer.", { exact: true })).toBeVisible();
  await press("See another response");
  await press("Take a break");
  await press("Resume adventure");
  await expect(page.locator("#screen").getByText("“Not today,” says Sam. “I have an appointment.”", { exact: true })).toBeVisible();
  await press("Continue adventure");
  await expect(page.getByRole("heading", { name: "Sam is busy. You still have a free afternoon." })).toBeVisible();
  await press("Stay home today");
  await press("Continue adventure");
  await expect(page.getByRole("heading", { name: "You are at home. There is still time to do something you like." })).toBeVisible();
  await press("Rest");
  await press("Continue adventure");
  await expect(page.getByRole("heading", { name: "How it ended" })).toBeVisible();
  await expect(page.locator("#screen").getByText("You have a quiet afternoon.", { exact: true })).toBeVisible();
  await expect(page.locator(".story-recap li")).toHaveText(["Invite a friend (another response)", "Stay home today", "Rest"]);
  await expect(page.getByRole("button", { name: "Hear ending" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await press("Play again");
  await expect(page.getByRole("button", { name: "Invite a friend" })).toBeVisible();
});

test("changing the canceled-bus response clears it; skipping stays undecided", async ({ page }) => {
  await page.goto("http://127.0.0.1:8000/");
  /** Presses a button by its name. */
  const press = name => page.getByRole("button", { name, exact: true }).click();
  await press("Catch a live show");
  await press("Take the bus");
  await press("See another response");
  await press("Change my choice");
  await press("Watch from home");
  await press("Continue adventure");
  await expect(page.getByRole("heading", { name: "The singer is hard to hear on the livestream. What do you try?" })).toBeVisible();
  await press("Skip this situation");
  await press("Skip this situation");
  await press("Play again");
  await press("Take the bus");
  await press("See another response");
  await press("Continue adventure");
  await press("Skip this situation");
  await expect(page.getByRole("heading", { name: "The bus is still canceled. You have not chosen how to spend the evening." })).toBeVisible();
  await press("Skip this situation");
  await expect(page.locator("#screen").getByText("You left the last decision open. You can try again or stop.", { exact: true })).toBeVisible();
});

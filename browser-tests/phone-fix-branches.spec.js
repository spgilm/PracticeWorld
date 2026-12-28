/** Phone troubleshooting: an open result, rewind, a resolved result and putting it off. */
const { test, expect } = require("@playwright/test");
const url = "http://127.0.0.1:8000/";

test("phone troubleshooting supports a distinct open result, rewind, resolved result and voluntary deferral", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openPracticePhone("fix"));
  const phone = page.locator("dialog.practice-phone[open]");
  await phone.getByRole("button", { name: /No Wi-Fi/ }).click();
  await phone.getByRole("button", { name: "Other devices cannot connect either" }).click();
  await phone.getByRole("button", { name: "Ask the person who looks after the network" }).click();
  await phone.getByRole("button", { name: "Pause practice" }).click();
  await expect(phone.getByRole("heading", { name: "Practice paused" })).toBeFocused();
  await phone.getByRole("button", { name: "Resume when ready" }).click();
  await phone.getByRole("button", { name: "It still does not connect" }).click();
  await expect(phone.getByRole("heading", { name: "Still open" })).toBeFocused();
  await phone.getByText("My help message", { exact: true }).click();
  await expect(phone.getByText(/Please ask before changing anything/)).toBeVisible();
  await phone.getByRole("button", { name: "Go back one step" }).click();
  await phone.getByRole("button", { name: "My phone connects now" }).click();
  await expect(phone.getByRole("heading", { name: "Resolved" })).toBeFocused();
  await phone.getByText("What I tried", { exact: true }).click();
  await expect(phone.locator("ol")).not.toContainText("It still does not connect");
  await expect(phone.locator("ol")).toContainText("My phone connects now");
  await phone.getByRole("button", { name: "Start again" }).click();
  await phone.getByRole("button", { name: "Not now", exact: true }).click();
  await expect(phone.getByRole("heading", { name: "Not now" })).toBeFocused();
  await phone.getByRole("button", { name: "Choose another problem" }).click();
  await expect(phone.getByRole("heading", { name: "Fix it" })).toBeFocused();
});

/** Support staff stories in a browser: alternate answers, language switching and replay. */
const { test, expect } = require("@playwright/test");
const url = "http://127.0.0.1:8000/";
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 } });

test("legacy DSP alternate response changes the decision tree, can be reversed, paused, and replayed", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => mainPages.show("all"));
  const folded = page.locator('details[data-catalog="dsp-academy"]:not([open]) > summary');
  if (await folded.count()) await folded.click();
  await page.getByRole("button", { name: /A change of plans/ }).click();
  const screen = page.locator("#screen");
  const initial = "Acknowledge the choice and ask what Jordan prefers.";
  await screen.getByRole("button", { name: initial, exact: true }).click();
  await expect(screen.getByText("The schedule is not consent.", { exact: true })).toBeVisible();
  await screen.getByRole("button", { name: "See another response", exact: true }).click();
  await expect(screen.getByText("Jordan still wants quiet time; the transport has already arrived.")).toBeVisible();
  await screen.getByRole("button", { name: "See the first response", exact: true }).click();
  await expect(screen.getByText("The schedule is not consent.", { exact: true })).toBeVisible();
  await screen.getByRole("button", { name: "See another response", exact: true }).click();
  await screen.getByRole("button", { name: "Tell the team Jordan is staying, and arrange the requested support." }).click();
  await screen.getByRole("button", { name: "Pause practice", exact: true }).click();
  await expect(screen.getByRole("heading", { name: "Practice paused" })).toBeFocused();
  await screen.getByRole("button", { name: "Resume when ready" }).click();
  await expect(screen.getByText("The coworker agrees but asks you to explain the change in the shift note.")).toBeVisible();
  await screen.getByRole("button", { name: "Record the remaining transport task separately." }).click();
  await expect(screen.getByText("Jordan's choice stands; the transport coordination is still open.")).toBeVisible();
  await expect(screen.locator("ol")).not.toContainText("The schedule is not consent.");
  await screen.getByRole("button", { name: "Go back one step" }).click();
  await screen.getByRole("button", { name: "Record Jordan's preference and the support actually provided." }).click();
  await expect(screen.getByText("Jordan has quiet time and the team has an accurate note.")).toBeVisible();
  await screen.getByRole("button", { name: "Replay", exact: true }).click();
  await expect(screen.getByRole("button", { name: initial, exact: true })).toBeVisible();
  await screen.getByRole("button", { name: "End practice", exact: true }).click();
  await expect(screen.getByRole("heading", { name: "Everything", level: 2 })).toBeFocused();
});

test("legacy staff language switches the same authored branch without discarding its history", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => mainPages.show("all"));
  const folded = page.locator('details[data-catalog="dsp-academy"]:not([open]) > summary');
  if (await folded.count()) await folded.click();
  await page.getByRole("button", { name: /The missing note/ }).click();
  const screen = page.locator("#screen");
  await screen.getByRole("button", { name: "Find the person who observed the event.", exact: true }).click();
  await screen.getByRole("button", { name: "See another response", exact: true }).click();
  await screen.locator("#dsp-language").selectOption("es");
  await expect(screen.getByRole("heading", { name: "La nota que falta" })).toBeVisible();
  await expect(screen.getByText("Un compañero recuerda la rutina habitual, pero no puede confirmar este evento.")).toBeVisible();
  await expect(screen.locator(".panel")).toHaveAttribute("lang", "es");
  await screen.locator("#dsp-language").selectOption("pt");
  await expect(screen.getByRole("heading", { name: "A anotação que falta" })).toBeVisible();
  await screen.locator("#dsp-language").selectOption("ht");
  await expect(screen.getByRole("heading", { name: "Nòt ki manke a" })).toBeVisible();
  await screen.locator("#dsp-language").selectOption("en");
  await expect(screen.getByText("The only observer is unavailable until the next shift.")).toBeVisible();
  await screen.getByRole("button", { name: "Keep the record marked missing and arrange a specific follow-up." }).click();
  await expect(screen.getByText("The follow-up has an owner; no observation has been invented.")).toBeVisible();
  await screen.locator("#dsp-language").selectOption("es");
  await screen.getByRole("button", { name: "Explorar qué pasa después" }).click();
  const followUp = page.locator("dialog[open]").last();
  await expect(followUp.getByText("Un segundo registro está incompleto y el siguiente turno necesita una actualización.")).toBeVisible();
  await expect(followUp).toHaveAttribute("lang", "es");
  await followUp.getByRole("button", { name: "Volver a la práctica original" }).click();
  await expect(screen.getByRole("button", { name: "Explorar qué pasa después" })).toBeFocused();
});

test("the misunderstood-message scenario opens and moves on with the keyboard", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => mainPages.show("all"));
  const folded = page.locator('details[data-catalog="dsp-academy"]:not([open]) > summary');
  if (await folded.count()) await folded.click();
  await page.getByRole("button", { name: /When communication is misunderstood/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "When communication is misunderstood" })).toBeFocused();
  await page.getByRole("button", { name: "Acknowledge uncertainty and give time." }).click();
  await expect(page.getByText("The coworker indicates that your interpretation was wrong.")).toBeVisible();
});

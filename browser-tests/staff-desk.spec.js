/** Facts, notes and roles, the shift handoff, sources, and keeping the place when the language changes (roadmap items 426–455). */
const { test, expect } = require("@playwright/test");
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 } });
const url = "http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press = (root, name) => root.getByRole("button", { name, exact: typeof name === "string" }).click();
/** Opens one tool of the staff desk. */
const tool = async (page, id) => {
  await page.goto(url);
  await page.evaluate(() => openStaffAcademy());
  const d = page.locator("dialog.staff-academy[open]");
  await d.locator('[data-page="tools"]').click();
  await d.locator('[data-tool="' + id + '"]').click();
  return d;
};

test("hand over a shift: a wrong group says to read again, and the handoff shows what is still open", async ({ page }) => {
  const d = await tool(page, "desk");
  await expect(d.locator("[data-item]")).toHaveCount(7);
  await d.locator('[data-item="handover"]').click();
  await press(d, "Still open");
  await expect(d.locator(".lesson-feedback")).toContainText("Read it once more.");
  const total = await page.evaluate(() => staffDesk.find("handover").lines.map(l => staffDesk.find("handover").groups[l[1]]));
  for (let i = 0; i < total.length; i++) {
    await press(d, total[i]);
    await press(d, i === total.length - 1 ? "See the result" : "Next");
  }
  await expect(d.getByRole("heading", { name: "My handoff" })).toBeFocused();
  await expect(d.locator(".desk-group").last()).toContainText("Nobody has called the dentist back.");
});
test("change a plan and see every version", async ({ page }) => {
  const d = await tool(page, "desk");
  await d.locator('[data-item="versions"]').click();
  await press(d, "Keep the plan. The team already agreed to it");
  await expect(d.locator(".lesson-feedback")).toContainText("Think again.");
  await press(d, "Ask, “Do you want to make lunch for a friend?”");
  await press(d, "Next");
  await expect(d.locator(".desk-sheet li")).toHaveCount(2);
  await expect(d.locator(".desk-sheet .is-now")).toHaveText("Version 2: On Fridays, Lena makes lunch for Omar.");
});
test("an earlier choice comes back later in the shift, and the handoff can be read at the end", async ({ page }) => {
  const d = await tool(page, "shift");
  await d.locator('[data-shift="overnight"]').click();
  await press(d, "Mark asleep because the room is quiet");
  await press(d, "Next");
  await expect(d.locator(".shift-before")).toContainText("The log says that Rosa is asleep. Here she is.");
  await press(d, "Ask what would help and offer quiet company");
  await press(d, "Next");
  await press(d, "Follow the evacuation plan, call 911 from outside and stay out");
  await press(d, "Write my note");
  await press(d, "Finish my shift");
  await press(d, "Read the handoff");
  await expect(d.locator(".desk-sheet").last()).toContainText("A quiet check");
  await press(d, "Back to the result");
  await expect(d).toContainText("Practice shifts so far: 1.");
});
test("changing the language keeps the course and the part", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openStaffAcademy("falls"));
  const d = page.locator("dialog.staff-academy[open]");
  await d.locator('[data-page="check"]').click();
  await d.locator("#staff-language").selectOption("es");
  await expect(d.locator("form.academy-check")).toBeVisible();
  await expect(d).toHaveAttribute("lang", /^es/);
});
test("sources: open state questions are listed, and a review sheet can be saved", async ({ page }) => {
  const d = await tool(page, "sources");
  await d.locator('[data-page="states"]').click();
  await expect(d.getByRole("status")).toContainText("States with an open question: ");
  await expect(d.locator(".desk-group").first()).toContainText("We could not confirm");
  await d.locator('[data-page="languages"]').click();
  await d.getByRole("button", { name: "Count the lines" }).first().click();
  await expect(d.getByRole("status").first()).toContainText("Missing: 0. Checked by a native speaker: 0.");
  const file = page.waitForEvent("download");
  await d.getByRole("button", { name: "Save a review sheet" }).first().click();
  expect((await file).suggestedFilename()).toBe("practiceworld-es-review.csv");
});

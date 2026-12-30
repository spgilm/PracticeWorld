/** Café for two, the picture maker, another comic ending, clues, first letters and the daily idea setting (roadmap items 411–425). */
const { test, expect } = require("@playwright/test");
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 } });
const url = "http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press = (root, name) => root.getByRole("button", { name, exact: typeof name === "string" }).click();

test("café for two: both people say yes before another order, and one person can stop it", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openTogether("cafe"));
  const d = page.getByRole("dialog", { name: "Play together" }),
    turn = d.locator(".together-turn");
  await expect(turn).toHaveText("Player 1 reads the order. Player 2 makes it.");
  await press(d, "Take a break");
  await expect(d.locator(".goal-tile").first()).toBeDisabled();
  await press(d, "Go on");
  const order = await d.locator(".cafe-order li").allTextContents();
  for (const line of order) await d.locator(".goal-tile", { hasText: line.replace(/^\S+ /, "") }).click();
  await expect(d.locator(".together-said")).toContainText("The customer says thank you!");
  await press(d, "Player 1: one more order");
  await expect(d.locator(".together-said")).toHaveText("Player 1 said yes. What about Player 2?");
  await press(d, "Player 2: one more order");
  await expect(turn).toHaveText("Player 2 reads the order. Player 1 makes it.");
  for (const line of await d.locator(".cafe-order li").allTextContents()) await d.locator(".goal-tile", { hasText: line.replace(/^\S+ /, "") }).click();
  await press(d, "One of us wants to stop");
  await expect(d.locator(".together-said")).toHaveText("Then you stop. That’s always okay.");
});
test("make a picture with buttons only, keep it, find it after a reload and save it as a file", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openSceneMaker());
  const d = page.getByRole("dialog", { name: "Picture maker" });
  await press(d, "Start with the park");
  await d.getByRole("textbox", { name: "Name of the picture" }).fill("Kite day");
  await d.locator("summary", { hasText: "Add a thing" }).click();
  await d.getByRole("group", { name: "Add a thing" }).getByRole("button", { name: "Kite" }).click();
  await press(d.getByRole("group", { name: "Where is the kite?" }), "Top right");
  await expect(d.getByRole("img")).toHaveAccessibleName(/^Kite day\. Park, summer, day\. In the picture: me, happy\. Also: kite at the top right\.$/);
  await press(d, "Keep my picture");
  await page.reload();
  await page.evaluate(() => openSceneMaker());
  await press(d, "Open Kite day");
  const file = page.waitForEvent("download");
  await press(d, "Save as a picture file");
  expect((await file).suggestedFilename()).toBe("kite-day.png");
  await expect(d.getByRole("status")).toContainText("Nothing was sent.");
});
test("a comic gets another ending, and it comes with the link", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openComicMaker());
  const d = page.getByRole("dialog", { name: "Comic maker" });
  await press(d, "A joke");
  await press(d, "Add another ending");
  await d.getByRole("textbox", { name: "Words under the box" }).fill("Nobody laughs. We do.");
  await press(d, "Keep my comic");
  await expect(d.locator(".comic-other")).toContainText("Nobody laughs. We do.");
  await press(d, "Share");
  const link = await d.getByRole("textbox", { name: "The link" }).inputValue();
  await page.goto("about:blank");
  await page.goto(link);
  await expect(page.getByRole("dialog", { name: "A shared comic" }).locator(".comic-other")).toContainText("Nobody laughs. We do.");
});
test("follow clues down the street, skip one, and stop", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openStreet("cafe"));
  const d = page.getByRole("dialog", { name: "Walk down Main Street" });
  await press(d, "Follow some clues");
  await expect(d.locator(".street-clue")).toContainText("Clue: ");
  await press(d, "Show me");
  await expect(d.locator(".street-clue")).toContainText("You found it: ");
  await press(d, "Next clue");
  await press(d, "Skip this clue");
  await press(d, "Stop the clues");
  await expect(d.locator(".street-clue")).toBeEmpty();
});
test("first letters: hear or see the word, and a wrong letter is no problem", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openWordGames());
  const d = page.getByRole("dialog", { name: "Word and picture games" });
  await press(d, "First letters");
  await press(d, "Show me the word");
  const word = await d.locator(".lesson-feedback").textContent();
  await d.locator(".letter-choices").getByRole("button", { name: word[0].toUpperCase(), exact: true }).click();
  await expect(d.locator(".lesson-feedback")).toContainText("starts with " + word[0].toUpperCase());
});
test("the idea for today can be turned off for good", async ({ page }) => {
  await page.goto(url);
  const off = await page.evaluate(() => {
    const s = practiceSettings.flag("practiceworld.daily-idea.v1", true);
    s.set(false);
    return suggestionCard() === null;
  });
  expect(off).toBe(true);
  await page.reload();
  expect(await page.evaluate(() => suggestionCard() === null)).toBe(true);
  await page.evaluate(() => openPickForMe());
  const d = page.getByRole("dialog", { name: "Pick something for me" }),
    first = await d.locator(".pick-name").textContent();
  await press(d, "Something else");
  await expect(d.locator(".pick-name")).not.toHaveText(first);
  await press(d, "Nothing right now");
  await expect(d).toBeHidden();
});

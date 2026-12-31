/** Another way to play (roadmap 781–800), with taps and with single buttons: nothing that was placed, planted, caught or saved gets lost. */
const { test, expect } = require("@playwright/test");
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 }, contextOptions: { reducedMotion: "reduce" } });
const url = "http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press = (root, name) => root.getByRole("button", { name, exact: typeof name === "string" }).click();
/** Opens a screen by its function and gives back its window. */
const start = async (page, name, title) => {
  await page.goto(url);
  await page.evaluate(f => { window[f](); }, name);
  const d = page.getByRole("dialog", { name: title, exact: true });
  await expect(d).toBeVisible();
  return d;
};
const said = d => d.locator(".hobby-say");

test("jigsaw: edge pieces first and a pale picture, and placed pieces stay", async ({ page }) => {
  const d = await start(page, "openJigsaw", "Jigsaw puzzles");
  await press(d, "12 pieces");
  await press(d, "The park");
  const pieces = d.locator(".jigsaw-piece:visible");
  await expect(pieces).toHaveCount(12);
  await press(d, "Show me one");
  await expect(d.locator(".jigsaw-space.is-full")).toHaveCount(1);
  await d.locator(".jigsaw-more summary").click();
  await press(d, "Edge pieces first");
  await expect(pieces).toHaveCount(9);
  await expect(d.locator(".jigsaw-say")).toHaveText("9 edge pieces are in the tray. The other 2 wait.");
  await press(d, "Picture under my puzzle");
  await expect(d.locator(".jigsaw-under")).toBeVisible();
  // The outside gets done, and the pieces that waited come in by themselves.
  for (let i = 0; i < 9; i++) await press(d, "Show me one");
  await expect(d.locator(".jigsaw-say")).toHaveText("It fits! The outside is done. Now the other 2 pieces.");
  await expect(pieces).toHaveCount(2);
  await press(d, "Picture under my puzzle");
  await expect(d.locator(".jigsaw-under")).toBeHidden();
  await expect(d.locator(".jigsaw-space.is-full")).toHaveCount(10);
});

test("memory: two people take turns on one board, and a pass leaves the card up", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => { openMemoryGame(6, 42); });
  const d = page.getByRole("dialog", { name: "Memory match" }),
    turn = d.locator(".memory-turn strong"),
    cards = d.locator(".memory-card");
  await expect(turn).toBeHidden();
  await press(d, "Two people");
  await expect(turn).toHaveText("Person 1, it’s your turn.");
  await cards.first().click();
  await press(d, "Pass");
  await expect(turn).toHaveText("Person 2, it’s your turn.");
  await expect(d.locator(".game-status")).toContainText("stays up.");
  await expect(cards.first()).toHaveClass(/is-open/);
  // Person 2 finds the other one. Then it is person 1's turn again.
  const twin = await page.evaluate(() => { const c = memoryGame.deal(42, 6).cards; return c.findIndex((x, i) => i && x.key === c[0].key); });
  await cards.nth(twin).click();
  await expect(d.locator(".game-status")).toContainText("A pair");
  await expect(turn).toHaveText("Person 1, it’s your turn.");
  await press(d, "Just me");
  await expect(turn).toBeHidden();
  await expect(d.locator(".memory-card.is-matched")).toHaveCount(2);
});

test("bus route: a stop on the way, by keyboard, and one closed square with a way back", async ({ page }) => {
  const d = await start(page, "openRouteGame", "Bus route puzzle"),
    cell = i => d.locator('[data-cell="' + i + '"]'),
    status = d.locator(".game-status");
  await press(d, "Add a stop on the way");
  // A building can still be reached with the arrow keys, and it says why the bus can't stop there.
  await cell(8).focus();
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("The bus can’t stop there. Pick an open square.");
  await cell(7).focus();
  await page.keyboard.press("Enter");
  await expect(cell(7)).toHaveAttribute("aria-label", /^Empty, your stop, row 2, column 2/);
  for (const i of [1, 2, 3, 4]) await cell(i).click();
  await expect(status).toHaveText("The road gets to the library. It still has to go past your stop.");
  await expect(d.getByRole("button", { name: "Next level" })).toHaveCount(0);
  await cell(7).click();
  await expect(status).toHaveText("The bus goes past your stop and gets to the library!");
  await press(d, "Take the stop away");
  await expect(status).toHaveText("The bus can get to the library!");
  await press(d, "Close one square");
  await expect(d.locator(".is-closed")).toHaveCount(1);
  await expect(d.locator(".route-cell.is-road")).toHaveCount(4);
  await press(d, "Open the square again");
  await expect(d.locator(".is-closed")).toHaveCount(0);
  await expect(d.getByRole("button", { name: "Next level" })).toBeVisible();
});

test("bowling: Morgan takes the second ball, and practice leaves the game as it was", async ({ page }) => {
  const d = await start(page, "openBowling", "Go bowling"),
    pins = d.locator("[data-pin]");
  await press(d, "We share each turn");
  await d.getByText("Play with buttons", { exact: true }).click();
  await press(d, "Far left");
  await expect(d.getByRole("heading", { name: "The second ball" })).toBeVisible();
  const left = await pins.count();
  expect(left).toBeGreaterThan(0);
  await press(d, "Practice on some pins");
  await expect(pins).toHaveCount(1);
  await press(d, "The front three");
  await expect(pins).toHaveCount(3);
  await press(d, "Aim for me");
  await expect(said(d)).toHaveText("You got all 3!");
  await press(d, "Set the same pins again");
  await expect(pins).toHaveCount(3);
  await press(d, "Back to my game");
  await expect(pins).toHaveCount(left);
  await press(d, "Watch Morgan roll");
  await expect(d.getByRole("heading", { name: "Turn 2 of 5" })).toBeVisible();
  await expect(d.getByRole("row", { name: /^Together \d/ })).toBeVisible();
  // The player can also take the second ball.
  await press(d, "Far left");
  await press(d, "I’ll roll this one");
  await press(d, "Far left");
  await expect(d.getByRole("heading", { name: "Turn 3 of 5" })).toBeVisible();
  await press(d, "Far left");
  await expect(d.getByText("Morgan: “You take this one, if you want.”")).toBeVisible();
});

test("golf: another place to start, and a still line of the last shot", async ({ page }) => {
  const d = await start(page, "openMiniGolf", "Miniature golf");
  await press(d, /^Hole 3/);
  await d.locator(".golf-more summary").click();
  const line = d.locator(".golf-last path");
  await press(d, /^Beside the rock/);
  await expect(d.getByRole("button", { name: /^Beside the rock/ })).toHaveAttribute("aria-pressed", "true");
  await press(d, "Show my last shot");
  await expect(line).toHaveCount(0);
  await d.getByText("Play with buttons", { exact: true }).click();
  await press(d, "Soft");
  await press(d, "Hit the ball");
  await expect(said(d)).toContainText("1 hit.");
  await expect(line).toHaveCount(2);
  await press(d, "Start this hole again");
  await expect(line).toHaveCount(0);
  await expect(d.getByRole("button", { name: /^Beside the rock/ })).toHaveAttribute("aria-pressed", "true");
});

test("fishing: a closer look, and back to the same choice", async ({ page }) => {
  const d = await start(page, "openFishing", "Lakeside fishing");
  await d.getByText("Play with buttons", { exact: true }).click();
  await press(d, "Near the dock");
  await press(d, "Pull it in");
  await press(d, "Look closer");
  await expect(d.getByRole("heading", { name: "A closer look" })).toBeFocused();
  await expect(d.locator(".fish-two figure")).toHaveCount(2);
  await expect(d.locator(".fish-two figcaption").first()).toHaveText("Bluegill (yours)");
  await press(d, "Back to my fish");
  await expect(d.getByRole("heading", { name: "Bluegill" })).toBeFocused();
  await press(d, "Put it in the bucket");
  await expect(said(d)).toHaveText("The bluegill is in the bucket.");
});

test("garden: a plan waits until someone plants it, some is shared, and seasons change nothing", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 6, 1, 10));
  let d = await start(page, "openMyGarden", "My garden");
  const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem("practiceworld.garden.v1")));
  await press(d, "Plant in bed 1");
  await d.getByRole("button", { name: /Tomatoes/ }).click();
  const more = d.locator('[data-bed="0"] .garden-more summary');
  await more.click();
  await press(d, "Plan what’s next, bed 1");
  await d.getByRole("button", { name: /Carrots/ }).click();
  await expect(d.locator('[data-bed="0"]')).toContainText("Next: Carrots");
  const before = await kept();
  await more.click();
  await press(d, "See it in each season, bed 1");
  await expect(d.locator(".garden-year li")).toHaveCount(4);
  await expect(d.locator(".garden-year")).toContainText("Summer (now)");
  await press(d, "Back to my garden");
  expect(await kept()).toEqual(before);
  await page.clock.setFixedTime(new Date(2027, 6, 20, 10));
  d = await start(page, "openMyGarden", "My garden");
  await press(d, "Pick the tomatoes");
  await expect(d.getByRole("button", { name: "Plant the carrots" })).toBeVisible();
  expect((await kept()).plots[0]).toBe(null);
  await press(d, "Share some tomatoes, keep some");
  await expect(d.locator(".garden-split")).toContainText("3 to share. 2 to keep.");
  await press(d, "Go back");
  expect((await kept()).basket.tomato).toBe(5);
  await press(d, "Share some tomatoes, keep some");
  await press(d, "Share one fewer");
  await press(d, "Share 2, keep 3");
  expect((await kept()).basket.tomato).toBe(3);
  await press(d, "Plant the carrots");
  await expect(d.locator('[data-bed="0"]')).not.toContainText("Next:");
});

test("potted plants: a pot moves with its plant, and Walt gets a second offer", async ({ page }) => {
  const d = await start(page, "openPottedPlants", "Potted plants"),
    pot = id => d.locator('[data-pot="' + id + '"]');
  for (const id of ["basil", "mint"]) for (let i = 0; i < 4; i++) await pot(id).click();
  await pot("mint").click();
  await d.getByText("Move the pots", { exact: true }).click();
  await press(d, "Mint");
  await press(d, "Move it left");
  await expect(said(d)).toHaveText("The mint is pot 3 of 5. The sunflower is on its left.");
  await expect(pot("mint")).toHaveAttribute("transform", "translate(290 140)");
  await expect(d.locator(".hobby-keys [data-plant]").nth(2)).toHaveText(/^Water mint/);
  for (const name of ["Move it left", "Move it left"]) await press(d, name);
  await expect(d.getByRole("button", { name: "Move it left" })).toBeDisabled();
  await press(d, "Offer to Walt: some mint");
  await press(d, "Offer some basil");
  await expect(said(d)).toContainText("Thank you!");
  await expect(d.getByText("Mint: 1", { exact: true })).toBeVisible();
  await expect(d.getByText(/^Basil: /)).toHaveCount(0);
});

test("my pet: two toys, a place to rest and a quiet visitor never take care away", async ({ page }) => {
  const d = await start(page, "openMyPet", "My pet"),
    kept = () => page.evaluate(() => JSON.parse(localStorage.getItem("practiceworld.pet.v1"))),
    top = title => page.getByRole("dialog", { name: title, exact: true });
  await press(d, "Choose cat");
  await d.getByText("More with my pet", { exact: true }).click();
  await press(d, "Offer two toys");
  const toys = top("Offer two toys");
  await press(toys, "Put them on the floor");
  await expect(said(toys)).toHaveText("Your cat goes to the feather.");
  await press(toys, "Put both toys away");
  expect((await kept()).plays).toBe(0);
  await press(toys, "Put them on the floor");
  await press(toys, "Play with the feather together");
  expect((await kept()).plays).toBe(1);
  await page.keyboard.press("Escape");
  await expect(d.locator(".pet-growth")).toContainText("Cared for on 1 day.");

  await press(d, "A place to rest");
  const nest = top("A place to rest");
  await press(nest, "Under the window");
  await expect(nest.getByRole("button", { name: "Under the window" })).toBeFocused();
  await press(nest, "Show your pet");
  await expect(said(nest)).toContainText("stays where it is");
  expect(await kept()).toMatchObject({ nest: "window", plays: 1 });
  await press(nest, "Close A place to rest");
  await expect(d.getByRole("button", { name: "A place to rest" })).toBeFocused();

  await press(d, "A quiet visitor");
  const visit = top("A quiet visitor");
  await press(visit, "Bea");
  await expect(said(visit)).toContainText("Bea sits down.");
  await press(visit, "Ask your pet to play");
  await expect(said(visit)).toContainText("It doesn’t want to play.");
  await expect(visit.getByRole("button", { name: "Ask your pet to play" })).toHaveCount(0);
  await press(visit, "Say goodbye");
  await expect(visit.getByRole("heading", { name: "Who comes to visit?" })).toBeFocused();
  expect((await kept()).plays).toBe(1);
});

test("my pet: hand signs with all sound off, and a routine that can stop", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => localStorage.setItem("practiceworld.pet.v1", JSON.stringify({ kind: "dog", careDays: ["2026-12-01"], plays: 4, bring: false })));
  const d = await start(page, "openPetTricks", "Tricks with hand signs"),
    plays = () => page.evaluate(() => JSON.parse(localStorage.getItem("practiceworld.pet.v1")).plays);
  await expect(d.locator(".pet-sign")).toHaveCount(2);
  await d.locator('[data-trick="wave"]').focus();
  await page.keyboard.press("Enter");
  await expect(said(d)).toHaveText("Wave your hand. Your dog waves a paw.");
  await press(d, "Make a short routine");
  await press(d, "Start the routine");
  await expect(d.getByRole("heading", { name: "First: Sit" })).toBeVisible();
  await press(d, "Take the break");
  await press(d, "Stop here");
  await expect(said(d)).toContainText("still knows its tricks");
  expect(await plays()).toBe(4);
});

test("without a pet, the pet windows offer to choose one", async ({ page }) => {
  const d = await start(page, "openPetToys", "Offer two toys");
  await press(d, "Choose a pet");
  await expect(page.getByRole("dialog", { name: "My pet", exact: true })).toBeVisible();
});

for (const width of [320, 768, 1280])
  test("the pet windows and the closer views fit at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(url);
    await page.evaluate(() => localStorage.setItem("practiceworld.pet.v1", JSON.stringify({ kind: "rabbit", careDays: [], plays: 12, bring: false })));
    for (const [open, title] of [
      ["openPetToys", "Offer two toys"],
      ["openPetNest", "A place to rest"],
      ["openPetTricks", "Tricks with hand signs"],
      ["openPetVisitor", "A quiet visitor"]
    ]) {
      const d = await start(page, open, title);
      expect(await d.evaluate(n => n.scrollWidth <= n.clientWidth + 1), open).toBe(true);
    }
  });

/** Try a look, check the voice, a second try, one hand, quiet until asked, a phone on its side, pointer slips and scan order (roadmap items 261–294 and 318). */
const { test, expect } = require("@playwright/test");
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 } });
const url = "http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press = (root, name) => root.getByRole("button", { name, exact: typeof name === "string" }).click();

test("a look goes back by itself unless someone keeps it", async ({ page }) => {
  await page.goto(url);
  /** The theme that is on. */
  const theme = () => page.evaluate(() => practiceDisplay.get().theme);
  await page.evaluate(() => openLookPreview());
  const d = page.getByRole("dialog", { name: "Try a look" });
  await press(d, "High contrast");
  await expect(d.getByRole("status")).toContainText("only trying it");
  expect(await theme()).toBe("contrast");
  await page.keyboard.press("Escape");
  await expect.poll(theme).toBe("standard");
  await page.evaluate(() => openLookPreview());
  await press(d, "Calm");
  await press(d, "Keep this look");
  await expect(d).toHaveCount(0);
  await page.reload();
  expect(await theme()).toBe("calm");
});
test("the voice check says only what the browser said, and offers things to try", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openSoundCheck());
  const d = page.getByRole("dialog", { name: "Check the voice" });
  await expect(d.locator(".sound-facts li").first()).toContainText("This browser can");
  await expect(d.getByRole("button", { name: "I heard it" })).toBeHidden();
  await press(d, "Say something");
  await expect(d.getByRole("status")).toContainText("Did you hear");
  await press(d, "I heard nothing");
  await expect(d.locator("ol li")).toHaveCount(5);
});
test("when a part can’t load, the page stays, and Try again opens it", async ({ page, context }) => {
  await page.goto(url);
  await page.evaluate(async () => {
    for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
  });
  await context.route(/ui-together|bundles\/together/, r => r.abort());
  await page.evaluate(() => openTogether());
  const note = page.getByRole("complementary", { name: "That could not load" });
  await expect(note).toContainText("Your place here is safe.");
  await context.unroute(/ui-together|bundles\/together/);
  await press(note, "Try again");
  await expect(page.getByRole("dialog", { name: "Play together" })).toBeVisible();
  await expect(note).toHaveCount(0);
});
test("one hand: Close and the helpers are at the end of a window, too", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => localStorage.setItem("practiceworld.one-hand.v1", "true"));
  await page.evaluate(() => openStickerBook());
  const d = page.getByRole("dialog", { name: "Sticker book" }),
    foot = d.locator(".one-hand-foot");
  await foot.scrollIntoViewIfNeeded();
  const [a, b] = await Promise.all([foot.boundingBox(), d.locator(".sticker-grid").boundingBox()]);
  expect(a.y).toBeGreaterThan(b.y + b.height - 1);
  await foot.getByRole("button", { name: "Close" }).click();
  await expect(d).toHaveCount(0);
});
test("nothing speaks or plays until someone asks", async ({ page }) => {
  await page.addInitScript(() => {
    globalThis.heard = [];
    if (globalThis.speechSynthesis) speechSynthesis.speak = u => heard.push("speech: " + u.text);
    HTMLMediaElement.prototype.play = function () {
      heard.push("media: " + this.src);
      return Promise.resolve();
    };
    for (const name of ["AudioContext", "webkitAudioContext"])
      if (globalThis[name])
        globalThis[name] = class {
          constructor() {
            heard.push(name);
          }
        };
  });
  await page.goto(url);
  /** Opens several screens in turn inside the page. */
  await page.evaluate(async () => {
    for (const run of [
      () => openSkillsPractice("skill-first-day"),
      () => openConversation("cv-lunch"),
      () => openMusicMaker(),
      () => openPlaceSounds(),
      () => openMainStreet(),
      () => openTownPlace("library"),
      () => openPhoneCalls("call-reminder"),
      () => openToneGame(),
      () => openTalkBoard(),
      () => openStaffAcademy("falls"),
      () => openQuietSpace(),
      () => openSoundCheck()
    ]) {
      await run();
      await new Promise(r => setTimeout(r, 60));
      document.querySelectorAll("dialog[open]").forEach(d => d.close());
    }
  });
  expect(await page.evaluate(() => heard)).toEqual([]);
});
test("a phone on its side: the title, the X and a choice fit, and nothing runs off the page", async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto(url);
  for (const call of [
    () => openSkillsPractice("skill-first-day"),
    () => openMemoryGame(),
    () => openStaffAcademy("falls"),
    () => openTogether("four"),
    () => openTexting("text-friend"),
    () => openStreet("cafe"),
    () => openKits("mail")
  ]) {
    await page.evaluate(call);
    const d = page.locator("dialog[open]").last(),
      box = await d.boundingBox();
    expect(box.width, String(call)).toBeLessThanOrEqual(740);
    expect(await d.evaluate(n => n.scrollWidth - n.clientWidth), String(call)).toBeLessThanOrEqual(1);
    const exit = await d.locator(".dialog-exit").first().boundingBox();
    expect(exit.y + exit.height, String(call)).toBeLessThanOrEqual(150);
    await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(x => x.close()));
  }
});
test("a finger or pointer that slides off a button does nothing", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openSkillsPractice("skill-dg-answer"));
  const d = page.locator("dialog[open]").last(),
    answer = d.locator(".lesson-answer").first();
  await answer.scrollIntoViewIfNeeded();
  const box = await answer.boundingBox();
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 20, box.y - 60);
  await page.mouse.up();
  await expect(d.locator(".lesson-feedback")).toHaveCount(0);
  await expect(d.getByRole("heading", { level: 3 })).toContainText("Choice 1");
});
test("switch scanning can start with the answers", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("practiceworld.scan-mode.v1", "step");
    localStorage.setItem("practiceworld.scan-first.v1", "answers");
  });
  await page.goto(url);
  await page.evaluate(() => openSkillsPractice("skill-dg-answer"));
  await page.keyboard.press("Space");
  await expect(page.locator(".scan-now,.scan-row").first()).toHaveClass(/lesson-answer/);
});
test("favorites come first on Home, in someone's own order", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openMyTiles());
  const d = page.getByRole("dialog", { name: "My favorites" }),
    add = d.getByLabel("Add something");
  await add.selectOption({ label: "Paint studio" });
  await add.selectOption({ label: "Jigsaw puzzles" });
  await press(d, "Move up: Jigsaw puzzles");
  await expect(d.locator(".my-tiles strong")).toHaveText(["Jigsaw puzzles", "Paint studio"]);
  await page.keyboard.press("Escape");
  await page.reload();
  const order = await page.locator("#screen .page-tiles [data-tile]").evaluateAll(list => list.map(b => b.dataset.tile));
  expect(order).toEqual(["jigsaw", "paint", "practice", "play"]);
});
test("someone can talk or take a break in the middle of a hobby, and go on where they were", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  for (const [open, title] of [
    ["openFishing", "Lakeside fishing"],
    ["openMyPet", "My pet"],
    ["openSkillsPractice", "Work and community practice"]
  ]) {
    await page.evaluate(name => globalThis[name](), open);
    const d = page.getByRole("dialog", { name: title }),
      head = d.locator(".audio-tools-header");
    await expect(d).toBeVisible();
    // Title, Talk, Quiet and Close share one row, and each is big enough for a finger.
    const [close, ...tools] = await Promise.all([head.locator(".dialog-exit"), ...["Talk board", "Quiet space"].map(name => head.getByRole("button", { name }))].map(b => b.boundingBox()));
    for (const box of tools) {
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      expect(Math.abs(box.y + box.height / 2 - close.y - close.height / 2)).toBeLessThan(12);
    }
    await head.getByRole("button", { name: "Talk board" }).click();
    await expect(page.locator("#shared-aac")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(head.getByRole("button", { name: "Talk board" })).toBeFocused();
    await head.getByRole("button", { name: "Quiet space" }).click();
    await page.keyboard.press("Escape");
    await expect(d).toBeVisible();
    await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(x => x.close()));
  }
});

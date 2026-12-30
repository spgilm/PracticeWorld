/** A full or blocked browser, two players, private drafts, windows that close cleanly, no other sites, and one play in each kind of screen (roadmap items 458–492). */
const { test, expect } = require("@playwright/test");
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 } });
const url = "http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press = (root, name) => root.getByRole("button", { name, exact: typeof name === "string" }).click();
/** Writes down every mistake the page reports. */
const watch = page => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  return errors;
};

for (const [name, block] of [
  ["full", () => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
  }],
  ["blocked", () => {
    for (const f of ["getItem", "setItem", "removeItem", "key"])
      Storage.prototype[f] = () => {
        throw new DOMException("Denied", "SecurityError");
      };
  }]
])
  test("with storage " + name + ", the app still opens, a story can be played and nothing breaks", async ({ page }) => {
    const errors = watch(page);
    await page.addInitScript(block);
    await page.goto(url);
    await expect(page.locator("#screen-title, #screen h1, #screen h2").first()).toBeVisible();
    await page.evaluate(() => openSkillsPractice("skill-dg-answer"));
    const d = page.locator("dialog[open]").last();
    for (let i = 0; i < 9 && !(await d.locator(".lesson-outcome").count()); i++) await d.locator(".lesson-answer").first().click();
    await expect(d.locator(".lesson-outcome")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.evaluate(() => openSceneMaker());
    const m = page.getByRole("dialog", { name: "Picture maker" });
    await press(m, "Start with the park");
    await press(m, "Keep my picture");
    // The picture stays on the screen, and the words say that it isn't saved.
    await expect(m).toContainText("This browser is not saving right now.");
    await expect(m.getByRole("img")).toBeVisible();
    expect(errors).toEqual([]);
  });

test("another player sees nothing of the first one, and the first one gets everything back", async ({ page }) => {
  await page.goto(url);
  const before = await page.evaluate(async () => {
    await practiceDoors.load("setup");
    // One marked value for every kind of thing that belongs to a player.
    for (const kind of savedThings.kinds)
      if (!["device", "privacy"].includes(kind.id))
        for (const key of kind.keys) if (!key.endsWith("*")) localStorage.setItem("practiceworld." + key, JSON.stringify({ mark: "FIRST" }));
    const P = playerProfiles,
      state = P.list(localStorage),
      second = P.add(localStorage, { name: "Two", picture: P.pictures[1] }),
      mine = Object.fromEntries(Object.keys(localStorage).filter(k => /^practiceworld\.(?!player)/.test(k)).map(k => [k, localStorage.getItem(k)]));
    P.switchTo(localStorage, second.id);
    return { first: state.active, mine };
  });
  const seen = await page.evaluate(() => Object.keys(localStorage).filter(k => /^practiceworld\.(?!player)/.test(k) && localStorage.getItem(k).includes("FIRST")));
  expect(seen).toEqual([]);
  const after = await page.evaluate(first => {
    playerProfiles.switchTo(localStorage, first);
    return Object.fromEntries(Object.keys(localStorage).filter(k => /^practiceworld\.(?!player)/.test(k)).map(k => [k, localStorage.getItem(k)]));
  }, before.first);
  expect(after).toEqual(before.mine);
});

test("drafts: a cleared or closed draft is gone after a reload, and nothing typed was saved", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openTalkBoard());
  const board = page.locator("#shared-aac");
  await board.locator(".talk-cell").first().click();
  await page.keyboard.press("Escape");
  await page.evaluate(() => openSkillsPractice("skill-dg-answer"));
  const d = page.locator("dialog[open]").last();
  await d.locator(".say-it summary").click();
  await d.getByRole("textbox", { name: "What would you say or do?" }).fill("SECRETWORD");
  await page.keyboard.press("Escape");
  await page.evaluate(() => openStaffAcademy());
  const a = page.locator("dialog.staff-academy[open]");
  await a.locator('[data-page="tools"]').click();
  await a.locator('[data-tool="note"]').click();
  await a.getByLabel("My practice note").fill("SECRETNOTE");
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toMatch(/SECRET/);
  await page.reload();
  await page.evaluate(() => openTalkBoard());
  await expect(board.locator(".talk-message")).toHaveText("Tap words to build a message.");
});

test("opening and closing 60 windows leaves no window, no voice and no growing page", async ({ page }) => {
  await page.goto(url);
  const open = ["openCalmPlan", "openStickerBook", "openMemoryGame", "openWordGames", "openTogether", "openBodyMap", "openPaint", "openComicMaker", "openConversation", "openChapters"];
  /** Opens each screen in `open`, starts reading aloud, then closes it, all inside the page. */
  const round = () =>
    page.evaluate(async names => {
      for (const name of names) {
        await globalThis[name]();
        const d = [...document.querySelectorAll("dialog[open]")].pop();
        practiceAudio.readText?.("One two three.");
        d.close();
        await new Promise(r => setTimeout(r, 30));
      }
      return { open: document.querySelectorAll("dialog[open]").length, dialogs: document.querySelectorAll("dialog").length, nodes: document.getElementsByTagName("*").length, talking: speechSynthesis.speaking };
    }, open);
  const first = await round();
  let last;
  for (let i = 0; i < 5; i++) last = await round();
  expect(last.open).toBe(0);
  expect(last.dialogs).toBe(first.dialogs);
  expect(last.nodes).toBeLessThanOrEqual(first.nodes + 40);
  expect(last.talking).toBe(false);
});

test("a window on top of a window: each one closes on its own, and the focus goes back", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openSkillsPractice("skill-dg-answer"));
  const story = page.locator("dialog[open]").last(),
    board = page.locator("#shared-aac");
  const opener = story.getByRole("button", { name: "Talk board" });
  await opener.click();
  await expect(board).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(board).toBeHidden();
  await expect(story).toBeVisible();
  await expect(opener).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("with no account, playing in ten kinds of screens asks no other site for anything", async ({ page }) => {
  test.setTimeout(120000);
  const errors = watch(page),
    others = [];
  page.on("request", r => {
    if (!/^(http:\/\/127\.0\.0\.1:8000|data:|blob:)/.test(r.url())) others.push(r.url());
  });
  await page.goto(url);
  /** Picks the first answer until there is none. */
  const play = async (root, answer = ".lesson-answer") => {
    for (let i = 0; i < 14; i++) {
      const next = root.locator(answer + ":not(:disabled):visible").first();
      if (!(await next.count())) break;
      await next.click();
      const go = root.getByRole("button", { name: /^(Next|Write my note)$/ });
      if (await go.count()) await go.first().click();
    }
  };
  for (const [call, end] of [
    [() => openSkillsPractice("skill-out-three"), ".lesson-outcome"],
    [() => openChapters("first-job", 0), ".lesson-outcome"],
    [() => openConversation("cv-lunch"), ".convo-map-box"],
    [() => openTexting("text-friend"), ".chat-bubble.is-mine"],
    [() => openSocialSim("social-mean"), ".chat-bubble.is-mine"],
    [() => openScenarioFollowup("skill-first-day"), "h3"],
    [() => openPhoneCalls("call-reminder"), "button"],
    [() => openKits("swap"), "button"],
    [() => openCookAlong("pancakes"), "button"],
    [() => openStaffAcademy("falls", undefined, "practice"), ".lesson-outcome"]
  ]) {
    await page.evaluate(call);
    const d = page.locator("dialog[open]").last();
    await play(d);
    await expect(d.locator(end).first(), String(call)).toBeVisible();
    await page.keyboard.press("Escape");
    await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(x => x.close()));
  }
  expect(errors).toEqual([]);
  expect(others).toEqual([]);
});

test("a backup of only my pictures says what it would change before it loads", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => {
    localStorage.setItem("practiceworld.comics.v1", "[]");
    localStorage.setItem("practiceworld.calm-plan.v1", "{}");
  });
  await page.evaluate(() => openBackup());
  const d = page.getByRole("dialog", { name: "Back up or move my data" });
  await d.locator(".backup-choose summary").click();
  for (const box of await d.locator(".backup-choose input").all()) await box.uncheck();
  await d.getByRole("checkbox", { name: /^Things you made/ }).check();
  const saved = page.waitForEvent("download");
  await press(d, "Save a backup file");
  const file = await (await saved).path(),
    text = require("node:fs").readFileSync(file, "utf8");
  expect(Object.keys(JSON.parse(text).data)).toEqual(["practiceworld.comics.v1"]);
  await page.evaluate(() => localStorage.setItem("practiceworld.comics.v1", "[1]"));
  await d.getByLabel("Load a backup file").setInputFiles({ name: "b.json", mimeType: "application/json", buffer: Buffer.from(text) });
  await expect(d.locator(".backup-changes li")).toHaveText(["Things you made: 1 different"]);
  await press(d, "Cancel");
  expect(await page.evaluate(() => localStorage.getItem("practiceworld.comics.v1"))).toBe("[1]");
});

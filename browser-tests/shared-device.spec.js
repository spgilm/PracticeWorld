/** Page 48 of the roadmap: players, a guest, deleting, backups, sync and signing out on a device that more than one person uses. */
const { test, expect } = require("@playwright/test"),
  AxeBuilder = require("@axe-core/playwright").default;
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 } });
const url = "http://127.0.0.1:8000/";
const press = (root, name) => root.getByRole("button", { name, exact: true }).click();
const SAM = { id: "p1", name: "Sam", picture: "🌻" },
  ALEX = { id: "p2", name: "Alex", picture: "🐱" };
/** Opens the app with these players and these saved things. Sam is playing. */
async function start(page, saved = {}, players = [SAM, ALEX]) {
  await page.goto(url);
  await page.evaluate(
    ([things, list]) => {
      localStorage.setItem("practiceworld.players.v1", JSON.stringify({ active: "p1", players: list }));
      for (const [key, value] of Object.entries(things)) localStorage.setItem("practiceworld." + key, typeof value === "string" ? value : JSON.stringify(value));
    },
    [saved, players]
  );
  await page.reload();
}
const saved = (page, key) => page.evaluate(k => localStorage.getItem("practiceworld." + k), key);
/** Opens Who's playing? and waits for its pictures. */
async function who(page) {
  await page.evaluate(() => openWhosPlaying());
  const d = page.getByRole("dialog", { name: "Who's playing?" });
  await expect(d.locator(".player-card").first()).toBeVisible();
  return d;
}
/** Nothing that axe finds, and nothing wider than the phone. */
async function fine(page, box) {
  const r = await new AxeBuilder({ page }).include(box).analyze();
  expect(r.violations.map(v => v.id + " " + v.nodes[0].target)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
}

test("the picker covers what was open, says what would close, and going back is quiet with the same words (941, 943)", async ({ page }) => {
  await start(page);
  await page.locator("#audio-start").click();
  await page.evaluate(() => openMyMeeting());
  const meeting = page.getByRole("dialog", { name: "My meeting" });
  await press(meeting, "Start");
  await meeting.getByRole("textbox").first().fill("PRIVATE WORDS");
  const d = await who(page);
  expect(await d.evaluate(n => getComputedStyle(n, "::backdrop").backgroundColor)).toBe("rgb(27, 33, 80)");
  await d.getByRole("button", { name: "Alex, cat" }).click();
  await expect(d.getByRole("heading", { name: "Play as Alex?" })).toBeFocused();
  await expect(d.locator(".player-would-close li")).toHaveText(["An activity that is still open", "Words typed in a box, if they aren’t saved yet"]);
  await expect(d).not.toContainText("PRIVATE");
  await fine(page, "dialog.whos-playing");
  await press(d, "Go back");
  await expect(d.getByRole("button", { name: "Alex, cat" })).toBeFocused();
  await d.getByRole("button", { name: "Sam (playing now), sunflower" }).click();
  await expect(d).toHaveCount(0);
  await expect(meeting.getByRole("textbox").first()).toHaveValue("PRIVATE WORDS");
  expect(await page.evaluate(() => practiceAudio.listening())).toBe(false);
});

test("a guest plays, the visit ends, and the player has everything back (944)", async ({ page }) => {
  await start(page, { "goals.v2": ["mine"], "health-cards.v1": "{}" });
  const before = await page.evaluate(() => Object.entries(localStorage).filter(([k]) => /goals|health|players/.test(k)).sort());
  const d = await who(page);
  await d.locator("[data-player=guest]").click();
  await expect(d).toContainText("what the guest did is gone, and Sam has everything back");
  await Promise.all([page.waitForEvent("load"), press(d, "Start the visit")]);
  await expect(page.getByRole("button", { name: "Playing: 👋 Guest" })).toBeVisible();
  expect(await saved(page, "health-cards.v1")).toBe(null);
  // A guest can't take the players' things along in a backup.
  await page.evaluate(() => openBackup());
  await expect(page.getByRole("dialog", { name: "Back up or move my data" })).toContainText("End the visit first");
  await page.keyboard.press("Escape");
  await page.evaluate(async () => {
    localStorage.setItem("practiceworld.goals.v2", '["guest"]');
    await practiceLoader.loadGroup("interview");
    await interviewClips.add({ blob: new Blob(["x"]), question: "about", seconds: 1 }, interviewClips.shelf(localStorage, true));
  });
  await press(page, "End the visit");
  await expect(d.getByRole("heading", { name: "End the visit and play as Sam?" })).toBeFocused();
  await Promise.all([page.waitForEvent("load"), press(d, "Play as Sam")]);
  await expect(page.getByRole("button", { name: "Playing: 🌻 Sam" })).toBeVisible();
  expect(await page.evaluate(() => Object.entries(localStorage).filter(([k]) => /goals|health|players/.test(k)).sort())).toEqual(before);
  expect(await saved(page, "visit.v1")).toBe(null);
  // The guest's interview recording is gone from the browser, too.
  expect(await page.evaluate(() => practiceLoader.loadGroup("interview").then(() => interviewClips.list()).then(list => list.length))).toBe(0);
});

test("two players with one name get different pictures, and removing asks with the picture (942)", async ({ page }) => {
  await start(page, {}, [SAM, { ...ALEX, name: "Sam", picture: "🌻" }]);
  const d = await who(page);
  await expect(d.getByRole("button", { name: "Sam, player 2, sunflower" })).toBeVisible();
  await d.locator(".player-change summary").click();
  await d.locator(".player-change .day-actions button").nth(1).click();
  await press(d, "Keep this name and picture");
  await expect(d.locator(".player-change .form-error")).toContainText("Pick another picture");
  await d.getByRole("radio", { name: "Guitar" }).check({ force: true });
  await fine(page, "dialog.whos-playing");
  await press(d, "Keep this name and picture");
  await expect(d.getByRole("button", { name: "Sam, guitar" })).toBeFocused();
  await d.locator(".player-manage summary").click();
  await press(d, "Remove 🎸 Sam and their saves");
  await expect(d.locator(".player-ask .player-picture")).toHaveText("🎸");
  await press(d, "Yes, delete Sam");
  await expect(d.locator(".player-card")).toHaveCount(2);
});

test("when another tab changes the player, this one is covered and an old question does nothing (945)", async ({ page, context }) => {
  await start(page, { "my-stories.v1": "{}" });
  await page.evaluate(() => openSavedThings());
  const things = page.getByRole("dialog", { name: "What is saved here" });
  await expect(things).toContainText("Saved by 🌻 Sam");
  await things.getByRole("button", { name: "Delete stories" }).click();
  const other = await context.newPage();
  await other.goto(url);
  const d = await who(other);
  await Promise.all([other.waitForEvent("load"), d.getByRole("button", { name: "Alex, cat" }).click()]);
  const cover = page.getByRole("dialog", { name: "Someone else is playing now" });
  await expect(cover).toContainText("changed to 🐱 Alex");
  // The question under the cover is too old: answering it changes nothing.
  await page.evaluate(() => [...document.querySelectorAll(".saved-ask button")].find(b => b.textContent === "Yes, delete it").click());
  expect(await page.evaluate(() => localStorage.getItem("practiceworld.player.p1"))).toContain("my-stories");
  await Promise.all([page.waitForEvent("load"), press(cover, "Start again here")]);
  await expect(page.getByRole("button", { name: "Playing: 🐱 Alex" })).toBeVisible();
});

test("one thing goes and comes back, and a kind waits for Undo until the window closes (948, 949)", async ({ page }) => {
  await start(page, {
    "comics.v1": [{ id: "c1", title: "Bus" }, { id: "c2", title: "Park" }],
    "my-stories.v1": '{"list":["skill-first-day"],"notes":{}}',
    "stickers.v1": { earned: ["first-story"], seen: {} }
  });
  await page.evaluate(() => openSavedThings());
  const d = page.getByRole("dialog", { name: "What is saved here" }),
    made = d.getByRole("region", { name: "Things you made" }),
    stories = d.getByRole("region", { name: "Stories", exact: true });
  await made.getByText("Delete just one").click();
  await press(made, "Delete Comic: Bus");
  await expect(made.getByRole("button", { name: "Undo, Comic: Bus" })).toBeFocused();
  expect(JSON.parse(await saved(page, "comics.v1")).map(c => c.id)).toEqual(["c2"]);
  await press(made, "Undo, Comic: Bus");
  expect(JSON.parse(await saved(page, "comics.v1")).map(c => c.id)).toEqual(["c1", "c2"]);
  await press(stories, "Delete stories");
  await expect(stories).toContainText("The stickers you earned stay");
  await expect(stories.getByRole("button", { name: "Keep it" })).toBeFocused();
  await press(stories, "Yes, delete it");
  expect(await saved(page, "my-stories.v1")).toBe(null);
  await expect(stories.getByRole("button", { name: "Undo, Stories" })).toBeFocused();
  await fine(page, "dialog[open]");
  await press(stories, "Undo, Stories");
  expect(await saved(page, "my-stories.v1")).toContain("skill-first-day");
  await press(stories, "Delete stories");
  await press(stories, "Yes, delete it");
  await Promise.all([page.waitForEvent("load"), page.keyboard.press("Escape")]);
  expect(await saved(page, "my-stories.v1")).toBe(null);
  expect(await saved(page, "comics.v1")).toContain("Park");
});

test("deleting several says first what can't come back, and the space list opens no picture (947, 950)", async ({ page }) => {
  await start(page, { "my-stories.v1": "{}", "photos.v1": { "step:bus:0": "ph-abcdef-123456" } });
  await page.evaluate(() => openSavedThings());
  const d = page.getByRole("dialog", { name: "What is saved here" }),
    several = d.locator(".saved-several");
  await several.locator("summary").click();
  await press(several, "See what would be deleted");
  await expect(several).toContainText("Tick at least one thing first.");
  await several.getByLabel("Stories", { exact: true }).check();
  await several.getByLabel("Your own pictures and videos").check();
  await press(several, "See what would be deleted");
  await expect(several).toContainText("Undo can bring this back: Stories.");
  await expect(several.locator(".saved-gone")).toHaveText("This can’t come back: Your own pictures and videos.");
  await press(several, "Yes, delete it");
  await expect(d.getByRole("button", { name: "Undo, Stories" })).toBeFocused();
  await expect(d).toContainText("Your pictures, videos and recordings are deleted.");
  expect(await saved(page, "photos.v1")).toBe(null);
  await press(d, "Undo, Stories");
  await d.locator(".saved-room summary").click();
  await expect(d.getByRole("table", { name: "Where the space goes" })).toContainText("1 other player");
  await fine(page, "dialog[open]");
});

/** Gives the backup window a file with these saves. */
async function load(d, data) {
  const file = { app: "PracticeWorld", format: 1, exported: "2026-12-20T10:00:00Z", data: Object.fromEntries(Object.entries(data).map(([k, v]) => ["practiceworld." + k, JSON.stringify(v)])) };
  await d.getByLabel("Load a backup file").setInputFiles({ name: "b.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(file)) });
  await expect(d.locator(".backup-changes li").first()).toBeVisible();
}
test("one kind comes back from a backup, after a new look when something changed here (951, 952, 953)", async ({ page }) => {
  await start(page, { "comics.v1": [1], "goals.v2": ["mine"] });
  await page.evaluate(() => localStorage.setItem("pw-account-test", "stays"));
  await page.evaluate(() => openBackup());
  const d = page.getByRole("dialog", { name: "Back up or move my data" });
  await load(d, { "comics.v1": [], "goals.v2": ["theirs"], "photos.v1": { "step:bus:0": "ph-zzzzzz-1" } });
  await expect(d.locator(".backup-media")).toContainText("1 photo isn’t in the file");
  await expect(d.locator(".backup-symbols")).toContainText("Take the bus");
  await fine(page, "dialog[open]");
  for (const box of await d.locator(".backup-changes input").all()) await box.uncheck();
  await d.getByRole("checkbox", { name: /^Things you made/ }).check();
  await page.evaluate(() => localStorage.setItem("practiceworld.comics.v1", "[1,2]"));
  await press(d, "Replace with this backup");
  await expect(d.locator(".backup-confirm")).toContainText("Something here changed after you opened the file");
  expect(await saved(page, "comics.v1")).toBe("[1,2]");
  for (const box of await d.locator(".backup-changes input").all()) await box.uncheck();
  await d.getByRole("checkbox", { name: /^Things you made/ }).check();
  await Promise.all([page.waitForEvent("load"), press(d, "Replace with this backup")]);
  expect([await saved(page, "comics.v1"), await saved(page, "goals.v2"), await saved(page, "photos.v1")]).toEqual(["[]", '["mine"]', null]);
  expect(await page.evaluate(() => localStorage.getItem("pw-account-test"))).toBe("stays");
});

test("when a load fails and the way back does too, the window keeps everything until it is back (954)", async ({ page }) => {
  await start(page, { "comics.v1": [1], "goals.v2": ["mine"] });
  await page.evaluate(() => openBackup());
  const d = page.getByRole("dialog", { name: "Back up or move my data" });
  await load(d, { "comics.v1": [], "goals.v2": ["theirs"] });
  await page.evaluate(() => {
    window.real = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  await press(d, "Replace with this backup");
  await expect(d.getByRole("heading", { name: "Some things are not back yet" })).toBeVisible();
  await expect(d.locator(".backup-confirm")).toContainText("Things you made");
  await page.evaluate(() => {
    Storage.prototype.setItem = window.real;
  });
  await press(d, "Put them back");
  await expect(d).toContainText("Everything is back as it was.");
  expect([await saved(page, "comics.v1"), await saved(page, "goals.v2")]).toEqual(["[1]", '["mine"]']);
});

/** A pretend account service with a table in window.__cloud, like the one in sync.spec.js. */
const fake = () => {
  window.__cloud = [];
  const user = { id: "u-test", is_anonymous: true, email: "" },
    done = v => Promise.resolve(v);
  let listener = () => {};
  window.supabase = {
    createClient: (a, b, { auth }) => ({
      auth: {
        onAuthStateChange: f => { listener = f; },
        getSession: () => done({ data: { session: null } }),
        signInAnonymously: () => { auth.storage.setItem(auth.storageKey, "session"); listener("SIGNED_IN", { user }); return done({ data: { user } }); },
        signOut: () => { auth.storage.removeItem(auth.storageKey); listener("SIGNED_OUT", null); return done({}); }
      },
      rpc: () => done({}),
      from: table => ({
        upsert: rows => {
          const list = (Array.isArray(rows) ? rows : [rows]).map(r => ({ ...r, updated_at: new Date().toISOString() }));
          if (table === "sync_blobs") for (const r of list) { const i = window.__cloud.findIndex(c => c.key === r.key); if (i >= 0) window.__cloud[i] = r; else window.__cloud.push(r); }
          return { select: () => done({ data: list.map(r => ({ key: r.key, updated_at: r.updated_at })), error: null }), then: (x, y) => done({ error: null }).then(x, y) };
        },
        select: () => ({ eq: () => done({ data: window.__cloud.map(r => ({ ...r })), error: null }) })
      })
    })
  };
};
/** Signs in with the pretend service and opens the Account window. */
async function account(page) {
  await page.route("**/auth/v1/settings", r => r.fulfill({ json: { external: { anonymous_users: true, google: false, email: true } } }));
  await page.addInitScript(fake);
  await start(page, { "goals.v2": ["mine"], "resume.v1": { a: 1 } });
  await page.evaluate(() => openAccount());
  const d = page.locator("dialog.account-screen");
  await press(d, "Try as a guest");
  await expect(d.locator("#sync-toggle")).toBeVisible();
  return d;
}
const cloud = (page, key) => page.evaluate(k => window.__cloud.find(r => r.key === k)?.value, key);

test("someone picks what goes to the account, chooses between two copies, and sees what the last sync did (956, 957, 960)", async ({ page }) => {
  const d = await account(page);
  await expect(d.locator('[data-state-of="goals"]')).toHaveText("waiting to go up");
  await d.getByRole("checkbox", { name: /^My resume/ }).uncheck();
  await d.locator("#sync-toggle").check();
  await expect.poll(() => cloud(page, "goals")).toEqual(["mine"]);
  expect(await cloud(page, "resume")).toBe(undefined);
  await expect(d.locator('[data-state-of="resume"]')).toHaveText("stays on this device");
  await d.locator(".sync-did summary").click();
  await expect(d.locator(".sync-did")).toContainText("My resume: skipped, because you keep it on this device.");
  await expect(d.locator(".sync-did")).toContainText("Goals: copied to your account.");
  // Both copies change.
  await page.evaluate(() => {
    const r = window.__cloud.find(x => x.key === "goals");
    r.value = ["theirs"];
    r.updated_at = "2099-01-01T00:00:00.000Z";
    localStorage.setItem("practiceworld.goals.v2", '["mine","changed"]');
  });
  await press(d, "Sync now");
  const choice = d.getByRole("region", { name: "Which one do you want to keep?" });
  await expect(choice).toContainText("Your account: saved");
  await expect(page.locator("#sync-status")).toHaveText("☁ Needs a choice");
  expect([await saved(page, "goals.v2"), await cloud(page, "goals")]).toEqual(['["mine","changed"]', ["theirs"]]);
  await fine(page, "dialog[open]");
  await press(choice, "Keep this device’s, Goals");
  await expect.poll(() => cloud(page, "goals")).toEqual(["mine", "changed"]);
  await expect(choice).toHaveCount(0);
});

test("signing out without internet takes the sign-in off this device and stops sync for the next person (959)", async ({ page, context }) => {
  const d = await account(page);
  await d.locator("#sync-toggle").check();
  await expect.poll(() => cloud(page, "goals")).toEqual(["mine"]);
  await context.setOffline(true);
  await page.evaluate(() => localStorage.setItem("practiceworld.goals.v2", '["later"]'));
  await press(d, "Sign out");
  await expect(d.locator(".account-status")).toContainText("The account service couldn't be told");
  expect(await page.evaluate(() => localStorage.getItem("pw-account-session"))).toBe(null);
  await context.setOffline(false);
  await page.waitForTimeout(300);
  expect(await cloud(page, "goals")).toEqual(["mine"]);
  // Another account on this device doesn't get the first one's Sync.
  await page.evaluate(() => localStorage.setItem("pw-sync-who", "someone-else"));
  await press(d, "Try as a guest");
  await expect(d.locator("#sync-toggle")).not.toBeChecked();
  expect(await cloud(page, "goals")).toEqual(["mine"]);
});

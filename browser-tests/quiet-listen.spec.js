/** Page 43 of the roadmap: what Quiet remembers, listening bit by bit, going on after Talk, and choices about sound in games and places. The voice is pretend. */
const { test, expect } = require("@playwright/test");
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 }, hasTouch: true });
const url = "http://127.0.0.1:8000/";
/** A pretend voice that writes down what it is asked to say, and how fast. It ends only when a test says so. */
async function start(page, saved = {}) {
  await page.addInitScript(kept => {
    for (const [key, value] of Object.entries(kept)) if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
    window.spoken = [];
    const voice = new EventTarget();
    Object.assign(voice, {
      getVoices: () => ["a", "b"].map(id => ({ localService: true, lang: "en-US", voiceURI: "local-" + id, name: "Local " + id })),
      cancel() {},
      speak(u) {
        window.spoken.push({ text: u.text, rate: u.rate });
        window.saying = u;
        u.onstart?.();
      }
    });
    Object.defineProperty(window, "speechSynthesis", { value: voice });
    window.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text;
      }
    };
  }, saved);
  await page.goto(url);
}
/** What the voice was asked to say last, and forgets the rest. */
const last = page => page.evaluate(() => window.spoken.splice(0).at(-1) || null);
const press = (root, name) => root.getByRole("button", { name, exact: true }).click();
/** Opens the third round of the camping trip. */
async function camp(page) {
  await page.evaluate(() => openCamping(2));
  const d = page.getByRole("dialog", { name: "A night of camping" });
  await expect(d.locator(".hobby-say")).toContainText("Back to bedtime.");
  return d;
}
/** Opens Quiet, once its calm things are there. */
async function quiet(page) {
  await page.evaluate(() => openQuietSpace());
  const room = page.getByRole("dialog", { name: "Quiet space" });
  await expect(room.locator(".quiet-mine")).toHaveCount(1);
  return room;
}

test("Quiet keeps what comes first, a picture held still and the color, whatever was tried in between (842, 843, 844)", async ({ page }) => {
  await start(page);
  let room = await quiet(page);
  await room.locator(".quiet-picks summary").click();
  await press(room, "Fish tank");
  await room.locator(".quiet-mine summary").click();
  await press(room, "Hold it still");
  await expect(room.getByRole("button", { name: "Hold it still" })).toHaveAttribute("aria-pressed", "true");
  /** The picture as it is now. */
  const picture = () => room.locator("canvas").evaluate(c => c.toDataURL());
  const held = await picture();
  await page.waitForTimeout(300);
  expect(await picture()).toBe(held);
  await press(room, "Another moment");
  const other = await picture();
  expect(other).not.toBe(held);
  await press(room, "Always start with this");
  await press(room, "Warm and dark");
  await expect(room).toHaveAttribute("data-shade", "warm");
  await press(room, "Rain");
  await expect(room.locator("canvas")).toHaveAttribute("aria-label", "Rain");
  await press(room, "Return to activity");
  await page.reload();
  room = await quiet(page);
  await expect(room.locator("canvas")).toHaveAttribute("aria-label", "Fish tank");
  await expect(room).toHaveAttribute("data-shade", "warm");
  await page.waitForTimeout(200);
  expect(await picture()).toBe(other);
});

test("a break message covers the activity and closes back to Quiet (845)", async ({ page }) => {
  await start(page);
  await camp(page);
  const room = await quiet(page),
    card = page.getByRole("dialog", { name: "My message" });
  await press(room, "Show a message");
  await expect(card).toContainText("I need a break, please.");
  expect(await last(page)).toBe(null);
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await expect(room).toBeVisible();
});

test("someone can come back with no sound, and hears something only when they ask (841)", async ({ page }) => {
  await start(page);
  let room = await quiet(page);
  await expect(room.getByRole("button", { name: "Return with no sound" })).toHaveCount(0);
  await press(room, "Return to activity");
  await page.locator("#audio-start").click();
  const d = await camp(page);
  room = await quiet(page);
  await press(room, "Return with no sound");
  await expect(page.locator("#audio-start")).toHaveText("Listen");
  await last(page);
  await d.locator(".hobby-keys summary").click();
  await d.locator('button[data-action="water"]').focus();
  expect(await last(page)).toBe(null);
  await press(d, "Hear step");
  expect((await last(page)).text).toContain("Back to bedtime.");
});

test("a trip can be heard bit by bit, read along with no sound, and slower just here (846, 848, 850)", async ({ page }) => {
  await start(page);
  let d = await camp(page);
  const line = d.locator(".listen-line"),
    words = await d.locator(".hobby-say").textContent();
  await press(d, "More ways to listen");
  await press(d, "Next bit");
  expect(await last(page)).toEqual({ text: "Back to bedtime.", rate: 1 });
  await press(d, "Next bit");
  expect((await last(page)).text).toBe("Everybody is tired.");
  await expect(line).toHaveText("Everybody is tired.");
  await press(d, "With no sound");
  await press(d, "Next bit");
  await expect(line).toHaveText("The fire is small,");
  expect(await last(page), "nothing goes to the voice").toBe(null);
  await press(d, "With no sound");
  await press(d, "Slower here");
  await press(d, "Back a bit");
  expect(await last(page)).toEqual({ text: "Everybody is tired.", rate: 0.7 });
  // The words and the step are the same. Listening never answers.
  await expect(d.locator(".hobby-say")).toHaveText(words);
  await page.keyboard.press("Escape");
  await expect(d).toHaveCount(0);
  d = await camp(page);
  await press(d, "Hear step");
  expect((await last(page)).rate).toBe(1);
});

test("when a step repeats some words, only the new ones can be heard, or all of them (847)", async ({ page }) => {
  await start(page);
  const d = await camp(page);
  await press(d, "More ways to listen");
  await d.locator(".hobby-keys summary").click();
  await d.locator('button[data-action="water"]').click();
  await expect(d.locator(".hobby-say")).toContainText("Steam comes up.");
  await expect(d.getByRole("button", { name: "Hear what changed" })).toBeHidden();
  await d.locator('button[data-action="more"]').click();
  await press(d, "Hear what changed");
  expect((await last(page)).text).toBe("More water. You stir it again, and it stops hissing.");
  await press(d, "Hear all of it");
  expect((await last(page)).text).toBe("More water. You stir it again, and it stops hissing. And now?");
});

test("an answer is said first, and picked with a second press, in the picture or beside it (849)", async ({ page }) => {
  await start(page, { "practiceworld.hear-first.v1": "true" });
  await expect.poll(() => page.evaluate(() => practiceLoader.ready("hearFirst"))).toBe(true);
  const d = await camp(page),
    say = d.locator(".hobby-say");
  await d.locator('[data-tap="water"]').click();
  expect((await last(page)).text).toBe("Pour water on it");
  await expect(d.locator(".gaze-note")).toHaveText("“Pour water on it” Press it again to pick it.");
  await expect(say).toContainText("Back to bedtime.");
  await d.locator(".hobby-keys summary").click();
  await expect(d.locator(".gaze-note")).toHaveCount(0);
  // Another press in between means the next one is a first press again.
  await d.locator('button[data-action="water"]').click();
  await expect(say).toContainText("Back to bedtime.");
  await d.locator('button[data-action="water"]').click();
  await expect(say).toContainText("Steam comes up.");
  await d.locator('button[data-action="more"]').click();
  await expect(say).toContainText("Steam comes up.");
});

/** Opens a story that is read by the device's voice, and presses Read aloud. */
async function story(page) {
  await start(page, { "practiceworld.story-voice.v1": "device" });
  await page.evaluate(() => openSkillsPractice("skill-gard-water"));
  const d = page.getByRole("dialog", { name: "Work and community practice" });
  await expect(d.locator(".lesson-prompt")).toBeVisible();
  await press(d, "Read aloud");
  await expect.poll(() => page.evaluate(() => Boolean(window.saying))).toBe(true);
  return d;
}
test("after a Talk message, a story can go on from the sentence it stopped in (851)", async ({ page }) => {
  const d = await story(page),
    prompt = (await d.locator(".lesson-prompt").textContent()).trim(),
    from = await page.evaluate(text => sentenceStart(text, text.length - 1), prompt);
  expect(from).toBeGreaterThan(0);
  // The voice says each word up to the first one of the last sentence.
  await page.evaluate(end => {
    for (const m of window.saying.text.matchAll(/\S+/g)) if (m.index <= end) window.saying.onboundary({ name: "word", charIndex: m.index });
  }, from);
  await expect(d.locator(".is-reading")).toHaveCount(1);
  await last(page);
  await press(d, "Talk board");
  const board = page.locator("#shared-aac");
  await board.locator(".talk-cell").first().click();
  await board.getByRole("button", { name: "Close talk board" }).click();
  await last(page);
  const note = d.locator(".reading-note");
  await expect(note).toContainText("Reading stopped while you talked.");
  expect(await last(page), "nothing starts by itself").toBe(null);
  await press(d, "Go on reading");
  await expect.poll(() => page.evaluate(() => window.spoken.at(-1)?.text)).toBe(prompt.slice(from));
  await expect(note).toHaveCount(0);
});
test("someone who pressed Stop reading isn't asked to go on", async ({ page }) => {
  const d = await story(page);
  await page.evaluate(() => window.saying.onboundary({ name: "word", charIndex: 0 }));
  await press(d, "Stop reading");
  await press(d, "Talk board");
  await page.keyboard.press("Escape");
  await expect(page.locator("#shared-aac")).toBeHidden();
  await page.waitForTimeout(200);
  await expect(d.locator(".reading-note")).toHaveCount(0);
});
test("when a recording breaks off, the words stay and the person says what comes next (853)", async ({ page }) => {
  const d = await story(page),
    prompt = (await d.locator(".lesson-prompt").textContent()).trim();
  await page.evaluate(() => {
    storyVoice.read = async () => "cut";
  });
  await last(page);
  await press(d, "Read aloud");
  await expect(d.locator(".reading-note")).toContainText("The recording stopped partway.");
  expect(await last(page)).toBe(null);
  await expect(d.locator(".lesson-prompt")).toHaveText(prompt);
  await press(d, "Use my device’s voice");
  expect((await last(page)).text).toBe(prompt);
});

test("a recorded line that arrives after the voice was changed doesn't play (854)", async ({ page }) => {
  let send;
  const wait = new Promise(done => (send = done));
  await page.addInitScript(() => {
    window.played = 0;
    window.Audio = class {
      play() {
        window.played++;
        return Promise.resolve();
      }
      pause() {}
    };
  });
  await page.route(/dialogue-(clips|extra)-\d/, async route => {
    await wait;
    await route.continue();
  });
  await start(page);
  await page.evaluate(() => void practiceAudio.readRecording("Take as much time as you need.", { character: "Jordan" }));
  await expect(page.locator("#audio-status")).toHaveText("Loading voice…");
  await page.evaluate(() => {
    const box = document.getElementById("audio-voice");
    box.value = "local-b";
    box.dispatchEvent(new Event("change"));
  });
  await expect(page.locator("#audio-status")).toContainText("won’t play");
  send();
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.played)).toBe(0);
});
test("two voices and two speeds can be compared, and nothing changes (852, 855)", async ({ page }) => {
  await start(page);
  await page.evaluate(() => openSoundCheck());
  const d = page.getByRole("dialog", { name: "Check the voice" });
  await d.locator(".voice-compare summary").click();
  await expect(d.locator(".voice-card")).toHaveCount(4);
  await expect(d.locator(".voice-compare")).toContainText("Take as much time as you need.");
  await press(d, "Hear it slower");
  expect(await last(page)).toEqual({ text: "Take as much time as you need.", rate: 0.7 });
  await press(d, "Hear my speed");
  expect((await last(page)).rate).toBe(1);
  expect(await page.evaluate(() => [document.getElementById("audio-rate").value, localStorage.getItem("practiceworld.speech-rate")])).toEqual(["1", null]);
});

test("a place shows where its sounds come from, plays one alone, and asks before it gets loud (857, 858, 859)", async ({ page }) => {
  await start(page);
  await page.evaluate(() => openPlaceSounds("cafe"));
  const d = page.getByRole("dialog", { name: "The sound of each place" }),
    level = d.locator(".noise-words"),
    ahead = d.locator(".noise-ahead"),
    playing = () => page.evaluate(() => soundFx.playing());
  await press(d, "Cups and plates");
  await expect(d.locator("svg .sound-spot")).toHaveCount(1);
  await expect(d.locator(".noise-where")).toHaveText("Cups and plates: on the table.");
  expect(await page.evaluate(() => soundFx.hasContext()), "it can be found with no sound at all").toBe(false);
  await press(d, "Play the sound");
  await expect.poll(playing).toBe(true);
  await press(d, "Hear only this");
  expect(await playing()).toBe(false);
  await press(d, "Play the sound");
  await press(d, "Busier");
  await expect(level).toContainText("Level: Usual");
  await press(d, "Busier");
  await expect(ahead).toContainText("Next is Busy.");
  await expect(level).toContainText("Level: Usual");
  await press(d, "Stay at Usual");
  await expect(ahead).toBeEmpty();
  await expect(level).toContainText("Level: Usual");
  await press(d, "Busier");
  await press(d, "Busy is okay");
  await expect(level).toContainText("Level: Busy");
  await expect.poll(playing).toBe(true);
});
test("the beat stops for the instructions, stays as it is, and only Play brings it back (860)", async ({ page }) => {
  await start(page);
  await page.evaluate(() => openMusicMaker());
  const d = page.getByRole("dialog", { name: "Beat maker" }),
    playing = () => page.evaluate(() => songPlayer.playing),
    pads = () => d.locator(".song-pad").evaluateAll(list => list.map(b => b.getAttribute("aria-pressed")).join());
  const before = await pads();
  await press(d, "Play");
  expect(await playing()).toBe(true);
  await press(d, "Hear how it works");
  expect(await playing()).toBe(false);
  expect((await last(page)).text).toContain("Tap a box to add a sound.");
  await page.evaluate(() => {
    for (let i = 0; i < 5; i++) window.saying.onend?.();
  });
  await page.waitForTimeout(200);
  expect(await playing(), "the end of the words doesn't start it").toBe(false);
  expect(await pads()).toBe(before);
  await press(d, "Play");
  expect(await playing()).toBe(true);
});
test("bowling can be quiet while fishing keeps its sounds (856)", async ({ page }) => {
  await start(page, { "practiceworld.sounds.v1": '{"on":true}' });
  await page.evaluate(() => openBowling());
  const name = "No sounds in this game",
    lane = page.getByRole("dialog", { name: "Go bowling" });
  await press(lane, name);
  await expect(lane.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await page.evaluate(() => openFishing());
  await expect(page.getByRole("dialog", { name: "Lakeside fishing" }).getByRole("button", { name })).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Escape");
  // With gentle sounds off there is nothing to turn off.
  await page.evaluate(() => {
    soundFx.save({ on: false });
    return openBowling();
  });
  await expect(lane.getByRole("button", { name })).toBeHidden();
});

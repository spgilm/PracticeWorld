/** Starting later, what each choice takes, the journal, a place on Main Street, own words in talks, and the talk board's undo (roadmap items 213–260). */
const { test, expect } = require("@playwright/test");
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 } });
const url = "http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press = (root, name) => root.getByRole("button", { name, exact: typeof name === "string" }).click();

test("start later in a story, read what came first, and stop at any step", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openSkillsPractice("skill-out-three"));
  const d = page.locator("dialog[open]").last();
  await expect(d.getByRole("button", { name: "Back to scenarios" })).toBeVisible();
  await press(d, "Start later in this story");
  await expect(d.locator(".story-before li").first()).toContainText("You chose: ");
  await press(d, "Start here");
  await expect(d.locator(".lesson-prompt")).toBeVisible();
  await expect(d.getByRole("button", { name: "Go back one step" })).toBeVisible();
  await press(d, "Back to scenarios");
  await expect(d.locator(".story-size").first()).toContainText("choices");
});
test("the journal is off until someone turns it on; then an ending is there, and can be deleted", async ({ page }) => {
  await page.goto(url);
  /** Plays the story to an ending, opening the takes first. */
  const end = async () => {
    await page.evaluate(() => openSkillsPractice("skill-dg-answer"));
    const d = page.locator("dialog[open]").last();
    await d.locator(".story-takes summary").click();
    await expect(d.locator(".story-takes li")).toHaveCount(3);
    for (let i = 0; i < 8 && !(await d.locator(".lesson-outcome").count()); i++) await d.locator(".lesson-answer").first().click();
    await expect(d.locator(".lesson-outcome")).toBeVisible();
    await press(d, "Back to scenarios");
    await press(d, "My stories");
    return d;
  };
  let d = await end();
  expect(await page.evaluate(() => localStorage.getItem("practiceworld.story-journal.v1"))).toBeNull();
  await press(d, "Turn on my journal");
  d = await end();
  await expect(d).toContainText("Only on this device.");
  await press(d, "Delete my whole journal");
  await expect(d).toContainText("Your journal is on. Play a story");
});
test("answer in a talk with my own words, and nobody hurries me", async ({ page }) => {
  await page.clock.install();
  await page.goto(url);
  await page.evaluate(() => openConversation("cv-lunch"));
  const d = page.getByRole("dialog", { name: "Conversations" }),
    log = d.locator(".chat-bubble");
  const before = await log.count();
  await page.clock.runFor(120000);
  await expect(log).toHaveCount(before);
  const label = await d.locator(".chat-log ~ .lesson-choices > .lesson-answer").first().textContent();
  await d.locator(".say-it summary").click();
  await d.getByRole("textbox", { name: "What would you say or do?" }).fill(label);
  await d.locator(".say-it").getByRole("button", { name: "Say it", exact: true }).click();
  await expect(d.locator(".chat-bubble.is-mine")).toContainText(label);
});
test("the talk board: undo a cleared message, end a talk, and show a page for a partner", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openTalkBoard());
  const d = page.locator("#shared-aac"),
    message = d.locator(".talk-message");
  await d.locator(".talk-cell").nth(0).click();
  await d.locator(".talk-cell").nth(1).click();
  const said = await message.textContent();
  await press(d, "Clear");
  await expect(message).toHaveText("Tap words to build a message.");
  await press(d, "Undo");
  await expect(message).toHaveText(said);
  await expect(d.getByRole("button", { name: "I want to stop talking" })).toBeVisible();
  await expect(d.locator('[data-page="partner"]')).toHaveCount(0);
  await d.locator(".aac-settings summary").click();
  await d.getByRole("checkbox", { name: "Show a page for the person I’m talking with" }).check();
  await d.locator('button[data-page="partner"]').click();
  await expect(d.getByRole("toolbar", { name: "Words for the person I’m talking with" })).toBeVisible();
});
test("a word can go on a board for work, and one chapter can start fresh", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openTalkBoard("mine"));
  const d = page.locator("#shared-aac");
  await d.getByLabel("Add a word or phrase").fill("Where are the gloves?");
  await d.getByLabel("Save it on").selectOption("At work");
  await press(d, "Save on this device");
  await expect(d.getByRole("toolbar", { name: "At work" })).toContainText("Where are the gloves?");
  await page.evaluate(() => {
    document.querySelector("#shared-aac").close();
  });
  await page.evaluate(async () => {
    await openChapters();
    const arc = storyChapters.arcOf("first-job"),
      two = arc.chapters.slice(0, 2).map(c => c.id);
    chapterProgress.save(storyChapters.finish(storyChapters.finish({}, arc.id, two[0], {}), arc.id, two[1], {}));
    document.querySelector("dialog.story-chapters").close();
  });
  // The old window has to be gone: only one series is open at a time.
  await expect(page.locator("dialog.story-chapters")).toHaveCount(0);
  await page.evaluate(() => openChapters());
  const c = page.locator("dialog.story-chapters[open]");
  await c.locator('details:has([data-arc="first-job"]) .chapter-rewind summary').click();
  await c.getByRole("button", { name: /^Go back to chapter 2/ }).click();
  await expect(c.locator('details:has([data-arc="first-job"]) .chapter-count')).toContainText("1 of ");
});

/** Reach the friend's guess in the existing bus conversation, with both choice-count settings. */
async function busStop(page, few = false) {
  if (few) await page.addInitScript(() => localStorage.setItem("practiceworld.choices.v1","2"));
  await page.goto(url);
  await page.evaluate(() => openConversation("cv-bus"));
  const d = page.locator("dialog.conversations[open]");
  await press(d, "It sure is!");
  if (few) await press(d, "More choices");
  await press(d, "I get off at two");
  await expect(d.locator(".chat-log li").last()).toContainText("friend said the mall at two");
  return d;
}

test("ask me directly, see both pictures with two choices at a time, and leave the stop open",async({page})=>{
  const d=await busStop(page,true);
  await press(d,"No, ask me directly");
  await expect(d.locator(".chat-log li").last()).toContainText("Where do you get off at two?");
  await press(d,"More choices");
  await press(d,"Ask me with pictures");
  const images=d.locator(".chat-actions img");
  await expect(images).toHaveCount(2);
  await expect.poll(()=>images.evaluateAll(list=>list.every(image=>image.naturalWidth>0))).toBe(true);
  await expect(d.locator(".chat-actions .lesson-answer")).toHaveText(["The library at two","The park at two"]);
  await press(d,"More choices");
  await page.keyboard.press("Enter");
  await expect(d.locator(".chat-log li").last()).toContainText("haven’t picked a stop");
  await expect(d.locator(".convo-map li")).toHaveText(["It sure is!","I get off at two","No, ask me directly","Ask me with pictures","Neither"]);
});

test("check both meanings without answering, decline both, then point at the park",async({page})=>{
  const d=await busStop(page);
  await press(d,"Ask me with pictures");
  const mine=d.locator(".say-it"), box=mine.getByRole("textbox"), log=d.locator(".chat-log li");
  const before=await log.allTextContents();
  await mine.locator("summary").click();
  await box.fill("library park");
  await box.press("Enter");
  const preview=mine.locator(".say-it-maybe details");
  await preview.locator("summary").click();
  await expect(preview).toContainText("You get off at the library at two. Kwame repeats your stop.");
  await expect(preview).toContainText("You get off at the park at two. Kwame repeats your stop.");
  await press(mine,"No, something else");
  await expect(box).toBeFocused();
  await expect(box).toHaveValue("library park");
  expect(await log.allTextContents()).toEqual(before);
  await d.getByRole("button",{name:"The park at two",exact:true}).locator("img").click();
  await expect(d.locator(".convo-map li").last()).toHaveText("The park at two");
  await expect(d.locator(".convo-map")).not.toContainText(/mall|library/);
});

test("pause while typing, ignore late speech and Enter, then resume or stop without sending",async({page})=>{
  await page.addInitScript(()=>{
    window.SpeechRecognition=class {
      start(){ window.late=this.onresult; }
      abort(){ window.aborted=true; }
    };
  });
  const d=await busStop(page);
  const mine=d.locator(".say-it"), box=mine.getByRole("textbox"), log=d.locator(".chat-log li");
  const before=await log.allTextContents();
  await mine.locator("summary").click();
  await box.fill("privatedra");
  await press(mine,"Speak");
  await press(mine,"Okay, use my voice");
  await press(mine,"I’m still saying it");
  expect(await page.evaluate(()=>window.aborted)).toBe(true);
  await expect(d.locator(".chat-cue")).toHaveText("I’m still saying it");
  await expect(d.locator(".chat-actions button")).toHaveCount(0);
  await box.fill("privatedraft");
  await box.press("Enter");
  await press(mine,"Resume");
  await page.evaluate(()=>window.late({results:[[{transcript:"No, ask me directly"}]]}));
  await expect(box).toHaveValue("privatedraft");
  await expect(box).toBeFocused();
  await press(mine,"I’m still saying it");
  await press(mine,"Stop");
  await expect(mine.locator("summary")).toBeFocused();
  await mine.locator("summary").click();
  await expect(box).toHaveValue("");
  expect(await log.allTextContents()).toEqual(before);
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).not.toContain("privatedra");
  await press(d,"The library at two");
  await expect(d.locator(".convo-map li")).toHaveText(["It sure is!","I get off at two","The library at two"]);
});

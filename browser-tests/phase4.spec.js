/** Feelings, the Staff academy's languages, themes and bigger buttons. */
const {test,expect}=require("@playwright/test");
const {openSettings,seeMore}=require("./frame-kit.js");
const {tool,setup}=require("./academy-kit.js");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();
/** Opens Settings and gives back the play settings. */
const prefs=async page=>{await openSettings(page);return page.locator("#play-preferences");};

test("how do they feel shows faces with feelings",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>mainPages.show("people"));
  await seeMore(page);
  await press(page,"How do they feel?");
  const dialog=page.getByRole("dialog",{name:"How do they feel?"});
  await expect(dialog.locator('svg.feelings-face[data-feeling="happy"]')).toHaveCount(1);
  await expect(dialog.locator('.scene-person[data-feeling="happy"]')).toHaveCount(1);
  await press(dialog,"Sad");
  await expect(dialog.getByRole("status")).toContainText("Look again.");
  await press(dialog,"Happy");
  await expect(dialog.getByRole("status")).toContainText("Yes, Morgan looks happy.");
  await press(dialog,"Next picture");
  await expect(dialog.locator('svg.feelings-face[data-feeling="worried"]')).toHaveCount(1);
});

test("player screens stay English while the Staff academy switches language",async({page})=>{
  await page.addInitScript(()=>{ if(!sessionStorage.getItem("seeded")) { sessionStorage.setItem("seeded","1"); localStorage.setItem("practiceworld.language","es"); } });
  await page.goto(url);
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  await expect(page.locator(".now-strip-main")).toContainText("Get dressed");
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.language"))).toBeNull();
  await openSettings(page);
  await expect(page.locator("#practice-language")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await press(page,"For staff and supporters");
  await press(page,"Staff academy");
  let dialog=page.getByRole("dialog",{name:"Staff academy"});
  // Poll through Playwright evaluation, not in-page string evaluation blocked by the production CSP.
  await expect.poll(()=>page.evaluate(()=>globalThis.staffLanguageRows?.length||0)).toBeGreaterThan(0);
  await dialog.locator("#staff-language").selectOption("es");
  dialog=page.getByRole("dialog",{name:"Academia del personal"});
  await expect(dialog).toHaveAttribute("lang","es");
  await expect(dialog.getByRole("heading",{name:"Cursos · 0 de "+require("../src/staff-academy.js").courses.length+" completados"})).toBeVisible();
  await expect(dialog.locator(".academy-translation-note")).toBeVisible();
  await dialog.getByRole("button",{name:"Informar abuso y negligencia",exact:true}).click();
  await expect(dialog.locator(".academy-state-rules h4")).toHaveText("En Massachusetts");
  await expect(dialog.locator(".academy-state-rules")).toContainText("1-800-426-9009");
  await dialog.getByRole("button",{name:"Volver a los cursos",exact:true}).click();
  await setup(dialog);
  await dialog.locator("#staff-language").selectOption("ht");
  dialog=page.getByRole("dialog",{name:"Akademi anplwaye"});
  await tool(dialog,"Konseye nòt");
  await dialog.getByLabel("Nòt pratik mwen").fill("Sam te parese epi li refize leve.");
  await dialog.getByRole("button",{name:"Tcheke nòt mwen",exact:true}).click();
  await expect(dialog.locator(".coach-preview mark")).toHaveText(["parese","refize"]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button",{name:"Staff academy",exact:true})).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  await expect(page.locator(".now-strip-main")).toContainText("Get dressed");
});

test("themes and bigger buttons are saved",async({page})=>{
  await page.goto(url);
  const box=await prefs(page);
  await box.locator("#practice-theme").selectOption("dark");
  await expect(page.locator("html")).toHaveClass(/theme-dark/);
  await box.getByLabel("Bigger buttons").check();
  await expect(page.locator("body")).toHaveClass(/big-buttons/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/theme-dark/);
  await expect(page.locator("body")).toHaveClass(/big-buttons/);
});

test("Match my device follows the device between light and dark, and keeps following",async({page})=>{
  await page.emulateMedia({colorScheme:"dark"});
  await page.goto(url);
  const html=page.locator("html"), box=await prefs(page);
  // Nothing changes until someone asks for it.
  await expect(html).not.toHaveClass(/theme-dark/);
  await box.locator("#practice-theme").selectOption("device");
  await expect(html).toHaveClass(/theme-dark/);
  await page.emulateMedia({colorScheme:"light"});
  await expect(html).not.toHaveClass(/theme-dark/);
  await page.emulateMedia({colorScheme:"dark"});
  await expect(html).toHaveClass(/theme-dark/);
  await page.reload();
  await expect(html).toHaveClass(/theme-dark/);
  await expect(page.locator("body")).toHaveCSS("background-color","rgb(9, 16, 25)");
});

test("supporter setup lock hides schedule changes until held to unlock",async({page})=>{
  await page.goto(url);
  let box=await prefs(page);
  await press(box,"Lock setup");
  await expect(box.getByRole("status").last()).toContainText("Setup is locked");
  await page.keyboard.press("Escape");
  await press(page,"My day");
  await expect(page.getByRole("button",{name:"Change my day"})).toBeHidden();
  box=await prefs(page);
  const hold=box.getByRole("button",{name:"Hold to unlock setup"});
  await hold.focus();
  await page.keyboard.down("Space");
  await page.waitForTimeout(3300);
  await page.keyboard.up("Space");
  await expect(box.getByRole("button",{name:"Lock setup"})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button",{name:"Change my day"})).toBeVisible();
});

test("reading aloud highlights the word being spoken and speed can be very slow",async({page})=>{
  await page.goto(url);
  await expect(page.locator('#audio-rate option[value="0.6"]')).toHaveText("Very slow");
  await page.locator(".now-strip-main").click();
  await press(page,"Read aloud");
  await page.evaluate(()=>dispatchEvent(new CustomEvent("practice-speech-word",{detail:{text:"Choose a shirt",index:9}})));
  await expect(page.locator(".vs-step-label .read-word.is-reading")).toHaveText("shirt");
  await page.evaluate(()=>dispatchEvent(new CustomEvent("practice-speech-end")));
  await expect(page.locator(".read-word.is-reading")).toHaveCount(0);
});

test("Settings is a short list of groups, and each one opens in place",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await press(page,"Settings");
  const root=page.locator("#play-preferences"), groups=root.locator(":scope>details>summary");
  const names=await groups.allTextContents();
  expect(names).toEqual(expect.arrayContaining(["Reading and touch","Stories","Sounds","Supporters","About PracticeWorld"]));
  // The first group is open, with larger text at the top. The others wait.
  await expect(root.getByRole("checkbox").first()).toHaveAccessibleName("Larger text");
  await expect(root.getByRole("button",{name:"Check the voice"})).toBeHidden();
  await root.getByText("Sounds",{exact:true}).first().click();
  await expect(root.getByRole("button",{name:"Check the voice"})).toBeVisible();
  // A group that was opened stays open for this visit.
  await page.keyboard.press("Escape"); await press(page,"Settings");
  await expect(root.getByRole("button",{name:"Check the voice"})).toBeVisible();
  // Every setting a feature adds is under a heading that was chosen for it.
  expect(await page.evaluate(()=>practiceSettings.order.flatMap(n=>practiceSettings.inGroup(n)).length===practiceSettings.list().length)).toBe(true);
});

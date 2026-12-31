/** Access settings in a browser: shortcuts, high contrast, spacing and the reading font, all saved. */
const {test,expect}=require("@playwright/test");
const {openSettings}=require("./frame-kit.js");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

test("shortcuts open the list, My day and Home, and wait while someone types",async({page})=>{
  await page.goto(url);
  await page.keyboard.press("?");
  const list=page.getByRole("dialog",{name:"Keyboard shortcuts"});
  await expect(list).toBeVisible();
  // The ones that work here, and one more for a trip in pictures in the part that is closed.
  await expect(list.locator("kbd")).toHaveCount(9);
  await expect(list.locator("kbd:visible")).toHaveCount(8);
  await page.keyboard.press("d");
  await expect(list,"a page shortcut does nothing inside a dialog").toBeVisible();
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
  await page.keyboard.press("d");
  await expect(page.getByRole("heading",{name:"My day",exact:true}).first()).toBeVisible();
  // Typing a letter in a text box stays a letter.
  await page.evaluate(()=>{ const box=document.createElement("input"); box.id="typing-check"; document.querySelector("main").prepend(box); box.focus(); });
  await page.keyboard.type("hd?");
  await expect(page.locator("#typing-check")).toHaveValue("hd?");
  await expect(page.locator("dialog.shortcuts-list")).toHaveCount(0);
});

test("shortcuts can be turned off and stay off",async({page})=>{
  await page.goto(url);
  await page.keyboard.press("?");
  await page.getByRole("checkbox",{name:"Use keyboard shortcuts"}).uncheck();
  await page.keyboard.press("Escape");
  await page.reload();
  await page.keyboard.press("?");
  await expect(page.locator("dialog.shortcuts-list")).toHaveCount(0);
});

test("high contrast, spacing and the reading font are saved, and the readable font loads for everyone",async({page})=>{
  // Atkinson Hyperlegible is everyone's font since the one look (styles/12-one-look.css), so it loads on the first visit.
  const fonts=[];
  page.on("request",r=>{ if(/atkinson/.test(r.url())) fonts.push(r.url()); });
  await page.goto(url);
  await expect.poll(()=>fonts.length).toBeGreaterThan(0);
  await openSettings(page);
  const prefs=page.locator("#play-preferences");
  await prefs.locator("#practice-theme").selectOption("contrast");
  await prefs.locator("#setting-letters").selectOption("letters-wide");
  await prefs.locator("#setting-lines").selectOption("lines-wider");
  await prefs.getByRole("checkbox",{name:"Reading-friendly font"}).check();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/theme-contrast/);
  await expect(page.locator("body")).toHaveClass(/letters-wide/);
  await expect(page.locator("body")).toHaveClass(/lines-wider/);
  await expect(page.locator("body")).toHaveClass(/easy-font/);
  expect(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe("rgb(255, 255, 255)");
});

test.describe("a device that asks for more contrast",()=>{
  test.use({contrast:"more"});
  test("starts in high contrast until someone chooses a theme",async({page})=>{
    await page.emulateMedia({contrast:"more"}).catch(()=>{});
    await page.goto(url);
    const asked=await page.evaluate(()=>matchMedia("(prefers-contrast: more)").matches);
    test.skip(!asked,"this browser version can't pretend to ask for more contrast");
    await expect(page.locator("html")).toHaveClass(/theme-contrast/);
    await page.evaluate(()=>practiceDisplay.setTheme("standard"));
    await page.reload();
    await expect(page.locator("html")).not.toHaveClass(/theme-contrast/);
  });
});

test("the dark theme covers dialogs and leaves the header alone",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>practiceDisplay.setTheme("dark"));
  await page.locator("#shared-aac-toggle").click();
  /** How dark the background is, from 0 to 255. */
  const shade=n=>n.evaluate(x=>{ const [r,g,b]=getComputedStyle(x).backgroundColor.match(/\d+/g).map(Number); return (r+g+b)/3; });
  await expect.poll(()=>shade(page.locator("#shared-aac"))).toBeLessThan(60);
  expect(await shade(page.locator("body>header"))).toBeLessThan(60);
});

/** Presses Space until the wanted control is highlighted. */
async function stepTo(page,selector,limit=60){
  for(let i=0;i<limit;i++){
    if(await page.locator(selector).evaluateAll(n=>n.some(x=>x.matches(".scan-row,.scan-now")))) return;
    await page.keyboard.press("Space");
  }
  throw new Error("The scan never reached "+selector);
}

test("two switches reach and turn a memory card",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ practiceScanner.mode.set("step"); practiceScanner.apply(); openMemoryGame(); });
  const cards=page.locator("dialog[open] button[data-card], dialog[open] .memory-card");
  await expect(cards.first()).toBeVisible();
  await stepTo(page,"dialog[open] .memory-card");
  await page.keyboard.press("Enter"); // open the row
  await expect(page.locator("dialog[open] .memory-card.scan-now")).toHaveCount(1);
  const before=await page.locator("dialog[open] .memory-card.scan-now").getAttribute("aria-label");
  const index=await cards.evaluateAll(list=>list.findIndex(c=>c.classList.contains("scan-now")));
  await page.keyboard.press("Enter"); // turn the card
  await expect(cards.nth(index)).not.toHaveAttribute("aria-label",before);
});

test("two switches build a message on the talk board",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ practiceScanner.mode.set("step"); practiceScanner.apply(); openTalkBoard(); });
  await stepTo(page,"dialog[open] .talk-cell");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  const word=await page.locator("dialog[open] .talk-cell.scan-now span").last().textContent();
  await page.keyboard.press("Enter");
  await expect(page.locator("dialog[open]")).toContainText(word);
  await expect(page.locator("dialog[open]")).not.toContainText("Tap words to build a message.");
});

test("one switch: the highlight moves by itself, and nothing is picked without a press",async({page})=>{
  await page.clock.install();
  await page.goto(url);
  await page.evaluate(()=>{ practiceScanner.mode.set("auto"); practiceScanner.apply(); });
  await expect(page.locator(".scan-row,.scan-now").first()).toBeVisible();
  /** The row the scanner is on. */
  const where=()=>page.evaluate(()=>practiceScanner.state().row);
  const first=await where();
  await page.clock.runFor(1600);
  expect(await where()).toBe(first+1);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("dwell picks a control after the pointer rests on it, once",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{
    practiceScanner.mode.set("dwell"); practiceScanner.apply();
    const b=document.createElement("button"); b.id="dwell-check"; b.textContent="0"; b.style.cssText="position:fixed;left:40px;top:40px;width:200px;height:90px;z-index:9999";
    b.onclick=()=>{ b.textContent=String(Number(b.textContent)+1); }; document.body.append(b);
  });
  await page.mouse.move(600,600);
  await page.mouse.move(120,80);
  await expect(page.locator(".dwell-ring")).toHaveCount(1);
  await expect(page.locator("#dwell-check")).toHaveText("1",{timeout:4000});
  await page.waitForTimeout(1500);
  await expect(page.locator("#dwell-check"),"it waits for the pointer to leave first").toHaveText("1");
});

test("a story reads aloud in the recorded voice, highlights words, moves on to the reply and stops",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ window.spoken=[]; addEventListener("practice-speech-word",e=>window.spoken.push(e.detail.text)); openSkillsPractice("skill-first-day"); });
  const dialog=page.locator("dialog[open]");
  const prompt=await dialog.locator(".lesson-prompt").textContent();
  await dialog.getByRole("button",{name:"Read aloud",exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>storyVoice.playing())).toBe(true);
  await expect(dialog.locator(".read-word.is-reading")).toHaveCount(1);
  expect(await page.evaluate(()=>window.spoken[0])).toBe(prompt);
  await dialog.getByRole("button",{name:"Stop reading"}).click();
  expect(await page.evaluate(()=>storyVoice.playing())).toBe(false);
  await expect(dialog.locator(".read-word.is-reading")).toHaveCount(0);
  // After a choice, the reply is read first and then the next part.
  await dialog.locator(".lesson-answer").first().click();
  const reply=await dialog.locator(".lesson-feedback").textContent(), next=await dialog.locator(".lesson-prompt,.lesson-outcome").textContent();
  await page.evaluate(()=>{ window.spoken=[]; });
  await dialog.getByRole("button",{name:"Read aloud",exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>[...new Set(window.spoken)]),{timeout:20000}).toEqual([reply,next]);
});

test("choosing the device's voice skips the recording",async({page})=>{
  const files=[];
  page.on("request",r=>{ if(/media\/voices/.test(r.url())) files.push(r.url()); });
  await page.addInitScript(()=>localStorage.setItem("practiceworld.story-voice.v1","device"));
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-first-day"));
  await page.locator("dialog[open]").getByRole("button",{name:"Read aloud",exact:true}).click();
  await page.waitForTimeout(800);
  expect(files).toEqual([]);
});

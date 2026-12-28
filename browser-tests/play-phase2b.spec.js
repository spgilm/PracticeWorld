/** Chapters remember choices, town events on a date, and a pet in the park. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

test("a choice in chapter 1 changes a line in chapter 2",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openChapters());
  const d=page.locator("dialog.story-chapters");
  await expect(d.locator(".chapter-locked",{hasText:"2. Learning the stockroom"})).toBeVisible();
  await d.getByRole("button",{name:"1. The first morning"}).click();
  await d.getByRole("button",{name:"Ask Pat for a checklist"}).click();
  await d.getByRole("button",{name:"Keep reading the checklist"}).click();
  await expect(d.locator(".lesson-outcome")).toContainText("checklist jobs early");
  await d.getByRole("button",{name:"Next chapter: Learning the stockroom"}).click();
  await expect(d.locator(".chapter-recall")).toContainText("asked Pat for a checklist");
  await expect(page.locator(".sticker-card")).toContainText("Chapter one");
  // The series says what it remembers, and can start again.
  await d.getByRole("button",{name:"Back to chapters"}).click();
  const memory=d.getByRole("region",{name:"What this series remembers"});
  await expect(memory).toContainText("You work with a list of the steps.");
  await memory.getByRole("button",{name:"Start this series again"}).click(); await expect(memory.getByRole("button",{name:"Keep it"})).toBeFocused();
  await memory.getByRole("button",{name:"Yes, start again"}).click(); await expect(memory).toHaveCount(0);
  await expect(d.locator(".chapter-locked",{hasText:"2. Learning the stockroom"})).toBeVisible();
});

test("a forced date shows the right town event banner, and going adds a photo",async({page})=>{
  await page.clock.setFixedTime(new Date(2026,6,8,10,0));
  await page.goto(url);
  const expected=await page.evaluate(()=>townEvents.eventFor(new Date()).title);
  await page.locator("#screen .page-more>summary").click();
  const banner=page.getByRole("region",{name:"This week in town"});
  await expect(banner).toContainText(expected);
  await banner.getByRole("button",{name:/^Go to/}).click();
  await expect(page.locator("dialog.town-event")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.evaluate(()=>openPhotoAlbum());
  await expect(page.locator("dialog.photo-album .album-photo")).toContainText("At the "+expected.toLowerCase());
  await page.evaluate(()=>{ window.printed=null; window.printSheet=(title,parts)=>{ window.printed=title; }; });
  await page.locator("dialog.photo-album").getByRole("button",{name:"Print this page"}).click();
  expect(await page.evaluate(()=>window.printed)).toBe("Photo album");
});

test("a pet set to come along appears in a park scene",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>localStorage.setItem("practiceworld.pet.v1",JSON.stringify({kind:"dog",careDays:["2026-01-01","2026-01-02","2026-01-03"],plays:4,bring:true})));
  await page.reload();
  const pet=await page.evaluate(()=>{ const svg=sceneWithPeople("park","test-scene",["Player"]); const g=svg.querySelector(".scene-pet"); return g&&{pet:g.dataset.pet,stage:g.dataset.stage}; });
  expect(pet).toEqual({pet:"dog",stage:"grown"});
  expect(await page.evaluate(()=>!!sceneWithPeople("store","x",[]).querySelector(".scene-pet"))).toBe(false);
});

test("a hospital card made in the health tools has been read by the nurse in the story",async({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(()=>{ localStorage.setItem("practiceworld.health-cards.v1",JSON.stringify({hospital:{helps:{picks:["Quiet"],own:""}}})); openChapters("hospital-stay",0); });
  const d=page.locator("dialog.story-chapters");
  await expect(d.locator(".chapter-recall")).toContainText("I have your hospital card");
  await d.getByRole("button",{name:"“What happens first?”"}).click();
  await d.getByRole("button",{name:"Ask for pictures of each step"}).click();
  await expect(d.getByRole("button",{name:"Next chapter: The night"})).toBeVisible();
  await expect(d.getByRole("button",{name:"Make my hospital card"})).toBeVisible();
  await d.getByRole("button",{name:"Back to chapters"}).click();
  await expect(d.locator('[data-arc="hospital-stay"]')).toBeFocused();
  await expect(d.locator("details[open]")).toHaveCount(1);
});

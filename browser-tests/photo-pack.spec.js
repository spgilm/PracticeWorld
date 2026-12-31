/** The photo pack: off until turned on, described photos beside drawings, and no broken pictures. */
const {test,expect}=require("@playwright/test");
const AxeBuilder=require("@axe-core/playwright").default;
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Turns real photos on before the app starts. */
const turnOn=page=>page.addInitScript(()=>localStorage.setItem("practiceworld.real-photos.v1","true"));

test("photos are off until someone turns them on",async({page})=>{
  await page.goto(url);
  expect(await page.evaluate(()=>practiceSettings.list().find(s=>s.id==="real-photos").get())).toBe(false);
  await page.evaluate(()=>openSkillsPractice("skill-bus-late"));
  await expect(page.locator("dialog.skills-practice .role-scene")).toBeVisible();
  await expect(page.locator(".real-photo")).toHaveCount(0);
});

test("with photos on, a story and a routine show a described photo beside the drawing",async({page})=>{
  await turnOn(page);
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-bus-late"));
  const d=page.locator("dialog.skills-practice");
  await expect(d.locator(".role-scene")).toBeVisible();
  const photo=d.getByRole("img",{name:"A bus stop shelter with a bench under autumn trees"});
  await expect(photo).toBeVisible();
  await expect.poll(()=>photo.evaluate(i=>i.complete&&i.naturalWidth)).toBe(640);
  await expect(d.getByRole("link",{name:/Photo credits/})).toHaveAttribute("href","credits.html#bus");
  expect((await new AxeBuilder({page}).include("dialog.skills-practice").analyze()).violations).toEqual([]);
  await page.keyboard.press("Escape");
  await page.evaluate(()=>dayWorkspace.addToDay("movie",true));
  await expect(page.getByRole("img",{name:/red seats in a dark movie theater/})).toBeVisible();
});

test("a photo that can't load leaves no gap or broken picture, and the drawing stands in for it",async({page})=>{
  await turnOn(page);
  await page.route("**/media/photos/*.webp",r=>r.abort());
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-bus-late"));
  await expect(page.locator("dialog.skills-practice .role-scene")).toBeVisible();
  await expect(page.locator(".real-photo figcaption")).toHaveText("The photo isn’t here right now. The drawing shows the same place.");
  await expect(page.locator(".real-photo :is(img,svg)")).toHaveCount(0);
});

test("the credits page lists every photo and passes axe",async({page})=>{
  await page.goto(url+"credits.html");
  await expect(page.locator("#credits-status")).toHaveText("22 photos.");
  await expect(page.locator("#photo-credits li")).toHaveCount(22);
  await expect(page.locator("#photo-credits #park")).toContainText("CC0 1.0");
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
});

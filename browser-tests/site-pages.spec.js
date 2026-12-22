const {test,expect}=require("@playwright/test");
const AxeBuilder=require("@axe-core/playwright").default;
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

// Each link is opened with a fresh page load, the way a visitor arrives from the About page.
const fresh=async(page,hash)=>{ await page.goto("about:blank"); await page.goto(url+hash); };
test("a story deep link opens the story and skips the welcome screen",async({page})=>{
  await fresh(page,"#go=story:first-day");
  await expect(page.locator("dialog.skills-practice")).toBeVisible();
  await expect(page.getByRole("dialog",{name:"Welcome to PracticeWorld"})).toHaveCount(0);
  expect(new URL(page.url()).hash).toBe("");
});
test("course, place and page deep links open their screens",async({page})=>{
  await fresh(page,"#go=course:seizure");
  await expect(page.locator("dialog.staff-academy")).toContainText(/seizure/i);
  await fresh(page,"#go=place:cafe");
  await expect(page.locator("#screen-title")).toContainText(/café/i);
  await fresh(page,"#go=page:staff");
  await expect(page.locator('#screen button[data-page="staff"]')).toHaveAttribute("aria-pressed","true");
});

test("an unknown deep link goes Home",async({page})=>{
  await page.goto(url+"#go=story:does-not-exist");
  await expect(page.locator('#screen button[data-page="home"]')).toHaveAttribute("aria-pressed","true");
  expect(new URL(page.url()).hash).toBe("");
});

test("the About page has live numbers, working buttons and no axe violations",async({page})=>{
  await page.goto(url+"about.html");
  await expect(page.getByRole("heading",{level:1})).toHaveText("Practice everyday life at your own pace.");
  await expect(page.locator("#facts li")).toHaveCount(7);
  await expect(page.locator("#facts li").first().locator("strong")).toHaveText(/^\d[\d,]*$/);
  const results=await new AxeBuilder({page}).exclude(".phone img").analyze();
  expect(results.violations.map(v=>v.id)).toEqual([]);
  await Promise.all([page.waitForURL(/index.html|\/$/),page.getByRole("link",{name:"Explore with sample data"}).click()]);
  await expect(page.getByRole("region",{name:"Demo data"})).toBeVisible();
});

test("What's new has pictures that load, links that open a screen and no axe violations",async({page})=>{
  await page.goto(url+"about.html");
  await page.getByRole("navigation",{name:"Pages"}).getByRole("link",{name:"What's new"}).click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("What's new");
  const pictures=page.locator(".shelf img");
  await expect(pictures).toHaveCount(6);
  for(let i=0;i<6;i++){ await pictures.nth(i).scrollIntoViewIfNeeded(); await expect.poll(()=>pictures.nth(i).evaluate(n=>n.naturalWidth)).toBeGreaterThan(300); }
  const results=await new AxeBuilder({page}).exclude(".phone img").analyze();
  expect(results.violations.map(v=>v.id)).toEqual([]);
  await page.getByRole("link",{name:"Open the phone"}).click();
  await expect(page.getByRole("dialog",{name:"Practice phone"})).toBeVisible();
});

test("the case study loads its numbers and passes axe",async({page})=>{
  await page.goto(url+"case-study.html");
  await expect(page.locator('[data-stat="unitTests"]')).toHaveText(/^\d[\d,]*$/);
  await expect(page.getByRole("img",{name:"How PracticeWorld fits together"})).toBeVisible();
  const results=await new AxeBuilder({page}).exclude(".phone img").analyze();
  expect(results.violations.map(v=>v.id)).toEqual([]);
});

test("How it's built notes switch on, are keyboard reachable and switch off",async({page})=>{
  await page.goto(url);
  const sw=page.getByRole("button",{name:"How it's built",exact:true});
  await sw.click();
  await expect(sw).toHaveAttribute("aria-pressed","true");
  const note=page.locator('.build-note[data-note="now"]');
  await expect(note).toBeVisible();
  await expect(note).toHaveAttribute("aria-label","How it's built");
  await expect(note.getByRole("link",{name:"day.js",exact:true})).toHaveAttribute("href",/github\.com\/spgilm\/PracticeWorld\/blob\/main\/src\/day\.js$/);
  await note.getByRole("link").first().focus();
  await expect(note.getByRole("link").first()).toBeFocused();
  await expect(page.locator('.build-note[data-note="tests"]')).toContainText(/\d+ unit tests/);
  await page.evaluate(()=>openStaffAcademy());
  await expect(page.locator('dialog.staff-academy .build-note[data-note="academy"]')).toBeVisible();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator('.build-note[data-note="now"]')).toBeVisible();
  await page.getByRole("button",{name:"How it's built",exact:true}).click();
  await expect(page.locator(".build-note")).toHaveCount(0);
});

test("a link followed while a window is open replaces that window",async({page})=>{
  await fresh(page,"#go=open:paint");
  await expect(page.locator("dialog[open]")).toHaveCount(1);
  await page.evaluate(()=>{ location.hash="#go=story:first-day"; });
  await expect(page.getByRole("dialog",{name:"Work and community practice"})).toBeVisible();
  await expect(page.locator("dialog[open]")).toHaveCount(1);
});

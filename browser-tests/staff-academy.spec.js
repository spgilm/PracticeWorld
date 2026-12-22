const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();

test("staff academy teaches, practices and checks a Massachusetts reporting course",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await press(page,"Staff");
  await press(page,"Staff academy");
  const dialog=page.getByRole("dialog",{name:"Staff academy"});
  await expect(dialog.getByRole("heading",{name:"Courses · 0 of 29 complete"})).toBeVisible();
  await expect(dialog.getByRole("heading",{name:"Staff academy",exact:true})).toBeFocused();
  await expect(dialog.locator("#staff-language")).toBeInViewport();
  await press(dialog,"Reporting abuse and neglect");
  await expect(dialog.locator(".academy-state-rules")).toContainText("1-800-426-9009");
  await expect(dialog.locator(".academy-state-rules h4")).toHaveText("In Massachusetts");
  await press(dialog,"Practice");
  await expect(dialog.locator(".role-scene .scene-person")).toHaveCount(1);
  await press(dialog,"Make sure they're safe, listen and explain you have to tell people who can help");
  await press(dialog,"Call the abuse hotline now and follow up with the written report");
  await expect(dialog.locator(".lesson-outcome")).toContainText("made the report yourself");
  await press(dialog,"Check");
  const form=dialog.getByRole("form",{name:"Quick check"});
  await form.getByLabel("No. Reasonable suspicion is enough").check();
  await form.getByLabel("No. You still make your own report").check();
  await form.getByLabel("I have to tell people who can help keep you safe").check();
  await press(form,"Check my answers");
  await expect(form.locator(".academy-result")).toContainText("3 of 3 correct. Course complete in this browser.");
  await press(dialog,"Back to courses");
  await expect(dialog.getByRole("button",{name:"Reporting abuse and neglect · Complete"})).toBeFocused();
  expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);
});

test("a slow connection shows that the Staff academy is opening",async({page})=>{
  await page.route("**/src/bundles/academy.js",async route=>{ await new Promise(done=>setTimeout(done,1500)); await route.continue(); });
  await page.goto(url);
  await page.evaluate(()=>{ location.hash="#go=course:reporting"; });
  await expect(page.locator(".loading-note")).toHaveText("Opening the Staff academy…");
  await expect(page.locator("dialog.staff-academy")).toBeVisible();
  await expect(page.locator(".loading-note")).toHaveCount(0);
});

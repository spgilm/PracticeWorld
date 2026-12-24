const {test,expect}=require("@playwright/test");
const {tool}=require("./academy-kit.js");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();

test("staff academy teaches, practices and checks a Massachusetts reporting course",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await press(page,"For staff and supporters");
  await press(page,"Staff academy");
  const dialog=page.getByRole("dialog",{name:"Staff academy"});
  await expect(dialog.getByRole("heading",{name:"Courses · 0 of 47 complete"})).toBeVisible();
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

test("the ethics code has nine parts with a situation each, and leads to the courses that practice it",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await page.evaluate(()=>openStaffAcademy());
  const dialog=page.locator("dialog.staff-academy");
  await tool(dialog,"Ethics code");
  await expect(dialog.locator(".ethics-part")).toHaveCount(9);
  await dialog.locator('[data-part="privacy"]').click();
  await press(dialog,"Give a short answer to be polite");
  await expect(dialog.locator(".lesson-feedback")).toHaveText("Even a short answer shares something private.");
  await press(dialog,"Say that is Dana's to share");
  await expect(dialog.locator(".lesson-feedback")).toContainText("stayed private");
  await press(dialog,"Privacy and confidentiality");
  await expect(dialog.locator(".academy-ethics")).toHaveText("This course practices: Confidentiality and Privacy");
  await press(dialog,"Back to the ethics code");
  await expect(dialog.getByRole("heading",{name:"Confidentiality and Privacy"})).toBeFocused();
  await press(dialog,"All nine parts");
  await expect(dialog.locator('[data-part="privacy"]')).toBeFocused();
  await press(dialog,"Back to courses");
  await expect(dialog.locator('[data-tool="ethics"]')).toBeFocused();
});

test("the state and language fold into one line once chosen",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openStaffAcademy());
  const dialog=page.locator("dialog.staff-academy"), line=dialog.locator(".academy-setup summary strong");
  await expect(line).toHaveText("Massachusetts · English");
  await dialog.locator(".academy-state select").selectOption("NY");
  await expect(line).toHaveText("New York · English");
  await page.keyboard.press("Escape");
  await page.evaluate(()=>openStaffAcademy());
  await expect(dialog.locator(".academy-setup")).not.toHaveAttribute("open","");
  await expect(line).toHaveText("New York · English");
});

test("a slow connection shows that the Staff academy is opening",async({page})=>{
  await page.route("**/src/bundles/academy.js",async route=>{ await new Promise(done=>setTimeout(done,1500)); await route.continue(); });
  await page.goto(url);
  await page.evaluate(()=>{ location.hash="#go=course:reporting"; });
  await expect(page.locator(".loading-note p")).toHaveText("Opening the Staff academy…");
  await expect(page.locator("dialog.staff-academy")).toBeVisible();
  await expect(page.locator(".loading-note")).toHaveCount(0);
});

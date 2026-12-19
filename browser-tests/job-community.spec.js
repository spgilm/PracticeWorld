const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();

test("work and community practice plays a scenario to an outcome and back",async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto(url);
  await press(page,"Work and community skills");
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  await press(dialog,"On the job");
  await expect(dialog.locator(".lesson-entry")).toHaveCount(8);
  await press(dialog,"Help a customer");
  await expect(dialog.locator(".role-scene .scene-person")).toHaveCount(1);
  await press(dialog,"Say “Aisle 4” and point");
  await expect(dialog.locator(".lesson-feedback")).toContainText("Rosa thanks you");
  await press(dialog,"Walk with her to aisle 4");
  await expect(dialog.getByRole("heading",{name:"Help a customer · Outcome"})).toBeFocused();
  await dialog.getByText("Review my choices").click();
  await press(dialog,"Retry choice 1");
  await press(dialog,"Keep working and don’t answer");
  await press(dialog,"Say “Let me get someone to help you”");
  await expect(dialog.locator(".lesson-outcome")).toContainText("Getting someone else to help is fine");
  await press(dialog,"Back to scenarios");
  await expect(dialog.locator('[data-story="skill-customer"]')).toBeFocused();
  expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);
});

test("My day opens the matching work scenario from Practice this",async({page})=>{
  await page.goto(url);
  await press(page,"My day");
  await press(page,"Change my day");
  await page.locator('.vs-group[data-group="work"] summary').click();
  await press(page,"Add Start my shift");
  await page.locator('.vs-card[data-activity="start-shift"]').getByRole("button",{name:"Practice this",exact:true}).click();
  await expect(page.getByRole("dialog",{name:"Work and community practice"}).getByRole("heading",{name:"My first day at work · Choice 1"})).toBeVisible();
});

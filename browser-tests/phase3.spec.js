/** Emergency practice, travel training and planning my meeting. */
const {test,expect}=require("@playwright/test");
const {group}=require("./skills-kit");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();

test("emergency practice walks through a 911 call",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>mainPages.show("at-work"));
  await press(page,"Stories");
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  await group(dialog,"Emergencies");
  await expect(dialog.locator(".lesson-entry")).toHaveCount(5);
  await press(dialog,"Practice a 911 call");
  await expect(dialog.locator(".practice-card")).toContainText("Never call 911 to test it");
  await press(dialog,"Call 911");
  await press(dialog,"“My roommate fell and is not waking up.”");
  await press(dialog,"Say my full address, then stay on the line");
  await expect(dialog.locator(".lesson-outcome")).toContainText("stayed on the line");
  await press(dialog,"Back to scenarios");
  for(const [name,count] of [["Getting around",3],["Friends and dating",4],["Health",6],["Staying safe with people",5]]){
    await group(dialog,name);
    await expect(dialog.locator(".lesson-entry")).toHaveCount(count);
  }
});

test("travel training plans a trip with a transfer and reads a schedule",async({page})=>{
  await page.addInitScript(()=>{window.print=()=>{window.__printed=(window.__printed||0)+1;};});
  await page.goto(url);
  await page.evaluate(()=>mainPages.show("out"));
  await press(page,"Travel training");
  const dialog=page.getByRole("dialog",{name:"Travel training"});
  await press(dialog,"Plan my trip");
  const steps=dialog.locator(".travel-steps li");
  await expect(steps).toHaveCount(5);
  await expect(steps.nth(3)).toHaveText("Transfer: take Route 7 toward Job Center at 7:54 AM.");
  await expect(dialog.locator(".travel-arrive")).toHaveText("You arrive at 8:02 AM.");
  await press(dialog,"Print my trip");
  await expect(page.locator("#print-sheet li")).toHaveCount(5);
  await press(dialog,"Read a schedule");
  await expect(dialog.locator(".travel-table td").first()).toHaveText("7:00 AM");
  const first=dialog.locator(".money-question").first();
  await press(first,"8:30 AM");
  await expect(first.getByRole("status")).toContainText("Yes!");
  await press(dialog,"On the bus");
  await press(dialog,"The bus is late");
  await expect(page.getByRole("dialog",{name:"Work and community practice"}).getByRole("heading",{name:"The bus is late · Choice 1"})).toBeVisible();
});

test("my meeting saves six parts and prints a summary",async({page})=>{
  await page.addInitScript(()=>{window.print=()=>{window.__printed=(window.__printed||0)+1;};});
  await page.goto(url);
  await page.evaluate(()=>mainPages.show("rights"));
  await press(page,"My meeting");
  const dialog=page.getByRole("dialog",{name:"My meeting"});
  await press(dialog,"Start");
  await dialog.getByRole("textbox").fill("I like music and I am good at sorting.");
  await press(dialog,"Next part");
  await press(dialog,"I like my");
  await press(dialog,"Next part");
  await press(dialog,"Next part");
  await dialog.getByLabel("Make friends").check();
  await dialog.getByLabel("Another goal").fill("Paint more");
  await press(dialog,"Next part");
  await press(dialog,"Next part");
  await dialog.getByLabel("Job coach").check();
  await press(dialog,"See my summary");
  const summary=dialog.locator(".meeting-summary");
  await expect(summary).toContainText("I like music");
  await expect(summary).toContainText("Make friends; Paint more");
  await expect(summary).toContainText("Job coach");
  await press(dialog,"Print my meeting summary");
  await expect(page.locator("#print-sheet")).toContainText("Make friends; Paint more");
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.meeting.v1"))).toContain("Paint more");
});

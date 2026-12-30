/** Student situations: a friend, revisiting a decision, and clearing history on exit. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
/** Presses a button by its name. */
const click=(root,name)=>root.getByRole("button",{name,exact:true}).click();
/** Opens Practice real situations on a narrow phone. */
async function start(page){
 await page.setViewportSize({width:320,height:800});
 await page.goto("http://127.0.0.1:8000/#go=page:people");
 await click(page,"Practice real situations");
 return page.getByRole("dialog",{name:"Practice real situations"});
}

test("practice with a friend, revisit a decision and clear history on exit",async({page})=>{
 const d=await start(page);
 await click(d,"Join a conversation");
 await click(d,"Ask to join");
 await click(d,"Start to describe the ending");
 await expect(d.locator(".lesson-feedback")).toContainText("surprise");
 await d.getByText("Review my choices").click();
 await click(d,"Retry choice 1");
 await click(d,"Listen for a while");
 await click(d,"Say I just want to listen");
 await click(d,"Say I’m not sure");
 await click(d,"Take the flyer");
 await d.getByText("Review my choices").click();
 await expect(d.locator("ol li")).toHaveCount(4);
 await expect(d.locator("ol")).not.toContainText("surprise");
 await page.keyboard.press("Escape");
 await expect(page.getByRole("button",{name:"Practice real situations"})).toBeFocused();
 await click(page,"Practice real situations");
 await click(d,"Join a conversation");
 await expect(d.locator(".lesson-feedback")).toHaveCount(0);
});

test("the same first choice goes another way the next time",async({page})=>{
 const d=await start(page);
 await click(d,"Join a conversation");
 for(const name of ["Ask to join","Talk about the music","Keep my phone with me","Write the title"])await click(d,name);
 await click(d,"Same choice, another day");
 await expect(d.locator(".story-another")).toBeVisible();
 await expect(d.locator(".lesson-feedback")).toContainText("doesn’t hear you");
 await click(d,"Wave and sit down");
 await expect(d.locator(".lesson-question")).toContainText("Please don’t tell me how it ends");
 expect(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
});

test("school practice supports two different changes and a hint on a narrow screen",async({page})=>{
 const d=await start(page);
 await click(d,"Education");
 await click(d,"Find a changed class");
 await d.getByText("Show a hint and example").click();
 await expect(d.getByText(/mark the new room/)).toBeVisible();
 await click(d,"Go to room 21");
 await expect(d.locator(".lesson-question")).toContainText("23");
 await click(d,"Try another choice");
 await click(d,"Ask the teacher to point");
 await click(d,"Do this step together");
 await expect(d.locator(".lesson-question")).toContainText("garden");
 await click(d,"Ask for a map to the garden");
 await click(d,"In the garden");
 await expect(d.getByRole("heading",{name:/Outcome/})).toBeVisible();
 expect(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
});

test("a supported stock task changes the handoff and returns to page two",async({page})=>{
 const d=await start(page);
 await click(d,"Work");
 await click(d,"More scenarios");
 await click(d,"Restock a shelf");
 await click(d,"Move all 6 boxes");
 await click(d,"Ask a coworker to count with me");
 await click(d,"Do this step together");
 await click(d,"Replace it with the last good box");
 await click(d,"One damaged box");
 await click(d,"Back to scenarios");
 await expect(d.getByRole("button",{name:"Restock a shelf"})).toBeFocused();
 await click(d,"Previous scenarios");
 await expect(d.getByRole("button",{name:"Practice a job interview"})).toBeVisible();
 await expect(d.locator(".lesson-entry")).toHaveCount(3);
});

test("pack and revise an order, then rewind to the original ticket",async({page})=>{
 const d=await start(page);
 await click(d,"Work");await click(d,"Fill a customer order");
 await expect(d.locator(".situation-stage .character-illustration")).toHaveCount(2);
 await click(d,"Order tickets");
 await click(d,"Add Notebooks");await click(d,"Add Pens");
 await click(d,"Check my work");
 await expect(d.getByText("Use my result")).toBeHidden();
 await click(d,"Add Notebooks");await click(d,"Check my work");
 await click(d,"Use my result");
 await expect(d.locator(".practice-card")).toContainText("one more pen");
 await click(d,"Order tickets");
 for(const item of ["Pens","Notebooks","Notebooks","Pens"])await click(d,"Add "+item);
 await click(d,"Check my work");
 expect(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await click(d,"Use my result");
 await d.getByText("Review my choices").click();
 await expect(d.locator("ol")).toContainText("Revised ticket");
 await click(d,"Retry choice 1");
 await click(d,"Order tickets");
 await expect(d.locator(".situation-total")).toContainText("Notebooks: 0");
 await expect(d.locator(".practice-card")).not.toContainText("one more pen");
});

test("practice a return without committing the first rehearsal",async({page})=>{
 const d=await start(page);
 await click(d,"More scenarios");await click(d,"More scenarios");
 await click(d,"Return a damaged purchase");
 await click(d,"Practice with Pat");
 await click(d,"Show the clerk my receipt and the lamp");
 await expect(d.locator(".lesson-feedback")).toHaveCount(0);
 await click(d,"Call and explain the damage");
 await click(d,"Use this option");
 await expect(d.locator(".lesson-question")).toContainText("paper receipt");
 await expect(d.locator(".situation-sheet")).toBeHidden();
});

test("all practice cards have a scene, a readable task and a way back",async({page})=>{
 const d=await start(page);
 for(const area of ["Social","Education","Work"]){
  await click(d,area);
  for(;;){
   const entries=d.locator("[data-story]");
   const count=await entries.count();
   expect(count).toBeGreaterThan(0);
   for(let i=0;i<count;i++){
    await entries.nth(i).click();
    await expect(d.locator(".situation-stage .avatar-backdrop")).toBeVisible();
    await d.locator(".situation-tools button").first().click();
    await expect(d.locator(".prop-line").first()).toBeVisible();
    expect(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    await click(d,"Back to scenarios");
    await expect(entries.nth(i)).toBeFocused();
   }
   if(!await d.getByRole("button",{name:"More scenarios"}).count())break;
   await click(d,"More scenarios");
  }
 }
});

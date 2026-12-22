const {test,expect}=require("@playwright/test");
const {group}=require("./skills-kit");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();

test("work and community practice plays a scenario to an outcome and back",async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto(url);
  await press(page,"Work and community skills");
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  await group(dialog,"On the job");
  await expect(dialog.locator(".lesson-entry")).toHaveCount(9);
  await press(dialog,"Help a customer");
  await expect(dialog.locator(".role-scene .scene-person")).toHaveCount(1);
  await press(dialog,"Say “Aisle 4” and point");
  await expect(dialog.locator(".lesson-feedback")).toContainText("Rosa thanks you");
  await press(dialog,"Walk with her to aisle 4");
  await press(dialog,"Ask a coworker if there is more in the back");
  await press(dialog,"Say “Have a nice party!” and go back to work");
  await expect(dialog.getByRole("heading",{name:"Help a customer · Outcome"})).toBeFocused();
  // What happened earlier changes the ending.
  await expect(dialog.locator(".lesson-outcome")).toContainText("You checked the back room");
  await expect(dialog.locator(".story-path")).toContainText("This story can end in 4 ways. You have found 1.");
  await dialog.getByText("See my choices").click();
  await press(dialog,"Go back to choice 1");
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

test("around town practice uses the checkout and laundromat scenes",async({page})=>{
  await page.goto(url);
  await press(page,"Work and community skills");
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  await group(dialog,"Around town");
  await expect(dialog.locator(".lesson-entry")).toHaveCount(5);
  await press(dialog,"Pay at the checkout");
  await expect(dialog.locator('.role-scene[data-setting="checkout"] .scene-person')).toHaveCount(1);
  await press(dialog,"Hand over the $20 and wait for change");
  await expect(dialog.locator(".lesson-feedback")).toContainText("$7.50");
  await press(dialog,"Count my change and say thanks");
  await expect(dialog.getByRole("heading",{name:"Pay at the checkout · Outcome"})).toBeFocused();
  await press(dialog,"Back to scenarios");
  await press(dialog,"Someone’s clothes are in the washer");
  await expect(dialog.locator('.role-scene[data-setting="laundromat"]')).toBeVisible();
});

test("how much help changes the hints and brings a surprise, and is remembered",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-bus-late"));
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  await expect(dialog.locator(".gus-pick")).toHaveCount(0);
  await dialog.getByText("How much help · On my own").click();
  await dialog.locator('[data-level="help"]').click();
  await expect(dialog.locator('[data-level="help"]')).toBeFocused();
  await expect(dialog.locator(".lesson-answer").first()).toHaveAccessibleDescription("Gus says: this is a good one to try.");
  await dialog.locator('[data-level="real"]').click();
  await press(dialog,"Check the bus app or sign for updates");
  await expect(dialog.getByRole("heading",{name:"The bus is late · Something happens"})).toBeFocused();
  await dialog.locator(".lesson-answer").first().click();
  await expect(dialog.getByRole("heading",{name:"The bus is late · Choice 2"})).toBeFocused();
  await page.reload();
  await page.evaluate(()=>openSkillsPractice("skill-bus-late"));
  await expect(dialog.getByText("How much help · Like real life")).toBeVisible();
});

test("an answer in your own words moves the story on, and an unclear one asks again",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-first-day"));
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  await dialog.getByText("Say it my way").click();
  const box=dialog.getByLabel("What would you say or do?");
  await box.fill("purple elephants"); await box.press("Enter");
  await expect(dialog.locator(".say-it [role=status]")).toContainText("I’m not sure what you mean");
  await box.fill("I go say hello to Walt"); await box.press("Enter");
  await expect(dialog.locator(".lesson-feedback")).toContainText("Welcome! Let me show you around.");
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain("hello to Walt");
});

test("Try a different way goes to a choice with an ending not seen yet",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-co-feedback"));
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  for(const name of ["Say “Okay, thanks” and fix them","Say “Thank you!”","Leave it there"]) await press(dialog,name);
  await press(dialog,"Try a different way");
  await expect(dialog.getByRole("heading",{name:"My supervisor gives me feedback · Choice 3"})).toBeFocused();
  await press(dialog,"Tell Drew about it"); await press(dialog,"Try a different way"); await press(dialog,"Fix it with tape");
  await expect(dialog.locator(".story-path")).toContainText("You have found all 3 ways this can end.");
  await expect(dialog.getByRole("button",{name:"Try a different way"})).toHaveCount(0);
});

test("on a laptop a story shows its picture beside the words, and every choice without scrolling",async({page})=>{
  await page.setViewportSize({width:1280,height:800});
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-first-day"));
  const dialog=page.getByRole("dialog",{name:"Work and community practice"});
  const sides=()=>dialog.evaluate(d=>{ const at=q=>d.querySelector(q).getBoundingClientRect(), a=at(".story-scene"), b=at(".story-words"); return {beside:b.left>=a.right,under:b.top>=a.bottom-1}; });
  for(const choice of ["Find Walt and say hello","Ask where my things go"]){
    expect(await sides()).toEqual({beside:true,under:false});
    for(const answer of await dialog.locator(".lesson-answer").all()) await expect(answer).toBeInViewport({ratio:1});
    await press(dialog,choice);
  }
  // A phone puts one above the other.
  await page.setViewportSize({width:390,height:844});
  expect(await sides()).toEqual({beside:false,under:true});
});

test("places, talks, rooms, the street and the map also put the picture beside the words on a laptop",async({page})=>{
  await page.setViewportSize({width:1280,height:800});
  await page.goto(url);
  for(const [open,what] of [["openTownPlace","pharmacy"],["openConversation","cv-lunch"],["openApartment","kitchen"],["openStreet","thrift"],["openTownMap",undefined]]){
    await page.evaluate(([f,id])=>window[f](id),[open,what]);
    const dialog=page.getByRole("dialog").last();
    await expect(dialog.locator(".story-scene svg").first()).toBeVisible();
    expect(await dialog.evaluate(d=>{ const at=q=>d.querySelector(q).getBoundingClientRect(); return at(".story-words").left>=at(".story-scene").right; }),open).toBe(true);
    await dialog.locator(".dialog-exit").click();
  }
});

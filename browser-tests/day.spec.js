/** My day in a browser: Now and Next, steps one at a time, and Later and Undo. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Finds a button by its name. */
const control=(root,name)=>root.getByRole("button",{name,exact:true});
/** Presses a button by its name. */
const press=(root,name)=>control(root,name).click();
/** The card of one activity on My day. */
const card=(page,id)=>page.locator('.vs-card[data-activity="'+id+'"]');
/** Whether the page is no wider than the screen. */
const fits=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);

test("Home starts with Now and Next, and the long list adds Help, Talk and Calm",async({page})=>{
  await page.setViewportSize({width:320,height:844});
  await page.goto(url);
  const strip=page.getByRole("region",{name:"Now and next"});
  await expect(strip.getByRole("button")).toHaveAccessibleName("Example day. Now: Get dressed. Show steps. Next: Breakfast.");
  const symbol=strip.locator("img");
  await expect(symbol).toHaveAttribute("src","src/symbols/get_dressed_to.svg");
  await expect.poll(()=>symbol.evaluate(img=>img.complete && img.naturalWidth>0)).toBe(true);
  await page.evaluate(()=>mainPages.show("all"));
  const now=page.getByRole("region",{name:"Now and next"});
  await expect(control(now,"Get dressed: Show steps")).toBeVisible();
  await expect(now.locator(".vs-next")).toContainText("Breakfast");
  for(const name of ["Help","Talk","Calm"]) await expect(control(now,name)).toBeVisible();
  expect(await fits(page)).toBe(true);
  await press(now,"Help");
  const help=page.getByRole("dialog",{name:"I need help"});
  await press(help,"Show me how");
  await expect(help.locator(".vs-help-message")).toHaveText("Please show me how.");
  await page.keyboard.press("Escape");
  await press(now,"Talk");
  await expect(page.locator("#shared-aac")).toBeVisible();
  await page.keyboard.press("Escape");
  await press(now,"Calm");
  await expect(page.getByRole("dialog",{name:"Quiet space"})).toBeVisible();
});

test("steps go one at a time and finishing offers, but does not force, Done",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await page.locator(".now-strip-main").click();
  await expect(page.getByRole("heading",{name:"Get dressed",level:2})).toBeFocused();
  await expect(page.locator(".vs-progress")).toHaveText("Step 1 of 5");
  await expect(page.locator(".vs-step-label")).toHaveText("Choose a shirt");
  await expect(control(page,"Back")).toBeDisabled();
  for(let i=0;i<4;i++) await press(page,"Next step");
  await expect(page.locator(".vs-progress")).toHaveText("Step 5 of 5");
  await press(page,"See all steps");
  await expect(page.getByRole("list",{name:"All steps"}).locator("li")).toHaveCount(5);
  await press(page,"I finished the steps");
  await press(page,"Not yet");
  await expect(control(card(page,"get-dressed"),"Done")).toBeVisible();
  await press(card(page,"get-dressed"),"Show steps");
  for(let i=0;i<4;i++) await press(page,"Next step");
  await press(page,"I finished the steps");
  await press(page,"Yes, mark it done");
  await expect(card(page,"get-dressed")).toHaveClass(/is-done/);
  await expect(page.locator("#announcement")).toContainText("Get dressed done. Now: Breakfast.");
  await page.locator("#home").click();
  await expect(page.locator(".now-strip-main strong")).toHaveText("Breakfast");
  expect(await fits(page)).toBe(true);
});

test("views, Later and Undo keep the day reversible and survive a reload the same day",async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(url);
  await press(page,"My day");
  await press(card(page,"get-dressed"),"Later");
  await expect(page.locator(".vs-card").last()).toHaveAttribute("data-activity","get-dressed");
  await press(card(page,"breakfast"),"Done");
  await expect(control(card(page,"breakfast"),"Undo")).toBeFocused();
  await press(page,"First, then");
  await expect(page.locator(".vs-card")).toHaveCount(2);
  await expect(page.locator(".vs-card").first()).toHaveAttribute("data-activity","brush-teeth");
  await press(page,"One at a time");
  await expect(page.locator(".vs-card h3").first()).toHaveText("Now Brush teeth");
  expect(await fits(page)).toBe(true);
  await page.reload();
  await press(page,"My day");
  await expect(control(page,"One at a time")).toHaveAttribute("aria-pressed","true");
  await press(page,"Schedule");
  await expect(card(page,"breakfast")).toHaveClass(/is-done/);
  await expect(page.locator(".vs-card").last()).toHaveAttribute("data-activity","get-dressed");
  await press(card(page,"breakfast"),"Undo");
  await expect(card(page,"breakfast")).not.toHaveClass(/is-done/);
});

test("Change my day adds library and person-made activities that are kept in this browser",async({page})=>{
  await page.setViewportSize({width:320,height:844});
  await page.goto(url);
  await press(page,"My day");
  await press(page,"Change my day");
  await page.locator('.vs-group[data-group="community"] summary').click();
  await press(page,"Add Go to the bank");
  await expect(control(page,"Added Go to the bank")).toBeDisabled();
  await press(page,"Remove Get ready for bed");
  await expect(card(page,"bedtime")).toHaveCount(0);
  const form=page.getByRole("form",{name:"Make my own activity"});
  await press(form,"Save my activity");
  await expect(form.getByRole("status")).toHaveText("Give the activity a short name.");
  await form.getByLabel("Activity name").fill("Art class");
  await form.getByLabel("Activity picture").selectOption("🎨");
  await form.getByLabel("Step 1",{exact:true}).fill("Get my paints");
  await form.getByLabel("Step 2",{exact:true}).fill("Paint something I like");
  await press(form,"Save my activity");
  await expect(card(page,"custom-1").getByRole("heading")).toHaveText("Art class");
  expect(await fits(page)).toBe(true);
  await page.reload();
  await press(page,"My day");
  await expect(card(page,"bank")).toBeVisible();
  await expect(card(page,"custom-1")).toBeVisible();
  await expect(card(page,"bedtime")).toHaveCount(0);
  await press(card(page,"custom-1"),"Show steps");
  await expect(page.locator(".vs-step-label")).toHaveText("Get my paints");
  await expect(page.locator(".vs-progress")).toHaveText("Step 1 of 2");
  expect(await page.evaluate(()=>Object.keys(localStorage).filter(key=>key.startsWith("practiceworld.myday")))).toEqual(["practiceworld.myday.v2.Sun"]);
  await press(page,"Stop for now");
  await press(page,"Change my day");
  await press(page,"Start fresh");
  await press(page,"Yes, start fresh");
  await expect(card(page,"custom-1")).toHaveCount(0);
  await expect(page.locator(".vs-card")).toHaveCount(8);
});

test("Practice this opens the matching game without marking the activity done",async({page})=>{
  await page.goto(url);
  await press(page,"My day");
  // Only the activity for now shows everything. This one has it under See more.
  await expect(control(card(page,"get-dressed"),"Later")).toBeVisible();
  await expect(control(card(page,"laundry"),"Practice this")).toBeHidden();
  await card(page,"laundry").getByText("See more",{exact:true}).click();
  await press(card(page,"laundry"),"Practice this");
  await expect(page.locator("#screen-title")).not.toHaveText("My day");
  await page.locator("#home").click();
  await press(page,"My day");
  await expect(card(page,"laundry")).not.toHaveClass(/is-done/);
});

test("a corrupt saved day falls back to the starter day with a notice",async({page})=>{
  await page.addInitScript(()=>localStorage.setItem("practiceworld.myday.v2.Sun","{not json"));
  await page.goto(url);
  await press(page,"My day");
  await expect(page.locator(".vs-warning")).toContainText("starter day");
  await expect(page.locator(".vs-card")).toHaveCount(8);
});

test("phrases and feelings edit the private draft without taking a game action",async({page})=>{
  await page.setViewportSize({width:320,height:844});
  await page.goto(url);
  await press(page,"Open talk board");
  const dialog=page.getByRole("dialog");
  const board=dialog.locator(".talk-page");
  await press(dialog,"Phrases");
  await expect(board.getByRole("button")).toHaveCount(16);
  await press(board,"I need more time");
  await press(dialog,"Feelings");
  await expect(board.getByRole("button")).toHaveCount(12);
  await press(board,"worried");
  await expect(dialog.locator(".talk-message")).toHaveText("I need more time worried.");
  await press(dialog,"Delete last word");
  await expect(dialog.locator(".talk-message")).toHaveText("I need more time.");
  expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator(".now-strip-main")).toBeVisible();
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain("I need more time");
});

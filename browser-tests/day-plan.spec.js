/** My day when plans change, in a browser (roadmap items 701–720): Just for today, open time, tomorrow, and more help with a step. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Finds a button by its name. */
const control=(root,name)=>root.getByRole("button",{name,exact:true});
/** Presses one button after another. */
const press=async(root,...names)=>{ for(const name of names) await control(root,name).click(); };
/** The card of one activity on My day. */
const card=(page,id)=>page.locator('.vs-card[data-activity="'+id+'"]');
/** The ids of the activities on My day, in order. */
const order=page=>page.locator(".vs-list>.vs-card").evaluateAll(all=>all.map(c=>c.dataset.activity));
/** What the screen reader heard last. */
const heard=page=>page.locator("#announcement");
/** Opens My day on a fixed Wednesday morning. */
async function start(page){ await page.clock.setFixedTime(new Date("2026-12-30T09:00:00")); await page.goto(url); await press(page,"My day"); }
/** Opens Just for today. */
const today=async page=>{ await press(page,"Just for today"); return page.getByRole("dialog",{name:"Just for today"}); };

test("something else, not today and one of two change only today, and each can be undone (701–704)",async({page})=>{
  await start(page); const usual=await order(page); let d=await today(page);
  await press(d,"Do something else","Do laundry"); await expect(d.getByRole("heading",{name:"What do you want to do instead?"})).toBeFocused();
  await press(d,"Go for a walk"); await expect(heard(page)).toContainText("Go for a walk is on today instead of Do laundry");
  await press(d,"Change something else","Skip one activity","Take the bus","Change something else","Pick one of two","Free time","Read or listen to a book","Done"); await expect(d).toBeHidden(); await expect(control(page,"Just for today")).toBeFocused();
  const box=page.getByRole("region",{name:"Different today"}); await expect(box.locator("li")).toHaveCount(2); await expect(card(page,"bus")).toHaveCount(0); await expect(card(page,"walk")).toBeVisible();
  // The day is as it was left after a reload, and nothing was marked done.
  await page.reload(); await press(page,"My day"); await expect(box.locator("li")).toHaveCount(2); await expect(page.locator(".vs-card.is-done")).toHaveCount(0);
  await press(box,"Put it back: Take the bus"); await expect(heard(page)).toContainText("It’s back where it was"); expect((await order(page)).indexOf("bus")).toBe(usual.indexOf("bus"));
  const choice=card(page,"choice-1"); await expect(choice).toContainText("Pick one"); await expect(control(choice,"Done")).toHaveCount(0); await press(choice,"Read or listen to a book"); await expect(card(page,"reading")).toBeVisible(); await expect(card(page,"free-time")).toHaveCount(0);
  await press(box,"Undo: Go for a walk"); await expect(card(page,"laundry")).toBeVisible(); await press(box,"Use my usual day"); expect(await order(page)).toEqual(usual); await expect(box).toHaveCount(0);
});
test("Later is for today, and Change my day is for every day",async({page})=>{
  await start(page); const usual=await order(page); await press(card(page,"get-dressed"),"Later"); expect((await order(page)).at(-1)).toBe("get-dressed");
  await press(page,"Change my day","Remove Take the bus","Move up Lunch"); await expect(card(page,"bus")).toHaveCount(0);
  await page.clock.setFixedTime(new Date("2026-12-31T08:00:00")); await page.reload(); await press(page,"My day");
  const next=await order(page); expect(next[0]).toBe("get-dressed"); expect(next).not.toContain("bus"); expect(next.indexOf("lunch")).toBeLessThan(usual.indexOf("lunch"));
});
test("a break stays, and open time is now without anything to mark (705, 710)",async({page})=>{
  await start(page); let d=await today(page); await d.locator("summary").click(); await press(d,"Add a break that stays","Breakfast","Change something else","Add open time","Get dressed","Done");
  await expect(card(page,"break")).toContainText("Stays here"); await expect(control(card(page,"break"),"Later")).toHaveCount(0); await expect(card(page,"gap-1").getByRole("button")).toHaveText(["Take open time away"]);
  await press(card(page,"get-dressed"),"Done"); await expect(heard(page)).toContainText("Now there’s open time. After that: Breakfast.");
  await press(page,"One at a time"); await expect(page.locator(".vs-card h3")).toHaveText(["Now Open time","Next Breakfast"]);
  await press(page,"Home"); await expect(page.locator(".now-strip-main")).toHaveAccessibleName("Now: Open time. Open My day. Next: Breakfast."); await page.locator(".now-strip-main").click();
  // The open time is over when the next activity begins.
  await press(card(page,"breakfast"),"Show steps"); await press(page,"Stop for now"); await expect(page.locator(".vs-card h3")).toHaveText(["Now Breakfast","Next Take a break"]);
});
test("a new order is tried first, looked at move by move, and only then used (706, 707)",async({page})=>{
  await start(page); const usual=await order(page); const d=await today(page); await d.locator("summary").click(); await press(d,"Change the order"); await expect(control(d,"See what changes")).toBeDisabled();
  await press(d,"Lunch earlier","Lunch earlier","Do laundry later"); await expect(control(d,"Do laundry later")).toBeFocused(); await expect(heard(page)).toContainText(/Do laundry is now between .+ and .+\. 7 of 8\./);
  await press(d,"See what changes"); await expect(d.locator(".is-moved")).toHaveCount(2); await expect(d.getByRole("region",{name:"Now"}).locator("li").first()).toHaveText("Get dressed"); expect(await order(page)).toEqual(usual);
  await press(d,"Look at one at a time"); await expect(d.locator(".vs-progress")).toHaveText("Change 1 of 2"); await press(d,"Yes, move it","No, leave it there");
  await expect(d.getByRole("heading",{name:"One change"})).toBeFocused(); await expect(d.locator(".is-moved")).toContainText("Lunch"); await press(d,"Don’t change anything"); expect(await order(page)).toEqual(usual);
  await d.locator("summary").click(); await press(d,"Change the order","Lunch earlier","See what changes","Use it today","Done"); expect((await order(page)).indexOf("lunch")).toBe(usual.indexOf("lunch")-1);
});
test("tomorrow can be different, and only tomorrow (720)",async({page})=>{
  await start(page); const usual=await order(page); await press(card(page,"get-dressed"),"Done"); const d=await today(page); await d.locator("summary").click(); await press(d,"Plan tomorrow");
  await expect(d.getByRole("heading",{name:"Tomorrow, Thursday"})).toBeFocused(); await press(d,"Leave out Do laundry"); await expect(control(d,"Put in Do laundry")).toBeFocused(); await press(d,"Lunch earlier","Use this on Thursday","Done");
  expect(await order(page)).toEqual(usual); await expect(card(page,"get-dressed")).toHaveClass(/is-done/);
  const again=await today(page); await expect(again).toContainText("Your plan for tomorrow stays the same.");
  await press(again,"Do something else","Do laundry","Go for a walk"); await expect(again).toContainText("Your plan for tomorrow stays the same."); await press(again,"Done");
  await page.clock.setFixedTime(new Date("2026-12-31T08:00:00")); await page.reload(); await press(page,"My day"); const planned=await order(page); expect(planned).not.toContain("laundry"); expect(planned.indexOf("lunch")).toBe(usual.indexOf("lunch")-1); await expect(page.getByRole("region",{name:"Different today"})).toContainText("the order you planned");
  await page.clock.setFixedTime(new Date("2027-01-01T08:00:00")); await page.reload(); await press(page,"My day"); expect(await order(page)).toEqual(usual);
});
test("what came before, and two activities on paper (708, 709)",async({page})=>{
  await page.addInitScript(()=>{ window.printed=0; window.print=()=>{ window.printed++; }; });
  await start(page); await press(card(page,"get-dressed"),"Done"); await press(page,"One at a time"); await expect(control(page,"Print my day")).toBeHidden();
  await press(page,"What came before this?"); await expect(page.locator(".day-before")).toContainText("Before this: Get dressed. It’s done."); await press(page.locator(".day-before"),"Close"); await expect(control(page,"What came before this?")).toBeFocused(); await expect(page.locator(".vs-card h3").first()).toHaveText("Now Breakfast");
  await press(page,"Print these two"); await expect.poll(()=>page.evaluate(()=>window.printed)).toBe(1); await expect(page.locator("#print-sheet li")).toHaveText(["NowBreakfast","NextBrush teeth"]);
});
test("more help with a step: look ahead, a part again, and a place that is kept (711, 714, 715)",async({page})=>{
  await start(page); await press(card(page,"bus"),"Show steps"); const step=page.locator(".vs-step-label"), at=page.locator(".vs-progress"); await page.getByText("More help with this step").click();
  await press(page,"What comes next?"); await expect(page.locator(".step-peek")).toContainText("Next: Walk to the bus stop"); await expect(at).toHaveText("Step 1 of 5"); await press(page.locator(".step-peek"),"Close");
  await press(page,"Do a part again"); const d=page.getByRole("dialog",{name:"Do a part again"}); await press(d,"3. Check the bus number","4. Pay or show my pass"); await expect(at).toHaveText("Step 3 of 5"); await expect(control(page,"Back")).toBeDisabled();
  await press(page,"Next step"); await expect(at).toHaveText("Step 4 of 5"); await press(page,"Next step"); await expect(at).toHaveText("Step 3 of 5"); await expect(control(page,"I finished the steps")).toHaveCount(0); await press(page,"Stop and go back to step 1"); await expect(at).toHaveText("Step 1 of 5");
  await press(page,"Next step","Next step","Keep my place"); await press(page.getByRole("region",{name:"Where I was"}),"Go on: Take the bus"); await expect(at).toHaveText("Step 3 of 5"); await expect(step).toHaveText("Check the bus number");
  // Coming back another way asks: go on, or start again.
  await press(page,"Keep my place"); await press(card(page,"bus"),"Show steps"); await expect(at).toHaveText("Step 1 of 5"); await press(page.getByRole("region",{name:"Your place"}),"Start at the beginning"); await expect(page.getByRole("region",{name:"Your place"})).toHaveCount(0);
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toMatch(/Your place|"place"/);
});
test("two steps of my own go in either order, with my own short words (712, 713)",async({page})=>{
  await start(page); await page.evaluate(()=>{ const item=dayWorkspace.addCustom("Art class","🎨",[{label:"Fill the cup with water",emoji:"💧"},{label:"Get my paints",emoji:"🎨"},{label:"Paint",emoji:"🎨"}]); dayWorkspace.openSteps(item.id); });
  const step=page.locator(".vs-step-label"), at=page.locator(".vs-progress"); await page.getByText("More help with this step").click(); await press(page,"This or the next one first");
  const both=page.locator(".step-either"); await expect(both.getByRole("button")).toHaveCount(2); await expect(control(page,"Next step")).toHaveCount(0); await press(both,"Get my paints");
  await expect(step).toHaveText("Get my paints"); await press(page,"Next step"); await expect(step).toHaveText("Fill the cup with water");
  await press(page,"Write my own words"); const d=page.getByRole("dialog",{name:"My own words for this step"}); await expect(d).toContainText("Fill the cup with water"); await d.getByLabel("Short words for this step").fill("  Water  first "); await press(d,"Use my words");
  await expect(step).toHaveText("Water first"); await press(page,"Show the original step"); await expect(step).toHaveText("Fill the cup with water"); await press(page,"Next step"); await expect(step).toHaveText("Paint"); await expect(at).toHaveText("Step 3 of 3");
  // Asking for help keeps someone's own words out until they want them in.
  await press(page,"Ask about this step"); const ask=page.getByRole("dialog",{name:"Ask about this step"}); await expect(ask.locator(".vs-help-message")).toHaveText("Can you help me with the step I’m at?"); await press(ask,"Say which step it is"); await expect(ask.locator(".vs-help-message")).toContainText("Paint.");
});
test("practice one part of the bus, and come back to the step (716, 717)",async({page})=>{
  await start(page); await press(card(page,"bus"),"Show steps"); await page.getByText("More help with this step").click(); await press(page,"Next step","Next step","Practice this");
  const parts=page.getByRole("dialog",{name:"Which part do you want to practice?"}); await parts.getByRole("button",{name:/Getting off/}).click();
  const ride=page.getByRole("dialog",{name:"Ride the bus"}); await expect(ride).toContainText("Next is Grocery Store"); await ride.getByRole("button",{name:/^Close/}).first().click(); await expect(ride).toBeHidden();
  await expect(page.locator(".vs-progress")).toHaveText("Step 3 of 5"); await expect(heard(page)).toContainText("You’re back at step 3 of Take the bus."); await press(page,"Stop for now"); await expect(card(page,"bus")).not.toHaveClass(/is-done/); await expect(page.getByRole("region",{name:"Where I was"})).toHaveCount(0);
});
test("my photos can be hidden for a while without losing them (718)",async({page})=>{
  await start(page); await page.evaluate(()=>photoStore.saveMap({"step:laundry:0":"ph-test-1"})); await press(card(page,"laundry"),"Show steps"); await page.getByText("More help with this step").click();
  await press(page,"Hide my photos"); await expect(page.locator(".vs-step-card .photo-picker, .vs-step-card .step-video-spot")).toHaveCount(0); await expect(page.locator(".vs-step-card .vs-pic")).toBeVisible();
  await press(page,"Show my photos"); await expect(page.locator(".vs-step-card .photo-picker")).toHaveCount(1); expect(await page.evaluate(()=>photoStore.loadMap()["step:laundry:0"])).toBe("ph-test-1");
});

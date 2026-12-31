/** A work week, pay, applying online, following a day and the market stall (roadmap items 161, 165, 168–170). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();

test("stop the work week on Wednesday and carry on after a reload, to payday",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openWorkWeek());
  const d=page.getByRole("dialog",{name:"A whole work week"}), answer=async()=>{ await d.locator(".lesson-choices button:not([disabled])").first().click(); };
  await press(d,"Retail and stocking"); await expect(d.locator("h3")).toHaveText("Monday: A new schedule");
  await answer(); await press(d,"Next"); await answer(); await press(d,"Go on to Tuesday");
  await answer(); await press(d,"Next"); await answer(); await press(d,"Stop here for today");
  await expect(d).toBeHidden(); await page.reload(); await page.evaluate(()=>openWorkWeek());
  await expect(d.locator("h3")).toHaveText("Wednesday: A busy day"); await expect(d.locator('[aria-current="step"]')).toContainText("Wed");
  for(const next of ["Go on to Thursday","Go on to Friday","See my pay"]){ await answer(); await press(d,"Next"); await answer(); await press(d,next); }
  await expect(d.getByRole("table",{name:"My pay stub"})).toContainText("What I take home"); await expect(d.locator(".week-strip")).toContainText("Sick day");
  // The pay stub can be heard one line at a time, and the last line is the total.
  const lines=d.locator(".pay-table tr"), all=await lines.count(); await d.locator(".row-reader summary").click();
  for(let i=0;i<all;i++) await d.getByRole("button",{name:"Next row"}).click();
  await expect(d.locator(".row-said")).toContainText("What I take home");
  // The words in an open pay line keep away from its edge.
  await d.locator(".pay-breakdown summary").first().click();
  const [edge,inside]=await d.locator(".pay-breakdown details").first().evaluate(f=>[f.getBoundingClientRect().left,f.querySelector("p").getBoundingClientRect().left]); expect(inside-edge).toBeGreaterThan(8);
});
test("an empty application points out each missing box in words, then goes through",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openJobSite());
  const d=page.getByRole("dialog",{name:"Apply for a job online"});
  await d.getByRole("searchbox",{name:"What kind of job?"}).fill("shelves"); await expect(d.locator(".job-card")).toHaveCount(1); await d.locator(".job-card").click();
  await press(d,"Apply for this job"); await press(d,"Send my application");
  const name=d.getByRole("textbox",{name:"Your name"}); await expect(name).toBeFocused(); await expect(name).toHaveAccessibleDescription(/Add your name/); await expect(d.locator(".form-error:not(:empty)")).toHaveCount(6);
  await name.fill("Ava"); await d.getByRole("textbox",{name:"Phone or email"}).fill("ava@example.com"); await expect(d.locator(".form-error:not(:empty)")).toHaveCount(4);
  await press(d,"I don’t have one yet"); await press(d,"I don’t want to answer"); for(const q of ["Can you work on Mondays?","Can you lift boxes, with help if you need it?"]) await press(d.getByRole("group",{name:q}),"Yes");
  await press(d,"Send my application"); await expect(d.locator("h3")).toHaveText("Sent! (pretend)"); await press(d,"See what happens after a week"); await expect(d.locator("h3")).toHaveText("They want to meet you");
});
test("follow a day, say it’s not for me, and take it back",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openJobShadow("stocker"));
  const d=page.getByRole("dialog",{name:"Follow a day at work"});
  for(let i=0;i<5;i++) await press(d,"Next"); await press(d,"What do I think?"); await press(d,"Not for me"); await press(d,"See this job in the Career explorer");
  const c=page.getByRole("dialog",{name:"Career explorer"}); await press(c,"Back to all jobs"); await expect(c.locator("[data-career]").last()).toContainText("Stocker"); await expect(c.locator("[data-career]").last()).toContainText("Not for me");
  await c.locator('[data-career="stocker"]').click(); await press(c.getByRole("group",{name:"What do you think?"}),/Not for me/); await press(c,"Back to all jobs"); await expect(c.locator("[data-career]").last()).not.toContainText("Stocker");
});
test("a whole market day by keyboard",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openSmallBusiness());
  const d=page.getByRole("dialog",{name:"My market stall"}), key=async name=>{ await d.getByRole("button",{name}).first().focus(); await page.keyboard.press("Enter"); };
  await key("Greeting cards"); await key(/^2 packs/); await key("$3.00"); await d.locator(".lesson-choices button").first().focus(); await page.keyboard.press("Enter"); await page.keyboard.press("Enter");
  await expect(d.getByRole("table",{name:"Market day 1"})).toContainText("What I made today"); await key("Next market day"); await expect(d.locator(".stall-bar")).toContainText("2 of 4");
});
test("no pay screen has a box to type in",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openPayBasics()); const d=page.getByRole("dialog",{name:"My pay, step by step"});
  await press(d,/Form W-4/); await expect(d).toContainText("Never text it or email it"); await expect(d.locator("input,textarea")).toHaveCount(0);
  await press(d,"My hours and pay"); await press(d,"A week with overtime"); await expect(d.getByRole("table")).toContainText("4 hours of overtime");
});

test("compare busy moments, return to either person and try a supported step without changing a preference (641, 643, 645)",async({page})=>{
  await page.goto(url);await page.evaluate(()=>openJobShadow("stocker"));await page.evaluate(()=>jobShadow.save(localStorage,{stocker:"quiet"}));
  const d=page.locator("dialog.job-shadow");
  await press(d,"Next");await d.getByText("Ask Casey about stocking cans",{exact:true}).click();
  await expect(d).toContainText("one person’s example");await expect(d).toContainText("picture on the shelf");
  await press(d,"Next");await press(d,"Compare busy times");
  await expect(d.locator(".lesson-entry .kit-pic.is-face")).toHaveCount(12);
  await press(d,"Sam · Dishwasher");
  await expect(d.locator(".travel-compare section")).toHaveCount(2);
  await expect(d.locator(".travel-compare")).toContainText("Where is the rice?");
  await press(d,"Follow Sam"); await expect(d.locator("h3")).toHaveText("Sam’s day · 12:30");
  await press(d,"Compare busy times");await press(d,"Casey · Stocker");await press(d,"Follow Casey");
  await expect(d.locator("h3")).toHaveText("Casey’s day · 11:00");
  await press(d,"Next");await press(d,"Try one step with help");await press(d,"Behind");
  await expect(d.locator(".lesson-feedback")).toContainText("Try again");await press(d,"Show me a clue");await press(d,"In front");
  await expect(d.locator(".lesson-feedback")).toContainText("That matches.");await press(d,"Back to the hard part");
  await expect(d.locator("h3")).toBeFocused();await expect(d.locator(".shadow-kind")).toHaveText("The hard part");
  expect(await page.evaluate(()=>jobShadow.load(localStorage))).toEqual({stocker:"quiet"});
});
test("a chosen task narrows the explorer and removing it brings back all careers and the condition (642, 644)",async({page})=>{
  await page.goto(url);await page.evaluate(()=>openJobShadow("stocker"));const d=page.locator("dialog.job-shadow");
  await press(d,"Next");await press(d,"I liked this task");
  const c=page.locator("dialog.careers"), all=c.locator("[data-career]"), card=c.locator('[data-career="stocker"]');
  await expect(c.locator(".helper-line")).toContainText("Putting things in order");await expect(all).toHaveCount(8);
  await card.click();await c.locator(".setting-fold summary").click();await press(c,"Picture steps");
  await expect(c).toContainText("Nobody has agreed yet.");await press(c,"Back to matching jobs");
  await expect(c.getByRole("group",{name:"Filter by interest"}).getByRole("button")).toHaveCount(4);
  await c.getByText("See more interests",{exact:true}).click();
  const games=c.getByRole("button",{name:"Games",exact:true});
  await games.focus();await page.keyboard.press("Enter");await expect(games).toBeFocused();await expect(games).toHaveAttribute("aria-pressed","true");
  await games.click();await c.getByText("See more interests",{exact:true}).click();
  await press(c,/Animals/);await expect(all).toHaveCount(0);
  await press(c,"Show all jobs");await expect(all).toHaveCount(27);await expect(card).toContainText("Picture steps");
  await page.reload();await page.evaluate(()=>openCareers("stocker"));
  const choice=c.getByRole("button",{name:"Picture steps",exact:true});
  await expect(choice).toHaveAttribute("aria-pressed","true");await choice.focus();await page.keyboard.press("Enter");
  await expect(choice).toHaveAttribute("aria-pressed","false");expect(await page.evaluate(()=>jobShadow.load(localStorage))).toEqual({});
});
test("preview just one change, close with the same search, then check conflicting hours before answering (646–647)",async({page})=>{
  await page.goto(url);await page.evaluate(()=>openJobSite());const d=page.locator("dialog.job-site"),search=d.getByRole("searchbox");
  await search.fill("garden");await d.locator(".job-filters summary").click();await press(d,"2 miles");await press(d,"Seasonal");
  await expect(d).toContainText("No jobs match");await press(d,"Any distance");await expect(d.locator(".job-card")).toContainText("Green Thumb");
  await expect(d.locator(".job-card .kit-pic")).toHaveAttribute("aria-hidden","true");
  await expect(d.locator(".job-card")).toHaveAccessibleName(/^Garden center helper/);
  await press(d,"Close preview");await expect(d.getByRole("button",{name:"Any distance"})).toBeFocused();await expect(d.locator(".job-card")).toHaveCount(0);
  await expect(search).toHaveValue("garden");for(const name of ["2 miles","Seasonal"])await expect(d.getByRole("button",{name,exact:true})).toHaveAttribute("aria-pressed","true");
  await press(d,"Any distance");await d.locator(".job-card").click();await press(d,"Check an invitation");
  await expect(d.getByRole("table")).toContainText("Evenings");await expect(d.getByRole("group",{name:"When could I work?"})).toHaveCount(0);
  await press(d,"Ask which hours are right");await expect(d.getByRole("button",{name:"Evenings"})).toHaveCount(0);
  await press(d,"Weekends");await press(d,"Decide later");await press(d,"Back to the job");await press(d,"Apply for this job");
  await expect(d.getByRole("button",{name:"Decide later"})).toHaveAttribute("aria-pressed","true");
  await press(d,"Back to the job");await press(d,"Back to the list");await expect(search).toHaveValue("garden");await expect(d).toContainText("No jobs match");
});
test("copy one reference, return from editing one answer to the same row, leave other answers blank and save only the role (648–650)",async({page})=>{
  await page.goto(url);await page.evaluate(()=>openJobSite("stocker"));const d=page.locator("dialog.job-site");
  await press(d,"Apply for this job");await press(d,"Try a sample resume");
  for(const value of ["name","contact","ref0","ref1","ref0"])await d.locator('[data-value="'+value+'"]').click();
  await press(d,"Copy my choices");await expect(d.getByLabel("References (optional)")).toHaveValue("Sam, job coach");await expect(d).not.toContainText("Rosa");
  await press(d,"Review my answers");await expect(d).toContainText("Avery Park");
  const edit=d.getByRole("button",{name:"Change your name",exact:true});
  await edit.focus();await page.keyboard.press("Enter");await expect(d.getByLabel("Your name")).toBeFocused();
  await d.getByLabel("Your name").fill("Lee");await press(d,"Back to my review");await expect(edit).toBeFocused();
  await expect(d.locator(".job-list")).toContainText("Lee");await expect(d.locator(".job-list")).toContainText("Left blank");
  await press(d,"Back to the form");await expect(d.getByLabel("Phone or email")).toHaveValue("avery@example.com");
  await expect(d.getByLabel("Work history (optional)")).toHaveValue("");await expect(d.getByLabel("References (optional)")).toHaveValue("Sam, job coach");
  await press(d,"I don’t want to answer");for(const q of ["Can you work on Mondays?","Can you lift boxes, with help if you need it?"])await press(d.getByRole("group",{name:q}),"No");
  await press(d,"Review my answers");await press(d,"Send my application");await press(d,"What if nobody replies?");
  await press(d,/^Write: /);await expect(d.locator(".lesson-feedback")).toContainText("Still no reply");
  await expect(d.locator("[data-follow]:disabled")).toHaveCount(2);
  await press(d,"Save for later");expect(await page.evaluate(()=>localStorage.getItem(jobSite.KEY))).toBe('["stocker"]');
  await press(d,"Move on");await expect(d).toBeHidden();
  await page.reload();await page.evaluate(()=>openJobSite());await d.getByText("Saved for later",{exact:true}).click();
  await d.locator(".job-filters .job-card").click();await press(d,"Take off my saved list");await press(d,"Apply for this job");await expect(d.getByLabel("Your name")).toHaveValue("");
  expect(await page.evaluate(()=>jobSite.saved(localStorage))).toEqual([]);
});
test("the saved practice form never receives a reference without a choice, even after a failed save and retry (648–649)",async({page})=>{
  await page.goto(url);await page.evaluate(()=>openJobApplication());const d=page.locator("dialog.job-application");
  await d.getByLabel("Full name").fill("Lee");await press(d,"Try a sample resume");await press(d,/Reference 1/);await press(d,"Copy nothing");
  await expect(d.getByLabel("References",{exact:true})).toHaveValue("");
  await press(d,"Try a sample resume");await press(d,/Reference 2/);
  await page.evaluate(()=>{window.realWrite=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="practiceworld.application.v1")throw Error("full");return window.realWrite.call(this,k,v);};});
  await press(d,"Copy my choices");await expect(d).toContainText("Your answers are unchanged");await expect(d.getByLabel("References",{exact:true})).toHaveValue("");
  await page.evaluate(()=>{Storage.prototype.setItem=window.realWrite;});await press(d,"Copy my choices");
  await press(d,"Review my answers");await press(d,"Change work history");await d.getByLabel("Work history").fill("Library");
  await press(d,"Back to my review");await expect(d.getByRole("button",{name:"Change work history"})).toBeFocused();
  await page.reload();await page.evaluate(()=>openJobApplication());
  await expect(d.getByLabel("Full name")).toHaveValue("Lee");await expect(d.getByLabel("Work history")).toHaveValue("Library");
  await expect(d.getByLabel("References",{exact:true})).toHaveValue("Sam, job coach");await expect(d.getByLabel("Email (optional)")).toHaveValue("");
  expect(await page.evaluate(()=>resumeKit.load().name)).toBe("");
});

test("a payroll request can stay open, and an acknowledgment alone leaves the pay unchanged",async({page})=>{
  await page.goto(url);await page.evaluate(()=>openPayBasics("week"));
  const d=page.locator("dialog.pay-basics"),card=d.locator(".time-card");
  await card.locator("summary").click();await press(card,"Ask payroll to check");await expect(card).toContainText("Hours unknown");
  await expect(card).not.toContainText("$0.00");
  await press(card,"See what payroll found");await press(card,"Edit Wednesday’s clock-out");await press(card,"Use 1 PM");
  await expect(card).toContainText("17 more minutes · $4.53 more");await press(card,"Change the time again");await press(card,"Keep 12:43 PM");
  await expect(card).not.toContainText("$320.00");
  await press(card,"Edit Wednesday’s clock-out");await press(card,"Use 1 PM");await press(card,"Request a review");
  await expect(card.locator("h3")).toBeFocused();await card.locator("summary").click();await card.locator("summary").click();
  await expect(card).toContainText("Review requested");await press(card,"Read the reply");await expect(card).toContainText("Current slip · 19 hours 43 minutes · $315.47");
  await press(card,"See the next payslip");await expect(card).toContainText("Current slip · 20 hours · $320.00");
});
test("a canceled extra shift leaves the table alone and Saturday belongs only to the overtime line",async({page})=>{
  await page.goto(url);await page.evaluate(()=>openPayBasics("week"));
  const d=page.locator("dialog.pay-basics"),stub=d.getByRole("table"),before=await stub.innerText();
  await press(d,"Compare a Saturday shift");await expect(d).toContainText("22 hours · $352.00");await press(d,"Cancel preview");
  await expect(d.getByRole("button",{name:"Compare a Saturday shift"})).toBeFocused();expect(await stub.innerText()).toBe(before);
  await press(d,"A week with overtime");const overtime=d.locator("details").filter({hasText:"Overtime pay"});
  await overtime.locator("summary").click();await expect(overtime.locator("li")).toHaveText(["Saturday · 4 hours (240 min)"]);
  await expect(d.locator("details").filter({hasText:"Regular pay"})).not.toContainText("Saturday");
});

test("the weekly chart grows with the reader and keeps hours proportional on a small phone",async({page})=>{
  await page.setViewportSize({width:320,height:844});await page.goto(url);await page.evaluate(()=>openPayBasics("week"));
  const day=page.locator(".hours-chart strong").first(),bars=page.locator(".hours-chart .hours-bar");
  const size=()=>day.evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),normal=await size();
  await page.evaluate(()=>{document.documentElement.classList.add("large-text");document.body.classList.add("large");});
  expect(await size()).toBeGreaterThan(normal);
  await press(page.locator("dialog.pay-basics"),"A week with overtime");
  const widths=await bars.evaluateAll(es=>es.map(e=>e.getBoundingClientRect().width));
  expect(widths[0]).toBeGreaterThan(0);expect(Math.abs(widths[0]-2*widths[5])).toBeLessThan(1);expect(widths[6]).toBe(0);
  await expect(page.getByRole("img",{name:/Mon: 8 hours.*Sat: 4 hours.*Sun: 0 hours/})).toBeVisible();
});
